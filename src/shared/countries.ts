import { type CountryCode, getCountries } from "libphonenumber-js";

// The countries a delivery address can be in (FR-27): every country with a
// phone numbering plan, by its ISO 3166-1 alpha-2 code (docs/04-DATA-MODEL.md,
// section 2). libphonenumber-js also lists AC (Ascension), TA (Tristan da
// Cunha), and XK (Kosovo), which aren't ISO 3166-1 alpha-2 codes, so they are
// left out. Shared by the address form and the server, so every country the
// form offers is one the server accepts.

const NOT_ISO: ReadonlySet<string> = new Set(["AC", "TA", "XK"]);

export const ADDRESS_COUNTRIES: readonly CountryCode[] = getCountries().filter(
  (code) => !NOT_ISO.has(code),
);

const addressCountries: ReadonlySet<string> = new Set(ADDRESS_COUNTRIES);

/** Whether the code, in capital letters, is a country an address can be in. */
export function isAddressCountry(code: string): code is CountryCode {
  return addressCountries.has(code);
}
