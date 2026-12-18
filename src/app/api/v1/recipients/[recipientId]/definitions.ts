import { z } from "zod";

import { routeDefinition } from "@/server/http/route";
import {
  recipientSchema,
  updateRecipientRequestSchema,
} from "@/server/http/schemas";
import { getRecipient, updateRecipient } from "@/server/services/recipients";

// One recipient (docs/05-API.md, section 2). Deleting one comes in milestone 2.

const params = z.object({ recipientId: z.uuid() });

export const getRecipientById = routeDefinition({
  method: "GET",
  path: "/recipients/{recipientId}",
  summary: "One recipient, with their notes and details. Members only (BR-12).",
  params,
  response: recipientSchema,
  errors: ["FORBIDDEN"],
  handler: async ({ params }, { db, user }) =>
    getRecipient(db, user.id, params.recipientId),
});

export const patchRecipient = routeDefinition({
  method: "PATCH",
  path: "/recipients/{recipientId}",
  summary:
    "Edit a recipient. `details`, when sent, replaces the whole list in the order sent. Members only (FR-10, BR-12, BR-32).",
  params,
  body: updateRecipientRequestSchema,
  response: recipientSchema,
  errors: ["FORBIDDEN"],
  handler: async ({ params, body }, { db, clock, user }) =>
    updateRecipient(db, clock, user.id, params.recipientId, body),
});
