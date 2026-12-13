import { z } from "zod";

import { routeDefinition } from "@/server/http/route";
import {
  createRecipientRequestSchema,
  recipientCollectionSchema,
  recipientSchema,
} from "@/server/http/schemas";
import { createRecipient, listRecipients } from "@/server/services/recipients";

// A group's recipients (docs/05-API.md, section 2).

const params = z.object({ groupId: z.uuid() });

export const getRecipients = routeDefinition({
  method: "GET",
  path: "/groups/{groupId}/recipients",
  summary:
    "The group's recipients by name, with their notes and details. Members only (BR-12).",
  params,
  response: recipientCollectionSchema,
  errors: ["FORBIDDEN"],
  handler: async ({ params }, { db, user }) => ({
    recipients: await listRecipients(db, user.id, params.groupId),
  }),
});

export const postRecipient = routeDefinition({
  method: "POST",
  path: "/groups/{groupId}/recipients",
  summary:
    "Create a recipient with optional notes and details. Members only (FR-09, BR-12, BR-32).",
  params,
  body: createRecipientRequestSchema,
  response: recipientSchema,
  successStatus: 201,
  errors: ["FORBIDDEN"],
  handler: async ({ params, body }, { db, clock, user }) =>
    createRecipient(db, clock, user.id, params.groupId, body),
});
