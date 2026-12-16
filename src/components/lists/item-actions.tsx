"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { sendJson } from "@/components/api";
import { ShipSheet } from "@/components/buyer/ship-sheet";
import { FormAlert } from "@/components/form-alert";
import type { ShippingChoices } from "@/server/services/shipments";
import type { ItemAction } from "@/shared/items";

import { DeleteItemDialog } from "./delete-item-dialog";
import { ItemActionButtons } from "./item-action-buttons";
import { ItemHeader } from "./item-header";
import { ItemSummary } from "./item-summary";
import { useItemRefusal } from "./item-refusals";
import { NoteDialog } from "./note-dialog";

// The item page's frame and actions (docs/02-UX-DESIGN.md, sections 2.4 and
// 2.5; design decision 7): the state and requests behind the header
// (ItemHeader), the summary card with the item's name (ItemSummary), the
// main and secondary buttons (ItemActionButtons), the sheets, and the delete
// confirmation (DeleteItemDialog). The item's buyer marks it as purchased or
// says they couldn't buy it in a sheet, or releases it at once (T-12, T-14),
// and marks it as shipped in the shipping sheet (T-16). A refused action
// shows why and refreshes (BR-20, BR-23). The chip, the details, and the
// sections between come from the server. The refresh after an action can
// replace the button that had the focus, so focus moves to the item's name,
// and a new status is announced.

export function ItemActions({
  item,
  backHref,
  main,
  menu,
  secondary,
  summary,
  children,
  after,
  ship,
}: {
  item: { id: string; name: string; listId: string };
  backHref: string;
  main: ItemAction | null;
  menu: readonly ItemAction[];
  secondary: readonly ItemAction[];
  /** The summary card's status chip, and who the item is for with its quantity. */
  summary: { chip: ReactNode; meta: ReactNode };
  children: ReactNode;
  /** Shown after the actions, such as the item's timeline. */
  after?: ReactNode;
  /**
   * What the shipping sheet offers, when the main action is `ship`, and where
   * a former buyer goes after the shipment (design decision 3 of the T-40
   * change).
   */
  ship?: {
    groupId: string;
    groupName: string;
    choices: ShippingChoices;
    afterShipping?: string;
  };
}) {
  const t = useTranslations("item");
  const tStatus = useTranslations("status");
  const router = useRouter();
  const handleRefusal = useItemRefusal();
  const menuButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const [alert, setAlert] = useState<string>();
  const [announcement, setAnnouncement] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [reportingUnavailable, setReportingUnavailable] = useState(false);
  const [shipping, setShipping] = useState(false);
  // The sheet stays mounted once the item could be shipped, so a refresh that
  // takes the action away (after a shipment or a refusal) keeps it on screen
  // until it closes and hands back the focus.
  const [shipSheet, setShipSheet] = useState(ship);
  if (ship && ship !== shipSheet) setShipSheet(ship);
  const [pending, setPending] = useState<ItemAction>();

  const editHref = `/items/${item.id}/edit`;

  /** After an action: the new status, if any, is announced, and the name takes the focus. */
  function settle(status?: string) {
    setAnnouncement(status ?? "");
    heading.current?.focus();
  }

  async function changeStatus(
    action: "reserve" | "release",
    method: "POST" | "DELETE",
    status: string,
    button: HTMLButtonElement,
  ) {
    setAlert(undefined);
    setAnnouncement("");
    setPending(action);
    const result = await sendJson(
      `/items/${item.id}/reservation`,
      method,
      undefined,
    );
    // Enabled again right away, so the button can take the focus back.
    flushSync(() => setPending(undefined));
    if (result.ok) {
      router.refresh();
      settle(status);
      return;
    }
    setAlert(handleRefusal(result, action));
    // With no answer nothing changed, and the pressed button keeps the focus
    // that disabling it took away.
    if ("offline" in result) button.focus();
    else settle();
  }

  const reserve = (button: HTMLButtonElement) =>
    changeStatus("reserve", "POST", t("reservedByYou"), button);
  const release = (button: HTMLButtonElement) =>
    changeStatus("release", "DELETE", tStatus("pending"), button);

  async function remove() {
    setAlert(undefined);
    setPending("delete");
    const result = await sendJson(`/items/${item.id}`, "DELETE", undefined);
    setPending(undefined);
    if (result.ok) {
      router.push(`/lists?list=${item.listId}`);
      return;
    }
    setConfirming(false);
    setAlert(handleRefusal(result, "delete"));
  }

  return (
    <article className="gap-space-md flex min-w-0 flex-col">
      <ItemHeader
        backHref={backHref}
        editHref={editHref}
        menu={menu}
        menuButtonRef={menuButton}
        onDelete={() => setConfirming(true)}
      />

      {alert && <FormAlert>{alert}</FormAlert>}
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>

      <ItemSummary
        name={item.name}
        headingRef={heading}
        chip={summary.chip}
        meta={summary.meta}
      />

      {children}

      <ItemActionButtons
        main={main}
        secondary={secondary}
        editHref={editHref}
        pending={pending}
        canShip={ship !== undefined}
        onReserve={reserve}
        onPurchase={() => {
          setAlert(undefined);
          setPurchasing(true);
        }}
        onShip={() => {
          setAlert(undefined);
          setShipping(true);
        }}
        onRelease={release}
        onUnavailable={() => {
          setAlert(undefined);
          setReportingUnavailable(true);
        }}
      />

      {after}

      {/* Kept mounted, so they can hand back the focus after the refresh
          removes the button that opened them. */}
      <NoteDialog
        action="purchase"
        itemId={item.id}
        open={purchasing}
        onOpenChange={setPurchasing}
        onRefused={setAlert}
        onSettled={(purchased) =>
          settle(purchased ? t("purchasedByYou") : undefined)
        }
      />
      <NoteDialog
        action="unavailable"
        itemId={item.id}
        open={reportingUnavailable}
        onOpenChange={setReportingUnavailable}
        onRefused={setAlert}
        onSettled={(saved) =>
          settle(saved ? tStatus("unavailable") : undefined)
        }
      />

      {shipSheet && (
        <ShipSheet
          open={shipping}
          onOpenChange={setShipping}
          groupId={shipSheet.groupId}
          groupName={shipSheet.groupName}
          items={[item]}
          choices={shipSheet.choices}
          afterShipping={shipSheet.afterShipping}
          onSettled={(shipped) => {
            // A former buyer is leaving the page, so nothing is announced here.
            if (shipped && !shipSheet.afterShipping) settle(tStatus("shipped"));
          }}
        />
      )}

      <DeleteItemDialog
        open={confirming}
        onOpenChange={setConfirming}
        name={item.name}
        deleting={pending === "delete"}
        disabled={pending !== undefined}
        onConfirm={remove}
        onCloseAutoFocus={(event) => {
          // The menu item that opened the dialog is gone; the menu button
          // takes the focus back.
          event.preventDefault();
          menuButton.current?.focus();
        }}
      />
    </article>
  );
}
