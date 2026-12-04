import globals from 'globals';
import { baseConfig } from '../eslint.config.base.mjs';

export default [
  { ignores: ['dist/', 'coverage/', 'src/generated/'] },
  ...baseConfig,
  { languageOptions: { globals: globals.node } },
  { files: ['**/*.js'], languageOptions: { sourceType: 'commonjs' } },
];
