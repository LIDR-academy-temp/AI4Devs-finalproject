"use client";

import { useRouter } from "next/navigation";
import { useTimeZone } from "next-intl";
import { useEffect } from "react";

import { TIME_ZONE_COOKIE, validTimeZone } from "@/shared/time-zone";

// Sends the device's time zone to the server (FR-38; design decision 8 of the
// T-14 change). When the page was rendered in another zone and the cookie
// doesn't hold the device's yet, this writes it and renders the page again, so
// times of day show in the device's zone. It refreshes only right after
// writing a new value, so a browser that refuses cookies, or a server that
// spells the zone differently, can't make it refresh forever.

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

function cookieValue(name: string): string | undefined {
  return document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

export function TimeZoneSync() {
  const router = useRouter();
  const renderedIn = useTimeZone();

  useEffect(() => {
    const device = validTimeZone(
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
    if (!device || device === renderedIn) return;
    if (cookieValue(TIME_ZONE_COOKIE) === device) return;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${TIME_ZONE_COOKIE}=${device}; Path=/; Max-Age=${ONE_YEAR_IN_SECONDS}; SameSite=Lax${secure}`;
    if (cookieValue(TIME_ZONE_COOKIE) === device) router.refresh();
  }, [renderedIn, router]);

  return null;
}
