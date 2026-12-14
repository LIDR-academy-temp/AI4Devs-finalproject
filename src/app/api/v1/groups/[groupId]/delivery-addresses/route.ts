import { defineRoute } from "@/server/http/route";

import { getDeliveryAddresses, postDeliveryAddress } from "./definitions";

export const GET = defineRoute(getDeliveryAddresses);
export const POST = defineRoute(postDeliveryAddress);
