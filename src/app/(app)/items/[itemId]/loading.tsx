import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

// The item page loading: the shapes of its header, summary card, a section,
// the actions card, and the timeline, announced to screen readers
// (docs/02-UX-DESIGN.md, section 2.7; DESIGN.md, Loading Skeleton).
export default function Loading() {
  const t = useTranslations("states");
  return (
    <div
      role="status"
      aria-live="polite"
      className="gap-space-md flex flex-col"
    >
      <span className="sr-only">{t("loading")}</span>
      <div className="flex justify-between gap-2">
        <Skeleton className="h-12 w-28" />
        <Skeleton className="h-12 w-40" />
      </div>
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-[86px] w-full rounded-xl" />
      <Skeleton className="h-44 w-full rounded-xl" />
    </div>
  );
}
