import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

// To buy loading, announced to screen readers (docs/02-UX-DESIGN.md, section
// 2.7): placeholders in the shapes of the header panel, the list filter row, a
// person's heading with its circle, and the item cards.
export default function Loading() {
  const t = useTranslations("states");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-[69px] w-full rounded-xl md:h-[75px]" />
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-[22px] w-20 rounded-sm" />
        <div className="flex gap-2 overflow-hidden">
          <Skeleton className="h-12 w-28 shrink-0 rounded-full" />
          <Skeleton className="h-12 w-28 shrink-0 rounded-full" />
          <Skeleton className="h-12 w-24 shrink-0 rounded-full" />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <Skeleton className="h-7 w-32 rounded-sm" />
        </div>
        {[0, 1, 2].map((card) => (
          <Skeleton key={card} className="h-[160px] w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}
