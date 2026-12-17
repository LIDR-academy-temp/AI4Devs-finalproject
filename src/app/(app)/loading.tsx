import { useTranslations } from "next-intl";

import { Skeleton } from "@/components/ui/skeleton";

// The shell's loading state, for the screens without their own: Profile's
// shapes, its title, the account card, and the contact, preferences, and
// account cards, announced to screen readers (docs/02-UX-DESIGN.md, section
// 2.7; DESIGN.md, Loading Skeleton). The cards are as tall as Profile's in
// Spanish: contact and preferences are shorter from 640px, where the phone
// field's parts sit side by side, and contact is taller again from 768px to
// 1023px, where the sidebar narrows the column.
export default function Loading() {
  const t = useTranslations("states");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-[34px] w-28 rounded-sm md:h-10" />
      <Skeleton className="h-[106px] w-full rounded-xl" />
      <Skeleton className="h-[502px] w-full rounded-xl sm:h-[364px] md:h-[388px] lg:h-[364px]" />
      <Skeleton className="h-[316px] w-full rounded-xl sm:h-[270px]" />
      <Skeleton className="h-[138px] w-full rounded-xl" />
    </div>
  );
}
