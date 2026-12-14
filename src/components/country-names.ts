"use client";

import type { CountryCode } from "libphonenumber-js";
import { useLocale } from "next-intl";
import { useMemo, useSyncExternalStore } from "react";

// Country names for the selects that offer every country: the phone field's
// and the delivery address's (docs/02-UX-DESIGN.md, sections 2.4 and 2.8).
// The names come from the browser in the page's language, so none is written
// here (DESIGN.md, Content Constraints).
//
// The server's names and the browser's differ for a few countries, and so does
// their order, so a full list is built only once the page has hydrated (T-36).
// Until then a select holds its placeholder and the selected country, whose
// option has its own key and doesn't compare its text while hydrating.

function subscribeToNothing() {
  return () => {};
}

/** False on the server and while hydrating, true once the page has hydrated. */
export function useHydrated() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

/** Names countries by their two-letter code in the page's language. */
export function useCountryNames() {
  const locale = useLocale();
  return useMemo(
    () => new Intl.DisplayNames([locale], { type: "region" }),
    [locale],
  );
}

export type CountryOption = { code: CountryCode; label: string };

/**
 * The countries with their labels, in the page's language and its order, or
 * none until the page has hydrated.
 */
export function useCountryOptions(
  codes: readonly CountryCode[],
  label: (names: Intl.DisplayNames, code: CountryCode) => string,
): CountryOption[] {
  const locale = useLocale();
  const names = useCountryNames();
  const hydrated = useHydrated();
  return useMemo(() => {
    if (!hydrated) return [];
    return codes
      .map((code) => ({ code, label: label(names, code) }))
      .sort((a, b) => a.label.localeCompare(b.label, locale));
  }, [hydrated, codes, names, label, locale]);
}

/** A country's name in the page's language, or its code if the browser has none. */
export function countryName(names: Intl.DisplayNames, code: string) {
  return names.of(code) ?? code;
}
