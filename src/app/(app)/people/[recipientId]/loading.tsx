import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

// The person page loading, announced to screen readers (docs/02-UX-DESIGN.md,
// section 2.7): Back and the title, then the name, details, and notes cards
// and Save, in the shapes of the form (DESIGN.md, Loading Skeleton).
export default function Loading() {
  const t = useTranslations("states");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">{t("loading")}</span>
      <div className="gap-space-md flex flex-col items-start">
        <Skeleton className="h-12 w-28 rounded-lg" />
        <Skeleton className="h-[34px] w-48 rounded-sm md:h-10" />
      </div>
      <div className="gap-space-md flex flex-col">
        <Skeleton className="h-[110px] w-full rounded-xl" />
        <Skeleton className="h-[380px] w-full rounded-xl" />
        <Skeleton className="h-[180px] w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-lg" />
      </div>
    </div>
  );
}
