"use client";

import {
  ArrowLeftIcon,
  CircleCheckIcon,
  CircleOffIcon,
  EllipsisIcon,
  PencilIcon,
  ShoppingCartIcon,
  Trash2Icon,
  TruckIcon,
  UndoDotIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type MouseEvent, type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { sendJson } from "@/components/api";
import { ShipSheet } from "@/components/buyer/ship-sheet";
import { FormAlert } from "@/components/form-alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ShippingChoices } from "@/server/services/shipments";
import type { ItemAction } from "@/shared/items";

import { useItemRefusal } from "./item-refusals";
import { NoteDialog } from "./note-dialog";

// The item page's frame and actions (docs/02-UX-DESIGN.md, sections 2.4 and
// 2.5; design decision 7): Back, the item's name, the ⋯ menu, the main button,
// the secondary actions, and the delete confirmation. The item's buyer marks
// it as purchased or says they couldn't buy it in a sheet, or releases it at
// once (T-12, T-14), and marks it as shipped in the shipping sheet (T-16).
// A refused action
// shows why and refreshes (BR-20, BR-23). The details between come from the
// server. The refresh after an action can replace the button that had the
// focus, so focus moves to the item's name, and a new status is announced.

export function ItemActions({
  item,
  backHref,
  main,
  menu,
  secondary,
  children,
  after,
  ship,
}: {
  item: { id: string; name: string; listId: string };
  backHref: string;
  main: ItemAction | null;
  menu: readonly ItemAction[];
  secondary: readonly ItemAction[];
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
  const tCommon = useTranslations("common");
  const tStatus = useTranslations("status");
  const tShipping = useTranslations("shipping");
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

  const reserve = (event: MouseEvent<HTMLButtonElement>) =>
    changeStatus("reserve", "POST", t("reservedByYou"), event.currentTarget);
  const release = (event: MouseEvent<HTMLButtonElement>) =>
    changeStatus("release", "DELETE", tStatus("pending"), event.currentTarget);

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
    <article className="flex min-w-0 flex-col gap-5">
      <header className="flex items-start gap-2">
        <Button asChild variant="secondary" className="px-3">
          <Link href={backHref} aria-label={t("back")}>
            <ArrowLeftIcon aria-hidden />
          </Link>
        </Button>
        <h1
          ref={heading}
          tabIndex={-1}
          className="text-headline-xl-mobile md:text-headline-xl min-w-0 flex-1 self-center font-bold [overflow-wrap:anywhere] outline-none"
        >
          {item.name}
        </h1>
        {menu.length > 0 && (
          // Not modal, like the other menus: a modal menu hides the page from
          // screen readers while its controls stay focusable.
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                ref={menuButton}
                variant="secondary"
                className="px-3"
                aria-label={t("moreActions")}
              >
                <EllipsisIcon aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" collisionPadding={16}>
              {menu.includes("edit") && (
                <DropdownMenuItem asChild>
                  <Link href={editHref}>
                    <PencilIcon aria-hidden />
                    {t("edit")}
                  </Link>
                </DropdownMenuItem>
              )}
              {menu.includes("delete") && (
                <DropdownMenuItem
                  className="text-destructive"
                  onSelect={() => setConfirming(true)}
                >
                  <Trash2Icon aria-hidden />
                  {t("delete")}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </header>

      {alert && <FormAlert>{alert}</FormAlert>}
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>

      {children}

      {main === "reserve" && (
        <Button
          onClick={reserve}
          disabled={pending !== undefined}
          aria-busy={pending === "reserve"}
        >
          <ShoppingCartIcon aria-hidden />
          {t("reserve")}
        </Button>
      )}
      {main === "purchase" && (
        <Button
          onClick={() => {
            setAlert(undefined);
            setPurchasing(true);
          }}
          disabled={pending !== undefined}
        >
          <CircleCheckIcon aria-hidden />
          {t("purchase")}
        </Button>
      )}
      {main === "ship" && ship && (
        <Button
          onClick={() => {
            setAlert(undefined);
            setShipping(true);
          }}
          disabled={pending !== undefined}
        >
          <TruckIcon aria-hidden />
          {tShipping("shipIt")}
        </Button>
      )}
      {main === "edit" && (
        <Button asChild>
          <Link href={editHref}>
            <PencilIcon aria-hidden />
            {t("edit")}
          </Link>
        </Button>
      )}

      {secondary.length > 0 && (
        <div className="flex flex-wrap justify-center gap-x-4">
          {secondary.includes("release") && (
            <Button
              variant="link"
              onClick={release}
              disabled={pending !== undefined}
              aria-busy={pending === "release"}
            >
              <UndoDotIcon aria-hidden />
              {t("release")}
            </Button>
          )}
          {secondary.includes("unavailable") && (
            <Button
              variant="link"
              onClick={() => {
                setAlert(undefined);
                setReportingUnavailable(true);
              }}
              disabled={pending !== undefined}
            >
              <CircleOffIcon aria-hidden />
              {t("unavailable")}
            </Button>
          )}
        </div>
      )}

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

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent
          onCloseAutoFocus={(event) => {
            // The menu item that opened the dialog is gone; the menu button
            // takes the focus back.
            event.preventDefault();
            menuButton.current?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>{t("deleteTitle", { name: item.name })}</DialogTitle>
            <DialogDescription>{t("deleteDescription")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">{tCommon("cancel")}</Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={remove}
              disabled={pending !== undefined}
              aria-busy={pending === "delete"}
            >
              <Trash2Icon aria-hidden />
              {t("delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  );
}
