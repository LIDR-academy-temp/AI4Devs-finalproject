import { defineRoute } from "@/server/http/route";

import { getRecipientById, patchRecipient } from "./definitions";

export const GET = defineRoute(getRecipientById);
export const PATCH = defineRoute(patchRecipient);
