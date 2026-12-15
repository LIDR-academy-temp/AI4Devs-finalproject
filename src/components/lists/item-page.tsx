import { ExternalLinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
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

/** A note from the item's buyer, under its heading, shown as typed (AC-95). */
function BuyerNote({
  id,
  title,
  text,
}: {
  id: string;
  title: string;
  text: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className="border-border bg-card shadow-card flex flex-col gap-2 rounded-lg border-[1.5px] p-4"
    >
      <h2 id={id} className="text-label-lg text-muted-foreground font-semibold">
        {title}
      </h2>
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
      <div className="flex flex-col gap-3">
        <ItemStatusChip item={item} userId={userId} className="self-start" />
        <p className="text-body-lg text-muted-foreground flex flex-wrap gap-x-4">
          {item.recipient && (
            <span className="[overflow-wrap:anywhere]">
              {t("for", { name: item.recipient.name })}
            </span>
          )}
          <span>{t("quantity", { count: String(item.quantity) })}</span>
        </p>
      </div>
      {item.status === "shipped" && item.shipment && (
        <ShippingBlock shipment={item.shipment} />
      )}
      {item.status === "unavailable" && item.unavailableNote && (
        <BuyerNote
          id="unavailable-reason"
          title={t("unavailableReason")}
          text={item.unavailableNote}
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
        <section className="border-border bg-card shadow-card flex flex-col gap-2 rounded-lg border-[1.5px] p-4">
          <h2 className="text-label-lg text-muted-foreground font-semibold">
            {t("notes")}
          </h2>
          {/* Shown as typed: React escapes the text (AC-95). */}
          <p className="text-body-lg [overflow-wrap:anywhere] whitespace-pre-wrap">
            {item.notes}
          </p>
        </section>
      )}
      {showsRecipient && (
        <section
          aria-labelledby="recipient-details"
          className="border-border bg-card shadow-card flex flex-col gap-2 rounded-lg border-[1.5px] p-4"
        >
          <h2
            id="recipient-details"
            className="text-label-lg text-muted-foreground font-semibold [overflow-wrap:anywhere]"
          >
            {t("recipientDetails", { name: recipient.name })}
          </h2>
          {recipient.details.length > 0 && (
            <ul className="text-body-lg flex flex-col gap-1">
              {recipient.details.map((detail, index) => (
                <li key={index} className="[overflow-wrap:anywhere]">
                  <span className="font-semibold">{detail.name}:</span>{" "}
                  {detail.value}
                </li>
              ))}
            </ul>
          )}
          {recipient.notes && (
            <p className="text-body-lg [overflow-wrap:anywhere] whitespace-pre-wrap">
              {recipient.notes}
            </p>
          )}
        </section>
      )}
      {item.url && (
        <Button asChild variant="secondary">
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            {t("openInStore")}
            <ExternalLinkIcon aria-hidden />
            <span className="sr-only">({t("opensInNewTab")})</span>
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
