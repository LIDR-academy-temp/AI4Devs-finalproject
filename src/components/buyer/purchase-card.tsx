import { UsersIcon } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import {
  ItemStatusChip,
  StatusIcon,
  statusColors,
} from "@/components/lists/status-chip";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/components/ui/utils";
import type { BuyerItemView } from "@/server/services/buyer-items";

// One item on My purchases (FR-21; docs/02-UX-DESIGN.md, section 2.4;
// DESIGN.md, Cards & List Rows): the status icon, its name, the status chip
// naming the user, who it is for after their initial, and its quantity,
// opening its page. A reserved card can name its group (design decision 2 of
// the T-12 change). A purchased card has a checkbox inside it to select it for
// shipping (FR-29, T-16), in its own 48px target before the link, 8px apart;
// a checked card has the selected border (DESIGN.md, Border Hierarchy), with
// the padding taking up the difference so nothing moves. The circles are
// decorative, so the link's name stays the item's text. My purchases holds
// only reserved and purchased items, never the open item. The status circle,
// name and chip repeat the Lists card (item-card.tsx) on purpose, so either
// screen can be restyled without changing the other; a change to DESIGN.md's
// Item Card is made in both.

export function PurchaseCard({
  item,
  userId,
  groupName,
  select,
}: {
  item: BuyerItemView;
  userId: string;
  groupName?: string;
  select?: {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    /** The checkbox's accessible name, such as "Select Coffee". */
    label: string;
  };
}) {
  const t = useTranslations("item");
  const locale = useLocale();
  const initial = item.recipient
    ? Array.from(item.recipient.name.trim())[0]?.toLocaleUpperCase(locale)
    : undefined;
  const checked = select?.checked === true;

  return (
    <li
      className={cn(
        "bg-card shadow-card flex items-start gap-2 rounded-lg transition-colors motion-reduce:transition-none",
        checked
          ? "border-primary border-2"
          : "border-border has-[a:hover]:border-input border-[1.5px] p-[0.5px]",
      )}
    >
      {select && (
        // The label makes the whole 48px square toggle the checkbox.
        <label className="mt-3 ml-1 flex size-12 shrink-0 cursor-pointer items-center justify-center">
          <Checkbox
            checked={select.checked}
            onCheckedChange={(next) => select.onCheckedChange(next === true)}
            aria-label={select.label}
          />
        </label>
      )}
      <Link
        href={`/items/${item.id}`}
        className={cn(
          "focus-visible:ring-ring flex min-w-0 flex-1 gap-3 rounded-[10px] py-4 pr-4 outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          select ? "pl-0" : "pl-4",
        )}
      >
        {/* Decorative: the chip says the status in words. */}
        <span
          aria-hidden
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full border-[1.5px]",
            statusColors(item.status),
          )}
        >
          <StatusIcon status={item.status} className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <span className="text-headline-md min-w-0 flex-[1_1_7rem] pt-1.5 font-semibold [overflow-wrap:anywhere]">
              {item.name}
            </span>
            <ItemStatusChip item={item} userId={userId} />
          </span>
          <span className="text-body-md flex flex-wrap items-center gap-x-3 gap-y-2">
            {item.recipient && (
              <span className="text-primary flex min-w-0 items-center gap-2 font-medium [overflow-wrap:anywhere]">
                <span
                  aria-hidden
                  className="bg-secondary text-primary text-label-lg flex size-7 shrink-0 items-center justify-center rounded-full font-bold"
                >
                  {initial}
                </span>
                {t("for", { name: item.recipient.name })}
              </span>
            )}
            {groupName && (
              <span className="text-muted-foreground flex min-w-0 items-center gap-1.5 [overflow-wrap:anywhere]">
                <UsersIcon className="size-5 shrink-0" aria-hidden />
                {groupName}
              </span>
            )}
            <span className="bg-secondary text-secondary-foreground rounded-sm px-2 py-0.5 font-medium">
              {t("quantity", { count: String(item.quantity) })}
            </span>
          </span>
        </span>
      </Link>
    </li>
  );
}
