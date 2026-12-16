import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

// My purchases loading, announced to screen readers (docs/02-UX-DESIGN.md,
// section 2.7): placeholders in the shapes of the heading, a section heading,
// and the item cards, 24px apart as on the screen. Below 640px a card's chip
// and the "Para" row usually wrap, so the card is taller.
export default function Loading() {
  const t = useTranslations("states");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-[34px] w-48 rounded-md md:h-10" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-7 w-40 rounded-sm" />
        {[0, 1, 2].map((card) => (
          <Skeleton
            key={card}
            className="h-[168px] w-full rounded-lg sm:h-[108px]"
          />
        ))}
      </div>
    </div>
  );
}
