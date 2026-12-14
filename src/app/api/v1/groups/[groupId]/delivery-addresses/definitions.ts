import { z } from "zod";

import { routeDefinition } from "@/server/http/route";
import {
  createDeliveryAddressRequestSchema,
  deliveryAddressCollectionSchema,
  deliveryAddressSchema,
} from "@/server/http/schemas";
import {
  createDeliveryAddress,
  listDeliveryAddresses,
} from "@/server/services/delivery-addresses";

// A group's delivery addresses (docs/05-API.md, section 2).

const params = z.object({ groupId: z.uuid() });

export const getDeliveryAddresses = routeDefinition({
  method: "GET",
  path: "/groups/{groupId}/delivery-addresses",
  summary:
    "The group's delivery addresses, the default first, then by when they were added. Members and buyers (FR-27, BR-12).",
  params,
  response: deliveryAddressCollectionSchema,
  handler: async ({ params }, { db, user }) => ({
    deliveryAddresses: await listDeliveryAddresses(db, user.id, params.groupId),
  }),
});

export const postDeliveryAddress = routeDefinition({
  method: "POST",
  path: "/groups/{groupId}/delivery-addresses",
  summary:
    "Add a delivery address. The group's first address becomes its default; a group has at most 10 (`ADDRESS_LIMIT_REACHED`). Members only (FR-27, BR-12, BR-27, BR-32).",
  params,
  body: createDeliveryAddressRequestSchema,
  response: deliveryAddressSchema,
  successStatus: 201,
  errors: ["FORBIDDEN", "RULE_VIOLATION"],
  handler: async ({ params, body }, { db, clock, user }) =>
    createDeliveryAddress(db, clock, user.id, params.groupId, body),
});
