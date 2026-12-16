import { UserIcon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  ItemStatusChip,
  StatusIcon,
  statusColors,
} from "@/components/lists/status-chip";
import { Checkbox } from "@/components/ui/checkbox";
import type { BuyerItemView } from "@/server/services/buyer-items";

// One item on My purchases (FR-21; docs/02-UX-DESIGN.md, section 2.4): the
// status icon, its name, who it is for, its quantity, and the status chip
// naming the user, opening its page. A reserved card can name its group
// (design decision 2 of the T-12 change); a purchased card has a checkbox to
// select it for shipping (FR-29, T-16). The checkbox and the link are separate
// targets, each at least 48px. My purchases holds only reserved and purchased
// items, never the open item.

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
  return (
    <li className={select ? "flex items-center gap-1" : undefined}>
      {select && (
        // The label makes the whole 48px square toggle the checkbox.
        <label className="flex size-12 shrink-0 cursor-pointer items-center justify-center">
          <Checkbox
            checked={select.checked}
            onCheckedChange={(checked) =>
              select.onCheckedChange(checked === true)
            }
            aria-label={select.label}
          />
        </label>
      )}
      <Link
        href={`/items/${item.id}`}
        className="shadow-card focus-visible:ring-ring border-border bg-card hover:border-input flex min-w-0 flex-1 gap-3 rounded-lg border-[1.5px] p-4 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2 motion-reduce:transition-none"
      >
        {/* Decorative: the chip says the status in words. */}
        <span
          aria-hidden
          className={`flex size-10 shrink-0 items-center justify-center rounded-full border-[1.5px] ${statusColors(item.status)}`}
        >
          <StatusIcon status={item.status} className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <span className="text-headline-md min-w-0 flex-[1_1_7rem] pt-1.5 [overflow-wrap:anywhere]">
              {item.name}
            </span>
            <ItemStatusChip item={item} userId={userId} />
          </span>
          <span className="text-body-md text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-2">
            {item.recipient && (
              <span className="flex min-w-0 items-center gap-1.5 [overflow-wrap:anywhere]">
                <UserIcon className="size-5 shrink-0" aria-hidden />
                {t("for", { name: item.recipient.name })}
              </span>
            )}
            {groupName && (
              <span className="flex min-w-0 items-center gap-1.5 [overflow-wrap:anywhere]">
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
