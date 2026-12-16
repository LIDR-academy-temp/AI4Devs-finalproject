import {
  ExternalLinkIcon,
  type LucideIcon,
  MessageSquareTextIcon,
  StickyNoteIcon,
  StoreIcon,
  TriangleAlertIcon,
  UserIcon,
  UserRoundIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/utils";
import type { ItemView, ItemWithDetailsView } from "@/server/services/items";
import type { ShippingChoices } from "@/server/services/shipments";
import { itemActions } from "@/shared/items";

import { ItemActions } from "./item-actions";
import { ListColumn, sideBySideClassName } from "./list-column";
import { ShippingBlock } from "./shipping-block";
import { ItemTimeline } from "./item-timeline";
import { ItemStatusChip } from "./status-chip";

// The item page (docs/02-UX-DESIGN.md, sections 2.4 and 2.5; FR-07, FR-23):
// the status, who it is for, the quantity, the buyer note and why the buyer
// couldn't buy the item (FR-25, FR-26), the notes as plain text, then the
// recipient's details and notes (FR-15, FR-22, BR-16), Open in store, and the
// actions the user has for the status, and the timeline last (FR-32). A
// shipped item shows its shipping block after the status (FR-30), and the
// buyer's purchased item has I shipped it (FR-29). For
// members, from 1024px, the item's list is beside it (design decision 6 of
// T-10).

/** A section card's heading, after its decorative icon. */
function SectionHeading({
  id,
  icon: Icon,
  className,
  children,
}: {
  /** The id that names the section, when the section is a region. */
  id?: string;
  icon: LucideIcon;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Icon className="size-6 shrink-0" aria-hidden />
      <h2
        id={id}
        className="text-body-xl min-w-0 font-semibold [overflow-wrap:anywhere]"
      >
        {children}
      </h2>
    </div>
  );
}

const sectionCard =
  "border-border bg-card shadow-card flex flex-col gap-3 rounded-xl border-[1.5px] p-5";

/** A note from the item's buyer, under its heading, shown as typed (AC-95). */
function BuyerNote({
  id,
  title,
  text,
  unavailable = false,
}: {
  id: string;
  title: string;
  text: string;
  /** Why the buyer couldn't buy it: on the unavailable surface. */
  unavailable?: boolean;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn(
        sectionCard,
        unavailable &&
          "border-status-unavailable-border bg-status-unavailable-bg",
      )}
    >
      <SectionHeading
        id={id}
        icon={unavailable ? TriangleAlertIcon : MessageSquareTextIcon}
        className={unavailable ? "text-status-unavailable-text" : undefined}
      >
        {title}
      </SectionHeading>
      <p className="text-body-lg [overflow-wrap:anywhere] whitespace-pre-wrap">
        {text}
      </p>
    </section>
  );
}

/**
 * Where Back leads (design decision 8 of the T-12 change): members to the
 * item's list; anyone else to My purchases for an item they reserved or
 * purchased, and to To buy otherwise.
 */
function backHref(item: ItemView, userId: string, isMember: boolean): string {
  if (isMember) return `/lists?list=${item.listId}`;
  const mine =
    item.buyer?.id === userId &&
    (item.status === "reserved" || item.status === "purchased");
  return mine ? "/purchases" : "/to-buy";
}

export function ItemPage({
  item,
  userId,
  isMember,
  former = false,
  groupId,
  groupName,
  lists,
  listItems,
  shipping,
}: {
  item: ItemWithDetailsView;
  userId: string;
  isMember: boolean;
  /** A buyer whose membership ended, reading their purchased item (BR-11). */
  former?: boolean;
  groupId: string;
  groupName: string;
  lists: readonly { id: string; name: string }[];
  listItems: readonly ItemView[];
  /** What the shipping sheet offers, for the user's own purchased item. */
  shipping: ShippingChoices | null;
}) {
  const t = useTranslations("item");
  const tCommon = useTranslations("common");
  const { main, menu, secondary } = itemActions(item, { userId, isMember });
  const list = lists.find(({ id }) => id === item.listId);
  const recipient = item.recipient;
  const showsRecipient =
    recipient !== null &&
    (recipient.details.length > 0 || recipient.notes !== null);

  const details = (
    <ItemActions
      item={item}
      backHref={backHref(item, userId, isMember)}
      main={main}
      menu={menu}
      secondary={secondary}
      summary={{
        chip: <ItemStatusChip item={item} userId={userId} />,
        meta: (
          <p className="text-body-lg text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2">
            {item.recipient && (
              <span className="flex min-w-0 items-center gap-1.5 [overflow-wrap:anywhere]">
                <UserIcon className="size-5 shrink-0" aria-hidden />
                {t("for", { name: item.recipient.name })}
              </span>
            )}
            <span className="bg-secondary text-secondary-foreground rounded-sm px-2 py-0.5 font-medium">
              {t("quantity", { count: String(item.quantity) })}
            </span>
          </p>
        ),
      }}
      after={<ItemTimeline entries={item.timeline} userId={userId} />}
      ship={
        shipping
          ? {
              groupId,
              groupName,
              choices: shipping,
              // Welcome sends a signed-in user on to their main screen, as it
              // stands after the shipment (design decision 3 of the T-40 change).
              afterShipping: former ? "/" : undefined,
            }
          : undefined
      }
    >
      {item.status === "shipped" && item.shipment && (
        <ShippingBlock shipment={item.shipment} />
      )}
      {item.status === "unavailable" && item.unavailableNote && (
        <BuyerNote
          id="unavailable-reason"
          title={t("unavailableReason")}
          text={item.unavailableNote}
          unavailable
        />
      )}
      {item.buyerNote && (
        <BuyerNote
          id="buyer-note"
          title={t("buyerNote")}
          text={item.buyerNote}
        />
      )}
      {item.notes && (
        <section className={sectionCard}>
          <SectionHeading icon={StickyNoteIcon}>{t("notes")}</SectionHeading>
          {/* Shown as typed: React escapes the text (AC-95). */}
          <p className="bg-secondary text-body-lg rounded-md p-4 [overflow-wrap:anywhere] whitespace-pre-wrap">
            {item.notes}
          </p>
        </section>
      )}
      {showsRecipient && (
        <section aria-labelledby="recipient-details" className={sectionCard}>
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="bg-secondary text-secondary-foreground flex size-10 shrink-0 items-center justify-center rounded-full"
            >
              <UserRoundIcon className="size-6" />
            </span>
            <h2
              id="recipient-details"
              className="text-body-xl min-w-0 font-semibold [overflow-wrap:anywhere]"
            >
              {t("recipientDetails", { name: recipient.name })}
            </h2>
          </div>
          {recipient.details.length > 0 && (
            // Each detail's name over its value; two columns while each
            // tile is at least 8rem wide.
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-2">
              {recipient.details.map((detail, index) => (
                <li
                  key={index}
                  className="bg-muted flex flex-col gap-0.5 rounded-md px-4 py-3 [overflow-wrap:anywhere]"
                >
                  <span className="text-body-md text-muted-foreground">
                    {detail.name}:
                  </span>{" "}
                  <span className="text-body-lg font-semibold">
                    {detail.value}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {recipient.notes && (
            <p className="bg-muted text-body-lg rounded-md px-4 py-3 [overflow-wrap:anywhere] whitespace-pre-wrap">
              {recipient.notes}
            </p>
          )}
        </section>
      )}
      {item.url && (
        <Button asChild variant="secondary" className="justify-start px-4">
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <StoreIcon aria-hidden />
            <span className="flex-1 text-left">{t("openInStore")}</span>
            <ExternalLinkIcon aria-hidden />
            <span className="sr-only">({tCommon("opensInNewTab")})</span>
          </a>
        </Button>
      )}
    </ItemActions>
  );

  if (!isMember || !list) return details;

  return (
    <div data-layout="wide" className={sideBySideClassName}>
      <div className="hidden lg:block">
        <ListColumn
          groupId={groupId}
          lists={lists}
          list={list}
          items={listItems}
          userId={userId}
          openItemId={item.id}
        />
      </div>
      <div className="lg:sticky lg:top-24">{details}</div>
    </div>
  );
}
