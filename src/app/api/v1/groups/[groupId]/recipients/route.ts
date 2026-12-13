import { defineRoute } from "@/server/http/route";

import { getRecipients, postRecipient } from "./definitions";

export const GET = defineRoute(getRecipients);
export const POST = defineRoute(postRecipient);
