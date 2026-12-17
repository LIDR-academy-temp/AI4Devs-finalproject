import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

// People loading, announced to screen readers (docs/02-UX-DESIGN.md, section
// 2.7): the heading and Add button, then three person cards, in the shapes of
// the list (DESIGN.md, Loading Skeleton).
export default function Loading() {
  const t = useTranslations("states");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">{t("loading")}</span>
      <div className="gap-space-md flex items-center justify-between">
        <Skeleton className="h-[34px] w-40 rounded-sm md:h-10" />
        <Skeleton className="h-13 w-32 rounded-lg" />
      </div>
      <div className="gap-space-md flex flex-col">
        {[0, 1, 2].map((card) => (
          <Skeleton key={card} className="h-[184px] w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}
