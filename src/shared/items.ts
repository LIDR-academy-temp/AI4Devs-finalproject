import { ITEM_STATUSES, type ItemStatus } from "./requests";

// How Lists orders, groups, and filters a list's items (docs/02-UX-DESIGN.md,
// section 2.4), and which actions a user has on an item for its status
// (section 2.5, within BR-19). Pure functions, so screens only render.

/** The parts of an item these rules read; the API's `Item` has all of them. */
export type ItemFacts = {
  id: string;
  status: ItemStatus;
  createdAt: string;
  recipient: { id: string; name: string } | null;
  buyer: { id: string; name: string } | null;
};

function newestFirst(a: ItemFacts, b: ItemFacts): number {
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
  return a.id < b.id ? 1 : a.id > b.id ? -1 : 0;
}

/**
 * Unavailable items first, then the rest newest first; shipped items apart,
 * newest first, for the collapsed section at the end.
 */
export function arrangeItems<T extends ItemFacts>(
  items: readonly T[],
): { open: T[]; shipped: T[] } {
  const open = items
    .filter(({ status }) => status !== "shipped")
    .sort((a, b) => {
      const aFirst = a.status === "unavailable";
      const bFirst = b.status === "unavailable";
      if (aFirst !== bFirst) return aFirst ? -1 : 1;
      return newestFirst(a, b);
    });
  const shipped = items
    .filter(({ status }) => status === "shipped")
    .sort(newestFirst);
  return { open, shipped };
}

/** A person to filter by: a recipient's ID, or `none` for items with no one. */
export type PersonFilter = "all" | "none" | string;

export type StatusFilter = "all" | ItemStatus;

export type Filters = { person: PersonFilter; status: StatusFilter };

export const NO_FILTERS: Filters = { person: "all", status: "all" };

/**
 * The people with items in the list, by name in the page's language, whether
 * some item has no one, and the statuses present in BR-22's order with their
 * counts.
 */
export function filterChoices(items: readonly ItemFacts[], locale: string) {
  const people = new Map<string, string>();
  let hasNoPerson = false;
  const counts = new Map<ItemStatus, number>();
  for (const item of items) {
    if (item.recipient) people.set(item.recipient.id, item.recipient.name);
    else hasNoPerson = true;
    counts.set(item.status, (counts.get(item.status) ?? 0) + 1);
  }
  return {
    people: [...people]
      .map(([id, name]) => ({ id, name }))
      .sort(
        (a, b) =>
          a.name.localeCompare(b.name, locale) || (a.id < b.id ? -1 : 1),
      ),
    hasNoPerson,
    statuses: ITEM_STATUSES.filter((status) => counts.has(status)).map(
      (status) => ({ status, count: counts.get(status)! }),
    ),
  };
}

/** The items matching both the person and the status filter. */
export function applyFilters<T extends ItemFacts>(
  items: readonly T[],
  { person, status }: Filters,
): T[] {
  return items.filter(
    (item) =>
      (person === "all" ||
        (person === "none"
          ? item.recipient === null
          : item.recipient?.id === person)) &&
      (status === "all" || item.status === status),
  );
}

// To buy and My purchases (FR-21; docs/02-UX-DESIGN.md, section 2.4). Their
// items carry the list and group they belong to.

type Named = { id: string; name: string };

/** The parts of a buyer's item these rules read; the API's `BuyerItem` has all of them. */
export type BuyerItemFacts = ItemFacts & { list: Named; group: Named };

/** A person's section on To buy; `person` is null for the "No person" section. */
export type PersonSection<T> = { person: Named | null; items: T[] };

function byName(locale: string) {
  return (a: Named, b: Named) =>
    a.name.localeCompare(b.name, locale) || (a.id < b.id ? -1 : 1);
}

/**
 * One section per recipient, by name in the page's language, then the items
 * with no one. Recipients are told apart by ID, so two groups' "Mom" stay
 * apart. Items in each section are newest first.
 */
export function groupByPerson<T extends ItemFacts>(
  items: readonly T[],
  locale: string,
): PersonSection<T>[] {
  const people = new Map<string, PersonSection<T>>();
  const noPerson: T[] = [];
  for (const item of items) {
    if (!item.recipient) {
      noPerson.push(item);
      continue;
    }
    const section = people.get(item.recipient.id) ?? {
      person: item.recipient,
      items: [],
    };
    section.items.push(item);
    people.set(item.recipient.id, section);
  }
  const sections = [...people.values()].sort((a, b) =>
    byName(locale)(a.person!, b.person!),
  );
  if (noPerson.length > 0) sections.push({ person: null, items: noPerson });
  for (const section of sections) section.items.sort(newestFirst);
  return sections;
}

/** A group or list ID to filter To buy by, or `all`. */
export type ToBuyFilters = { groupId: string; listId: string };

export const NO_TO_BUY_FILTERS: ToBuyFilters = {
  groupId: "all",
  listId: "all",
};

/**
 * The groups to filter by, only when the items come from two or more, and the
 * lists of the items matching the chosen group. A list carries its group's
 * name when those items come from two or more groups.
 */
export function toBuyChoices(
  items: readonly BuyerItemFacts[],
  groupId: string,
  locale: string,
): {
  groups: Named[];
  lists: (Named & { groupName: string | null })[];
} {
  const groups = new Map<string, Named>();
  for (const item of items) groups.set(item.group.id, item.group);

  const lists = new Map<string, { list: Named; group: Named }>();
  const listGroups = new Set<string>();
  for (const item of items) {
    if (groupId !== "all" && item.group.id !== groupId) continue;
    lists.set(item.list.id, { list: item.list, group: item.group });
    listGroups.add(item.group.id);
  }
  const named = listGroups.size > 1;

  return {
    groups: groups.size > 1 ? [...groups.values()].sort(byName(locale)) : [],
    lists: [...lists.values()]
      .sort(
        (a, b) =>
          (named ? byName(locale)(a.group, b.group) : 0) ||
          byName(locale)(a.list, b.list),
      )
      .map(({ list, group }) => ({
        ...list,
        groupName: named ? group.name : null,
      })),
  };
}

/** The items in the chosen group and list. */
export function applyToBuyFilters<T extends BuyerItemFacts>(
  items: readonly T[],
  { groupId, listId }: ToBuyFilters,
): T[] {
  return items.filter(
    (item) =>
      (groupId === "all" || item.group.id === groupId) &&
      (listId === "all" || item.list.id === listId),
  );
}

/**
 * The reserved items, newest first, then the purchased items in one entry per
 * group, by group name, each newest first (BR-28 ships one group at a time).
 */
export function arrangePurchases<T extends BuyerItemFacts>(
  items: readonly T[],
  locale: string,
): { reserved: T[]; purchasedByGroup: { group: Named; items: T[] }[] } {
  const reserved = items
    .filter(({ status }) => status === "reserved")
    .sort(newestFirst);
  const groups = new Map<string, { group: Named; items: T[] }>();
  for (const item of items) {
    if (item.status !== "purchased") continue;
    const entry = groups.get(item.group.id) ?? { group: item.group, items: [] };
    entry.items.push(item);
    groups.set(item.group.id, entry);
  }
  const purchasedByGroup = [...groups.values()].sort((a, b) =>
    byName(locale)(a.group, b.group),
  );
  for (const entry of purchasedByGroup) entry.items.sort(newestFirst);
  return { reserved, purchasedByGroup };
}

export type ItemAction =
  | "reserve"
  | "edit"
  | "delete"
  | "purchase"
  | "release"
  | "unavailable"
  | "ship";

export type Viewer = { userId: string; isMember: boolean };

/**
 * The item page's main button, its ⋯ menu, and its secondary actions. The
 * item's own buyer marks it as purchased, releases it, or says they couldn't
 * buy it (FR-26), and a member who reserved it can still edit it (BR-19), with
 * no mode switch (FR-08). The buyer of a purchased item marks it as shipped
 * (FR-29); a shipped item shows its shipping block instead of actions (FR-30).
 * An unavailable item waits for a member; Undo comes in milestone 2 (BR-24).
 */
export function itemActions(
  item: Pick<ItemFacts, "status" | "buyer">,
  viewer: Viewer,
): {
  main: ItemAction | null;
  menu: ItemAction[];
  secondary: ItemAction[];
} {
  const none = { main: null, menu: [], secondary: [] };
  switch (item.status) {
    case "pending":
      return {
        main: "reserve",
        menu: viewer.isMember ? ["edit", "delete"] : [],
        secondary: [],
      };
    case "reserved":
      if (item.buyer?.id === viewer.userId) {
        return {
          main: "purchase",
          menu: viewer.isMember ? ["edit"] : [],
          secondary: ["release", "unavailable"],
        };
      }
      if (!viewer.isMember) return none;
      return { main: null, menu: ["edit"], secondary: [] };
    case "unavailable":
      if (!viewer.isMember) return none;
      return { main: "edit", menu: ["delete"], secondary: [] };
    case "purchased":
      return item.buyer?.id === viewer.userId
        ? { main: "ship", menu: [], secondary: [] }
        : none;
    case "shipped":
      return none;
  }
}

/** Whether a member can still edit the item (BR-19). */
export function canEdit(status: ItemStatus): boolean {
  return (
    status === "pending" || status === "reserved" || status === "unavailable"
  );
}

/**
 * What a timeline entry says happened (FR-32, BR-26): the item was added, it
 * changed to a status, or an undo returned it to one.
 */
export type TimelineLabel =
  | { kind: "added" }
  | { kind: "status"; status: ItemStatus }
  | { kind: "undo"; status: ItemStatus };

export function timelineLabel(entry: {
  fromStatus: ItemStatus | null;
  toStatus: ItemStatus;
  isUndo: boolean;
}): TimelineLabel {
  if (entry.fromStatus === null) return { kind: "added" };
  return { kind: entry.isUndo ? "undo" : "status", status: entry.toStatus };
}
