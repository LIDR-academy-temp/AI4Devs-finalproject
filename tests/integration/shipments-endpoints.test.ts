import { randomUUID } from "node:crypto";

import { asc, eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";

import { seedIds } from "../../scripts/seed-data";
import {
  deleteDeliveryAddressById,
  patchDeliveryAddress,
} from "../../src/app/api/v1/delivery-addresses/[addressId]/definitions";
import { getDeliveryAddresses } from "../../src/app/api/v1/groups/[groupId]/delivery-addresses/definitions";
import { postShipment } from "../../src/app/api/v1/groups/[groupId]/shipments/definitions";
import { getItemById } from "../../src/app/api/v1/items/[itemId]/definitions";
import { items, memberships, statusHistory } from "../../src/server/db/schema";
import { createRouteHandler } from "../../src/server/http/route";
import {
  itemWithDetailsSchema,
  shipmentSchema,
} from "../../src/server/http/schemas";
import type { SessionUser } from "../../src/server/http/session";
import { NotAvailableError } from "../../src/server/services/errors";
import { shippingChoices } from "../../src/server/services/shipments";
import {
  createDeliveryAddress,
  createGroup,
  createItem,
  createList,
  createMembership,
  createShipment,
  createUser,
} from "../support/factories";
import {
  apiRequest,
  createTestDatabase,
  expectMatchesSchema,
  routeParams,
  type SeedSessionUser,
  testClock,
  testDependencies,
} from "../support/routes";

// POST /groups/{groupId}/shipments, and the shipment in GET /items/{itemId}
// (docs/05-API.md, sections 2 and 3; FR-28 to FR-30, BR-11, BR-28). Most
// tests make their own groups, so the seed stays as it is for the tests that
// read it.

const { pool, db } = createTestDatabase();
afterAll(() => pool.end());

/** October 10, 2026, mid-afternoon in UTC, Havana, and Madrid. */
const october10 = new Date("2026-10-10T15:00:00Z");
const time = testClock(october10);
const dependencies = testDependencies({ db, clock: time.clock });
const shipHandler = createRouteHandler(postShipment, dependencies);
const itemHandler = createRouteHandler(getItemById, dependencies);
const listAddressesHandler = createRouteHandler(
  getDeliveryAddresses,
  dependencies,
);
const editAddressHandler = createRouteHandler(
  patchDeliveryAddress,
  dependencies,
);
const deleteAddressHandler = createRouteHandler(
  deleteDeliveryAddressById,
  dependencies,
);

const { garcia } = seedIds.groups;
const { grandmasHouse, momsHouse } = seedIds.addresses;
const seedItems = seedIds.items;

type Who = SeedSessionUser | SessionUser;

function signedIn(who: Who) {
  return typeof who === "string" ? { as: who } : { session: who };
}

function ship(
  who: Who,
  groupId: string,
  body: unknown,
  headers?: Record<string, string>,
) {
  return shipHandler(
    apiRequest(`/groups/${groupId}/shipments`, {
      ...signedIn(who),
      method: "POST",
      body,
      headers,
    }),
    routeParams({ groupId }),
  );
}

async function readItem(who: Who, itemId: string) {
  const response = await itemHandler(
    apiRequest(`/items/${itemId}`, signedIn(who)),
    routeParams({ itemId }),
  );
  expect(response.status).toBe(200);
  const body = await response.json();
  expectMatchesSchema(itemWithDetailsSchema, body);
  return body;
}

function listAddresses(who: Who, groupId: string) {
  return listAddressesHandler(
    apiRequest(`/groups/${groupId}/delivery-addresses`, signedIn(who)),
    routeParams({ groupId }),
  );
}

async function errorOf(response: Response) {
  const body = (await response.json()) as {
    error: { code: string; fields?: Record<string, string> };
  };
  return body.error;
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

const session = (id: string): SessionUser => ({
  id,
  language: "en",
  onboarded: true,
});

/**
 * A new group with a member and a buyer, a list, the buyer's purchased items
 * with the given names, and addresses with the given labels, the first one
 * the default.
 */
async function newGroup(
  options: { purchased?: string[]; addresses?: string[] } = {},
) {
  const owner = await createUser(db, {
    name: "Owner",
    whatsappNumber: "+12025550111",
  });
  const buyer = await createUser(db, { name: "Buyer" });
  const group = await createGroup(db, { ownerId: owner.id, name: "Family" });
  await createMembership(db, { groupId: group.id, userId: owner.id });
  await createMembership(db, {
    groupId: group.id,
    userId: buyer.id,
    type: "buyer",
  });
  const list = await createList(db, { groupId: group.id });
  const purchased = [];
  for (const name of options.purchased ?? ["Coffee"]) {
    purchased.push(
      await createItem(db, {
        listId: list.id,
        addedBy: owner.id,
        name,
        status: "purchased",
        buyerId: buyer.id,
      }),
    );
  }
  const addresses = [];
  for (const [index, label] of (options.addresses ?? []).entries()) {
    addresses.push(
      await createDeliveryAddress(db, {
        groupId: group.id,
        label,
        isDefault: index === 0,
        createdAt: new Date(Date.UTC(2026, 0, 1 + index)),
      }),
    );
  }
  return {
    groupId: group.id,
    listId: list.id,
    owner,
    member: session(owner.id),
    buyer: session(buyer.id),
    buyerId: buyer.id,
    itemIds: purchased.map(({ id }) => id),
    addressIds: addresses.map(({ id }) => id),
  };
}

const details = {
  shipDate: "2026-10-10",
  agency: "Express Cargo",
  service: "maritime",
};

describe("POST /groups/{groupId}/shipments", () => {
  it("BR-12 another buyer's purchased item can't be shipped", async () => {
    const response = await ship("luis", garcia, {
      ...details,
      itemIds: [seedItems.purchasedByJuan],
      deliveryAddressId: grandmasHouse,
    });

    expect(response.status).toBe(409);
    expect((await errorOf(response)).code).toBe("ITEM_CHANGED");
    expect(await itemRow(seedItems.purchasedByJuan)).toMatchObject({
      status: "purchased",
      buyerId: seedIds.users.juan,
    });
  });

  it("BR-28 an item that isn't purchased can't be shipped", async () => {
    const response = await ship("juan", garcia, {
      ...details,
      itemIds: [seedItems.reservedByJuan, seedItems.purchasedByJuan],
      deliveryAddressId: grandmasHouse,
    });

    expect(response.status).toBe(409);
    expect((await errorOf(response)).code).toBe("ITEM_CHANGED");
    expect(await itemRow(seedItems.purchasedByJuan)).toMatchObject({
      status: "purchased",
      shipmentId: null,
    });
  });

  it("AC-69 a purchased item is marked as shipped", async () => {
    const response = await ship("juan", garcia, {
      ...details,
      itemIds: [seedItems.purchasedByJuan],
      deliveryAddressId: grandmasHouse,
    });

    expect(response.status).toBe(201);
    const shipment = await response.json();
    expectMatchesSchema(shipmentSchema, shipment);
    expect(shipment).toMatchObject({
      groupId: garcia,
      buyer: { id: seedIds.users.juan, name: "Juan" },
      shipDate: "2026-10-10",
      agency: "Express Cargo",
      service: "maritime",
      address: { label: "Grandma's house" },
      itemIds: [seedItems.purchasedByJuan],
    });
    expect(await itemRow(seedItems.purchasedByJuan)).toMatchObject({
      status: "shipped",
      shipmentId: shipment.id,
    });
    const item = await readItem("ana", seedItems.purchasedByJuan);
    expect(item.status).toBe("shipped");
    expect(item.shipment).toMatchObject({
      id: shipment.id,
      shipDate: "2026-10-10",
      agency: "Express Cargo",
      service: "maritime",
      address: { label: "Grandma's house" },
      otherItems: [],
    });
  });

  it("AC-72 three purchased items are shipped together", async () => {
    const group = await newGroup({
      purchased: ["Coffee", "Soap", "Hair dye"],
    });

    const response = await ship(group.buyer, group.groupId, {
      ...details,
      service: "air",
      itemIds: group.itemIds,
    });

    expect(response.status).toBe(201);
    const shipment = await response.json();
    expect(shipment.itemIds).toEqual(group.itemIds);
    const names = ["Coffee", "Soap", "Hair dye"];
    for (const [index, itemId] of group.itemIds.entries()) {
      const item = await readItem(group.member, itemId);
      expect(item.status).toBe("shipped");
      expect(item.shipment).toMatchObject({
        id: shipment.id,
        shipDate: "2026-10-10",
        agency: "Express Cargo",
        service: "air",
        address: null,
      });
      expect(
        item.shipment.otherItems.map(({ name }: { name: string }) => name),
      ).toEqual(names.filter((_, other) => other !== index));
    }
  });

  it("BR-26 shipping is recorded in each item's timeline", async () => {
    const group = await newGroup({ purchased: ["Coffee", "Soap"] });
    const versions = await Promise.all(
      group.itemIds.map(async (id) => (await itemRow(id))!.version),
    );

    const response = await ship(group.buyer, group.groupId, {
      ...details,
      itemIds: group.itemIds,
    });

    expect(response.status).toBe(201);
    for (const [index, itemId] of group.itemIds.entries()) {
      const history = await historyOf(itemId);
      expect(history.at(-1)).toMatchObject({
        fromStatus: "purchased",
        toStatus: "shipped",
        isUndo: false,
        authorId: group.buyerId,
      });
      expect((await itemRow(itemId))!.version).toBe(versions[index]! + 1);
      const item = await readItem(group.member, itemId);
      expect(item.timeline.at(-1)).toMatchObject({
        fromStatus: "purchased",
        toStatus: "shipped",
        author: { id: group.buyerId, name: "Buyer" },
      });
    }
  });

  it("AC-70 a shipment without a service isn't saved", async () => {
    const group = await newGroup();

    const response = await ship(group.buyer, group.groupId, {
      shipDate: "2026-10-10",
      agency: "Express Cargo",
      itemIds: group.itemIds,
    });

    expect(response.status).toBe(422);
    expect(await errorOf(response)).toMatchObject({
      code: "VALIDATION_FAILED",
      fields: { service: "required" },
    });
    expect(await itemRow(group.itemIds[0]!)).toMatchObject({
      status: "purchased",
    });
  });

  it("AC-71 a ship date later than today isn't saved", async () => {
    const group = await newGroup();

    const tomorrow = await ship(group.buyer, group.groupId, {
      ...details,
      shipDate: "2026-10-11",
      itemIds: group.itemIds,
    });

    expect(tomorrow.status).toBe(422);
    expect(await errorOf(tomorrow)).toMatchObject({
      code: "VALIDATION_FAILED",
      fields: { shipDate: "invalid" },
    });
    expect(await itemRow(group.itemIds[0]!)).toMatchObject({
      status: "purchased",
    });
    const today = await ship(group.buyer, group.groupId, {
      ...details,
      shipDate: "2026-10-10",
      itemIds: group.itemIds,
    });
    expect(today.status).toBe(201);
  });

  it("BR-28 today is the buyer's own day", async () => {
    const group = await newGroup({ purchased: ["Coffee", "Soap"] });
    // 23:30 on October 10 in UTC is already October 11 in Madrid.
    time.set(new Date("2026-10-10T23:30:00Z"));
    try {
      const inMadrid = await ship(
        group.buyer,
        group.groupId,
        { ...details, shipDate: "2026-10-11", itemIds: [group.itemIds[0]] },
        { cookie: "time_zone=Europe/Madrid" },
      );
      expect(inMadrid.status).toBe(201);
      // Without a time zone, today is the day in UTC.
      const inUtc = await ship(group.buyer, group.groupId, {
        ...details,
        shipDate: "2026-10-11",
        itemIds: [group.itemIds[1]],
      });
      expect(inUtc.status).toBe(422);
    } finally {
      time.set(october10);
    }
  });

  it("BR-32 missing and invalid fields are named", async () => {
    const group = await newGroup();
    const [itemId] = group.itemIds;
    const cases: [Record<string, unknown>, Record<string, string>][] = [
      [{ agency: "  " }, { agency: "required" }],
      [{ agency: "a".repeat(81) }, { agency: "too_long" }],
      [{ service: "boat" }, { service: "invalid" }],
      [{ shipDate: "10/10/2026" }, { shipDate: "invalid" }],
      [{ itemIds: [] }, { itemIds: "too_small" }],
      [{ itemIds: [itemId, itemId] }, { itemIds: "invalid" }],
      [{ itemIds: [randomUUID()] }, { itemIds: "invalid" }],
    ];
    for (const [change, fields] of cases) {
      const response = await ship(group.buyer, group.groupId, {
        ...details,
        itemIds: [itemId],
        ...change,
      });
      expect(response.status, JSON.stringify(change)).toBe(422);
      expect(await errorOf(response)).toMatchObject({
        code: "VALIDATION_FAILED",
        fields,
      });
    }
    expect(await itemRow(itemId!)).toMatchObject({ status: "purchased" });
  });

  it("AC-73 items from two groups can't be shipped together", async () => {
    const first = await newGroup();
    const second = await newGroup();
    // The first group's buyer also buys for the second group.
    await createMembership(db, {
      groupId: second.groupId,
      userId: first.buyerId,
      type: "buyer",
    });
    const [otherItem] = second.itemIds;
    await db
      .update(items)
      .set({ buyerId: first.buyerId })
      .where(eq(items.id, otherItem!));

    const response = await ship(first.buyer, first.groupId, {
      ...details,
      itemIds: [first.itemIds[0], otherItem],
    });

    expect(response.status).toBe(422);
    expect(await errorOf(response)).toMatchObject({
      code: "VALIDATION_FAILED",
      fields: { itemIds: "invalid" },
    });
    expect(await itemRow(first.itemIds[0]!)).toMatchObject({
      status: "purchased",
    });
    expect(await itemRow(otherItem!)).toMatchObject({ status: "purchased" });
  });

  it("BR-13 a group the user can't see", async () => {
    const outsider = await createUser(db);

    const response = await ship(session(outsider.id), garcia, {
      ...details,
      itemIds: [seedItems.purchasedByPedro],
      deliveryAddressId: grandmasHouse,
    });

    expect(response.status).toBe(404);
    expect((await errorOf(response)).code).toBe("NOT_AVAILABLE");
  });

  it("BR-22 two shipments for the same item", async () => {
    const group = await newGroup();

    const responses = await Promise.all([
      ship(group.buyer, group.groupId, { ...details, itemIds: group.itemIds }),
      ship(group.buyer, group.groupId, { ...details, itemIds: group.itemIds }),
    ]);

    expect(responses.map((r) => r.status).sort()).toEqual([201, 409]);
    const loser = responses.find((r) => r.status === 409)!;
    expect((await errorOf(loser)).code).toBe("ITEM_CHANGED");
    const winner = await responses.find((r) => r.status === 201)!.json();
    expect(await itemRow(group.itemIds[0]!)).toMatchObject({
      status: "shipped",
      shipmentId: winner.id,
    });
    expect(
      (await historyOf(group.itemIds[0]!)).filter(
        ({ toStatus }) => toStatus === "shipped",
      ),
    ).toHaveLength(1);
  });

  it("AC-74 the buyer chooses an address that isn't the default", async () => {
    const group = await newGroup({
      purchased: ["Coffee", "Soap"],
      addresses: ["Grandma's house", "Mom's house"],
    });

    const response = await ship(group.buyer, group.groupId, {
      ...details,
      itemIds: group.itemIds,
      deliveryAddressId: group.addressIds[1],
    });

    expect(response.status).toBe(201);
    for (const itemId of group.itemIds) {
      const item = await readItem(group.member, itemId);
      expect(item.shipment.address).toMatchObject({ label: "Mom's house" });
    }
  });

  it("AC-75 a later edit doesn't change the shipment", async () => {
    const group = await newGroup({
      addresses: ["Grandma's house", "Mom's house"],
    });
    const [grandma, mom] = group.addressIds;
    const response = await ship(group.buyer, group.groupId, {
      ...details,
      itemIds: group.itemIds,
      deliveryAddressId: grandma,
    });
    expect(response.status).toBe(201);
    const asShipped = (await response.json()).address;

    const edit = (addressId: string, body: unknown) =>
      editAddressHandler(
        apiRequest(`/delivery-addresses/${addressId}`, {
          session: group.member,
          method: "PATCH",
          body,
        }),
        routeParams({ addressId }),
      );
    expect(
      (
        await edit(grandma!, {
          label: "Grandma's new house",
          receiverName: "Someone else",
          address: "Another street",
        })
      ).status,
    ).toBe(200);
    expect((await edit(mom!, { isDefault: true })).status).toBe(200);
    const deleted = await deleteAddressHandler(
      apiRequest(`/delivery-addresses/${grandma}`, {
        session: group.member,
        method: "DELETE",
      }),
      routeParams({ addressId: grandma! }),
    );
    expect(deleted.status).toBe(204);

    const item = await readItem(group.member, group.itemIds[0]!);
    expect(item.shipment.address).toEqual(asShipped);
    expect(asShipped).toEqual({
      label: "Grandma's house",
      receiverName: "Test receiver",
      phone: "+12025550100",
      address: "123 Example Street",
      country: "CU",
    });
  });

  it("AC-76 a group with no address ships without one", async () => {
    const group = await newGroup();

    const response = await ship(group.buyer, group.groupId, {
      ...details,
      itemIds: group.itemIds,
      deliveryAddressId: null,
    });

    expect(response.status).toBe(201);
    expect((await response.json()).address).toBeNull();
    const item = await readItem(group.member, group.itemIds[0]!);
    expect(item.shipment.address).toBeNull();
  });

  it("BR-28 a group with addresses needs one", async () => {
    const group = await newGroup({ addresses: ["Grandma's house"] });
    const other = await newGroup({ addresses: ["Elsewhere"] });

    for (const deliveryAddressId of [null, other.addressIds[0]]) {
      const response = await ship(group.buyer, group.groupId, {
        ...details,
        itemIds: group.itemIds,
        deliveryAddressId,
      });
      expect(response.status).toBe(422);
      expect(await errorOf(response)).toMatchObject({
        code: "VALIDATION_FAILED",
        fields: { deliveryAddressId: "invalid" },
      });
    }
    expect(await itemRow(group.itemIds[0]!)).toMatchObject({
      status: "purchased",
    });
  });

  it("BR-11 a former buyer can't ship someone else's item", async () => {
    // Juan's purchased seed item was shipped above, so this test makes
    // another one in Pedro's list.
    const [juansItem] = await db
      .insert(items)
      .values({
        listId: (await itemRow(seedItems.purchasedByPedro))!.listId,
        addedBy: seedIds.users.ana,
        name: "Juan's other purchase",
        status: "purchased",
        buyerId: seedIds.users.juan,
      })
      .returning();
    for (const itemId of [juansItem!.id, randomUUID()]) {
      const response = await ship("pedro", garcia, {
        ...details,
        itemIds: [seedItems.purchasedByPedro, itemId],
        deliveryAddressId: momsHouse,
      });
      expect(response.status).toBe(404);
      expect((await errorOf(response)).code).toBe("NOT_AVAILABLE");
    }
    expect(await itemRow(juansItem!.id)).toMatchObject({
      status: "purchased",
    });
    expect(await itemRow(seedItems.purchasedByPedro)).toMatchObject({
      status: "purchased",
    });
  });

  it("BR-11 the former buyer ships their purchased item", async () => {
    const response = await ship("pedro", garcia, {
      ...details,
      itemIds: [seedItems.purchasedByPedro],
      deliveryAddressId: momsHouse,
    });

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      buyer: { id: seedIds.users.pedro },
      address: { label: "Mom's house" },
    });
    expect(await itemRow(seedItems.purchasedByPedro)).toMatchObject({
      status: "shipped",
      buyerId: seedIds.users.pedro,
    });
    // Nothing is left to ship, so Pedro has no access to the group anymore.
    const addresses = await listAddresses("pedro", garcia);
    expect(addresses.status).toBe(404);
  });
});

describe("GET /items/{itemId} shipment", () => {
  it("FR-30 a member reads the seed shipment", async () => {
    const item = await readItem("ana", seedItems.shippedFirst);

    expect(item.shipment).toEqual({
      id: seedIds.shipments.juansShipment,
      shipDate: "2026-01-06",
      agency: "Example Cargo",
      service: "maritime",
      address: expect.objectContaining({ label: "Grandma's house" }),
      otherItems: [{ id: seedItems.shippedSecond, name: expect.any(String) }],
    });
  });

  it("FR-30 an item that isn't shipped has no shipment", async () => {
    const item = await readItem("ana", seedItems.reservedByJuan);

    expect(item.shipment).toBeNull();
  });
});

describe("shippingChoices", () => {
  it("FR-29 the last agency and service come from the buyer's latest shipment", async () => {
    const group = await newGroup({ addresses: ["Grandma's house"] });
    const other = await createGroup(db, { ownerId: group.owner.id });
    await createShipment(db, {
      groupId: other.id,
      buyerId: group.buyerId,
      agency: "Old Cargo",
      service: "air",
      createdAt: new Date("2026-01-01T00:00:00Z"),
    });
    await createShipment(db, {
      groupId: other.id,
      buyerId: group.buyerId,
      agency: "Island Cargo",
      service: "maritime",
      createdAt: new Date("2026-02-01T00:00:00Z"),
    });

    const choices = await shippingChoices(
      db,
      group.buyerId,
      group.groupId,
      "en",
    );

    expect(choices.last).toEqual({
      agency: "Island Cargo",
      service: "maritime",
    });
    expect(choices.addresses.map(({ label }) => label)).toEqual([
      "Grandma's house",
    ]);
    // The group has an address, so no member's number is read.
    expect(choices.contacts).toEqual([]);
    const fresh = await newGroup();
    const none = await shippingChoices(db, fresh.buyerId, fresh.groupId, "en");
    expect(none.last).toBeNull();
    expect(none.contacts).toEqual([
      { id: fresh.owner.id, name: "Owner", whatsappNumber: "+12025550111" },
    ]);
  });

  it("BR-04 a former buyer gets no contacts", async () => {
    const group = await newGroup();
    await db
      .update(memberships)
      .set({ status: "ended", endedAt: new Date() })
      .where(eq(memberships.userId, group.buyerId));

    const choices = await shippingChoices(
      db,
      group.buyerId,
      group.groupId,
      "en",
    );

    expect(choices.addresses).toEqual([]);
    expect(choices.contacts).toEqual([]);
  });

  it("BR-13 a user with nothing to ship in the group gets nothing", async () => {
    const outsider = await createUser(db);

    await expect(
      shippingChoices(db, outsider.id, garcia, "en"),
    ).rejects.toThrow(NotAvailableError);
  });
});
