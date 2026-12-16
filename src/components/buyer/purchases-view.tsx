"use client";

import { ShoppingBagIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";

import { EmptyState } from "@/components/screen-states";
import type { BuyerItemView } from "@/server/services/buyer-items";
import type { ShippingChoices } from "@/server/services/shipments";
import { arrangePurchases } from "@/shared/items";

import { PurchasedSection, ReservedSection } from "./purchases-section";
import { ShipSheet } from "./ship-sheet";

// My purchases (FR-21; docs/02-UX-DESIGN.md, section 2.4; design decisions 2
// and 3 of the T-12 change): the user's reserved items, then their purchased
// items in one section per group. Reserved cards name their group when they
// come from two or more. Each purchased section holds its own selection and
// ends with Ship N selected, so a shipment never mixes groups (FR-29, BR-28;
// design decision 8 of the T-16 change). After a shipment the screen
// refreshes, the new status is announced, and the heading takes the focus,
// since the section may be gone. The heading sits plain on the canvas, as in
// the Stitch screen, with the sections 24px apart.

/** The shipment being recorded: its group, items, and what the sheet offers. */
type Shipment = {
  group: { id: string; name: string };
  items: readonly { id: string; name: string }[];
  choices: ShippingChoices;
};

export function PurchasesView({
  items,
  userId,
  shipping,
}: {
  items: readonly BuyerItemView[];
  userId: string;
  /** What each purchased group's shipping sheet offers, by group ID. */
  shipping: Readonly<Record<string, ShippingChoices>>;
}) {
  const t = useTranslations("purchases");
  const tStatus = useTranslations("status");
  const locale = useLocale();
  const heading = useRef<HTMLHeadingElement>(null);
  // Each purchased section's selection, by group ID.
  const [selection, setSelection] = useState<
    Readonly<Record<string, ReadonlySet<string>>>
  >({});
  // The sheet stays mounted once opened, so a refresh that removes its items
  // or their section keeps it, with its message and values, on screen.
  const [shipment, setShipment] = useState<Shipment>();
  const [sheetOpen, setSheetOpen] = useState(false);
  // A count that renders the message anew each time, so it is announced
  // again after another shipment.
  const [shipped, setShipped] = useState(0);

  function toggle(groupId: string, itemId: string, checked: boolean) {
    setSelection((now) => {
      const next = new Set(now[groupId]);
      if (checked) next.add(itemId);
      else next.delete(itemId);
      return { ...now, [groupId]: next };
    });
  }

  const { reserved, purchasedByGroup } = arrangePurchases(items, locale);
  // After a refresh the sheet ships only the selected items that are still
  // purchased here: one that was refused leaves the selection.
  const stillPurchased = new Set(
    items.filter(({ status }) => status === "purchased").map(({ id }) => id),
  );
  const shipmentItems = shipment?.items.filter(({ id }) =>
    stillPurchased.has(id),
  );
  const nameGroups = new Set(reserved.map(({ group }) => group.id)).size > 1;

  return (
    <div className="flex flex-col gap-6">
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-headline-xl-mobile md:text-headline-xl font-bold [overflow-wrap:anywhere] outline-none"
      >
        {t("title")}
      </h1>
      {/* Present from the start, so the new status is announced when it
          appears; out of the flow, so it adds no space. */}
      <span role="status" aria-live="polite" className="sr-only">
        {shipped > 0 && <span key={shipped}>{tStatus("shipped")}</span>}
      </span>
      {items.length === 0 ? (
        <EmptyState icon={ShoppingBagIcon}>{t("empty")}</EmptyState>
      ) : (
        <>
          {reserved.length > 0 && (
            <ReservedSection
              items={reserved}
              userId={userId}
              nameGroups={nameGroups}
            />
          )}
          {purchasedByGroup.map(({ group, items: groupItems }) => (
            <PurchasedSection
              key={group.id}
              group={group}
              items={groupItems}
              userId={userId}
              canShip={group.id in shipping}
              selected={selection[group.id] ?? new Set()}
              onToggle={(itemId, checked) => toggle(group.id, itemId, checked)}
              onShip={(selectedItems) => {
                setShipment({
                  group,
                  items: selectedItems,
                  choices: shipping[group.id]!,
                });
                setSheetOpen(true);
              }}
            />
          ))}
        </>
      )}
      {shipment && (
        <ShipSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          groupId={shipment.group.id}
          groupName={shipment.group.name}
          items={shipmentItems ?? []}
          // The latest choices, such as the addresses after one was deleted.
          choices={shipping[shipment.group.id] ?? shipment.choices}
          onSettled={(done) => {
            if (!done) return;
            setSelection((now) => ({ ...now, [shipment.group.id]: new Set() }));
            setShipped((count) => count + 1);
            heading.current?.focus();
          }}
        />
      )}
    </div>
  );
}
