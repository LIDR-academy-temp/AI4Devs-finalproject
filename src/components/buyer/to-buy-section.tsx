"use client";

import { useTranslations } from "next-intl";

import type { BuyerItemView } from "@/server/services/buyer-items";

import { ToBuyCard } from "./to-buy-card";

// One person's items on To buy (FR-21; docs/02-UX-DESIGN.md, section 2.4): a
// region named by its heading, the person's name or "No person", and their
// cards.

export function ToBuySection({
  person,
  items,
  headingId,
  pendingId,
  onReserve,
}: {
  person: { id: string; name: string } | null;
  items: readonly BuyerItemView[];
  headingId: string;
  /** The item whose reservation is being sent, if any. */
  pendingId: string | undefined;
  onReserve: (item: BuyerItemView, button: HTMLButtonElement) => void;
}) {
  const t = useTranslations("toBuy");

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2
        id={headingId}
        className="text-headline-md font-semibold [overflow-wrap:anywhere]"
      >
        {person ? person.name : t("noPerson")}
      </h2>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <ToBuyCard
            key={item.id}
            item={item}
            busy={pendingId === item.id}
            disabled={pendingId !== undefined}
            onReserve={(button) => onReserve(item, button)}
          />
        ))}
      </ul>
    </section>
  );
}
