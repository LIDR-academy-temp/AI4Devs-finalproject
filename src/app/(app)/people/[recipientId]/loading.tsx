import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

// The person page loading, announced to screen readers (docs/02-UX-DESIGN.md,
// section 2.7): Back and the title, the name field, the details box, and the
// notes field.
export default function Loading() {
  const t = useTranslations("states");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-5">
      <span className="sr-only">{t("loading")}</span>
      <div className="flex items-center gap-2">
        <Skeleton className="size-12 rounded-lg" />
        <Skeleton className="h-10 w-48 rounded-sm" />
      </div>
      <Skeleton className="h-[86px] w-full rounded-lg" />
      <Skeleton className="h-[260px] w-full rounded-xl" />
      <Skeleton className="h-[150px] w-full rounded-lg" />
    </div>
  );
}
