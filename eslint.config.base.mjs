// Reglas de ESLint comunes a frontend y backend.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export const baseConfig = [js.configs.recommended, ...tseslint.configs.recommended];
