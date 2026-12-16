"use client";

import { CircleCheckIcon } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

// The message after I'll buy it on To buy (docs/02-UX-DESIGN.md, section
// 2.4): the reserved item's name and a link to My purchases. It is rendered
// inside the view's status region, which announces it, as a confirmation
// notice (DESIGN.md, Accent); the icon is hidden from screen readers.

export function ReservedMessage({ name }: { name: string }) {
  const t = useTranslations("toBuy");

  return (
    <p className="bg-accent text-accent-foreground text-body-lg mt-4 flex items-start gap-3 rounded-lg px-4 py-3">
      <CircleCheckIcon className="mt-0.5 size-6 shrink-0" aria-hidden />
      <span className="flex min-w-0 flex-wrap items-center gap-x-3">
        <span className="[overflow-wrap:anywhere]">
          {t("reserved", { name })}
        </span>
        <Link
          href="/purchases"
          className="text-primary hover:text-primary-hover inline-flex min-h-12 items-center font-semibold underline underline-offset-4"
        >
          {t("seeInPurchases")}
        </Link>
      </span>
    </p>
  );
}
