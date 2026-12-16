"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

// The message after I'll buy it on To buy (docs/02-UX-DESIGN.md, section
// 2.4): the reserved item's name and a link to My purchases. It is rendered
// inside the view's status region, which announces it.

export function ReservedMessage({ name }: { name: string }) {
  const t = useTranslations("toBuy");

  return (
    <p className="border-secondary-foreground/30 bg-secondary text-secondary-foreground text-body-lg flex flex-wrap items-center gap-x-3 rounded-xl border-[1.5px] px-4 py-2">
      <span className="[overflow-wrap:anywhere]">
        {t("reserved", { name })}
      </span>
      <Link
        href="/purchases"
        className="text-primary hover:text-primary-hover inline-flex min-h-12 items-center font-semibold underline underline-offset-4"
      >
        {t("seeInPurchases")}
      </Link>
    </p>
  );
}
