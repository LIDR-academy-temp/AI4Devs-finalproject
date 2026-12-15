import { defineRoute } from "@/server/http/route";

import { postShipment } from "./definitions";

export const POST = defineRoute(postShipment);
