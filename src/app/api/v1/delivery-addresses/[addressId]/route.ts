import { defineRoute } from "@/server/http/route";

import { deleteDeliveryAddressById, patchDeliveryAddress } from "./definitions";

export const PATCH = defineRoute(patchDeliveryAddress);
export const DELETE = defineRoute(deleteDeliveryAddressById);
