import { z } from "zod";

import { routeDefinition } from "@/server/http/route";
import {
  createShipmentRequestSchema,
  shipmentSchema,
} from "@/server/http/schemas";
import { requestTimeZone } from "@/server/http/time-zone";
import { createShipment } from "@/server/services/shipments";

// Marking items as shipped (docs/05-API.md, sections 2 and 3).

const params = z.object({ groupId: z.uuid() });

export const postShipment = routeDefinition({
  method: "POST",
  path: "/groups/{groupId}/shipments",
  summary:
    "Mark one or more items as shipped, in one shipment. Every item must be purchased by the current user and in this group; the delivery address is copied into the shipment (FR-29, BR-11, BR-28). An item of this group that isn't purchased, or isn't the user's, is ITEM_CHANGED; an ID that isn't an item of this group, an address that isn't the group's, and a ship date later than today are VALIDATION_FAILED field errors on itemIds, deliveryAddressId, and shipDate.",
  params,
  body: createShipmentRequestSchema,
  response: shipmentSchema,
  successStatus: 201,
  errors: ["ITEM_CHANGED"],
  handler: async ({ params, body }, { db, clock, user, language, request }) =>
    createShipment(
      db,
      clock,
      user.id,
      params.groupId,
      body,
      requestTimeZone(request),
      language,
    ),
});
