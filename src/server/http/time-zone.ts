import { pageTimeZone, TIME_ZONE_COOKIE } from "../../shared/time-zone";

// The time zone the browser reported in its cookie (FR-38), for an API request
// whose rule depends on the user's day, such as a ship date that can't be
// later than today (BR-28; design decision 2 of the T-16 change). UTC until
// the browser has reported one.

export function requestTimeZone(request: Request): string {
  const cookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${TIME_ZONE_COOKIE}=`))
    ?.slice(TIME_ZONE_COOKIE.length + 1);
  return pageTimeZone(
    cookie === undefined ? undefined : decodeURIComponent(cookie),
  );
}
