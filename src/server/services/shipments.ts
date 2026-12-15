import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  isNull,
  ne,
  sql,
} from "drizzle-orm";

import { notAfterToday, todayIn } from "../../shared/dates";
import type { Language } from "../../shared/languages";
import type { ShippingService } from "../../shared/requests";
import type { Clock } from "../clock";
import type { Database, Transaction } from "../db/client";
import {
  deliveryAddresses,
  items,
  lists,
  shipments,
  statusHistory,
  users,
} from "../db/schema";
import { resolveShippingAccess, type ShippingAccess } from "./access";
import {
  type DeliveryAddressView,
  listDeliveryAddresses,
} from "./delivery-addresses";
import {
  InvalidFieldsError,
  ItemChangedError,
  NotAvailableError,
} from "./errors";
import { listMemberContacts, type MemberContact } from "./groups";
import { personName } from "./people";

// Shipments (FR-28 to FR-30, BR-28): the buyer marks purchased items as
// shipped in one step, with a copy of the delivery address. All the items
// change in one conditional update, inside the transaction that records the
// shipment, so either every item ships or none does, and of two shipments for
// the same item only one can pass (design decision 1 of the T-16 change).

export type ShipmentAddressView = {
  label: string;
  receiverName: string;
  phone: string;
  address: string;
  country: string;
};

/** A recorded shipment, as `POST /groups/{groupId}/shipments` answers it. */
export type ShipmentView = {
  id: string;
  groupId: string;
  buyer: { id: string; name: string };
  shipDate: string;
  agency: string;
  service: ShippingService;
  address: ShipmentAddressView | null;
  itemIds: string[];
};

/** A shipped item's shipment, with the other items in it (FR-30). */
export type ShipmentDetailsView = {
  id: string;
  shipDate: string;
  agency: string;
  service: ShippingService;
  address: ShipmentAddressView | null;
  otherItems: { id: string; name: string }[];
};

export type CreateShipmentInput = {
  itemIds: string[];
  shipDate: string;
  agency: string;
  service: ShippingService;
  deliveryAddressId: string | null;
};

/** What the Mark as shipped sheet starts with (FR-28, FR-29; design decision 6). */
export type ShippingChoices = {
  addresses: DeliveryAddressView[];
  /** The agency and service of the user's last shipment, in any group. */
  last: { agency: string; service: ShippingService } | null;
  /** Members to ask for an address, only when the group has none. */
  contacts: MemberContact[];
};

/** Thrown inside the transaction when an item didn't change, to roll it back. */
class ItemsRefused extends Error {}

function addressOf(row: {
  addressLabel: string | null;
  addressReceiverName: string | null;
  addressPhone: string | null;
  addressText: string | null;
  addressCountry: string | null;
}): ShipmentAddressView | null {
  if (
    row.addressLabel === null ||
    row.addressReceiverName === null ||
    row.addressPhone === null ||
    row.addressText === null ||
    row.addressCountry === null
  ) {
    return null;
  }
  return {
    label: row.addressLabel,
    receiverName: row.addressReceiverName,
    phone: row.addressPhone,
    address: row.addressText,
    country: row.addressCountry,
  };
}

/**
 * The address to copy into the shipment: one of the group's, read with a lock
 * so it can't change or go away before the shipment is recorded, or none when
 * the group has none (BR-28). Anything else is a field error.
 */
async function addressToCopy(
  tx: Transaction,
  groupId: string,
  deliveryAddressId: string | null,
) {
  if (deliveryAddressId === null) {
    const [{ total } = { total: 0 }] = await tx
      .select({ total: count() })
      .from(deliveryAddresses)
      .where(eq(deliveryAddresses.groupId, groupId));
    if (total > 0)
      throw new InvalidFieldsError({ deliveryAddressId: "invalid" });
    return null;
  }
  const [address] = await tx
    .select()
    .from(deliveryAddresses)
    .where(
      and(
        eq(deliveryAddresses.id, deliveryAddressId),
        eq(deliveryAddresses.groupId, groupId),
      ),
    )
    .for("share");
  if (!address) throw new InvalidFieldsError({ deliveryAddressId: "invalid" });
  return address;
}

/**
 * Why some items didn't ship, read after the rollback (design decision 3):
 * for a former buyer, anything that isn't their own purchased item is not
 * available (BR-11). Otherwise an ID that isn't an item of this group is a
 * field error, the same whether or not it exists elsewhere (BR-13), and an
 * item of the group that isn't purchased, or isn't the user's, has changed.
 */
async function refusal(
  db: Database,
  access: ShippingAccess,
  itemIds: readonly string[],
): Promise<Error> {
  const rows = await db
    .select({
      id: items.id,
      status: items.status,
      buyerId: items.buyerId,
      groupId: lists.groupId,
      archivedAt: lists.archivedAt,
    })
    .from(items)
    .innerJoin(lists, eq(lists.id, items.listId))
    .where(inArray(items.id, [...itemIds]));
  const found = new Map(rows.map((row) => [row.id, row]));
  const inGroup = (id: string) => {
    const row = found.get(id);
    return row && row.groupId === access.groupId && row.archivedAt === null
      ? row
      : undefined;
  };
  if (access.former) {
    const ownPurchase = (id: string) => {
      const row = inGroup(id);
      return row?.status === "purchased" && row.buyerId === access.userId;
    };
    return itemIds.every(ownPurchase)
      ? new ItemChangedError()
      : new NotAvailableError();
  }
  if (!itemIds.every((id) => inGroup(id))) {
    return new InvalidFieldsError({ itemIds: "invalid" });
  }
  return new ItemChangedError();
}

async function buyerOf(db: Database, userId: string, language: Language) {
  const [user] = await db
    .select({
      name: users.name,
      email: users.email,
      deletedAt: users.deletedAt,
    })
    .from(users)
    .where(eq(users.id, userId));
  if (!user) throw new Error(`User ${userId} has no row.`);
  return { id: userId, name: personName(user, language) };
}

/**
 * Marks the user's purchased items in the group as shipped, in one shipment
 * with a copy of the delivery address (FR-29, BR-28). The ship date can't be
 * later than today in the user's time zone (design decision 2). Each item's
 * change is recorded (BR-26) and raises its version (BR-20).
 */
export async function createShipment(
  db: Database,
  clock: Clock,
  userId: string,
  groupId: string,
  input: CreateShipmentInput,
  timeZone: string,
  language: Language,
): Promise<ShipmentView> {
  const access = await resolveShippingAccess(db, userId, groupId);
  const now = clock();
  if (!notAfterToday(input.shipDate, todayIn(timeZone, now))) {
    throw new InvalidFieldsError({ shipDate: "invalid" });
  }

  let shipment: typeof shipments.$inferSelect;
  try {
    shipment = await db.transaction(async (tx) => {
      const address = await addressToCopy(tx, groupId, input.deliveryAddressId);
      const [recorded] = await tx
        .insert(shipments)
        .values({
          groupId,
          buyerId: userId,
          shipDate: input.shipDate,
          agency: input.agency,
          service: input.service,
          deliveryAddressId: address?.id ?? null,
          addressLabel: address?.label ?? null,
          addressReceiverName: address?.receiverName ?? null,
          addressPhone: address?.phone ?? null,
          addressText: address?.address ?? null,
          addressCountry: address?.country ?? null,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      if (!recorded) throw new Error("The shipment insert returned no row.");

      const groupLists = tx
        .select({ id: lists.id })
        .from(lists)
        .where(and(eq(lists.groupId, groupId), isNull(lists.archivedAt)));
      const shipped = await tx
        .update(items)
        .set({
          status: "shipped",
          shipmentId: recorded.id,
          version: sql`${items.version} + 1`,
          updatedAt: now,
        })
        .where(
          and(
            inArray(items.id, input.itemIds),
            eq(items.status, "purchased"),
            eq(items.buyerId, userId),
            inArray(items.listId, groupLists),
          ),
        )
        .returning({ id: items.id });
      if (shipped.length !== input.itemIds.length) throw new ItemsRefused();

      await tx.insert(statusHistory).values(
        input.itemIds.map((itemId) => ({
          itemId,
          fromStatus: "purchased" as const,
          toStatus: "shipped" as const,
          authorId: userId,
          createdAt: now,
        })),
      );
      return recorded;
    });
  } catch (error) {
    if (error instanceof ItemsRefused) {
      throw await refusal(db, access, input.itemIds);
    }
    throw error;
  }

  return {
    id: shipment.id,
    groupId,
    buyer: await buyerOf(db, userId, language),
    shipDate: shipment.shipDate,
    agency: shipment.agency,
    service: shipment.service,
    address: addressOf(shipment),
    itemIds: input.itemIds,
  };
}

/**
 * A shipped item's shipment: its details, the copied address, and the other
 * items in it, in the order they were added, without items in archived lists
 * (FR-30, BR-13). The caller has checked access to the item.
 */
export async function readShipmentDetails(
  db: Database,
  shipmentId: string,
  itemId: string,
): Promise<ShipmentDetailsView | null> {
  const [shipment] = await db
    .select()
    .from(shipments)
    .where(eq(shipments.id, shipmentId));
  if (!shipment) return null;
  const otherItems = await db
    .select({ id: items.id, name: items.name })
    .from(items)
    .innerJoin(lists, eq(lists.id, items.listId))
    .where(
      and(
        eq(items.shipmentId, shipmentId),
        ne(items.id, itemId),
        isNull(lists.archivedAt),
      ),
    )
    .orderBy(asc(items.createdAt), asc(items.id));
  return {
    id: shipment.id,
    shipDate: shipment.shipDate,
    agency: shipment.agency,
    service: shipment.service,
    address: addressOf(shipment),
    otherItems,
  };
}

/**
 * What the Mark as shipped sheet needs for a group (design decision 6): the
 * group's addresses, the user's last agency and service, and, only when the
 * group has no address, the members to ask for one. A former buyer gets no
 * contacts, since numbers are shown only to people in the group (BR-04).
 */
export async function shippingChoices(
  db: Database,
  userId: string,
  groupId: string,
  language: Language,
): Promise<ShippingChoices> {
  const access = await resolveShippingAccess(db, userId, groupId);
  const addresses = await listDeliveryAddresses(db, userId, groupId);
  const [last] = await db
    .select({ agency: shipments.agency, service: shipments.service })
    .from(shipments)
    .where(eq(shipments.buyerId, userId))
    .orderBy(desc(shipments.createdAt), desc(shipments.id))
    .limit(1);
  const contacts =
    addresses.length === 0 && !access.former
      ? await listMemberContacts(db, userId, groupId, language)
      : [];
  return { addresses, last: last ?? null, contacts };
}
