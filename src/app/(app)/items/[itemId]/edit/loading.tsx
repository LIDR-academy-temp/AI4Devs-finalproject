import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

// The item form loading, at the edit address and, through
// items/new/loading.tsx, the add address: the shapes of Back, the title, the
// six field cards, and Save, announced to screen readers
// (docs/02-UX-DESIGN.md, section 2.7; DESIGN.md, Loading Skeleton). Without
// it, the item page's loading would stand in for the form.
export default function Loading() {
  const t = useTranslations("states");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">{t("loading")}</span>
      <div className="gap-space-md flex flex-col">
        <Skeleton className="h-12 w-28" />
        <Skeleton className="h-[34px] w-56 md:h-10" />
      </div>
      <div className="gap-space-md flex flex-col">
        {/* Link, name, who it is for, list, and quantity, then notes with its
            help text and taller field. */}
        {[0, 1, 2, 3, 4].map((card) => (
          <Skeleton key={card} className="h-30 w-full rounded-xl" />
        ))}
        <Skeleton className="h-58 w-full rounded-xl md:h-52" />
        <Skeleton className="h-13 w-full" />
      </div>
    </div>
  );
}
