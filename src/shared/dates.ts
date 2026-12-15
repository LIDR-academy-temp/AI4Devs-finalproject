// Calendar dates as `YYYY-MM-DD` strings (docs/05-API.md, section 1), such as
// a shipment's ship date. Shared by the browser and the server, so both apply
// "not later than today" the same way (BR-28, FR-39; design decision 2 of the
// T-16 change).

/** The calendar date of `now` in a time zone, as `YYYY-MM-DD`. */
export function todayIn(timeZone: string, now: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/**
 * Whether a `YYYY-MM-DD` date is on or before `today`, also `YYYY-MM-DD`.
 * Dates in that format sort as strings.
 */
export function notAfterToday(date: string, today: string): boolean {
  return date <= today;
}
