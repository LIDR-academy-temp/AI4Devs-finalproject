import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";

// Group loading, announced to screen readers (docs/02-UX-DESIGN.md, section
// 2.7): placeholders in the shapes of the header, the invite card, the people
// card with its two lists, and the delivery addresses card, so nothing jumps
// when Group loads.

function CardFrame({
  children,
  gap = "gap-3",
}: {
  children: ReactNode;
  gap?: string;
}) {
  return (
    <div
      className={`border-border bg-card flex flex-col rounded-xl border-[1.5px] p-4 sm:p-5 ${gap}`}
    >
      {children}
    </div>
  );
}

function HeadingBar({ width }: { width: string }) {
  return (
    <div className="flex items-center gap-3">
      <Skeleton className="size-8 rounded-md" />
      <Skeleton className={`h-7 rounded-sm ${width}`} />
    </div>
  );
}

export default function Loading() {
  const t = useTranslations("states");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-[104px] w-full rounded-xl" />
      <CardFrame>
        <Skeleton className="h-14 w-full rounded-lg" />
        <Skeleton className="h-14 w-full rounded-lg" />
      </CardFrame>
      <CardFrame gap="gap-6">
        {/* Members: the owner and another member; then buyers. */}
        {[2, 1].map((rows, list) => (
          <div key={list} className="flex flex-col gap-3">
            <HeadingBar width="w-32" />
            {Array.from({ length: rows }, (_, row) => (
              <Skeleton key={row} className="h-[78px] w-full rounded-lg" />
            ))}
          </div>
        ))}
      </CardFrame>
      <CardFrame>
        <HeadingBar width="w-48" />
        <Skeleton className="h-[236px] w-full rounded-lg" />
      </CardFrame>
    </div>
  );
}
