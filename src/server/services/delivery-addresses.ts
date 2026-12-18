import { and, asc, count, desc, eq, ne } from "drizzle-orm";
import { z } from "zod";

import { fieldLimits } from "../../shared/limits";
import type { Clock } from "../clock";
import type { Database } from "../db/client";
import { deliveryAddresses, groups } from "../db/schema";
import { requireMemberAccess, resolveShippingAccess } from "./access";
import { NotAvailableError, RuleViolationError } from "./errors";

// A group's delivery addresses (FR-27, BR-27). Members and buyers see them;
// only members change them (BR-12). Adding, choosing the default, and deleting
// depend on the group's other addresses, so each locks the group's row first:
// two of them for the same group run one after the other (design decision 1).

export type DeliveryAddressView = {
  id: string;
  label: string;
  receiverName: string;
  phone: string;
  address: string;
  country: string;
  isDefault: boolean;
};

export type DeliveryAddressFields = {
  label: string;
  receiverName: string;
  phone: string;
  address: string;
  country: string;
};

export type UpdateDeliveryAddressInput = Partial<DeliveryAddressFields> & {
  /** Makes the address the group's default; the default can't be unset. */
  isDefault?: true;
};

type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

/** The database, or a transaction on it. */
type Reader = Database | Transaction;

const uuid = z.uuid();

const columns = {
  id: deliveryAddresses.id,
  groupId: deliveryAddresses.groupId,
  label: deliveryAddresses.label,
  receiverName: deliveryAddresses.receiverName,
  phone: deliveryAddresses.phone,
  address: deliveryAddresses.address,
  country: deliveryAddresses.country,
  isDefault: deliveryAddresses.isDefault,
};

function toView({
  id,
  label,
  receiverName,
  phone,
  address,
  country,
  isDefault,
}: DeliveryAddressView): DeliveryAddressView {
  return { id, label, receiverName, phone, address, country, isDefault };
}

/** One address with its group, or null when the ID is malformed or unknown. */
async function readDeliveryAddress(db: Reader, addressId: string) {
  if (!uuid.safeParse(addressId).success) return null;
  const [address] = await db
    .select(columns)
    .from(deliveryAddresses)
    .where(eq(deliveryAddresses.id, addressId));
  return address ?? null;
}

/** The address, for a member of its group (BR-12, BR-13). */
async function requireAddress(db: Database, userId: string, addressId: string) {
  const address = await readDeliveryAddress(db, addressId);
  if (!address) throw new NotAvailableError();
  await requireMemberAccess(db, userId, address.groupId);
  return address;
}

/** Locks the group's row until the transaction ends. */
async function lockGroup(tx: Transaction, groupId: string) {
  await tx
    .select({ id: groups.id })
    .from(groups)
    .where(eq(groups.id, groupId))
    .for("update");
}

/** The address as the transaction sees it after the lock, or NOT_AVAILABLE if it's gone. */
async function readLocked(tx: Transaction, addressId: string) {
  const address = await readDeliveryAddress(tx, addressId);
  if (!address) throw new NotAvailableError();
  return address;
}

/**
 * The group's addresses, the default first, then by when they were added
 * (FR-27), for its members and buyers, and for a former buyer while they have
 * purchased items there to ship (BR-11, BR-28).
 */
export async function listDeliveryAddresses(
  db: Database,
  userId: string,
  groupId: string,
): Promise<DeliveryAddressView[]> {
  await resolveShippingAccess(db, userId, groupId);
  const rows = await db
    .select(columns)
    .from(deliveryAddresses)
    .where(eq(deliveryAddresses.groupId, groupId))
    .orderBy(
      desc(deliveryAddresses.isDefault),
      asc(deliveryAddresses.createdAt),
      asc(deliveryAddresses.id),
    );
  return rows.map(toView);
}

/**
 * Adds an address for a member. The group's first address becomes its
 * default, and a group can have at most 10 (BR-27).
 */
export async function createDeliveryAddress(
  db: Database,
  clock: Clock,
  userId: string,
  groupId: string,
  input: DeliveryAddressFields,
): Promise<DeliveryAddressView> {
  await requireMemberAccess(db, userId, groupId);
  return db.transaction(async (tx) => {
    await lockGroup(tx, groupId);
    const [existing] = await tx
      .select({ count: count() })
      .from(deliveryAddresses)
      .where(eq(deliveryAddresses.groupId, groupId));
    const addresses = existing?.count ?? 0;
    if (addresses >= fieldLimits.deliveryAddresses.maxCount) {
      throw new RuleViolationError("ADDRESS_LIMIT_REACHED");
    }
    const now = clock();
    const [address] = await tx
      .insert(deliveryAddresses)
      .values({
        groupId,
        label: input.label,
        receiverName: input.receiverName,
        phone: input.phone,
        address: input.address,
        country: input.country,
        isDefault: addresses === 0,
        createdAt: now,
        updatedAt: now,
      })
      .returning(columns);
    if (!address) throw new Error("The address insert returned no row.");
    return toView(address);
  });
}

/**
 * Edits an address for a member, and with `isDefault` makes it the group's
 * default: the previous default is cleared first, so the group never has two
 * (BR-27).
 */
export async function updateDeliveryAddress(
  db: Database,
  clock: Clock,
  userId: string,
  addressId: string,
  input: UpdateDeliveryAddressInput,
): Promise<DeliveryAddressView> {
  const { groupId } = await requireAddress(db, userId, addressId);
  const { isDefault, ...changes } = input;
  return db.transaction(async (tx) => {
    if (isDefault) await lockGroup(tx, groupId);
    const current = await readLocked(tx, addressId);
    const changed = Object.values(changes).some((value) => value !== undefined);
    // Making the default the default again changes nothing.
    if (!changed && current.isDefault) return toView(current);
    const now = clock();
    if (isDefault && !current.isDefault) {
      await tx
        .update(deliveryAddresses)
        .set({ isDefault: false, updatedAt: now })
        .where(
          and(
            eq(deliveryAddresses.groupId, groupId),
            eq(deliveryAddresses.isDefault, true),
          ),
        );
    }
    const [address] = await tx
      .update(deliveryAddresses)
      .set({
        ...Object.fromEntries(
          Object.entries(changes).filter(([, value]) => value !== undefined),
        ),
        ...(isDefault && { isDefault: true }),
        updatedAt: now,
      })
      .where(eq(deliveryAddresses.id, addressId))
      .returning(columns);
    if (!address) throw new NotAvailableError();
    return toView(address);
  });
}

/**
 * Deletes an address for a member. The default can't be deleted while the
 * group has other addresses; the group's only address can (BR-27).
 */
export async function deleteDeliveryAddress(
  db: Database,
  userId: string,
  addressId: string,
): Promise<void> {
  const { groupId } = await requireAddress(db, userId, addressId);
  await db.transaction(async (tx) => {
    await lockGroup(tx, groupId);
    const current = await readLocked(tx, addressId);
    if (current.isDefault) {
      const [others] = await tx
        .select({ count: count() })
        .from(deliveryAddresses)
        .where(
          and(
            eq(deliveryAddresses.groupId, groupId),
            ne(deliveryAddresses.id, addressId),
          ),
        );
      if ((others?.count ?? 0) > 0) {
        throw new RuleViolationError("DEFAULT_ADDRESS_NOT_DELETABLE");
      }
    }
    await tx
      .delete(deliveryAddresses)
      .where(eq(deliveryAddresses.id, addressId));
  });
}
