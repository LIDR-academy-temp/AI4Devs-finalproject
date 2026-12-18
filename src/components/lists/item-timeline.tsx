import { HistoryIcon, PlusIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { cn } from "@/components/ui/utils";

import type { TimelineEntryView } from "@/server/services/items";
import { timelineLabel } from "@/shared/items";

import { StatusIcon, statusColors } from "./status-chip";

// The item's timeline (FR-32, BR-26; docs/02-UX-DESIGN.md, section 2.4):
// oldest first, one entry per change, saying what happened, who did it ("You"
// for the user), and the date and time in the user's language and the
// device's time zone (FR-38). Entries sit on a line, each with a marker in
// its status's colors (the Stitch screen 06-item-page); the marker is
// decorative, since the text names the status.

export function ItemTimeline({
  entries,
  userId,
}: {
  entries: readonly TimelineEntryView[];
  userId: string;
}) {
  const t = useTranslations("item");
  const tStatus = useTranslations("status");
  const format = useFormatter();

  return (
    <section
      aria-labelledby="item-timeline"
      className="border-border bg-card shadow-card flex flex-col gap-4 rounded-xl border-[1.5px] p-5"
    >
      <div className="flex items-center gap-2">
        <HistoryIcon className="size-6 shrink-0" aria-hidden />
        <h2 id="item-timeline" className="text-body-xl font-semibold">
          {t("timeline")}
        </h2>
      </div>
      <ol className="flex flex-col">
        {entries.map((entry, index) => {
          const label = timelineLabel(entry);
          const name =
            entry.author.id === userId ? t("timelineYou") : entry.author.name;
          const at = new Date(entry.createdAt);
          return (
            <li
              key={index}
              // The line joins each marker to the next one.
              className="before:bg-border relative flex gap-3 pb-5 before:absolute before:top-9 before:bottom-1 before:left-[15px] before:w-0.5 before:rounded-full last:pb-0 last:before:hidden"
            >
              <span
                aria-hidden
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px]",
                  label.kind === "added"
                    ? "border-border bg-muted text-muted-foreground"
                    : statusColors(label.status),
                )}
              >
                {label.kind === "added" ? (
                  <PlusIcon className="size-4" />
                ) : (
                  <StatusIcon status={label.status} className="size-4" />
                )}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5 pt-1">
                <span className="text-body-lg font-semibold">
                  {label.kind === "added"
                    ? t("timelineAdded")
                    : label.kind === "undo"
                      ? t("timelineUndo", { status: tStatus(label.status) })
                      : tStatus(label.status)}
                </span>
                <span className="text-body-md text-muted-foreground [overflow-wrap:anywhere]">
                  {t.rich("timelineBy", {
                    name,
                    date: format.dateTime(at, "dateTime"),
                    time: (chunks) => (
                      <time dateTime={entry.createdAt}>{chunks}</time>
                    ),
                  })}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
