import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import { baseConfig } from '../eslint.config.base.mjs';
import noUntranslatedText from './eslint-rules/no-untranslated-text.mjs';

const config = [
  { ignores: ['.next/', 'next-env.d.ts', 'test-results/', 'playwright-report/'] },
  ...baseConfig,
  ...nextVitals,
  ...nextTypescript,
  {
    // Todo texto visible sale de los ficheros de traducción (RNF-12).
    files: ['src/**/*.tsx'],
    ignores: ['**/*.test.tsx'],
    plugins: { local: { rules: { 'no-untranslated-text': noUntranslatedText } } },
    rules: {
      'react/jsx-no-literals': ['error', { noStrings: true, ignoreProps: true }],
      'local/no-untranslated-text': 'error',
    },
  },
];

export default config;
