import { LOCALE_COOKIE, resolveLocale, type Locale } from './locales';

/** Idioma guardado, leído en el navegador: para cuando el servidor no puede indicarlo. */
export function readBrowserLocale(cookies: string): Locale {
  const entry = cookies
    .split(';')
    .map((cookie) => cookie.trim().split('='))
    .find(([name]) => name === LOCALE_COOKIE);
  return resolveLocale(entry?.[1]);
}
