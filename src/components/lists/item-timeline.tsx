import { useFormatter, useTranslations } from "next-intl";

import type { TimelineEntryView } from "@/server/services/items";
import { timelineLabel } from "@/shared/items";

import { StatusIcon } from "./status-chip";

// The item's timeline (FR-32, BR-26; docs/02-UX-DESIGN.md, section 2.4):
// oldest first, one entry per change, saying what happened, who did it ("You"
// for the user), and the date and time in the user's language and the
// device's time zone (FR-38). The status icon is decorative: the text names
// the status.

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
      className="border-border bg-card shadow-card flex flex-col gap-3 rounded-lg border-[1.5px] p-4"
    >
      <h2
        id="item-timeline"
        className="text-label-lg text-muted-foreground font-semibold"
      >
        {t("timeline")}
      </h2>
      <ol className="flex flex-col gap-3">
        {entries.map((entry, index) => {
          const label = timelineLabel(entry);
          const name =
            entry.author.id === userId ? t("timelineYou") : entry.author.name;
          const at = new Date(entry.createdAt);
          return (
            <li key={index} className="flex flex-col gap-0.5">
              <span className="text-body-lg flex items-center gap-2 font-semibold">
                {label.kind !== "added" && (
                  <StatusIcon status={label.status} className="size-4" />
                )}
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
            </li>
          );
        })}
      </ol>
    </section>
  );
}
