import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import { loadConfig } from './load-config';

describe('idioma según la preferencia del navegador', () => {
  it.each([
    ['español', 'es', 'es', es],
    ['inglés', 'en', 'en', en],
    ['sin preferencia', undefined, 'en', en],
    ['preferencia vacía', '', 'en', en],
    ['preferencia no admitida', 'fr', 'en', en],
    ['preferencia mal escrita', '../es', 'en', en],
  ])('%s', async (_name, preference, locale, messages) => {
    await expect(loadConfig(preference)).resolves.toEqual({ locale, messages });
  });
});
