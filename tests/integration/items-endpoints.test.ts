import { randomUUID } from "node:crypto";

import { asc, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { seedIds } from "../../scripts/seed-data";
import { postList } from "../../src/app/api/v1/groups/[groupId]/lists/definitions";
import { postShipment } from "../../src/app/api/v1/groups/[groupId]/shipments/definitions";
import {
  deleteItemById,
  getItemById,
  patchItem,
} from "../../src/app/api/v1/items/[itemId]/definitions";
import {
  getListItems,
  postListItem,
} from "../../src/app/api/v1/lists/[listId]/items/definitions";
import { postPurchase } from "../../src/app/api/v1/items/[itemId]/purchase/definitions";
import {
  deleteReservation,
  postReservation,
} from "../../src/app/api/v1/items/[itemId]/reservation/definitions";
import { postUnavailable } from "../../src/app/api/v1/items/[itemId]/unavailable/definitions";
import { getPurchases } from "../../src/app/api/v1/me/purchases/definitions";
import { getToBuy } from "../../src/app/api/v1/me/to-buy/definitions";
import type { Clock } from "../../src/server/clock";
import { items, memberships, statusHistory } from "../../src/server/db/schema";
import type { SessionUser } from "../../src/server/http/session";
import { createRouteHandler } from "../../src/server/http/route";
import {
  buyerItemCollectionSchema,
  itemCollectionSchema,
  itemSchema,
  itemWithDetailsSchema,
} from "../../src/server/http/schemas";
import {
  createGroup,
  createItem,
  createList,
  createMembership,
  createRecipient,
  createRecipientWithDetails,
  createStatusHistory,
  createUser,
} from "../support/factories";
import {
  apiRequest,
  createTestDatabase,
  expectMatchesSchema,
  routeParams,
  type SeedSessionUser,
  testDependencies,
} from "../support/routes";

// The list and item endpoints (docs/05-API.md, sections 2 and 3), against the
// seed (docs/04-DATA-MODEL.md, section 3).

const { pool, db } = createTestDatabase();
afterAll(() => pool.end());

// Each reading moves a minute ahead, so the limit for any request (120 per
// minute) never adds up across the tests in this file.
let now = new Date("2026-11-10T12:00:00Z").getTime();
const clock: Clock = () => new Date((now += 61_000));
const dependencies = testDependencies({ db, clock });

const handlers = {
  listItems: createRouteHandler(getListItems, dependencies),
  createItem: createRouteHandler(postListItem, dependencies),
  getItem: createRouteHandler(getItemById, dependencies),
  updateItem: createRouteHandler(patchItem, dependencies),
  deleteItem: createRouteHandler(deleteItemById, dependencies),
  createList: createRouteHandler(postList, dependencies),
  toBuy: createRouteHandler(getToBuy, dependencies),
  purchases: createRouteHandler(getPurchases, dependencies),
  reserve: createRouteHandler(postReservation, dependencies),
  purchase: createRouteHandler(postPurchase, dependencies),
  release: createRouteHandler(deleteReservation, dependencies),
  unavailable: createRouteHandler(postUnavailable, dependencies),
  ship: createRouteHandler(postShipment, dependencies),
};

const { users, groups, lists, recipients } = seedIds;
const seedItems = seedIds.items;

type ItemBody = ReturnType<typeof itemSchema.parse>;

function getListItemsAs(
  as: SeedSessionUser,
  listId: string,
  query: Record<string, string> = {},
) {
  const search = new URLSearchParams(query).toString();
  return handlers.listItems(
    apiRequest(`/lists/${listId}/items${search ? `?${search}` : ""}`, { as }),
    routeParams({ listId }),
  );
}

function createItemAs(as: SeedSessionUser, listId: string, body: unknown) {
  return handlers.createItem(
    apiRequest(`/lists/${listId}/items`, { as, method: "POST", body }),
    routeParams({ listId }),
  );
}

function getItemAs(as: SeedSessionUser, itemId: string) {
  return handlers.getItem(
    apiRequest(`/items/${itemId}`, { as }),
    routeParams({ itemId }),
  );
}

function updateItemAs(as: SeedSessionUser, itemId: string, body: unknown) {
  return handlers.updateItem(
    apiRequest(`/items/${itemId}`, { as, method: "PATCH", body }),
    routeParams({ itemId }),
  );
}

function deleteItemAs(as: SeedSessionUser, itemId: string) {
  return handlers.deleteItem(
    apiRequest(`/items/${itemId}`, { as, method: "DELETE" }),
    routeParams({ itemId }),
  );
}

async function itemRow(itemId: string) {
  const [row] = await db.select().from(items).where(eq(items.id, itemId));
  return row;
}

async function historyOf(itemId: string) {
  return db
    .select()
    .from(statusHistory)
    .where(eq(statusHistory.itemId, itemId))
    .orderBy(asc(statusHistory.createdAt));
}

async function itemCount() {
  return (await db.select({ id: items.id }).from(items)).length;
}

async function errorOf(response: Response) {
  return (await response.json()).error as {
    code: string;
    fields?: Record<string, string>;
  };
}

/** A pending item in the birthday list, for tests that change it. */
async function pendingItem(values: Partial<typeof items.$inferInsert> = {}) {
  return createItem(db, {
    listId: lists.birthday,
    addedBy: users.ana,
    ...values,
  });
}

// A group no seed user belongs to, with a list and an item.
const third = { listId: "", itemId: "" };

beforeAll(async () => {
  const owner = await createUser(db, { name: "Third Owner" });
  const group = await createGroup(db, { ownerId: owner.id });
  await createMembership(db, { groupId: group.id, userId: owner.id });
  const list = await createList(db, { groupId: group.id });
  const item = await createItem(db, { listId: list.id, addedBy: owner.id });
  third.listId = list.id;
  third.itemId = item.id;
});

describe("POST /lists/{listId}/items", () => {
  it("AC-38 a member types only a name and saves", async () => {
    const response = await createItemAs("ana", lists.birthday, {
      name: "Crayons",
    });

    expect(response.status).toBe(201);
    const body = await response.json();
    expectMatchesSchema(itemSchema, body);
    expect(body).toMatchObject({
      listId: lists.birthday,
      name: "Crayons",
      status: "pending",
      quantity: 1,
      recipient: null,
      url: null,
      notes: null,
      buyer: null,
      linkStatus: "none",
      updatedAfterReservation: false,
      version: 1,
    });
  });

  it("FR-13 a member creates an item with every field", async () => {
    const response = await createItemAs("rosa", lists.birthday, {
      name: "Sports shoes",
      recipientId: recipients.anthony,
      url: "https://store.example.com/shoes/123",
      quantity: 2,
      notes: "In white, no laces",
    });

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      name: "Sports shoes",
      recipient: { id: recipients.anthony, name: "Anthony" },
      url: "https://store.example.com/shoes/123",
      quantity: 2,
      notes: "In white, no laces",
    });
  });

  it("FR-13 a recipient from another group is refused", async () => {
    const otherGroupsRecipient = await createRecipient(db, {
      groupId: groups.perez,
    });
    const before = await itemCount();

    for (const recipientId of [otherGroupsRecipient.id, randomUUID()]) {
      const response = await createItemAs("ana", lists.birthday, {
        name: "Gift",
        recipientId,
      });

      expect(response.status).toBe(422);
      expect((await errorOf(response)).fields).toEqual({
        recipientId: "invalid",
      });
    }
    expect(await itemCount()).toBe(before);
  });

  it("BR-26 creating an item records its creation", async () => {
    const response = await createItemAs("rosa", lists.medicine, {
      name: "Aspirin",
    });
    const body: ItemBody = await response.json();

    expect(await historyOf(body.id)).toEqual([
      expect.objectContaining({
        fromStatus: null,
        toStatus: "pending",
        isUndo: false,
        authorId: users.rosa,
        createdAt: new Date(body.createdAt),
      }),
    ]);
  });

  it("AC-40 a member saves with an empty name", async () => {
    const before = await itemCount();

    for (const body of [{ name: "" }, { name: "   " }, {}]) {
      const response = await createItemAs("ana", lists.birthday, body);

      expect(response.status).toBe(422);
      expect((await errorOf(response)).fields).toEqual({ name: "required" });
    }
    expect(await itemCount()).toBe(before);
  });

  it("AC-41 a name longer than 100 characters, or a quantity of 0 or 100, is refused", async () => {
    const before = await itemCount();
    const cases = [
      [{ name: "x".repeat(101) }, { name: "too_long" }],
      [{ name: "Socks", quantity: 0 }, { quantity: "too_small" }],
      [{ name: "Socks", quantity: 100 }, { quantity: "too_big" }],
    ] as const;

    for (const [body, fields] of cases) {
      const response = await createItemAs("ana", lists.birthday, body);

      expect(response.status).toBe(422);
      expect((await errorOf(response)).fields).toEqual(fields);
    }
    expect(await itemCount()).toBe(before);
  });

  it("AC-45 a link that isn't an http or https URL is refused", async () => {
    const before = await itemCount();

    for (const url of ["not a link", "ftp://store.example.com/x", "store"]) {
      const response = await createItemAs("ana", lists.birthday, {
        name: "Shoes",
        url,
      });

      expect(response.status).toBe(422);
      expect((await errorOf(response)).fields).toEqual({ url: "invalid" });
    }
    expect(await itemCount()).toBe(before);
  });

  it("BR-12 a buyer can't create an item", async () => {
    const before = await itemCount();

    const response = await createItemAs("juan", lists.birthday, {
      name: "Buyer's idea",
    });

    expect(response.status).toBe(403);
    expect(await itemCount()).toBe(before);
  });
});

describe("GET /lists/{listId}/items and GET /items/{itemId}", () => {
  it("BR-12 a buyer reads a list's items and an item", async () => {
    const listResponse = await getListItemsAs("juan", lists.birthday);

    expect(listResponse.status).toBe(200);
    const list = await listResponse.json();
    expectMatchesSchema(itemCollectionSchema, list);
    expect((list.items as ItemBody[]).map((item) => item.id)).toContain(
      seedItems.reservedByJuan,
    );

    const itemResponse = await getItemAs("juan", seedItems.reservedByJuan);

    expect(itemResponse.status).toBe(200);
    const item = await itemResponse.json();
    expectMatchesSchema(itemWithDetailsSchema, item);
    expect(item).toMatchObject({
      status: "reserved",
      recipient: { id: recipients.anthony, name: "Anthony" },
      buyer: { id: users.juan, name: "Juan" },
      notes: "Size 4, blue if possible",
    });
  });

  it("FR-22 a buyer reads an item with its recipient's details", async () => {
    const response = await getItemAs("juan", seedItems.reservedByJuan);

    expect(response.status).toBe(200);
    const item = await response.json();
    expectMatchesSchema(itemWithDetailsSchema, item);
    expect(item.recipient).toEqual({
      id: recipients.anthony,
      name: "Anthony",
      notes: null,
      details: [
        { name: "Shoe", value: "4" },
        { name: "Shirt", value: "M" },
      ],
    });
  });

  it("BR-12 item collections carry no recipient details", async () => {
    const listResponse = await getListItemsAs("juan", lists.birthday);
    const toBuyResponse = await handlers.toBuy(
      apiRequest("/me/to-buy", { as: "juan" }),
    );

    expect(listResponse.status).toBe(200);
    expect(toBuyResponse.status).toBe(200);
    const list = await listResponse.json();
    const toBuy = await toBuyResponse.json();
    expectMatchesSchema(itemCollectionSchema, list);
    expectMatchesSchema(buyerItemCollectionSchema, toBuy);
    const recipientsOf = (body: { items: ItemBody[] }) =>
      body.items.flatMap((item) => (item.recipient ? [item.recipient] : []));
    const all = [...recipientsOf(list), ...recipientsOf(toBuy)];
    expect(all.length).toBeGreaterThan(0);
    for (const recipient of all) {
      expect(Object.keys(recipient).sort()).toEqual(["id", "name"]);
    }
  });

  it("FR-22 an item with no recipient", async () => {
    const response = await getItemAs("ana", seedItems.pendingNoRecipient);

    expect(response.status).toBe(200);
    const item = await response.json();
    expectMatchesSchema(itemWithDetailsSchema, item);
    expect(item.recipient).toBeNull();
  });

  it("FR-11 items are filtered by recipient and by status", async () => {
    const ids = async (query: Record<string, string>) => {
      const response = await getListItemsAs("ana", lists.medicine, query);
      expect(response.status).toBe(200);
      const body = await response.json();
      return (body.items as ItemBody[]).map((item) => item.id);
    };

    // Medicine: Ibuprofen for Grandma (unavailable), Vitamins for Mom
    // (purchased), and Bandages with no recipient (pending).
    expect(await ids({ recipientId: recipients.grandma })).toEqual([
      seedItems.unavailable,
    ]);
    expect(await ids({ recipientId: "none" })).toContain(
      seedItems.pendingNoRecipient,
    );
    expect(await ids({ recipientId: "none" })).not.toContain(
      seedItems.unavailable,
    );
    expect(await ids({ status: "purchased" })).toEqual([
      seedItems.purchasedByPedro,
    ]);
    expect(
      await ids({ recipientId: recipients.mom, status: "pending" }),
    ).toEqual([]);

    const invalid = await getListItemsAs("ana", lists.medicine, {
      status: "lost",
    });
    expect(invalid.status).toBe(422);
  });

  it("AC-25 a buyer of one group opens an item from another group", async () => {
    // Juan buys for the García Group; the coffee belongs to the Pérez Group.
    const otherGroup = await getItemAs("juan", seedItems.perezPending);
    const missing = await getItemAs("juan", randomUUID());

    expect(otherGroup.status).toBe(404);
    const body = await otherGroup.text();
    expect(JSON.parse(body).error.code).toBe("NOT_AVAILABLE");
    expect(body).toBe(await missing.text());
  });

  it("AC-26 a request for another group's list items or items is rejected", async () => {
    // Luis is in the García and Pérez groups, not the third.
    const responses = [
      await getListItemsAs("luis", third.listId),
      await getListItemsAs("luis", randomUUID()),
      await getItemAs("luis", third.itemId),
      await getItemAs("luis", randomUUID()),
    ];

    expect(responses.map((response) => response.status)).toEqual([
      404, 404, 404, 404,
    ]);
    const bodies = await Promise.all(responses.map((r) => r.text()));
    expect(new Set(bodies).size).toBe(1);
  });

  it("AC-27 a deleted item isn't available", async () => {
    const item = await pendingItem();
    expect((await deleteItemAs("ana", item.id)).status).toBe(204);

    const response = await getItemAs("rosa", item.id);

    expect(response.status).toBe(404);
    expect((await errorOf(response)).code).toBe("NOT_AVAILABLE");
  });

  it("BR-13 an archived list and its items aren't available", async () => {
    const archivedItem = await createItem(db, {
      listId: lists.archived,
      addedBy: users.ana,
    });

    const responses = [
      await getListItemsAs("ana", lists.archived),
      await getItemAs("ana", archivedItem.id),
      await createItemAs("ana", lists.archived, { name: "Late gift" }),
      await updateItemAs("ana", archivedItem.id, { version: 1, name: "X" }),
      await deleteItemAs("ana", archivedItem.id),
    ];

    expect(responses.map((response) => response.status)).toEqual([
      404, 404, 404, 404, 404,
    ]);
    expect(await itemRow(archivedItem.id)).toBeDefined();
  });
});

describe("the item's timeline and unavailable note", () => {
  type TimelineBody = {
    fromStatus: string | null;
    toStatus: string;
    isUndo: boolean;
    author: { id: string; name: string };
    createdAt: string;
  }[];

  it("BR-26 an item's timeline lists its creation and status changes in order", async () => {
    const created = await createItemAs("ana", lists.birthday, {
      name: "Timeline item",
    });
    const { id } = await created.json();
    const reserved = await handlers.reserve(
      apiRequest(`/items/${id}/reservation`, { as: "juan", method: "POST" }),
      routeParams({ itemId: id }),
    );
    expect(reserved.status).toBe(200);
    const purchased = await handlers.purchase(
      apiRequest(`/items/${id}/purchase`, { as: "juan", method: "POST" }),
      routeParams({ itemId: id }),
    );
    expect(purchased.status).toBe(200);

    const response = await getItemAs("rosa", id);

    expect(response.status).toBe(200);
    const item = await response.json();
    expectMatchesSchema(itemWithDetailsSchema, item);
    const timeline = item.timeline as TimelineBody;
    expect(
      timeline.map(({ fromStatus, toStatus, isUndo, author }) => ({
        fromStatus,
        toStatus,
        isUndo,
        author,
      })),
    ).toEqual([
      {
        fromStatus: null,
        toStatus: "pending",
        isUndo: false,
        author: { id: users.ana, name: "Ana" },
      },
      {
        fromStatus: "pending",
        toStatus: "reserved",
        isUndo: false,
        author: { id: users.juan, name: "Juan" },
      },
      {
        fromStatus: "reserved",
        toStatus: "purchased",
        isUndo: false,
        author: { id: users.juan, name: "Juan" },
      },
    ]);
    const times = timeline.map(({ createdAt }) => createdAt);
    expect([...times].sort()).toEqual(times);
    expect(new Set(times).size).toBe(3);
  });

  it("FR-32 a buyer reads the timeline", async () => {
    const response = await getItemAs("juan", seedItems.purchasedByJuan);

    expect(response.status).toBe(200);
    const item = await response.json();
    expectMatchesSchema(itemWithDetailsSchema, item);
    const history = await historyOf(seedItems.purchasedByJuan);
    expect(
      (item.timeline as TimelineBody).map((entry) => ({
        fromStatus: entry.fromStatus,
        toStatus: entry.toStatus,
        authorId: entry.author.id,
        createdAt: entry.createdAt,
      })),
    ).toEqual(
      history.map((row) => ({
        fromStatus: row.fromStatus,
        toStatus: row.toStatus,
        authorId: row.authorId,
        createdAt: row.createdAt.toISOString(),
      })),
    );
    const changes = (item.timeline as TimelineBody).slice(1);
    expect(changes.length).toBeGreaterThan(0);
    for (const entry of changes) expect(entry.author.id).toBe(users.juan);
  });

  it("BR-26 an entry by a deleted user names a former user", async () => {
    const formerAuthor = await createUser(db, {
      name: "Gone Buyer",
      deletedAt: new Date(),
    });
    const item = await pendingItem();
    await db.insert(statusHistory).values({
      itemId: item.id,
      fromStatus: "pending",
      toStatus: "reserved",
      authorId: formerAuthor.id,
      createdAt: new Date(),
    });

    const response = await getItemAs("ana", item.id);

    expect(response.status).toBe(200);
    const timeline = (await response.json()).timeline as TimelineBody;
    expect(timeline.at(-1)?.author).toEqual({
      id: formerAuthor.id,
      name: "Former user",
    });
  });

  it("FR-32 item collections carry no timeline", async () => {
    const responses = [
      await getListItemsAs("ana", lists.birthday),
      await handlers.toBuy(apiRequest("/me/to-buy", { as: "juan" })),
      await handlers.purchases(apiRequest("/me/purchases", { as: "juan" })),
    ];

    for (const response of responses) {
      expect(response.status).toBe(200);
      const { items: collection } = await response.json();
      expect(collection.length).toBeGreaterThan(0);
      for (const item of collection)
        expect(item).not.toHaveProperty("timeline");
    }
  });

  it("FR-26 the unavailable item carries its note", async () => {
    const unavailable = await pendingItem({
      status: "unavailable",
      buyerId: users.juan,
      unavailableNote: "Out of stock everywhere",
    });
    const pending = await pendingItem();

    const list = (await (await getListItemsAs("ana", lists.birthday)).json())
      .items as ItemBody[];
    expect(list.find(({ id }) => id === unavailable.id)).toMatchObject({
      unavailableNote: "Out of stock everywhere",
    });
    expect(list.find(({ id }) => id === pending.id)).toMatchObject({
      unavailableNote: null,
    });

    const one = await (await getItemAs("ana", unavailable.id)).json();
    expect(one).toMatchObject({
      status: "unavailable",
      unavailableNote: "Out of stock everywhere",
    });
    const other = await (await getItemAs("ana", pending.id)).json();
    expect(other.unavailableNote).toBeNull();
  });

  it("BR-19 editing an unavailable item clears its note", async () => {
    const item = await pendingItem({
      status: "unavailable",
      buyerId: users.juan,
      unavailableNote: "Out of stock",
      version: 3,
    });

    const response = await updateItemAs("ana", item.id, {
      version: 3,
      quantity: 2,
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      status: "pending",
      buyer: null,
      unavailableNote: null,
    });
  });
});

describe("PATCH /items/{itemId}", () => {
  it("BR-20 an edit with a stale version is refused", async () => {
    const item = await pendingItem({ name: "Kite" });
    expect(
      (await updateItemAs("rosa", item.id, { version: 1, name: "Red kite" }))
        .status,
    ).toBe(200);

    const response = await updateItemAs("ana", item.id, {
      version: 1,
      name: "Blue kite",
    });

    expect(response.status).toBe(409);
    expect((await errorOf(response)).code).toBe("ITEM_CHANGED");
    expect(await itemRow(item.id)).toMatchObject({
      name: "Red kite",
      version: 2,
    });
  });

  it("BR-20 two simultaneous edits from the same version", async () => {
    const item = await pendingItem({ name: "Ball" });

    const responses = await Promise.all([
      updateItemAs("ana", item.id, { version: 1, name: "Ana's ball" }),
      updateItemAs("rosa", item.id, { version: 1, name: "Rosa's ball" }),
    ]);

    expect(responses.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await itemRow(item.id))?.version).toBe(2);
  });

  it("AC-50 a member edits an unavailable item", async () => {
    const response = await updateItemAs("rosa", seedItems.unavailable, {
      version: 3,
      notes: "Any brand is fine",
    });

    expect(response.status).toBe(200);
    const body = await response.json();
    expectMatchesSchema(itemSchema, body);
    expect(body).toMatchObject({
      status: "pending",
      buyer: null,
      notes: "Any brand is fine",
      version: 4,
    });
    expect(await itemRow(seedItems.unavailable)).toMatchObject({
      buyerId: null,
      unavailableNote: null,
    });
    const history = await historyOf(seedItems.unavailable);
    expect(history.at(-1)).toMatchObject({
      fromStatus: "unavailable",
      toStatus: "pending",
      authorId: users.rosa,
    });
  });

  it("AC-50 a member saves an unavailable item with no changes", async () => {
    const item = await pendingItem({
      status: "unavailable",
      buyerId: users.juan,
      buyerNote: "Tried two shops",
      unavailableNote: "Out of stock",
      notes: "Blue if possible",
      quantity: 2,
      version: 3,
    });

    const response = await updateItemAs("ana", item.id, { version: 3 });

    expect(response.status).toBe(200);
    const body = await response.json();
    expectMatchesSchema(itemSchema, body);
    expect(body).toMatchObject({
      status: "pending",
      buyer: null,
      buyerNote: null,
      unavailableNote: null,
      name: "Test item",
      notes: "Blue if possible",
      quantity: 2,
      version: 4,
    });
    expect((await historyOf(item.id)).at(-1)).toMatchObject({
      fromStatus: "unavailable",
      toStatus: "pending",
      authorId: users.ana,
    });
  });

  it("BR-19 an edit with only the version is refused for other statuses", async () => {
    const pending = await pendingItem();
    const reserved = await pendingItem({
      status: "reserved",
      buyerId: users.juan,
      version: 2,
    });
    const purchased = await pendingItem({
      status: "purchased",
      buyerId: users.juan,
      version: 3,
    });

    // Refused before the version is compared, so a stale one changes nothing.
    const responses = [
      await updateItemAs("ana", pending.id, { version: 1 }),
      await updateItemAs("ana", pending.id, { version: 7 }),
      await updateItemAs("ana", reserved.id, { version: 2 }),
      await updateItemAs("ana", purchased.id, { version: 3 }),
    ];

    for (const response of responses) {
      expect(response.status).toBe(422);
      expect((await errorOf(response)).code).toBe("VALIDATION_FAILED");
    }
    expect(await itemRow(pending.id)).toMatchObject({
      status: "pending",
      version: 1,
    });
    expect(await itemRow(reserved.id)).toMatchObject({
      status: "reserved",
      buyerId: users.juan,
      version: 2,
      updatedAfterReservation: false,
    });
  });

  it("BR-19 editing a reserved item keeps the reservation", async () => {
    const response = await updateItemAs("ana", seedItems.reservedByJuan, {
      version: 2,
      notes: "Size 4, any color",
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      status: "reserved",
      buyer: { id: users.juan, name: "Juan" },
      notes: "Size 4, any color",
      updatedAfterReservation: true,
    });
    // An edit isn't a status change, so nothing is added to the history.
    expect(
      (await historyOf(seedItems.reservedByJuan)).map((row) => row.toStatus),
    ).toEqual(["pending", "reserved"]);
  });

  it("BR-19 a purchased or shipped item can't be edited", async () => {
    for (const [itemId, version] of [
      [seedItems.purchasedByJuan, 3],
      [seedItems.shippedFirst, 4],
    ] as const) {
      const before = await itemRow(itemId);

      const response = await updateItemAs("ana", itemId, {
        version,
        name: "Changed",
      });

      expect(response.status).toBe(409);
      expect((await errorOf(response)).code).toBe("ITEM_CHANGED");
      expect(await itemRow(itemId)).toEqual(before);
    }
  });

  it("AC-39 a member creates a list and moves an item to it", async () => {
    const group = await createGroup(db, { ownerId: users.ana });
    await createMembership(db, { groupId: group.id, userId: users.ana });
    const birthday = await createList(db, {
      groupId: group.id,
      name: "Birthday",
    });
    const item = await createItem(db, {
      listId: birthday.id,
      addedBy: users.ana,
    });

    const created = await handlers.createList(
      apiRequest(`/groups/${group.id}/lists`, {
        as: "ana",
        method: "POST",
        body: { name: "Medicine" },
      }),
      routeParams({ groupId: group.id }),
    );
    const medicine = await created.json();
    const moved = await updateItemAs("ana", item.id, {
      version: 1,
      listId: medicine.id,
    });

    expect(moved.status).toBe(200);
    const inMedicine = await (await getListItemsAs("ana", medicine.id)).json();
    const inBirthday = await (await getListItemsAs("ana", birthday.id)).json();
    expect((inMedicine.items as ItemBody[]).map((i) => i.id)).toEqual([
      item.id,
    ]);
    expect(inBirthday.items).toEqual([]);
  });

  it("FR-16 an item can't move to another group's or an archived list", async () => {
    const item = await pendingItem();

    for (const listId of [lists.errands, lists.archived, randomUUID()]) {
      const response = await updateItemAs("ana", item.id, {
        version: 1,
        listId,
      });

      expect(response.status).toBe(422);
      expect((await errorOf(response)).fields).toEqual({ listId: "invalid" });
    }
    expect(await itemRow(item.id)).toMatchObject({
      listId: lists.birthday,
      version: 1,
    });
  });

  it("BR-32 an edit outside the limits is refused", async () => {
    const item = await pendingItem({ name: "Puzzle" });
    const cases = [
      [{ name: "" }, { name: "required" }],
      [{ quantity: 100 }, { quantity: "too_big" }],
      [{ url: "javascript:alert(1)" }, { url: "invalid" }],
      [{ notes: "x".repeat(1001) }, { notes: "too_long" }],
      [{}, { body: "invalid" }],
      [{ name: "Puzzle 2" }, { version: "required" }],
    ] as const;

    for (const [change, fields] of cases) {
      const body = "version" in fields ? change : { version: 1, ...change };
      const response = await updateItemAs("ana", item.id, body);

      expect(response.status).toBe(422);
      expect((await errorOf(response)).fields).toEqual(fields);
    }
    expect(await itemRow(item.id)).toMatchObject({
      name: "Puzzle",
      version: 1,
    });
  });

  it("BR-19 a member clears optional fields with null", async () => {
    const item = await pendingItem({
      recipientId: recipients.anthony,
      url: "https://store.example.com/x",
      notes: "Old notes",
    });

    const response = await updateItemAs("ana", item.id, {
      version: 1,
      recipientId: null,
      url: null,
      notes: "   ",
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      recipient: null,
      url: null,
      notes: null,
    });
  });

  it("BR-21 changing the link drops what was looked up for the old one", async () => {
    const item = await pendingItem({
      url: "https://store.example.com/old",
      storeName: "Old store",
      thumbnailUrl: "https://blob.example.com/old.webp",
      linkStatus: "done",
    });

    const response = await updateItemAs("ana", item.id, {
      version: 1,
      url: "https://store.example.com/new",
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      url: "https://store.example.com/new",
      storeName: null,
      thumbnailUrl: null,
      linkStatus: "none",
    });
  });

  it("BR-21 sending the same link again keeps what was looked up", async () => {
    const item = await pendingItem({
      url: "https://store.example.com/same",
      storeName: "Same store",
      thumbnailUrl: "https://blob.example.com/same.webp",
      linkStatus: "done",
    });

    const response = await updateItemAs("ana", item.id, {
      version: 1,
      name: "Renamed",
      url: "https://store.example.com/same",
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      name: "Renamed",
      storeName: "Same store",
      thumbnailUrl: "https://blob.example.com/same.webp",
      linkStatus: "done",
    });
  });

  it("AC-51 a buyer's request to edit or delete an item is rejected", async () => {
    const before = await itemRow(seedItems.pending);

    const edit = await updateItemAs("juan", seedItems.pending, {
      version: 1,
      name: "Changed by a buyer",
    });
    const remove = await deleteItemAs("juan", seedItems.pending);

    expect(edit.status).toBe(403);
    expect(remove.status).toBe(403);
    expect((await errorOf(edit)).code).toBe("FORBIDDEN");
    expect(await itemRow(seedItems.pending)).toEqual(before);
  });
});

describe("DELETE /items/{itemId}", () => {
  it("BR-19 a member deletes a pending item and an unavailable item", async () => {
    const pending = await pendingItem();
    const unavailable = await pendingItem({
      status: "unavailable",
      buyerId: users.juan,
      unavailableNote: "Sold out",
    });
    await db.insert(statusHistory).values({
      itemId: unavailable.id,
      toStatus: "pending",
      authorId: users.ana,
    });

    for (const item of [pending, unavailable]) {
      const response = await deleteItemAs("rosa", item.id);

      expect(response.status).toBe(204);
      expect(await itemRow(item.id)).toBeUndefined();
      expect(await historyOf(item.id)).toEqual([]);
    }
  });

  it("AC-47 a reserved item can't be deleted", async () => {
    const response = await deleteItemAs("ana", seedItems.reservedByJuan);

    expect(response.status).toBe(409);
    expect((await errorOf(response)).code).toBe("ITEM_CHANGED");
    expect((await itemRow(seedItems.reservedByJuan))?.status).toBe("reserved");
  });

  it("AC-48 a purchased item can't be deleted", async () => {
    const response = await deleteItemAs("ana", seedItems.purchasedByJuan);

    expect(response.status).toBe(409);
    expect((await errorOf(response)).code).toBe("ITEM_CHANGED");
    expect((await itemRow(seedItems.purchasedByJuan))?.status).toBe(
      "purchased",
    );
  });

  it("BR-13 deleting a missing item isn't available", async () => {
    const response = await deleteItemAs("ana", randomUUID());

    expect(response.status).toBe(404);
  });
});

describe("a former buyer's purchased item (BR-11)", () => {
  /**
   * A new group with a member, and a buyer whose membership ends after they
   * purchased an item for a recipient with details and notes (design decision
   * 5 of the T-40 change), so the seed's items stay as they are.
   */
  async function formerBuyerItem() {
    const owner = await createUser(db, { name: "Owner" });
    const buyer = await createUser(db, { name: "Buyer" });
    const group = await createGroup(db, { ownerId: owner.id });
    await createMembership(db, { groupId: group.id, userId: owner.id });
    await createMembership(db, {
      groupId: group.id,
      userId: buyer.id,
      type: "buyer",
    });
    const list = await createList(db, { groupId: group.id });
    const recipient = await createRecipientWithDetails(
      db,
      { groupId: group.id, name: "Abuela", notes: "Allergic to nuts" },
      2,
    );
    const item = await createItem(db, {
      listId: list.id,
      addedBy: owner.id,
      name: "Vitamins",
      notes: "The big bottle",
      quantity: 2,
      recipientId: recipient.id,
      status: "purchased",
      buyerId: buyer.id,
    });
    await createStatusHistory(db, {
      itemId: item.id,
      authorId: owner.id,
      toStatus: "pending",
    });
    const session: SessionUser = {
      id: buyer.id,
      language: "en",
      onboarded: true,
    };
    return {
      groupId: group.id,
      itemId: item.id,
      buyer: session,
      endMembership: () =>
        db
          .update(memberships)
          .set({ status: "ended", endedAt: new Date() })
          .where(eq(memberships.userId, buyer.id)),
    };
  }

  function getItemAsSession(session: SessionUser, itemId: string) {
    return handlers.getItem(
      apiRequest(`/items/${itemId}`, { session }),
      routeParams({ itemId }),
    );
  }

  it("T-40 a former buyer reads the item they purchased", async () => {
    const group = await formerBuyerItem();
    const active = await getItemAsSession(group.buyer, group.itemId);
    expect(active.status).toBe(200);
    const whileActive = await active.json();
    await group.endMembership();

    const response = await getItemAsSession(group.buyer, group.itemId);

    expect(response.status).toBe(200);
    const item = await response.json();
    expectMatchesSchema(itemWithDetailsSchema, item);
    expect(item).toEqual(whileActive);
    expect(item).toMatchObject({
      notes: "The big bottle",
      quantity: 2,
      status: "purchased",
      recipient: {
        name: "Abuela",
        notes: "Allergic to nuts",
        details: [
          { name: "Detail 1", value: "Value 1" },
          { name: "Detail 2", value: "Value 2" },
        ],
      },
    });
    expect(item.timeline).toHaveLength(1);
  });

  it("T-40 a former buyer can't read any other item of the group", async () => {
    const responses = await Promise.all(
      [seedItems.pending, seedItems.purchasedByJuan, randomUUID()].map(
        (itemId) => getItemAs("pedro", itemId),
      ),
    );

    const bodies = await Promise.all(
      responses.map(async (response) => {
        expect(response.status).toBe(404);
        return response.json();
      }),
    );
    expect(bodies[0].error.code).toBe("NOT_AVAILABLE");
    expect(bodies[1]).toEqual(bodies[0]);
    expect(bodies[2]).toEqual(bodies[0]);
  });

  it("T-40 the item is no longer available to the former buyer once shipped", async () => {
    const group = await formerBuyerItem();
    await group.endMembership();
    expect((await getItemAsSession(group.buyer, group.itemId)).status).toBe(
      200,
    );

    const shipped = await handlers.ship(
      apiRequest(`/groups/${group.groupId}/shipments`, {
        session: group.buyer,
        method: "POST",
        body: {
          itemIds: [group.itemId],
          shipDate: "2026-11-01",
          agency: "Express Cargo",
          service: "air",
          deliveryAddressId: null,
        },
      }),
      routeParams({ groupId: group.groupId }),
    );
    expect(shipped.status).toBe(201);

    const response = await getItemAsSession(group.buyer, group.itemId);
    const missing = await getItemAsSession(group.buyer, randomUUID());

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual(await missing.json());
  });

  it("T-40 a former buyer changes nothing else on the item", async () => {
    const itemId = seedItems.purchasedByPedro;
    const before = await itemRow(itemId);
    const params = routeParams({ itemId });
    const request = (method: string, path = "", body?: unknown) =>
      apiRequest(`/items/${itemId}${path}`, { as: "pedro", method, body });

    const responses = [
      await handlers.updateItem(
        request("PATCH", "", { version: before?.version, name: "Other" }),
        params,
      ),
      await handlers.deleteItem(request("DELETE"), params),
      await handlers.reserve(request("POST", "/reservation"), params),
      await handlers.release(request("DELETE", "/reservation"), params),
      await handlers.purchase(request("POST", "/purchase", {}), params),
      await handlers.unavailable(
        request("POST", "/unavailable", { unavailableNote: "Sold out" }),
        params,
      ),
    ];

    for (const response of responses) {
      expect(response.status).toBe(404);
      expect((await errorOf(response)).code).toBe("NOT_AVAILABLE");
    }
    expect(await itemRow(itemId)).toEqual(before);
  });
});
