import { asc, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { sortByName } from "../../shared/names";
import type { Clock } from "../clock";
import type { Database } from "../db/client";
import { recipientDetails, recipients } from "../db/schema";
import { requireMemberAccess } from "./access";
import { NotAvailableError } from "./errors";

// The people a group buys for, with their free-form details and notes (FR-09,
// FR-10). Only members browse and manage them (BR-12); buyers see a
// recipient's details only inside items, through getItem (FR-22).

export type RecipientDetail = { name: string; value: string };

export type RecipientView = {
  id: string;
  name: string;
  notes: string | null;
  details: RecipientDetail[];
};

export type CreateRecipientInput = {
  name: string;
  notes?: string | null;
  details?: RecipientDetail[];
};

export type UpdateRecipientInput = {
  name?: string;
  notes?: string | null;
  /** The complete list, in order; left out, the details stay as they are. */
  details?: RecipientDetail[];
};

type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

/** The database, or a transaction on it. */
type Reader = Database | Transaction;

const uuid = z.uuid();

/** Each recipient's details, in their order, for the given recipients. */
async function detailsOf(
  db: Reader,
  recipientIds: readonly string[],
): Promise<Map<string, RecipientDetail[]>> {
  const byRecipient = new Map<string, RecipientDetail[]>(
    recipientIds.map((id) => [id, []]),
  );
  if (recipientIds.length === 0) return byRecipient;
  const rows = await db
    .select({
      recipientId: recipientDetails.recipientId,
      name: recipientDetails.name,
      value: recipientDetails.value,
    })
    .from(recipientDetails)
    .where(inArray(recipientDetails.recipientId, [...recipientIds]))
    .orderBy(asc(recipientDetails.position), asc(recipientDetails.id));
  for (const { recipientId, name, value } of rows) {
    byRecipient.get(recipientId)?.push({ name, value });
  }
  return byRecipient;
}

/** Writes the details in the order given, as positions from 0. */
async function insertDetails(
  tx: Transaction,
  recipientId: string,
  details: readonly RecipientDetail[],
) {
  if (details.length === 0) return;
  await tx.insert(recipientDetails).values(
    details.map((detail, position) => ({
      recipientId,
      name: detail.name,
      value: detail.value,
      position,
    })),
  );
}

/**
 * One recipient with their notes and details, or null when the ID is
 * malformed or the recipient doesn't exist. No access check: callers make it.
 */
export async function readRecipient(
  db: Reader,
  recipientId: string,
): Promise<(RecipientView & { groupId: string }) | null> {
  if (!uuid.safeParse(recipientId).success) return null;
  const [recipient] = await db
    .select({
      id: recipients.id,
      groupId: recipients.groupId,
      name: recipients.name,
      notes: recipients.notes,
    })
    .from(recipients)
    .where(eq(recipients.id, recipientId));
  if (!recipient) return null;
  const details = await detailsOf(db, [recipient.id]);
  return { ...recipient, details: details.get(recipient.id) ?? [] };
}

function toView({ id, name, notes, details }: RecipientView): RecipientView {
  return { id, name, notes, details };
}

/** The recipient, for a member of their group (BR-12, BR-13). */
async function requireRecipient(
  db: Database,
  userId: string,
  recipientId: string,
) {
  const recipient = await readRecipient(db, recipientId);
  if (!recipient) throw new NotAvailableError();
  await requireMemberAccess(db, userId, recipient.groupId);
  return recipient;
}

/** The group's recipients by name, each with their notes and details (FR-09). */
export async function listRecipients(
  db: Database,
  userId: string,
  groupId: string,
): Promise<RecipientView[]> {
  await requireMemberAccess(db, userId, groupId);
  const rows = await db
    .select({
      id: recipients.id,
      name: recipients.name,
      notes: recipients.notes,
    })
    .from(recipients)
    .where(eq(recipients.groupId, groupId));
  const details = await detailsOf(
    db,
    rows.map(({ id }) => id),
  );
  return sortByName(rows).map((row) => ({
    ...row,
    details: details.get(row.id) ?? [],
  }));
}

/** One recipient, for a member of their group. */
export async function getRecipient(
  db: Database,
  userId: string,
  recipientId: string,
): Promise<RecipientView> {
  return toView(await requireRecipient(db, userId, recipientId));
}

/** The recipient as a transaction sees it, after writing it. */
async function readWritten(tx: Transaction, recipientId: string) {
  const recipient = await readRecipient(tx, recipientId);
  if (!recipient) throw new Error("The written recipient can't be read.");
  return toView(recipient);
}

/** Creates a recipient in the group, for a member (FR-09, FR-10). */
export async function createRecipient(
  db: Database,
  clock: Clock,
  userId: string,
  groupId: string,
  input: CreateRecipientInput,
): Promise<RecipientView> {
  await requireMemberAccess(db, userId, groupId);
  const now = clock();
  return db.transaction(async (tx) => {
    const [recipient] = await tx
      .insert(recipients)
      .values({
        groupId,
        name: input.name,
        notes: input.notes ?? null,
        createdAt: now,
        updatedAt: now,
      })
      .returning({ id: recipients.id });
    if (!recipient) throw new Error("The recipient insert returned no row.");
    await insertDetails(tx, recipient.id, input.details ?? []);
    return readWritten(tx, recipient.id);
  });
}

/**
 * Edits a recipient for a member. Details, when sent, replace the whole list
 * in the order sent (design decision 2); recipients have no version, so the
 * last save wins. The update of the recipient's row comes first: it locks the
 * row until the transaction ends, so a simultaneous edit waits, then replaces
 * this one's details instead of adding to them.
 */
export async function updateRecipient(
  db: Database,
  clock: Clock,
  userId: string,
  recipientId: string,
  input: UpdateRecipientInput,
): Promise<RecipientView> {
  await requireRecipient(db, userId, recipientId);
  return db.transaction(async (tx) => {
    await tx
      .update(recipients)
      .set({
        ...(input.name !== undefined && { name: input.name }),
        ...(input.notes !== undefined && { notes: input.notes }),
        updatedAt: clock(),
      })
      .where(eq(recipients.id, recipientId));
    if (input.details !== undefined) {
      await tx
        .delete(recipientDetails)
        .where(eq(recipientDetails.recipientId, recipientId));
      await insertDetails(tx, recipientId, input.details);
    }
    return readWritten(tx, recipientId);
  });
}
