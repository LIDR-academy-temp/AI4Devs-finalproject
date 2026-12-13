import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ToBuyView } from "@/components/buyer/to-buy-view";
import { db } from "@/server/db/client";
import { listToBuy } from "@/server/services/buyer-items";

import { requireTab } from "../shell-data";

// To buy (docs/02-UX-DESIGN.md, section 2.4; FR-21): the pending items of all
// the user's groups, read once and filtered in the browser (design decision 1
// of the T-12 change). Only users with the To buy tab reach it (FR-08).

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("toBuy");
  return { title: t("title") };
}

export default async function ToBuyPage() {
  const t = await getTranslations("toBuy");
  const { user } = await requireTab("toBuy");
  const items = await listToBuy(db, user.id, {}, user.language ?? "es");

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-headline-xl-mobile md:text-headline-xl font-bold">
        {t("title")}
      </h1>
      <ToBuyView items={items} />
    </div>
  );
}
