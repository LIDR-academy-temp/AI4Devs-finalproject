import { describe, expect, it } from "vitest";

import {
  applyFilters,
  applyToBuyFilters,
  arrangeItems,
  arrangePurchases,
  type BuyerItemFacts,
  filterChoices,
  groupByPerson,
  type ItemFacts,
  itemActions,
  timelineLabel,
  toBuyChoices,
} from "../../src/shared/items";
import type { ItemStatus } from "../../src/shared/requests";

// Lists' order and filters, To buy's sections and filters, My purchases'
// sections (docs/02-UX-DESIGN.md, section 2.4), and the item page's actions
// (section 2.5, BR-19).

const ana = { id: "user-ana", name: "Ana" };
const juan = { id: "user-juan", name: "Juan" };
const anthony = { id: "person-anthony", name: "Anthony" };
const grandma = { id: "person-grandma", name: "Abuela" };

function item(
  id: string,
  status: ItemStatus,
  day: number,
  extra: Partial<ItemFacts> = {},
): ItemFacts {
  return {
    id,
    status,
    createdAt: `2026-11-${String(day).padStart(2, "0")}T10:00:00.000Z`,
    recipient: null,
    buyer: null,
    ...extra,
  };
}

describe("arrangeItems", () => {
  it("T-10 the order of items", () => {
    const items = [
      item("pending-old", "pending", 1),
      item("shipped-old", "shipped", 2),
      item("unavailable-old", "unavailable", 3),
      item("reserved", "reserved", 4),
      item("purchased", "purchased", 5),
      item("unavailable-new", "unavailable", 6),
      item("shipped-new", "shipped", 7),
      item("pending-new", "pending", 8),
      // Same time as pending-new: the ID decides, so the order is stable.
      item("pending-tie", "pending", 8),
    ];

    const { open, shipped } = arrangeItems(items);

    expect(open.map(({ id }) => id)).toEqual([
      "unavailable-new",
      "unavailable-old",
      "pending-tie",
      "pending-new",
      "purchased",
      "reserved",
      "pending-old",
    ]);
    expect(shipped.map(({ id }) => id)).toEqual(["shipped-new", "shipped-old"]);
    expect(arrangeItems([...items].reverse())).toEqual({ open, shipped });
  });
});

describe("filterChoices", () => {
  const items = [
    item("a", "pending", 1, { recipient: anthony }),
    item("b", "reserved", 2, { recipient: grandma, buyer: juan }),
    item("c", "pending", 3, { recipient: anthony }),
    item("d", "pending", 4),
  ];

  it("T-10 the filter choices come from the list", () => {
    expect(filterChoices(items, "es")).toEqual({
      people: [grandma, anthony],
      hasNoPerson: true,
      statuses: [
        { status: "pending", count: 3 },
        { status: "reserved", count: 1 },
      ],
    });
    expect(filterChoices(items.slice(0, 3), "es").hasNoPerson).toBe(false);
  });

  it("T-10 both filters apply together", () => {
    const ids = (filters: Parameters<typeof applyFilters>[1]) =>
      applyFilters(items, filters).map(({ id }) => id);

    expect(ids({ person: "all", status: "all" })).toEqual(["a", "b", "c", "d"]);
    expect(ids({ person: anthony.id, status: "all" })).toEqual(["a", "c"]);
    expect(ids({ person: "none", status: "all" })).toEqual(["d"]);
    expect(ids({ person: "all", status: "reserved" })).toEqual(["b"]);
    expect(ids({ person: grandma.id, status: "pending" })).toEqual([]);
  });
});

describe("itemActions", () => {
  const member = { userId: ana.id, isMember: true };
  const buyer = { userId: juan.id, isMember: false };
  const reservedByJuan = { status: "reserved", buyer: juan } as const;

  it("BR-19 which actions each status allows", () => {
    expect(itemActions({ status: "pending", buyer: null }, member)).toEqual({
      main: "reserve",
      menu: ["edit", "delete"],
      secondary: [],
    });
    expect(itemActions(reservedByJuan, member)).toEqual({
      main: null,
      menu: ["edit"],
      secondary: [],
    });
    expect(itemActions({ status: "unavailable", buyer: juan }, member)).toEqual(
      { main: "edit", menu: ["delete"], secondary: [] },
    );
    for (const status of ["purchased", "shipped"] as const) {
      expect(itemActions({ status, buyer: juan }, member)).toEqual({
        main: null,
        menu: [],
        secondary: [],
      });
    }

    // A buyer reserves pending items, and never gets Edit or Delete.
    expect(itemActions({ status: "pending", buyer: null }, buyer)).toEqual({
      main: "reserve",
      menu: [],
      secondary: [],
    });
    for (const status of [
      "reserved",
      "purchased",
      "shipped",
      "unavailable",
    ] as const) {
      expect(itemActions({ status, buyer: ana }, buyer)).toEqual({
        main: null,
        menu: [],
        secondary: [],
      });
    }
  });

  it("BR-19 which actions the item's buyer has", () => {
    // The item's buyer marks it as purchased, releases it, or says they
    // couldn't buy it (FR-26).
    expect(itemActions(reservedByJuan, buyer)).toEqual({
      main: "purchase",
      menu: [],
      secondary: ["release", "unavailable"],
    });
    // A member who reserved it also keeps Edit (BR-19), with no mode switch.
    expect(
      itemActions(reservedByJuan, { userId: juan.id, isMember: true }),
    ).toEqual({
      main: "purchase",
      menu: ["edit"],
      secondary: ["release", "unavailable"],
    });
    // Someone else's reservation gives no buyer actions (BR-14).
    expect(
      itemActions(reservedByJuan, { userId: "user-luis", isMember: false }),
    ).toEqual({ main: null, menu: [], secondary: [] });
    expect(itemActions(reservedByJuan, member)).toEqual({
      main: null,
      menu: ["edit"],
      secondary: [],
    });
    // Once purchased, the buyer's next step is I shipped it (FR-29).
    expect(itemActions({ status: "purchased", buyer: juan }, buyer)).toEqual({
      main: "ship",
      menu: [],
      secondary: [],
    });
    // The item the buyer couldn't buy waits for a member: the buyer has no
    // actions until Undo (BR-24), and a member who was its buyer decides
    // like any member.
    const unavailableByJuan = { status: "unavailable", buyer: juan } as const;
    expect(itemActions(unavailableByJuan, buyer)).toEqual({
      main: null,
      menu: [],
      secondary: [],
    });
    expect(
      itemActions(unavailableByJuan, { userId: juan.id, isMember: true }),
    ).toEqual({ main: "edit", menu: ["delete"], secondary: [] });
  });
});

describe("itemActions for purchased and shipped items", () => {
  it("BR-22 which actions a purchased or shipped item has", () => {
    const juan = { id: "user-juan", name: "Juan" };
    const none = { main: null, menu: [], secondary: [] };
    const ship = { main: "ship", menu: [], secondary: [] };
    const purchasedByJuan = { status: "purchased", buyer: juan } as const;
    const shippedByJuan = { status: "shipped", buyer: juan } as const;
    // The buyer's own purchased item, as a buyer and as a member.
    expect(
      itemActions(purchasedByJuan, { userId: juan.id, isMember: false }),
    ).toEqual(ship);
    expect(
      itemActions(purchasedByJuan, { userId: juan.id, isMember: true }),
    ).toEqual(ship);
    // Someone else's purchased item, for a buyer and for a member.
    expect(
      itemActions(purchasedByJuan, { userId: "user-luis", isMember: false }),
    ).toEqual(none);
    expect(
      itemActions(purchasedByJuan, { userId: "user-ana", isMember: true }),
    ).toEqual(none);
    // A shipped item has no actions for anyone, its buyer included, until
    // Edit shipment and Undo in milestone 2.
    for (const viewer of [
      { userId: juan.id, isMember: false },
      { userId: juan.id, isMember: true },
      { userId: "user-ana", isMember: true },
      { userId: "user-luis", isMember: false },
    ]) {
      expect(itemActions(shippedByJuan, viewer)).toEqual(none);
    }
  });
});

describe("timelineLabel", () => {
  it("FR-32 timeline entries are labeled for each kind of change", () => {
    expect(
      timelineLabel({ fromStatus: null, toStatus: "pending", isUndo: false }),
    ).toEqual({ kind: "added" });
    const statuses: ItemStatus[] = [
      "pending",
      "reserved",
      "purchased",
      "shipped",
      "unavailable",
    ];
    for (const status of statuses) {
      expect(
        timelineLabel({
          fromStatus: "reserved",
          toStatus: status,
          isUndo: false,
        }),
      ).toEqual({ kind: "status", status });
    }
    expect(
      timelineLabel({
        fromStatus: "purchased",
        toStatus: "reserved",
        isUndo: true,
      }),
    ).toEqual({ kind: "undo", status: "reserved" });
  });
});

const garcia = { id: "group-garcia", name: "García" };
const perez = { id: "group-perez", name: "Pérez" };
const birthday = { id: "list-birthday", name: "Birthday" };
const medicine = { id: "list-medicine", name: "Medicine" };
const errands = { id: "list-errands", name: "Errands" };

function buyerItem(
  id: string,
  day: number,
  list: { id: string; name: string },
  group: { id: string; name: string },
  extra: Partial<BuyerItemFacts> = {},
): BuyerItemFacts {
  return { ...item(id, "pending", day), list, group, ...extra };
}

describe("groupByPerson", () => {
  it("FR-21 items grouped by person, with No person last", () => {
    const otherMom = { id: "person-mom-2", name: "Mom" };
    const mom = { id: "person-mom-1", name: "Mom" };
    const items = [
      buyerItem("no-one", 1, medicine, garcia),
      buyerItem("anthony-old", 2, birthday, garcia, { recipient: anthony }),
      buyerItem("abuela", 3, medicine, garcia, { recipient: grandma }),
      buyerItem("anthony-new", 4, birthday, garcia, { recipient: anthony }),
      buyerItem("mom-perez", 5, errands, perez, { recipient: otherMom }),
      buyerItem("mom-garcia", 6, medicine, garcia, { recipient: mom }),
      buyerItem("no-one-new", 7, errands, perez),
    ];

    const sections = groupByPerson(items, "es");

    expect(
      sections.map(({ person, items }) => [
        person?.id ?? null,
        items.map(({ id }) => id),
      ]),
    ).toEqual([
      ["person-grandma", ["abuela"]],
      ["person-anthony", ["anthony-new", "anthony-old"]],
      // Two people with the same name stay apart, ordered by ID.
      ["person-mom-1", ["mom-garcia"]],
      ["person-mom-2", ["mom-perez"]],
      [null, ["no-one-new", "no-one"]],
    ]);
  });

  it("FR-21 no No person section when every item has someone", () => {
    const sections = groupByPerson(
      [buyerItem("a", 1, birthday, garcia, { recipient: anthony })],
      "es",
    );
    expect(sections.map(({ person }) => person?.id)).toEqual([
      "person-anthony",
    ]);
  });
});

describe("toBuyChoices", () => {
  const items = [
    buyerItem("a", 1, birthday, garcia),
    buyerItem("b", 2, medicine, garcia),
    buyerItem("c", 3, errands, perez),
  ];

  it("FR-21 the group and list choices", () => {
    // Two groups: both are offered, and the lists name their group.
    expect(toBuyChoices(items, "all", "es")).toEqual({
      groups: [garcia, perez],
      lists: [
        { ...birthday, groupName: "García" },
        { ...medicine, groupName: "García" },
        { ...errands, groupName: "Pérez" },
      ],
    });
    // One group chosen: only its lists, without the group's name.
    expect(toBuyChoices(items, garcia.id, "es").lists).toEqual([
      { ...birthday, groupName: null },
      { ...medicine, groupName: null },
    ]);
  });

  it("FR-21 one group offers no group filter", () => {
    expect(toBuyChoices(items.slice(0, 2), "all", "es")).toEqual({
      groups: [],
      lists: [
        { ...birthday, groupName: null },
        { ...medicine, groupName: null },
      ],
    });
  });

  it("FR-21 the group and list filters apply together", () => {
    const ids = (filters: { groupId: string; listId: string }) =>
      applyToBuyFilters(items, filters).map(({ id }) => id);
    expect(ids({ groupId: "all", listId: "all" })).toEqual(["a", "b", "c"]);
    expect(ids({ groupId: perez.id, listId: "all" })).toEqual(["c"]);
    expect(ids({ groupId: garcia.id, listId: medicine.id })).toEqual(["b"]);
    expect(ids({ groupId: perez.id, listId: medicine.id })).toEqual([]);
  });
});

describe("arrangePurchases", () => {
  it("FR-21 reserved items, then purchased items by group", () => {
    const items = [
      buyerItem("reserved-old", 1, birthday, garcia, { status: "reserved" }),
      buyerItem("perez-bought", 2, errands, perez, { status: "purchased" }),
      buyerItem("garcia-old", 3, medicine, garcia, { status: "purchased" }),
      buyerItem("reserved-new", 4, errands, perez, { status: "reserved" }),
      buyerItem("garcia-new", 5, birthday, garcia, { status: "purchased" }),
    ];

    const { reserved, purchasedByGroup } = arrangePurchases(items, "es");

    expect(reserved.map(({ id }) => id)).toEqual([
      "reserved-new",
      "reserved-old",
    ]);
    expect(
      purchasedByGroup.map(({ group, items }) => [
        group.id,
        items.map(({ id }) => id),
      ]),
    ).toEqual([
      ["group-garcia", ["garcia-new", "garcia-old"]],
      ["group-perez", ["perez-bought"]],
    ]);
  });
});
