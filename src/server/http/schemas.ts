import "./zod-openapi";

import { z } from "zod";

import { LANGUAGES } from "../../shared/languages";
import { fieldLimits } from "../../shared/limits";
import {
  createInvitationRequestShape,
  createItemRequestShape,
  createDeliveryAddressRequestShape,
  createListRequestShape,
  createRecipientRequestShape,
  createShipmentRequestShape,
  ITEM_STATUSES,
  itemFiltersShape,
  namesAField,
  onboardingRequestShape,
  purchaseRequestShape,
  SHIPPING_SERVICES,
  toBuyFiltersShape,
  unavailableRequestShape,
  updateDeliveryAddressRequestShape,
  updateItemRequestShape,
  updateMeRequestShape,
  updateRecipientRequestShape,
} from "../../shared/requests";
import { openApiRegistry } from "./openapi";

// Response schemas shared by several endpoints, registered by name so the
// OpenAPI document refers to them (docs/05-API.md, section 3).

export const membershipTypeSchema = openApiRegistry.register(
  "MembershipType",
  z.enum(["member", "buyer"]),
);

export const personRefSchema = openApiRegistry.register(
  "PersonRef",
  z.object({
    id: z.uuid(),
    name: z
      .string()
      .meta({ description: '"Former user" for deleted accounts' }),
  }),
);

export const membershipSchema = openApiRegistry.register(
  "Membership",
  z.object({
    groupId: z.uuid(),
    groupName: z.string(),
    type: membershipTypeSchema,
    isOwner: z.boolean(),
  }),
);

export const meSchema = openApiRegistry.register(
  "Me",
  z.object({
    id: z.uuid(),
    name: z.string().nullable(),
    email: z.string().nullable(),
    image: z.string().nullable(),
    language: z
      .enum(LANGUAGES)
      .nullable()
      .meta({ description: "Null until onboarding" }),
    whatsappNumber: z
      .string()
      .nullable()
      .meta({ description: "E.164; null until onboarding" }),
    receiveEmails: z.boolean(),
    onboarded: z.boolean(),
    hasPurchases: z.boolean().meta({
      description:
        "The user is the buyer of a reserved or purchased item, which gives a member the My purchases tab (FR-08)",
    }),
    memberships: z.array(membershipSchema),
  }),
);

export const groupSummarySchema = openApiRegistry.register(
  "GroupSummary",
  z.object({
    id: z.uuid(),
    name: z.string(),
    type: membershipTypeSchema,
    isOwner: z.boolean(),
  }),
);

export const groupListSchema = openApiRegistry.register(
  "GroupList",
  z.object({ groups: z.array(groupSummarySchema) }),
);

export const groupMemberSchema = openApiRegistry.register(
  "GroupMember",
  personRefSchema.extend({
    isOwner: z.boolean(),
    email: z
      .string()
      .nullable()
      .meta({ description: "Null for a deleted account (FR-07, BR-05)" }),
  }),
);

export const groupBuyerSchema = openApiRegistry.register(
  "GroupBuyer",
  personRefSchema.extend({
    whatsappNumber: z.string().nullable().meta({
      description: "E.164; null for a deleted account (BR-04, BR-05)",
    }),
  }),
);

export const groupSchema = openApiRegistry.register(
  "Group",
  z.object({
    id: z.uuid(),
    name: z.string(),
    members: z.array(groupMemberSchema),
    buyers: z.array(groupBuyerSchema),
  }),
);

// Invitations (docs/05-API.md, section 2; FR-06, BR-08, BR-09).

export const createInvitationRequestSchema = openApiRegistry.register(
  "CreateInvitationRequest",
  z.object(createInvitationRequestShape),
);

export const invitationSchema = openApiRegistry.register(
  "Invitation",
  z.object({
    id: z.uuid(),
    type: membershipTypeSchema,
    inviteeName: z
      .string()
      .nullable()
      .meta({ description: "The name the member gave, if any (BR-32)" }),
    expiresAt: z.iso.datetime(),
  }),
);

export const invitationCollectionSchema = openApiRegistry.register(
  "InvitationCollection",
  z.object({ invitations: z.array(invitationSchema) }),
);

export const createdInvitationSchema = openApiRegistry.register(
  "CreatedInvitation",
  invitationSchema.extend({
    link: z.url().meta({
      description:
        "The Invitation screen's address, holding the single-use code (BR-08)",
    }),
  }),
);

export const invitationPreviewSchema = openApiRegistry.register(
  "InvitationPreview",
  z.object({
    inviterName: z
      .string()
      .meta({ description: '"Former user" for a deleted account' }),
    groupName: z.string(),
    type: membershipTypeSchema,
    alreadyInGroup: z.boolean().meta({
      description:
        "The signed-in user already has the access the invitation gives (BR-09); false when signed out",
    }),
  }),
);

export const acceptedInvitationSchema = openApiRegistry.register(
  "AcceptedInvitation",
  z.object({ groupId: z.uuid(), type: membershipTypeSchema }),
);

// Lists and items (docs/05-API.md, section 3). Request schemas are rebuilt here
// from the shared shapes, so they can be named in the document.

export const listSchema = openApiRegistry.register(
  "List",
  z.object({ id: z.uuid(), name: z.string() }),
);

export const listCollectionSchema = openApiRegistry.register(
  "ListCollection",
  z.object({ lists: z.array(listSchema) }),
);

export const createListRequestSchema = openApiRegistry.register(
  "CreateListRequest",
  z.object(createListRequestShape),
);

export const itemStatusSchema = openApiRegistry.register(
  "ItemStatus",
  z.enum(ITEM_STATUSES),
);

export const itemSchema = openApiRegistry.register(
  "Item",
  z.object({
    id: z.uuid(),
    listId: z.uuid(),
    name: z.string().max(fieldLimits.name.max),
    notes: z.string().max(fieldLimits.note.max).nullable(),
    url: z.url().max(fieldLimits.link.max).nullable(),
    storeName: z.string().nullable(),
    thumbnailUrl: z.url().nullable(),
    linkStatus: z.enum(["none", "pending", "done", "failed"]),
    quantity: z
      .number()
      .int()
      .min(fieldLimits.quantity.min)
      .max(fieldLimits.quantity.max),
    status: itemStatusSchema,
    recipient: personRefSchema.nullable(),
    buyer: personRefSchema.nullable(),
    buyerNote: z.string().nullable(),
    unavailableNote: z.string().nullable().meta({
      description:
        "Why the buyer couldn't buy it; set only while the item is unavailable (BR-25)",
    }),
    shipmentId: z.uuid().nullable(),
    updatedAfterReservation: z.boolean(),
    version: z.number().int(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  }),
);

// Recipients (docs/05-API.md, section 2).

export const recipientDetailSchema = openApiRegistry.register(
  "RecipientDetail",
  z.object({
    name: z.string().max(fieldLimits.recipientDetails.name.max),
    value: z.string().max(fieldLimits.recipientDetails.value.max),
  }),
);

export const recipientSchema = openApiRegistry.register(
  "Recipient",
  z.object({
    id: z.uuid(),
    name: z.string().max(fieldLimits.name.max),
    notes: z.string().max(fieldLimits.note.max).nullable(),
    details: z
      .array(recipientDetailSchema)
      .max(fieldLimits.recipientDetails.maxCount)
      .meta({ description: "In the order the members gave them" }),
  }),
);

export const recipientCollectionSchema = openApiRegistry.register(
  "RecipientCollection",
  z.object({
    recipients: z
      .array(recipientSchema)
      .meta({ description: "Sorted by name" }),
  }),
);

export const createRecipientRequestSchema = openApiRegistry.register(
  "CreateRecipientRequest",
  z.object(createRecipientRequestShape),
);

export const updateRecipientRequestSchema = openApiRegistry.register(
  "UpdateRecipientRequest",
  z.object(updateRecipientRequestShape).refine(namesAField, {
    message: "nothing to change",
  }),
);

/** One entry of an item's timeline: its creation or a status change (FR-32, BR-26). */
export const timelineEntrySchema = openApiRegistry.register(
  "TimelineEntry",
  z.object({
    fromStatus: itemStatusSchema
      .nullable()
      .meta({ description: "Null for the item's creation" }),
    toStatus: itemStatusSchema,
    isUndo: z.boolean(),
    author: personRefSchema,
    createdAt: z.iso.datetime(),
  }),
);

/** One item, with its recipient's notes and details (FR-22) and its timeline (FR-32). */
// Shipments (docs/05-API.md, sections 2 and 3).

export const shippingServiceSchema = openApiRegistry.register(
  "ShippingService",
  z.enum(SHIPPING_SERVICES),
);

/** The copy of the delivery address a shipment keeps (BR-28). */
export const shipmentAddressSchema = openApiRegistry.register(
  "ShipmentAddress",
  z
    .object({
      label: z.string(),
      receiverName: z.string(),
      phone: z.string().meta({ description: "E.164" }),
      address: z.string(),
      country: z.string().length(2).meta({ description: "ISO 3166-1 alpha-2" }),
    })
    .meta({
      description:
        "Copy of the delivery address as shipped; later edits to the address don't change it",
    }),
);

export const createShipmentRequestSchema = openApiRegistry.register(
  "CreateShipmentRequest",
  z.object(createShipmentRequestShape).extend({
    itemIds: createShipmentRequestShape.itemIds.meta({
      description:
        "Each once. Every item must be purchased by the current user and in a list of this group that isn't archived. An ID that isn't an item of this group, whether or not it exists, is a VALIDATION_FAILED field error.",
    }),
    shipDate: createShipmentRequestShape.shipDate.meta({
      description:
        "Not later than today in the time zone the browser reported (the time_zone cookie), or in UTC without one. A later date is a VALIDATION_FAILED field error.",
    }),
    deliveryAddressId: createShipmentRequestShape.deliveryAddressId.meta({
      description:
        "One of the group's addresses; null only when the group has none. Otherwise a VALIDATION_FAILED field error.",
    }),
  }),
);

export const shipmentSchema = openApiRegistry.register(
  "Shipment",
  z.object({
    id: z.uuid(),
    groupId: z.uuid(),
    buyer: personRefSchema,
    shipDate: z.iso.date(),
    agency: z.string(),
    service: shippingServiceSchema,
    address: shipmentAddressSchema.nullable(),
    itemIds: z.array(z.uuid()),
  }),
);

/** A shipped item's shipment, on its page (FR-30). */
export const shipmentDetailsSchema = openApiRegistry.register(
  "ShipmentDetails",
  z.object({
    id: z.uuid(),
    shipDate: z.iso.date(),
    agency: z.string(),
    service: shippingServiceSchema,
    address: shipmentAddressSchema.nullable(),
    otherItems: z.array(z.object({ id: z.uuid(), name: z.string() })).meta({
      description:
        "The other items in the same shipment, in the order they were added, without items in archived lists",
    }),
  }),
);

export const itemWithDetailsSchema = openApiRegistry.register(
  "ItemWithDetails",
  itemSchema.extend({
    recipient: recipientSchema.nullable(),
    timeline: z
      .array(timelineEntrySchema)
      .meta({ description: "Oldest first" }),
    shipment: shipmentDetailsSchema
      .nullable()
      .meta({ description: "Only on shipped items (FR-30)" }),
  }),
);

export const itemCollectionSchema = openApiRegistry.register(
  "ItemCollection",
  z.object({ items: z.array(itemSchema) }),
);

export const createItemRequestSchema = openApiRegistry.register(
  "CreateItemRequest",
  z.object(createItemRequestShape),
);

export const updateItemRequestSchema = openApiRegistry.register(
  "UpdateItemRequest",
  z.object(updateItemRequestShape).meta({
    description:
      "The fields to change, with the version last seen (BR-20). An edit with only the version returns an unavailable item to pending; for any other status it is refused (BR-19).",
  }),
);

export const itemFiltersSchema = z.object(itemFiltersShape);

// Buying (docs/05-API.md, section 2).

/** An item with the list and group it belongs to, for To buy and My purchases (FR-21). */
export const buyerItemSchema = openApiRegistry.register(
  "BuyerItem",
  itemSchema.extend({
    list: z.object({ id: z.uuid(), name: z.string() }),
    group: z.object({ id: z.uuid(), name: z.string() }),
  }),
);

export const buyerItemCollectionSchema = openApiRegistry.register(
  "BuyerItemCollection",
  z.object({ items: z.array(buyerItemSchema) }),
);

export const toBuyFiltersSchema = z.object(toBuyFiltersShape);

/** The body is optional: a request without one is read as an empty body. */
export const purchaseRequestSchema = openApiRegistry.register(
  "PurchaseRequest",
  z.object(purchaseRequestShape),
);

/** Couldn't buy it: the note is required (FR-26, BR-25). */
export const unavailableRequestSchema = openApiRegistry.register(
  "UnavailableRequest",
  z.object(unavailableRequestShape),
);

// Onboarding and profile (docs/05-API.md, section 2).

export const onboardingRequestSchema = openApiRegistry.register(
  "OnboardingRequest",
  z.object(onboardingRequestShape),
);

export const updateMeRequestSchema = openApiRegistry.register(
  "UpdateMeRequest",
  z.object(updateMeRequestShape).refine(namesAField, {
    message: "nothing to change",
  }),
);

// Delivery addresses (docs/05-API.md, section 2).

export const deliveryAddressSchema = openApiRegistry.register(
  "DeliveryAddress",
  z.object({
    id: z.uuid(),
    label: z.string().max(fieldLimits.name.max),
    receiverName: z.string().max(fieldLimits.name.max),
    phone: z.string().meta({ description: "E.164" }),
    address: z.string().max(fieldLimits.deliveryAddress.max),
    country: z.string().length(2).meta({ description: "ISO 3166-1 alpha-2" }),
    isDefault: z.boolean(),
  }),
);

export const deliveryAddressCollectionSchema = openApiRegistry.register(
  "DeliveryAddressCollection",
  z.object({
    deliveryAddresses: z
      .array(deliveryAddressSchema)
      .max(fieldLimits.deliveryAddresses.maxCount)
      .meta({ description: "The default first, then by when they were added" }),
  }),
);

export const createDeliveryAddressRequestSchema = openApiRegistry.register(
  "CreateDeliveryAddressRequest",
  z.object(createDeliveryAddressRequestShape),
);

export const updateDeliveryAddressRequestSchema = openApiRegistry.register(
  "UpdateDeliveryAddressRequest",
  z.object(updateDeliveryAddressRequestShape).refine(namesAField, {
    message: "nothing to change",
  }),
);
