"use client";

import { TruckIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useId } from "react";

import { Button } from "@/components/ui/button";
import type { BuyerItemView } from "@/server/services/buyer-items";

import { PurchaseCard } from "./purchase-card";

// The sections of My purchases (FR-21; docs/02-UX-DESIGN.md, section 2.4):
// each a region named by its heading, which wraps rather than being cut off.
// A group's purchased section holds its own selection and ends with a
// full-width Ship N selected, so a shipment never mixes groups (FR-29, BR-28;
// design decision 8 of the T-16 change).

export function PurchasesSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2
        id={id}
        className="text-headline-md font-bold [overflow-wrap:anywhere]"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

/** The reserved items, naming each one's group when they come from two or more. */
export function ReservedSection({
  items,
  userId,
  nameGroups,
}: {
  items: readonly BuyerItemView[];
  userId: string;
  nameGroups: boolean;
}) {
  const t = useTranslations("purchases");
  return (
    <PurchasesSection title={t("reserved", { count: String(items.length) })}>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <PurchaseCard
            key={item.id}
            item={item}
            userId={userId}
            groupName={nameGroups ? item.group.name : undefined}
          />
        ))}
      </ul>
    </PurchasesSection>
  );
}

export function PurchasedSection({
  group,
  items,
  userId,
  canShip,
  selected,
  onToggle,
  onShip,
}: {
  group: { id: string; name: string };
  items: readonly BuyerItemView[];
  userId: string;
  /** Whether the user can ship from this group (the page has its choices). */
  canShip: boolean;
  selected: ReadonlySet<string>;
  onToggle: (itemId: string, checked: boolean) => void;
  onShip: (items: BuyerItemView[]) => void;
}) {
  const t = useTranslations("purchases");
  const tShipping = useTranslations("shipping");
  // Items that left with a refresh are no longer selected.
  const selectedItems = items.filter(({ id }) => selected.has(id));

  return (
    <PurchasesSection
      title={t("purchasedInGroup", {
        group: group.name,
        count: String(items.length),
      })}
    >
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <PurchaseCard
            key={item.id}
            item={item}
            userId={userId}
            select={
              canShip
                ? {
                    checked: selected.has(item.id),
                    onCheckedChange: (checked) => onToggle(item.id, checked),
                    label: tShipping("select", { name: item.name }),
                  }
                : undefined
            }
          />
        ))}
      </ul>
      {canShip && (
        <Button
          className="mt-1 w-full"
          disabled={selectedItems.length === 0}
          onClick={() => onShip(selectedItems)}
        >
          <TruckIcon aria-hidden />
          {tShipping("shipSelected", { count: selectedItems.length })}
        </Button>
      )}
    </PurchasesSection>
  );
}
