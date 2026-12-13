import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

// To buy loading, announced to screen readers (docs/02-UX-DESIGN.md, section
// 2.7): placeholders in the shapes of the heading, the filter row, a person's
// heading, and the item cards.
export default function Loading() {
  const t = useTranslations("states");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-5">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-10 w-48 rounded-md" />
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-[22px] w-20 rounded-sm" />
        <div className="flex gap-2 overflow-hidden py-1">
          <Skeleton className="h-12 w-24 shrink-0 rounded-full" />
          <Skeleton className="h-12 w-28 shrink-0 rounded-full" />
          <Skeleton className="h-12 w-24 shrink-0 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-7 w-32 rounded-sm" />
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((card) => (
          <Skeleton key={card} className="h-[156px] w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}
