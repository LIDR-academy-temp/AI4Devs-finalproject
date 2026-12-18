import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PurchasesView } from "@/components/buyer/purchases-view";
import { db } from "@/server/db/client";
import { listPurchases } from "@/server/services/buyer-items";
import { shippingChoices } from "@/server/services/shipments";

import { requireTab } from "../shell-data";

// My purchases (docs/02-UX-DESIGN.md, section 2.4; FR-21): the items the user
// reserved or purchased and hasn't shipped, in all their groups (design
// decision 1 of the T-12 change). Only users with the tab reach it (FR-08).
// Each group with purchased items gets what its shipping sheet offers (FR-29,
// design decision 6 of the T-16 change).

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("purchases");
  return { title: t("title") };
}

export default async function PurchasesPage() {
  const { user } = await requireTab("purchases");
  const language = user.language ?? "es";
  const items = await listPurchases(db, user.id, language);
  const shippingGroups = [
    ...new Set(
      items
        .filter(({ status }) => status === "purchased")
        .map(({ group }) => group.id),
    ),
  ];
  const shipping = Object.fromEntries(
    await Promise.all(
      shippingGroups.map(
        async (groupId) =>
          [
            groupId,
            await shippingChoices(db, user.id, groupId, language),
          ] as const,
      ),
    ),
  );

  // The view renders the heading, which takes the focus after a shipment.
  return (
    <div className="flex flex-col gap-5">
      <PurchasesView items={items} userId={user.id} shipping={shipping} />
    </div>
  );
}
