import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

// A section heading on Group, from the Stitch screen 08-group: the title in
// headline-md after a decorative icon on a 32px muted tile.

export function SectionHeading({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <h2 className="text-headline-md flex items-center gap-3 font-bold break-words">
      <span
        aria-hidden
        className="bg-muted text-primary flex size-8 shrink-0 items-center justify-center rounded-md"
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0">{children}</span>
    </h2>
  );
}
