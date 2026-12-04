import { describe, expect, it } from 'vitest';
import { readBrowserLocale } from './browser-locale';

describe('idioma leído en el navegador', () => {
  it.each([
    ['NEXT_LOCALE=es', 'es'],
    ['theme=dark; NEXT_LOCALE=es; other=1', 'es'],
    ['', 'en'],
    ['NEXT_LOCALE=fr', 'en'],
    ['OTHER_NEXT_LOCALE=es', 'en'],
  ])('con las cookies "%s" usa %s', (cookies, locale) => {
    expect(readBrowserLocale(cookies)).toBe(locale);
  });
});
