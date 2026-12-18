"use client";

import { ShoppingCartIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { Button } from "@/components/ui/button";
import type { BuyerItemView } from "@/server/services/buyer-items";

// One item on To buy (docs/02-UX-DESIGN.md, section 2.4; design decision 3 of
// the T-12 change): its name, which opens the item, its quantity, its list and
// group, and I'll buy it. The button is beside the link, not inside it, and is
// named with the item, so each one is told apart by screen readers.

export function ToBuyCard({
  item,
  busy,
  disabled,
  onReserve,
}: {
  item: BuyerItemView;
  busy: boolean;
  disabled: boolean;
  /** Called with the pressed button, so it can take the focus back. */
  onReserve: (button: HTMLButtonElement) => void;
}) {
  const t = useTranslations("item");
  const tToBuy = useTranslations("toBuy");
  const id = useId();
  const nameId = `${id}-name`;
  const actionId = `${id}-action`;

  return (
    <li className="border-border bg-card shadow-card flex flex-col gap-3 rounded-lg border-[1.5px] p-4">
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <Link
          id={nameId}
          href={`/items/${item.id}`}
          className="text-headline-md focus-visible:ring-ring min-w-0 flex-[1_1_7rem] rounded-sm font-semibold [overflow-wrap:anywhere] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          {item.name}
        </Link>
        <span className="text-body-md bg-secondary text-secondary-foreground shrink-0 rounded-sm px-2 py-0.5 font-semibold">
          {t("quantity", { count: String(item.quantity) })}
        </span>
      </div>
      <p className="text-body-md text-muted-foreground [overflow-wrap:anywhere]">
        {tToBuy("listInGroup", {
          list: item.list.name,
          group: item.group.name,
        })}
      </p>
      <Button
        className="mt-1 w-full"
        onClick={(event) => onReserve(event.currentTarget)}
        disabled={disabled}
        aria-busy={busy}
        aria-labelledby={`${actionId} ${nameId}`}
      >
        <ShoppingCartIcon aria-hidden />
        <span id={actionId}>{t("reserve")}</span>
      </Button>
    </li>
  );
}
