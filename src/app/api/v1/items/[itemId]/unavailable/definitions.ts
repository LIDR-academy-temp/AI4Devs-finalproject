import { z } from "zod";

import { routeDefinition } from "@/server/http/route";
import { itemSchema, unavailableRequestSchema } from "@/server/http/schemas";
import { markUnavailable } from "@/server/services/item-status";

// Couldn't buy it (docs/05-API.md, section 2).

const params = z.object({ itemId: z.uuid() });

export const postUnavailable = routeDefinition({
  method: "POST",
  path: "/items/{itemId}/unavailable",
  summary:
    "Couldn't buy it: mark an item as unavailable, with a required note saying why. Only the item's buyer, while it is reserved (FR-26, BR-12, BR-25).",
  params,
  body: unavailableRequestSchema,
  response: itemSchema,
  errors: ["ITEM_CHANGED"],
  handler: async ({ params, body }, { db, clock, user, language }) =>
    markUnavailable(db, clock, user.id, params.itemId, body, language),
});
