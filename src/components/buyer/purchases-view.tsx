import { ShoppingBagIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useId } from "react";

import { ItemCard } from "@/components/lists/item-card";
import { EmptyState } from "@/components/screen-states";
import type { BuyerItemView } from "@/server/services/buyer-items";
import { arrangePurchases } from "@/shared/items";

// My purchases (FR-21; docs/02-UX-DESIGN.md, section 2.4; design decisions 2
// and 3 of the T-12 change): the user's reserved items, then their purchased
// items in one section per group. Reserved cards name their group when they
// come from two or more. Selecting items to ship comes with T-16.

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2
        id={id}
        className="text-headline-md font-semibold [overflow-wrap:anywhere]"
      >
        {title}
      </h2>
      <ul className="flex flex-col gap-3">{children}</ul>
    </section>
  );
}

export function PurchasesView({
  items,
  userId,
}: {
  items: readonly BuyerItemView[];
  userId: string;
}) {
  const t = useTranslations("purchases");
  const locale = useLocale();

  if (items.length === 0) {
    return <EmptyState icon={ShoppingBagIcon}>{t("empty")}</EmptyState>;
  }

  const { reserved, purchasedByGroup } = arrangePurchases(items, locale);
  const nameGroups = new Set(reserved.map(({ group }) => group.id)).size > 1;

  return (
    <>
      {reserved.length > 0 && (
        <Section title={t("reserved", { count: String(reserved.length) })}>
          {reserved.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              userId={userId}
              open={false}
              groupName={nameGroups ? item.group.name : undefined}
            />
          ))}
        </Section>
      )}
      {purchasedByGroup.map(({ group, items: groupItems }) => (
        <Section
          key={group.id}
          title={t("purchasedInGroup", {
            group: group.name,
            count: String(groupItems.length),
          })}
        >
          {groupItems.map((item) => (
            <ItemCard key={item.id} item={item} userId={userId} open={false} />
          ))}
        </Section>
      ))}
    </>
  );
}
