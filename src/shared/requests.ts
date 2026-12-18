import { z } from "zod";

import { fields } from "./fields";
import { LANGUAGES } from "./languages";

// Request bodies and queries, built from the BR-32 fields, so the browser and
// the server validate the same way (FR-39).

/** One last step (FR-02, FR-03): language, WhatsApp number (BR-04), and the age and terms box (BR-01). */
export const onboardingRequestShape = {
  language: z.enum(LANGUAGES),
  whatsappNumber: fields.phone,
  /** The "I am 18 or older and accept the terms" box, which must be checked. */
  acceptsTerms: z.literal(true),
  /**
   * The invitation the user is signing up through, if any (BR-06). A code that
   * isn't usable, or isn't shaped like one, is ignored, never refused.
   */
  invitationCode: z.string().optional().meta({
    description:
      "The invitation the user signs up through; a pending invitation that hasn't expired skips getting started (BR-06). Any other value is ignored.",
  }),
};

export const onboardingRequest = z.object(onboardingRequestShape);

/** A new invitation (FR-06): its type, and the optional name of the person invited (BR-32). */
export const createInvitationRequestShape = {
  type: z.enum(["member", "buyer"]),
  inviteeName: fields.inviteeName.optional(),
};

export const createInvitationRequest = z.object(createInvitationRequestShape);

/** Profile (FR-04). The WhatsApp number can be changed but not removed (BR-04). */
export const updateMeRequestShape = {
  language: z.enum(LANGUAGES).optional(),
  whatsappNumber: fields.phone.optional(),
  receiveEmails: z.boolean().optional(),
};

/** True when the request names at least one field. */
export function namesAField(body: Record<string, unknown>) {
  return Object.values(body).some((value) => value !== undefined);
}

export const updateMeRequest = z
  .object(updateMeRequestShape)
  .refine(namesAField, { message: "nothing to change" });

export const ITEM_STATUSES = [
  "pending",
  "reserved",
  "purchased",
  "shipped",
  "unavailable",
] as const;

export type ItemStatus = (typeof ITEM_STATUSES)[number];

/** Optional text: empty after trimming means no value. */
const optionalNote = fields.note
  .transform((value) => (value === "" ? null : value))
  .nullable()
  .optional();

export const createListRequestShape = { name: fields.name };

export const createListRequest = z.object(createListRequestShape);

export const createItemRequestShape = {
  name: fields.name,
  recipientId: z.uuid().nullable().optional(),
  url: fields.link.nullable().optional(),
  quantity: fields.quantity.default(1),
  notes: optionalNote,
};

export const createItemRequest = z.object(createItemRequestShape);

export const updateItemRequestShape = {
  /** The version the member last saw (BR-20). */
  version: z.number().int().min(1),
  name: fields.name.optional(),
  recipientId: z.uuid().nullable().optional(),
  url: fields.link.nullable().optional(),
  quantity: fields.quantity.optional(),
  notes: optionalNote,
  /** Another list of the same group (FR-16). */
  listId: z.uuid().optional(),
};

/**
 * True when the edit changes something besides the version. An edit that
 * doesn't is accepted only for an unavailable item, which it returns to
 * pending (BR-19), so the item service checks it, knowing the status.
 */
export function changesSomething(body: Record<string, unknown>) {
  return Object.entries(body).some(
    ([key, value]) => key !== "version" && value !== undefined,
  );
}

export const updateItemRequest = z.object(updateItemRequestShape);

export const itemFiltersShape = {
  /** A recipient's ID, or `none` for items with no recipient. */
  recipientId: z.union([z.uuid(), z.literal("none")]).optional(),
  status: z.enum(ITEM_STATUSES).optional(),
};

export const itemFilters = z.object(itemFiltersShape);

/** Mark as purchased (FR-25): an optional buyer note (BR-25, BR-32). */
export const purchaseRequestShape = { buyerNote: optionalNote };

/**
 * Couldn't buy it (FR-26): a note saying why, required (BR-25), so a note
 * that is empty after trimming counts as missing (BR-32).
 */
export const unavailableRequestShape = { unavailableNote: fields.note.min(1) };

export const unavailableRequest = z.object(unavailableRequestShape);

/** To buy (FR-21): filter by group, by list, or both. */
export const toBuyFiltersShape = {
  groupId: z.uuid().optional(),
  listId: z.uuid().optional(),
};

/** A new recipient (FR-09, FR-10): a name, optional notes, and details in order (BR-32). */
export const createRecipientRequestShape = {
  name: fields.name,
  notes: optionalNote,
  details: fields.recipientDetails.optional(),
};

export const createRecipientRequest = z.object(createRecipientRequestShape);

/** A recipient edit. `details`, when sent, replaces the whole list in the order sent. */
export const updateRecipientRequestShape = {
  name: fields.name.optional(),
  notes: optionalNote,
  details: fields.recipientDetails.optional(),
};

export const updateRecipientRequest = z
  .object(updateRecipientRequestShape)
  .refine(namesAField, { message: "nothing to change" });

/** The shipping services (BR-28), in the order the sheet offers them. */
export const SHIPPING_SERVICES = ["maritime", "air"] as const;

export type ShippingService = (typeof SHIPPING_SERVICES)[number];

/**
 * Mark as shipped (FR-29, BR-28): the items, each once, the ship date, the
 * agency, the service, and the delivery address, null only when the group has
 * none. Whether the date is later than today depends on the buyer's day, so
 * the service and the sheet check it with `notAfterToday`.
 */
export const createShipmentRequestShape = {
  itemIds: z
    .array(z.uuid())
    .min(1)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "invalid",
    }),
  shipDate: fields.shipDate,
  agency: fields.agency,
  service: z.enum(SHIPPING_SERVICES),
  deliveryAddressId: z
    .uuid()
    .nullish()
    .transform((value) => value ?? null),
};

export const createShipmentRequest = z.object(createShipmentRequestShape);

/** A new delivery address (FR-27): label, receiver's name, phone, address, and country (BR-32). */
export const createDeliveryAddressRequestShape = {
  label: fields.name,
  receiverName: fields.name,
  phone: fields.phone,
  address: fields.deliveryAddress,
  country: fields.country,
};

export const createDeliveryAddressRequest = z.object(
  createDeliveryAddressRequestShape,
);

/**
 * A delivery address edit: any of its fields, and `isDefault: true` to make it
 * the group's default (BR-27). The default can't be unset, only moved, so
 * `false` is refused.
 */
export const updateDeliveryAddressRequestShape = {
  label: fields.name.optional(),
  receiverName: fields.name.optional(),
  phone: fields.phone.optional(),
  address: fields.deliveryAddress.optional(),
  country: fields.country.optional(),
  isDefault: z.literal(true).optional(),
};

export const updateDeliveryAddressRequest = z
  .object(updateDeliveryAddressRequestShape)
  .refine(namesAField, { message: "nothing to change" });
