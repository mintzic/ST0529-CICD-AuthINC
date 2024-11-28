import globals from 'globals';
import pluginJs from '@eslint/js';

/** @type {import('eslint').Linter.Config[]} */
export default [
  { files: ['**/*.js'], languageOptions: { sourceType: 'commonjs' } },
  { languageOptions: { globals: globals.browser } },
  pluginJs.configs.recommended,

  // Add custom rules here
  {
    rules: {
      semi: ['error', 'always'],

      'no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
      'no-undef': 'error',
      'no-irregular-whitespace': 'error',
      'no-case-declarations': 'off',

      eqeqeq: ['error', 'always'],
      'no-var': 'error',
    },
  },
];
