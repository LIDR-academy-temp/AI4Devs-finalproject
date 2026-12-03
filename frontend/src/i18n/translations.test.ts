import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import { findTranslationProblems } from './translation-problems';

describe('traducciones', () => {
  it('todos los textos están en los dos idiomas', () => {
    expect(findTranslationProblems({ es, en })).toEqual([]);
  });

  it('nombra el texto que falta o está vacío', () => {
    const problems = findTranslationProblems({
      es: { home: { heading: 'Hola', message: ' ' } },
      en: { home: { message: 'Hi', extra: 'More' } },
    });

    expect(problems).toEqual([
      'falta "home.extra" en es',
      'falta "home.heading" en en',
      '"home.message" está vacío en es',
    ]);
  });
});
