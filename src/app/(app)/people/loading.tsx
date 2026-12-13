import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

// People loading, announced to screen readers (docs/02-UX-DESIGN.md, section
// 2.7): the heading and Add button, then three person cards.
export default function Loading() {
  const t = useTranslations("states");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-5">
      <span className="sr-only">{t("loading")}</span>
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-10 w-40 rounded-sm" />
        <Skeleton className="h-12 w-28 rounded-lg" />
      </div>
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((card) => (
          <Skeleton key={card} className="h-[140px] w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}
