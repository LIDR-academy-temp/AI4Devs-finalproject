import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  { ignores: ['**/dist/**', '**/node_modules/**', 'data/**', '**/test-results/**', '**/playwright-report/**'] },
  ...tseslint.configs.recommended,
  { files: ['frontend/src/**/*.{ts,tsx}'], ...reactHooks.configs.flat.recommended },
  {
    // The checker is pure: no database, network, clock or Stripe (CLAUDE.md, rule 3).
    files: ['backend/src/checker/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['node:*', 'stripe', 'fastify', 'better-sqlite3', '../*'] }],
      'no-restricted-globals': ['error', 'fetch', 'Date', 'process', 'setTimeout'],
    },
  },
);
