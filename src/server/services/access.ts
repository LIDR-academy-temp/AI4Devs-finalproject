import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";

import type { Database } from "../db/client";
import { items, lists, memberships } from "../db/schema";
import { ForbiddenError, NotAvailableError } from "./errors";

// The membership check every service runs before it reads or changes a group's
// data (BR-12). Services that own lists, items, and other resources find the
// owning group in their own query, then call this.

export type MembershipType = "member" | "buyer";

export type GroupAccess = {
  groupId: string;
  userId: string;
  type: MembershipType;
};

const uuid = z.uuid();

/**
 * The user's active membership in the group, or NotAvailableError when the
 * group doesn't exist, the user isn't in it, or the ID isn't a UUID. All three
 * look the same, so a request reveals nothing about other groups (BR-13).
 */
export async function resolveGroupAccess(
  db: Database,
  userId: string,
  groupId: string,
): Promise<GroupAccess> {
  if (!uuid.safeParse(groupId).success) throw new NotAvailableError();

  const [membership] = await db
    .select({ type: memberships.type })
    .from(memberships)
    .where(
      and(
        eq(memberships.groupId, groupId),
        eq(memberships.userId, userId),
        eq(memberships.status, "active"),
      ),
    )
    .limit(1);

  if (!membership) throw new NotAvailableError();
  return { groupId, userId, type: membership.type };
}

/**
 * Like resolveGroupAccess, for actions only members can take. A buyer of the
 * group gets ForbiddenError: they can see the data, but not take the action.
 */
export async function requireMemberAccess(
  db: Database,
  userId: string,
  groupId: string,
): Promise<GroupAccess> {
  const access = await resolveGroupAccess(db, userId, groupId);
  if (access.type !== "member") throw new ForbiddenError();
  return access;
}

/**
 * Access through an active membership, or, after it ended, the access BR-11
 * leaves a buyer to what they purchased (`former`).
 */
export type AccessWithFormer =
  | (GroupAccess & { former: false })
  | { groupId: string; userId: string; former: true };

/**
 * Who may ship in a group: an active member or buyer, or, after their
 * membership ended, a user who still has items they purchased there, in a
 * list that isn't archived, until they ship them (BR-11; design decision 4 of
 * the T-16 change). Anyone else gets NotAvailableError (BR-13).
 */
export type ShippingAccess = AccessWithFormer;

export async function resolveShippingAccess(
  db: Database,
  userId: string,
  groupId: string,
): Promise<ShippingAccess> {
  try {
    return {
      ...(await resolveGroupAccess(db, userId, groupId)),
      former: false,
    };
  } catch (error) {
    if (!(error instanceof NotAvailableError)) throw error;
  }
  const [purchase] = await db
    .select({ id: items.id })
    .from(items)
    .innerJoin(lists, eq(lists.id, items.listId))
    .where(
      and(
        eq(lists.groupId, groupId),
        isNull(lists.archivedAt),
        eq(items.buyerId, userId),
        eq(items.status, "purchased"),
      ),
    )
    .limit(1);
  if (!purchase) throw new NotAvailableError();
  return { groupId, userId, former: true };
}

/**
 * Who may read one item: an active member or buyer of its group, or, after
 * their membership ended, the item's own buyer while it is purchased (BR-11;
 * design decision 1 of the T-40 change). The check is on the item, so it never
 * opens the rest of the group. Anyone else gets NotAvailableError (BR-13).
 */
export type ItemAccess = AccessWithFormer;

export async function resolveItemAccess(
  db: Database,
  userId: string,
  item: { groupId: string; status: string; buyerId: string | null },
): Promise<ItemAccess> {
  try {
    return {
      ...(await resolveGroupAccess(db, userId, item.groupId)),
      former: false,
    };
  } catch (error) {
    if (!(error instanceof NotAvailableError)) throw error;
  }
  if (item.status !== "purchased" || item.buyerId !== userId) {
    throw new NotAvailableError();
  }
  return { groupId: item.groupId, userId, former: true };
}
