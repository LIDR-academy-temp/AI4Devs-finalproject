import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { seedIds } from "../../scripts/seed-data";
import {
  getRecipients,
  postRecipient,
} from "../../src/app/api/v1/groups/[groupId]/recipients/definitions";
import { getItemById } from "../../src/app/api/v1/items/[itemId]/definitions";
import {
  getRecipientById,
  patchRecipient,
} from "../../src/app/api/v1/recipients/[recipientId]/definitions";
import { recipients } from "../../src/server/db/schema";
import { createRouteHandler } from "../../src/server/http/route";
import {
  itemWithDetailsSchema,
  recipientCollectionSchema,
  recipientSchema,
} from "../../src/server/http/schemas";
import {
  createRecipient,
  createRecipientWithDetails,
} from "../support/factories";
import {
  apiRequest,
  createTestDatabase,
  expectMatchesSchema,
  routeParams,
  type SeedSessionUser,
  testDependencies,
} from "../support/routes";

// GET and POST /groups/{groupId}/recipients, and GET and PATCH
// /recipients/{recipientId} (docs/05-API.md, section 2), against the seed
// (docs/04-DATA-MODEL.md, section 3). The database is reset once for the file,
// so the test that changes the seed's Anthony runs last.

const { pool, db } = createTestDatabase();
afterAll(() => pool.end());
const dependencies = testDependencies({ db });
const listHandler = createRouteHandler(getRecipients, dependencies);
const createHandler = createRouteHandler(postRecipient, dependencies);
const readHandler = createRouteHandler(getRecipientById, dependencies);
const editHandler = createRouteHandler(patchRecipient, dependencies);
const itemHandler = createRouteHandler(getItemById, dependencies);

const { groups } = seedIds;
const { anthony } = seedIds.recipients;

const ANTHONYS_DETAILS = [
  { name: "Shoe", value: "4" },
  { name: "Shirt", value: "M" },
];

let perezRecipientId: string;

beforeAll(async () => {
  const recipient = await createRecipient(db, {
    groupId: groups.perez,
    name: "Pérez recipient",
    notes: "Only for the Pérez group",
  });
  perezRecipientId = recipient.id;
});

function listGroupRecipients(as: SeedSessionUser, groupId: string) {
  return listHandler(
    apiRequest(`/groups/${groupId}/recipients`, { as }),
    routeParams({ groupId }),
  );
}

function createGroupRecipient(
  as: SeedSessionUser,
  groupId: string,
  body: unknown,
) {
  return createHandler(
    apiRequest(`/groups/${groupId}/recipients`, { as, method: "POST", body }),
    routeParams({ groupId }),
  );
}

function readRecipient(as: SeedSessionUser, recipientId: string) {
  return readHandler(
    apiRequest(`/recipients/${recipientId}`, { as }),
    routeParams({ recipientId }),
  );
}

function editRecipient(
  as: SeedSessionUser,
  recipientId: string,
  body: unknown,
) {
  return editHandler(
    apiRequest(`/recipients/${recipientId}`, { as, method: "PATCH", body }),
    routeParams({ recipientId }),
  );
}

function readItem(as: SeedSessionUser, itemId: string) {
  return itemHandler(
    apiRequest(`/items/${itemId}`, { as }),
    routeParams({ itemId }),
  );
}

async function recipientCount(groupId: string) {
  const rows = await db
    .select({ id: recipients.id })
    .from(recipients)
    .where(eq(recipients.groupId, groupId));
  return rows.length;
}

describe("GET /groups/{groupId}/recipients", () => {
  it("FR-09 a member lists the seed group's recipients", async () => {
    const response = await listGroupRecipients("ana", groups.garcia);

    expect(response.status).toBe(200);
    const body = await response.json();
    expectMatchesSchema(recipientCollectionSchema, body);
    expect(body).toEqual({
      recipients: [
        {
          id: anthony,
          name: "Anthony",
          notes: null,
          details: ANTHONYS_DETAILS,
        },
        {
          id: seedIds.recipients.grandma,
          name: "Grandma",
          notes: null,
          details: [{ name: "Allergy", value: "penicillin" }],
        },
        { id: seedIds.recipients.mom, name: "Mom", notes: null, details: [] },
      ],
    });
  });
});

describe("POST /groups/{groupId}/recipients", () => {
  it("FR-09 a member creates a recipient with a name only", async () => {
    const response = await createGroupRecipient("rosa", groups.garcia, {
      name: "  Uncle Pepe  ",
    });

    expect(response.status).toBe(201);
    const body = await response.json();
    expectMatchesSchema(recipientSchema, body);
    expect(body).toEqual({
      id: expect.any(String),
      name: "Uncle Pepe",
      notes: null,
      details: [],
    });
  });

  it("FR-10 a member creates a recipient with details and notes", async () => {
    const response = await createGroupRecipient("ana", groups.garcia, {
      name: "Cousin Lia",
      notes: "Prefers blue",
      details: ANTHONYS_DETAILS,
    });

    expect(response.status).toBe(201);
    const { id } = await response.json();
    const read = await readRecipient("ana", id);
    expect(read.status).toBe(200);
    const body = await read.json();
    expectMatchesSchema(recipientSchema, body);
    expect(body).toEqual({
      id,
      name: "Cousin Lia",
      notes: "Prefers blue",
      details: ANTHONYS_DETAILS,
    });
  });
});

describe("PATCH /recipients/{recipientId}", () => {
  it("FR-10 an edit removes a detail and clears the notes", async () => {
    const recipient = await createRecipientWithDetails(
      db,
      { groupId: groups.garcia, notes: "Old notes" },
      2,
    );

    const response = await editRecipient("ana", recipient.id, {
      notes: "",
      details: [{ name: "Detail 2", value: "Value 2" }],
    });

    expect(response.status).toBe(200);
    const body = await response.json();
    expectMatchesSchema(recipientSchema, body);
    expect(body.notes).toBeNull();
    expect(body.details).toEqual([{ name: "Detail 2", value: "Value 2" }]);
  });

  it("FR-09 an edit without details keeps them", async () => {
    const recipient = await createRecipientWithDetails(
      db,
      { groupId: groups.garcia },
      2,
    );

    const response = await editRecipient("rosa", recipient.id, {
      name: "Renamed",
    });

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.name).toBe("Renamed");
    expect(body.details).toEqual([
      { name: "Detail 1", value: "Value 1" },
      { name: "Detail 2", value: "Value 2" },
    ]);
  });
});

describe("simultaneous edits", () => {
  it("FR-10 two simultaneous edits leave one whole list of details", async () => {
    for (let round = 0; round < 10; round += 1) {
      const recipient = await createRecipientWithDetails(
        db,
        { groupId: groups.garcia },
        3,
      );
      const ana = Array.from({ length: 12 }, (_, index) => ({
        name: `Ana ${index + 1}`,
        value: "A",
      }));
      const rosa = Array.from({ length: 12 }, (_, index) => ({
        name: `Rosa ${index + 1}`,
        value: "R",
      }));

      const responses = await Promise.all([
        editRecipient("ana", recipient.id, { details: ana }),
        editRecipient("rosa", recipient.id, { details: rosa }),
      ]);

      expect(responses.map((response) => response.status)).toEqual([200, 200]);
      const { details } = await (
        await readRecipient("ana", recipient.id)
      ).json();
      expect([ana, rosa]).toContainEqual(details);
    }
  });
});

describe("field limits", () => {
  it("AC-36 a 21st detail is refused", async () => {
    const recipient = await createRecipientWithDetails(
      db,
      { groupId: groups.garcia },
      20,
    );
    const before = await (await readRecipient("ana", recipient.id)).json();

    const response = await editRecipient("ana", recipient.id, {
      details: [...before.details, { name: "Hat", value: "M" }],
    });

    expect(response.status).toBe(422);
    const body = await response.json();
    expect(body.error.code).toBe("VALIDATION_FAILED");
    expect(body.error.fields).toEqual({ details: "too_big" });
    const after = await (await readRecipient("ana", recipient.id)).json();
    expect(after.details).toHaveLength(20);
    expect(after).toEqual(before);
  });

  it("BR-32 an empty name is refused", async () => {
    const count = await recipientCount(groups.garcia);

    const response = await createGroupRecipient("ana", groups.garcia, {
      name: "   ",
    });

    expect(response.status).toBe(422);
    const body = await response.json();
    expect(body.error.fields).toEqual({ name: "required" });
    expect(await recipientCount(groups.garcia)).toBe(count);
  });

  it("BR-32 a detail outside its limits is refused", async () => {
    const recipient = await createRecipientWithDetails(
      db,
      { groupId: groups.garcia },
      1,
    );

    const emptyValue = await editRecipient("ana", recipient.id, {
      details: [{ name: "Shoe", value: "  " }],
    });
    const longName = await editRecipient("ana", recipient.id, {
      details: [
        { name: "Shoe", value: "4" },
        { name: "x".repeat(41), value: "M" },
      ],
    });

    expect(emptyValue.status).toBe(422);
    expect((await emptyValue.json()).error.fields).toEqual({
      "details.0.value": "required",
    });
    expect(longName.status).toBe(422);
    expect((await longName.json()).error.fields).toEqual({
      "details.1.name": "too_long",
    });
    const after = await (await readRecipient("ana", recipient.id)).json();
    expect(after.details).toEqual([{ name: "Detail 1", value: "Value 1" }]);
  });

  it("BR-32 notes over 1,000 characters are refused", async () => {
    const response = await createGroupRecipient("ana", groups.garcia, {
      name: "Long notes",
      notes: "x".repeat(1001),
    });

    expect(response.status).toBe(422);
    expect((await response.json()).error.fields).toEqual({
      notes: "too_long",
    });
  });
});

describe("access", () => {
  it("AC-37 a buyer can't view or edit the group's recipients", async () => {
    const count = await recipientCount(groups.garcia);
    const before = await (await readRecipient("ana", anthony)).json();

    const responses = [
      await listGroupRecipients("juan", groups.garcia),
      await createGroupRecipient("juan", groups.garcia, { name: "Juan's" }),
      await readRecipient("juan", anthony),
      await editRecipient("juan", anthony, { notes: "Changed by a buyer" }),
    ];

    for (const response of responses) {
      expect(response.status).toBe(403);
      const text = await response.text();
      expect(JSON.parse(text).error.code).toBe("FORBIDDEN");
      expect(text).not.toContain("Anthony");
      expect(text).not.toContain("Shoe");
    }
    expect(await (await readRecipient("ana", anthony)).json()).toEqual(before);
    expect(await recipientCount(groups.garcia)).toBe(count);

    // Juan sees Anthony's details inside Anthony's items (FR-22).
    const item = await readItem("juan", seedIds.items.reservedByJuan);
    expect(item.status).toBe(200);
    const body = await item.json();
    expectMatchesSchema(itemWithDetailsSchema, body);
    expect(body.recipient).toEqual({
      id: anthony,
      name: "Anthony",
      notes: null,
      details: ANTHONYS_DETAILS,
    });
  });

  it("BR-13 a recipient of another group is not available", async () => {
    const missingRecipient = randomUUID();
    const missingGroup = randomUUID();

    const pairs = [
      [
        await readRecipient("ana", perezRecipientId),
        await readRecipient("ana", missingRecipient),
      ],
      [
        await editRecipient("ana", perezRecipientId, { name: "Taken" }),
        await editRecipient("ana", missingRecipient, { name: "Taken" }),
      ],
      [
        await listGroupRecipients("ana", groups.perez),
        await listGroupRecipients("ana", missingGroup),
      ],
      [
        await createGroupRecipient("ana", groups.perez, { name: "Taken" }),
        await createGroupRecipient("ana", missingGroup, { name: "Taken" }),
      ],
    ];

    for (const [other, missing] of pairs) {
      expect(other?.status).toBe(404);
      expect(missing?.status).toBe(404);
      const otherText = await other!.text();
      expect(JSON.parse(otherText).error.code).toBe("NOT_AVAILABLE");
      expect(otherText).toBe(await missing!.text());
    }
    const [perez] = await db
      .select({ name: recipients.name })
      .from(recipients)
      .where(eq(recipients.id, perezRecipientId));
    expect(perez?.name).toBe("Pérez recipient");
  });
});

// Changes the seed's Anthony, so it runs after the tests that read him.
describe("Anthony's details", () => {
  it("AC-35 a member adds a detail to Anthony", async () => {
    const response = await editRecipient("ana", anthony, {
      details: [...ANTHONYS_DETAILS, { name: "Hair dye", value: "brown 5.3" }],
    });

    expect(response.status).toBe(200);
    const expected = [
      ...ANTHONYS_DETAILS,
      { name: "Hair dye", value: "brown 5.3" },
    ];
    const recipient = await (await readRecipient("ana", anthony)).json();
    expect(recipient.details).toEqual(expected);
    const item = await (await readItem("ana", seedIds.items.pending)).json();
    expect(item.recipient.details).toEqual(expected);
  });
});
