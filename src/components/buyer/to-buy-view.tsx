"use client";

import { ShoppingBagIcon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { sendJson } from "@/components/api";
import { FormAlert } from "@/components/form-alert";
import { Chip, ChipRow } from "@/components/lists/item-filters";
import { useItemRefusal } from "@/components/lists/item-refusals";
import { EmptyState } from "@/components/screen-states";
import type { BuyerItemView } from "@/server/services/buyer-items";
import {
  applyToBuyFilters,
  groupByPerson,
  NO_TO_BUY_FILTERS,
  toBuyChoices,
  type ToBuyFilters,
} from "@/shared/items";

import { ToBuyCard } from "./to-buy-card";

// To buy (FR-21; docs/02-UX-DESIGN.md, section 2.4; design decisions 1 and 4
// of the T-12 change): the heading, the group and list filters over the loaded
// items, one section per person with "No person" last, and I'll buy it on each
// card. After a reservation the screen refreshes, the item leaves, and a
// message links to My purchases. A refusal says why above the items, since the
// card may be gone after the refresh (BR-20, BR-23). Either way the card's
// button may be gone, so focus moves to the heading.

export function ToBuyView({ items }: { items: readonly BuyerItemView[] }) {
  const t = useTranslations("toBuy");
  const locale = useLocale();
  const router = useRouter();
  const handleRefusal = useItemRefusal();
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);

  const [filters, setFilters] = useState<ToBuyFilters>(NO_TO_BUY_FILTERS);
  const [alert, setAlert] = useState<string>();
  // The reserved item's name, and a count that renders the message anew each
  // time, so it is announced again even for the same name.
  const [reserved, setReserved] = useState<{ name: string; count: number }>();
  const [pendingId, setPendingId] = useState<string>();

  // A choice that left with the refreshed items goes back to "All", so it
  // doesn't apply again if its items come back.
  const groups = toBuyChoices(items, "all", locale).groups;
  const groupId = groups.some(({ id }) => id === filters.groupId)
    ? filters.groupId
    : "all";
  const { lists } = toBuyChoices(items, groupId, locale);
  const listId = lists.some(({ id }) => id === filters.listId)
    ? filters.listId
    : "all";
  if (groupId !== filters.groupId || listId !== filters.listId) {
    setFilters({ groupId, listId });
  }

  function choose(next: ToBuyFilters) {
    setFilters(next);
    setReserved(undefined);
  }
  const sections = groupByPerson(
    applyToBuyFilters(items, { groupId, listId }),
    locale,
  );

  async function reserve(item: BuyerItemView, button: HTMLButtonElement) {
    setAlert(undefined);
    setPendingId(item.id);
    const result = await sendJson(
      `/items/${item.id}/reservation`,
      "POST",
      undefined,
    );
    // Enabled again right away, so the button can take the focus back.
    flushSync(() => setPendingId(undefined));
    if (result.ok) {
      setReserved((last) => ({
        name: item.name,
        count: (last?.count ?? 0) + 1,
      }));
      router.refresh();
    } else {
      setReserved(undefined);
      setAlert(handleRefusal(result, "reserve"));
      // With no answer nothing changed, and the pressed button keeps the
      // focus that disabling it took away.
      if ("offline" in result) {
        button.focus();
        return;
      }
    }
    heading.current?.focus();
  }

  return (
    <>
      <h1
        ref={heading}
        tabIndex={-1}
        className="text-headline-xl-mobile md:text-headline-xl font-bold outline-none"
      >
        {t("title")}
      </h1>
      {alert && <FormAlert>{alert}</FormAlert>}
      {/* Present from the start, so the message is announced when it appears. */}
      <div role="status" aria-live="polite">
        {reserved && (
          <p
            key={reserved.count}
            className="border-secondary-foreground/30 bg-secondary text-secondary-foreground text-body-lg flex flex-wrap items-center gap-x-3 rounded-xl border-[1.5px] px-4 py-2"
          >
            <span className="[overflow-wrap:anywhere]">
              {t("reserved", { name: reserved.name })}
            </span>
            <Link
              href="/purchases"
              className="text-primary hover:text-primary-hover inline-flex min-h-12 items-center font-semibold underline underline-offset-4"
            >
              {t("seeInPurchases")}
            </Link>
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState icon={ShoppingBagIcon}>{t("empty")}</EmptyState>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {groups.length > 0 && (
              <ChipRow label={t("byGroup")}>
                <Chip
                  pressed={groupId === "all"}
                  onClick={() => choose(NO_TO_BUY_FILTERS)}
                >
                  <UsersIcon aria-hidden />
                  {t("all")}
                </Chip>
                {groups.map((group) => (
                  <Chip
                    key={group.id}
                    pressed={groupId === group.id}
                    onClick={() => choose({ groupId: group.id, listId: "all" })}
                  >
                    {group.name}
                  </Chip>
                ))}
              </ChipRow>
            )}
            <ChipRow label={t("byList")}>
              <Chip
                pressed={listId === "all"}
                onClick={() => choose({ groupId, listId: "all" })}
              >
                {t("all")}
              </Chip>
              {lists.map((list) => (
                <Chip
                  key={list.id}
                  pressed={listId === list.id}
                  onClick={() => choose({ groupId, listId: list.id })}
                >
                  {list.groupName
                    ? t("listInGroup", {
                        list: list.name,
                        group: list.groupName,
                      })
                    : list.name}
                </Chip>
              ))}
            </ChipRow>
          </div>

          {sections.length === 0 && (
            <p className="text-body-lg text-muted-foreground py-4 text-center">
              {t("noMatches")}
            </p>
          )}

          {sections.map(({ person, items: sectionItems }) => {
            const headingId = `${id}-${person?.id ?? "none"}`;
            return (
              <section
                key={person?.id ?? "none"}
                aria-labelledby={headingId}
                className="flex flex-col gap-3"
              >
                <h2
                  id={headingId}
                  className="text-headline-md font-semibold [overflow-wrap:anywhere]"
                >
                  {person ? person.name : t("noPerson")}
                </h2>
                <ul className="flex flex-col gap-3">
                  {sectionItems.map((item) => (
                    <ToBuyCard
                      key={item.id}
                      item={item}
                      busy={pendingId === item.id}
                      disabled={pendingId !== undefined}
                      onReserve={(button) => reserve(item, button)}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </>
      )}
    </>
  );
}
