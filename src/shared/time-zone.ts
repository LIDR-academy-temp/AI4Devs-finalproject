// The device's time zone (FR-38; docs/02-UX-DESIGN.md, section 2.8). Pages are
// rendered on the server, which can't see it, so the browser writes it to a
// cookie and the server formats times of day in it (design decision 8 of the
// T-14 change).

/** The cookie the browser writes its time zone to. */
export const TIME_ZONE_COOKIE = "time_zone";

/** Used until the browser has sent its time zone, or when it sent an invalid one. */
export const DEFAULT_TIME_ZONE = "UTC";

/**
 * The value as a time zone name `Intl` recognizes, in its canonical spelling,
 * or undefined when it isn't one. Only names are accepted, not offsets.
 */
export function validTimeZone(value: unknown): string | undefined {
  if (
    typeof value !== "string" ||
    !/^[A-Za-z][A-Za-z0-9_+\-/]{0,63}$/.test(value)
  ) {
    return undefined;
  }
  try {
    return new Intl.DateTimeFormat("en", { timeZone: value }).resolvedOptions()
      .timeZone;
  } catch {
    return undefined;
  }
}

/** The time zone a page is formatted in: the cookie's, or UTC. */
export function pageTimeZone(cookie: string | undefined): string {
  return validTimeZone(cookie) ?? DEFAULT_TIME_ZONE;
}
