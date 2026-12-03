import { resolveLocale } from './locales';

/** Idioma y textos que corresponden a la preferencia guardada en el navegador. */
export async function loadConfig(preference: string | undefined) {
  const locale = resolveLocale(preference);
  const messages = (await import(`../../messages/${locale}.json`)).default;
  return { locale, messages };
}
