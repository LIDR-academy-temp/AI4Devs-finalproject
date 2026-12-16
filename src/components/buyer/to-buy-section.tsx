"use client";

import { HouseIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import type { BuyerItemView } from "@/server/services/buyer-items";

import { ToBuyCard } from "./to-buy-card";

// One person's items on To buy (FR-21; docs/02-UX-DESIGN.md, section 2.4): a
// region named by its heading, the person's name or "No person", and their
// cards. A circle with the person's initial, or a house for "No person",
// sits beside the heading, never in it, so the heading's text stays the name.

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
  const locale = useLocale();
  const initial = person
    ? Array.from(person.name.trim())[0]?.toLocaleUpperCase(locale)
    : undefined;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className={
            person
              ? "bg-secondary text-secondary-foreground text-body-xl flex size-9 shrink-0 items-center justify-center rounded-full font-bold"
              : "bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-full"
          }
        >
          {person ? initial : <HouseIcon className="size-5" />}
        </span>
        <h2
          id={headingId}
          className="text-headline-md min-w-0 font-bold [overflow-wrap:anywhere]"
        >
          {person ? person.name : t("noPerson")}
        </h2>
      </div>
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
