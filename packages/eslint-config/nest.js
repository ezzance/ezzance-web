import globals from 'globals';
import base from './base.js';

/** NestJS API. */
export default [
  ...base,
  { languageOptions: { globals: { ...globals.node, ...globals.jest } } },
  {
    rules: {
      // Nest DI relies on runtime class references; type-only import conversion breaks metadata.
      '@typescript-eslint/consistent-type-imports': 'off',
      '@typescript-eslint/no-extraneous-class': 'off',
    },
  },
];
