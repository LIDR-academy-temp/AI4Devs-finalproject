import { z } from "zod";

import { routeDefinition } from "@/server/http/route";
import {
  deliveryAddressSchema,
  updateDeliveryAddressRequestSchema,
} from "@/server/http/schemas";
import {
  deleteDeliveryAddress,
  updateDeliveryAddress,
} from "@/server/services/delivery-addresses";

// One delivery address (docs/05-API.md, section 2).

const params = z.object({ addressId: z.uuid() });

export const patchDeliveryAddress = routeDefinition({
  method: "PATCH",
  path: "/delivery-addresses/{addressId}",
  summary:
    "Edit a delivery address, or make it the group's default with `isDefault: true`, which takes the default from the previous one. Members only (FR-27, BR-12, BR-27, BR-32).",
  params,
  body: updateDeliveryAddressRequestSchema,
  response: deliveryAddressSchema,
  errors: ["FORBIDDEN"],
  handler: async ({ params, body }, { db, clock, user }) =>
    updateDeliveryAddress(db, clock, user.id, params.addressId, body),
});

export const deleteDeliveryAddressById = routeDefinition({
  method: "DELETE",
  path: "/delivery-addresses/{addressId}",
  summary:
    "Delete a delivery address. The default can't be deleted while the group has other addresses (`DEFAULT_ADDRESS_NOT_DELETABLE`). Members only (FR-27, BR-12, BR-27).",
  params,
  errors: ["FORBIDDEN", "RULE_VIOLATION"],
  handler: async ({ params }, { db, user }) =>
    deleteDeliveryAddress(db, user.id, params.addressId),
});
