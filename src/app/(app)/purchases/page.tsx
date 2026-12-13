import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PurchasesView } from "@/components/buyer/purchases-view";
import { db } from "@/server/db/client";
import { listPurchases } from "@/server/services/buyer-items";

import { requireTab } from "../shell-data";

// My purchases (docs/02-UX-DESIGN.md, section 2.4; FR-21): the items the user
// reserved or purchased and hasn't shipped, in all their groups (design
// decision 1 of the T-12 change). Only users with the tab reach it (FR-08).

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("purchases");
  return { title: t("title") };
}

export default async function PurchasesPage() {
  const t = await getTranslations("purchases");
  const { user } = await requireTab("purchases");
  const items = await listPurchases(db, user.id, user.language ?? "es");

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-headline-xl-mobile md:text-headline-xl font-bold">
        {t("title")}
      </h1>
      <PurchasesView items={items} userId={user.id} />
    </div>
  );
}
