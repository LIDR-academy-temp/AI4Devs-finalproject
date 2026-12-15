import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";

import { seedIds } from "../../scripts/seed-data";
import {
  deleteDeliveryAddressById,
  patchDeliveryAddress,
} from "../../src/app/api/v1/delivery-addresses/[addressId]/definitions";
import {
  getDeliveryAddresses,
  postDeliveryAddress,
} from "../../src/app/api/v1/groups/[groupId]/delivery-addresses/definitions";
import type { SessionUser } from "../../src/server/http/session";
import { deliveryAddresses } from "../../src/server/db/schema";
import { createRouteHandler } from "../../src/server/http/route";
import {
  deliveryAddressCollectionSchema,
  deliveryAddressSchema,
} from "../../src/server/http/schemas";
import {
  createDeliveryAddress,
  createGroup,
  createMembership,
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

// GET and POST /groups/{groupId}/delivery-addresses, and PATCH and DELETE
// /delivery-addresses/{addressId} (docs/05-API.md, section 2; FR-27, BR-27).
// Reads use the seed (docs/04-DATA-MODEL.md, section 3); changes use groups
// made for each test, so the seed's addresses stay as they are.

const { pool, db } = createTestDatabase();
afterAll(() => pool.end());
const dependencies = testDependencies({ db });
const listHandler = createRouteHandler(getDeliveryAddresses, dependencies);
const createHandler = createRouteHandler(postDeliveryAddress, dependencies);
const editHandler = createRouteHandler(patchDeliveryAddress, dependencies);
const deleteHandler = createRouteHandler(
  deleteDeliveryAddressById,
  dependencies,
);

const { garcia } = seedIds.groups;
const { grandmasHouse, momsHouse } = seedIds.addresses;

/** A seed user's name, or any other signed-in user. */
type Who = SeedSessionUser | SessionUser;

function signedIn(who: Who) {
  return typeof who === "string" ? { as: who } : { session: who };
}

function listAddresses(who: Who, groupId: string) {
  return listHandler(
    apiRequest(`/groups/${groupId}/delivery-addresses`, signedIn(who)),
    routeParams({ groupId }),
  );
}

function addAddress(who: Who, groupId: string, body: unknown) {
  return createHandler(
    apiRequest(`/groups/${groupId}/delivery-addresses`, {
      ...signedIn(who),
      method: "POST",
      body,
    }),
    routeParams({ groupId }),
  );
}

function editAddress(who: Who, addressId: string, body: unknown) {
  return editHandler(
    apiRequest(`/delivery-addresses/${addressId}`, {
      ...signedIn(who),
      method: "PATCH",
      body,
    }),
    routeParams({ addressId }),
  );
}

function deleteAddress(who: Who, addressId: string) {
  return deleteHandler(
    apiRequest(`/delivery-addresses/${addressId}`, {
      ...signedIn(who),
      method: "DELETE",
    }),
    routeParams({ addressId }),
  );
}

const newAddress = {
  label: "Grandma's house",
  receiverName: "Carmen García",
  phone: "+53 5 123 4567",
  address: "Calle Central #456 entre 1ra y 3ra",
  country: "CU",
};

/** A new group with a member and a buyer. */
async function newGroup() {
  const owner = await createUser(db, { name: "Owner" });
  const buyer = await createUser(db, { name: "Buyer" });
  const group = await createGroup(db, { ownerId: owner.id });
  await createMembership(db, { groupId: group.id, userId: owner.id });
  await createMembership(db, {
    groupId: group.id,
    userId: buyer.id,
    type: "buyer",
  });
  const session = (id: string): SessionUser => ({
    id,
    language: "en",
    onboarded: true,
  });
  return {
    groupId: group.id,
    member: session(owner.id),
    buyer: session(buyer.id),
  };
}

/** A new group with addresses of the given labels, the first one the default. */
async function groupWithAddresses(...labels: string[]) {
  const group = await newGroup();
  const ids: string[] = [];
  for (const [index, label] of labels.entries()) {
    const address = await createDeliveryAddress(db, {
      groupId: group.groupId,
      label,
      isDefault: index === 0,
      createdAt: new Date(Date.UTC(2026, 10, 1, 0, index)),
    });
    ids.push(address.id);
  }
  return { ...group, ids };
}

async function addressesOf(groupId: string) {
  return db
    .select()
    .from(deliveryAddresses)
    .where(eq(deliveryAddresses.groupId, groupId));
}

async function addressRow(addressId: string) {
  const [row] = await db
    .select()
    .from(deliveryAddresses)
    .where(eq(deliveryAddresses.id, addressId));
  return row;
}

async function errorOf(response: Response) {
  const body = (await response.json()) as {
    error: { code: string; reason?: string; fields?: Record<string, string> };
  };
  return body.error;
}

describe("GET /groups/{groupId}/delivery-addresses", () => {
  it("FR-27 a member lists the seed group's addresses", async () => {
    const response = await listAddresses("ana", garcia);
    expect(response.status).toBe(200);
    const body = await response.json();
    expectMatchesSchema(deliveryAddressCollectionSchema, body);
    expect(body.deliveryAddresses).toEqual([
      {
        id: grandmasHouse,
        label: "Grandma's house",
        receiverName: "Carmen García",
        phone: "+12025550106",
        address: "123 Example Street",
        country: "CU",
        isDefault: true,
      },
      {
        id: momsHouse,
        label: "Mom's house",
        receiverName: "Marta García",
        phone: "+12025550107",
        address: "456 Sample Avenue",
        country: "CU",
        isDefault: false,
      },
    ]);
  });

  it("FR-27 a buyer lists the group's addresses", async () => {
    const asMember = await (await listAddresses("ana", garcia)).json();
    const response = await listAddresses("juan", garcia);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(asMember);
  });

  it("BR-11 a former buyer with items to ship lists the group's addresses", async () => {
    const asMember = await (await listAddresses("ana", garcia)).json();
    const response = await listAddresses("pedro", garcia);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(asMember);
  });

  it("BR-13 a user outside the group can't list its addresses", async () => {
    const outsider = await newGroup();
    // A former buyer whose items in the group are all shipped.
    const former = await createUser(db, { onboardedAt: new Date() });
    await createMembership(db, {
      groupId: garcia,
      userId: former.id,
      type: "buyer",
      status: "ended",
      endedAt: new Date(),
    });
    const formerBuyer: SessionUser = {
      id: former.id,
      language: "en",
      onboarded: true,
    };
    for (const who of [outsider.member, formerBuyer]) {
      const response = await listAddresses(who, garcia);
      expect(response.status).toBe(404);
      expect((await errorOf(response)).code).toBe("NOT_AVAILABLE");
    }
  });
});

describe("POST /groups/{groupId}/delivery-addresses", () => {
  it("BR-27 a group's first address becomes its default", async () => {
    const { groupId, member } = await newGroup();
    const first = await addAddress(member, groupId, newAddress);
    expect(first.status).toBe(201);
    const firstBody = await first.json();
    expectMatchesSchema(deliveryAddressSchema, firstBody);
    expect(firstBody).toMatchObject({
      label: "Grandma's house",
      isDefault: true,
    });

    const second = await addAddress(member, groupId, {
      ...newAddress,
      label: "Mom's house",
    });
    expect(second.status).toBe(201);
    expect(await second.json()).toMatchObject({
      label: "Mom's house",
      isDefault: false,
    });
  });

  it("BR-12 a buyer can't add an address", async () => {
    const response = await addAddress("juan", garcia, newAddress);
    expect(response.status).toBe(403);
    expect((await errorOf(response)).code).toBe("FORBIDDEN");
    expect(await addressesOf(garcia)).toHaveLength(2);
  });

  it("AC-78 a member can't add an 11th address", async () => {
    const labels = Array.from({ length: 10 }, (_, index) => `Place ${index}`);
    const { groupId, member } = await groupWithAddresses(...labels);
    const response = await addAddress(member, groupId, newAddress);
    expect(response.status).toBe(409);
    expect(await errorOf(response)).toMatchObject({
      code: "RULE_VIOLATION",
      reason: "ADDRESS_LIMIT_REACHED",
    });
    expect(await addressesOf(groupId)).toHaveLength(10);
  });

  it("BR-27 two additions at once don't pass the limit", async () => {
    const labels = Array.from({ length: 9 }, (_, index) => `Place ${index}`);
    const { groupId, member } = await groupWithAddresses(...labels);
    const responses = await Promise.all([
      addAddress(member, groupId, newAddress),
      addAddress(member, groupId, { ...newAddress, label: "Mom's house" }),
    ]);
    expect(responses.map(({ status }) => status).sort()).toEqual([201, 409]);
    const refused = responses.find(({ status }) => status === 409);
    expect((await errorOf(refused as Response)).reason).toBe(
      "ADDRESS_LIMIT_REACHED",
    );
    expect(await addressesOf(groupId)).toHaveLength(10);
  });

  it("BR-32 invalid address fields are named", async () => {
    const { groupId, member } = await newGroup();
    const response = await addAddress(member, groupId, {
      label: "",
      receiverName: "a".repeat(101),
      phone: "123",
      address: "a".repeat(501),
      country: "XK",
    });
    expect(response.status).toBe(422);
    expect(await errorOf(response)).toMatchObject({
      code: "VALIDATION_FAILED",
      fields: {
        label: "required",
        receiverName: "too_long",
        phone: "invalid",
        address: "too_long",
        country: "invalid",
      },
    });
    expect(await addressesOf(groupId)).toHaveLength(0);
  });

  it("BR-32 a phone typed with spaces is stored in E.164", async () => {
    const { groupId, member } = await newGroup();
    const response = await addAddress(member, groupId, newAddress);
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      phone: "+5351234567",
      country: "CU",
    });
  });
});

describe("PATCH /delivery-addresses/{addressId}", () => {
  it("FR-27 a member edits an address", async () => {
    const { member, ids, groupId } = await groupWithAddresses(
      "Grandma's house",
      "Mom's house",
    );
    const [grandmas, moms] = ids as [string, string];
    const before = await addressRow(moms);
    const response = await editAddress(member, moms, {
      receiverName: "Rosa Martínez",
      address: "Avenida 42 #1902",
    });
    expect(response.status).toBe(200);
    const body = await response.json();
    expectMatchesSchema(deliveryAddressSchema, body);
    expect(body).toEqual({
      id: moms,
      label: "Mom's house",
      receiverName: "Rosa Martínez",
      phone: before?.phone,
      address: "Avenida 42 #1902",
      country: before?.country,
      isDefault: false,
    });
    const defaults = (await addressesOf(groupId)).filter(
      ({ isDefault }) => isDefault,
    );
    expect(defaults.map(({ id }) => id)).toEqual([grandmas]);
  });

  it("AC-77 a buyer can't edit an address", async () => {
    const before = await addressRow(momsHouse);
    const response = await editAddress("juan", momsHouse, {
      receiverName: "Someone else",
    });
    expect(response.status).toBe(403);
    expect((await errorOf(response)).code).toBe("FORBIDDEN");
    expect(await addressRow(momsHouse)).toEqual(before);
  });

  it("BR-27 a member makes another address the default", async () => {
    const { member, ids, groupId } = await groupWithAddresses(
      "Grandma's house",
      "Mom's house",
    );
    const [grandmas, moms] = ids as [string, string];
    const response = await editAddress(member, moms, { isDefault: true });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ id: moms, isDefault: true });

    const list = await (await listAddresses(member, groupId)).json();
    expect(
      list.deliveryAddresses.map(
        ({ id, isDefault }: { id: string; isDefault: boolean }) => [
          id,
          isDefault,
        ],
      ),
    ).toEqual([
      [moms, true],
      [grandmas, false],
    ]);
  });

  it("BR-27 making the default the default again changes nothing", async () => {
    const before = await addressRow(grandmasHouse);
    const response = await editAddress("ana", grandmasHouse, {
      isDefault: true,
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      id: grandmasHouse,
      isDefault: true,
    });
    expect(await addressRow(grandmasHouse)).toEqual(before);
  });

  it("BR-27 the default can't be unset", async () => {
    const response = await editAddress("ana", grandmasHouse, {
      isDefault: false,
    });
    expect(response.status).toBe(422);
    expect((await errorOf(response)).code).toBe("VALIDATION_FAILED");
    expect((await addressRow(grandmasHouse))?.isDefault).toBe(true);
  });

  it("FR-27 an edit that changes nothing is refused", async () => {
    const response = await editAddress("ana", momsHouse, {});
    expect(response.status).toBe(422);
    expect((await errorOf(response)).code).toBe("VALIDATION_FAILED");
  });

  it("BR-12 a buyer can't choose the default", async () => {
    const response = await editAddress("juan", momsHouse, { isDefault: true });
    expect(response.status).toBe(403);
    expect((await errorOf(response)).code).toBe("FORBIDDEN");
    expect((await addressRow(grandmasHouse))?.isDefault).toBe(true);
    expect((await addressRow(momsHouse))?.isDefault).toBe(false);
  });
});

describe("DELETE /delivery-addresses/{addressId}", () => {
  it("AC-79 a member can't delete the default while another address exists", async () => {
    const { member, ids, groupId } = await groupWithAddresses(
      "Grandma's house",
      "Mom's house",
    );
    const [grandmas, moms] = ids as [string, string];
    const refused = await deleteAddress(member, grandmas);
    expect(refused.status).toBe(409);
    expect(await errorOf(refused)).toMatchObject({
      code: "RULE_VIOLATION",
      reason: "DEFAULT_ADDRESS_NOT_DELETABLE",
    });
    expect(await addressesOf(groupId)).toHaveLength(2);

    expect((await editAddress(member, moms, { isDefault: true })).status).toBe(
      200,
    );
    expect((await deleteAddress(member, grandmas)).status).toBe(204);
    const remaining = await addressesOf(groupId);
    expect(remaining.map(({ id, isDefault }) => [id, isDefault])).toEqual([
      [moms, true],
    ]);
  });

  it("BR-27 a member deletes an address that isn't the default", async () => {
    const { member, ids, groupId } = await groupWithAddresses(
      "Grandma's house",
      "Mom's house",
    );
    const [grandmas, moms] = ids as [string, string];
    expect((await deleteAddress(member, moms)).status).toBe(204);
    const remaining = await addressesOf(groupId);
    expect(remaining.map(({ id, isDefault }) => [id, isDefault])).toEqual([
      [grandmas, true],
    ]);
  });

  it("BR-27 a member deletes the group's only address", async () => {
    const { member, ids, groupId } = await groupWithAddresses("Only place");
    expect((await deleteAddress(member, ids[0] as string)).status).toBe(204);
    expect(await addressesOf(groupId)).toHaveLength(0);
  });

  it("BR-12 a buyer can't delete an address", async () => {
    const response = await deleteAddress("juan", momsHouse);
    expect(response.status).toBe(403);
    expect((await errorOf(response)).code).toBe("FORBIDDEN");
    expect(await addressRow(momsHouse)).toBeDefined();
  });
});

describe("BR-13 addresses outside the user's groups", () => {
  it("BR-13 a user outside the group can't edit or delete an address", async () => {
    const before = await addressRow(momsHouse);
    const { member: outsider } = await newGroup();
    const attempts = [
      editAddress(outsider, momsHouse, { label: "Taken" }),
      deleteAddress(outsider, momsHouse),
      editAddress("ana", "not-a-uuid", { label: "Taken" }),
      deleteAddress("ana", "not-a-uuid"),
      editAddress("ana", randomUUID(), { label: "Taken" }),
      deleteAddress("ana", randomUUID()),
    ];
    for (const response of await Promise.all(attempts)) {
      expect(response.status).toBe(404);
      expect((await errorOf(response)).code).toBe("NOT_AVAILABLE");
    }
    expect(await addressRow(momsHouse)).toEqual(before);
  });
});
