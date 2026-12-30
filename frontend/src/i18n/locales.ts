export const locales = ['es', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

/** Cookie en la que el navegador guarda el idioma elegido. */
export const LOCALE_COOKIE = 'NEXT_LOCALE';

export function resolveLocale(preference: string | undefined): Locale {
  return locales.find((locale) => locale === preference) ?? defaultLocale;
}
