import type { Formats } from "next-intl";

// Date and number formats by language (FR-38). The language decides the order
// and names: the same "short" date is 18/10/2026 in Spanish and 10/18/2026 in
// English (DESIGN.md, Content Constraints).
//
// `short` and `long` are for calendar dates, such as a ship date: they are
// always formatted in UTC, so the day saved shows in every time zone.
// `dateTime` is for moments, such as a timeline entry: it follows the page's
// time zone, the device's (src/shared/time-zone.ts).

/** The time zone calendar dates are formatted in (see `calendarDate`). */
export const CALENDAR_TIME_ZONE = "UTC";

export const formats = {
  dateTime: {
    short: {
      day: "numeric",
      month: "numeric",
      year: "numeric",
      timeZone: CALENDAR_TIME_ZONE,
    },
    long: {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: CALENDAR_TIME_ZONE,
    },
    dateTime: {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    },
  },
  number: {
    integer: { maximumFractionDigits: 0 },
  },
} satisfies Formats;

/**
 * A calendar date from a Postgres `date` column (`YYYY-MM-DD`), such as a ship
 * date, as the UTC midnight of that day, so formatting it in `CALENDAR_TIME_ZONE` shows
 * the same day in every browser.
 */
export function calendarDate(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new RangeError(`Not a calendar date: ${value}`);
  const [, year, month, day] = match.map(Number);
  return new Date(Date.UTC(year!, month! - 1, day!));
}
