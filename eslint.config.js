import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const forbid = (files, ...patterns) => ({
  files,
  rules: { '@typescript-eslint/no-restricted-imports': ['error', { patterns }] },
});
const features = { regex: '^@/features/', message: 'Only the router and features use features.' };
const app = { regex: '^@/app/', message: 'Nothing below the app layer imports it.' };
const http = {
  regex: '^axios$|^@/api/client$',
  message: 'Requests are written in src/api; screens call its functions.',
};

export default tseslint.config(
  { ignores: ['dist/', 'coverage/', 'node_modules/'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  reactHooks.configs.flat.recommended,
  {
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
      eqeqeq: 'error',
      'no-console': 'error',
    },
  },
  // The layers of docs/ARCHITECTURE.md.
  forbid(['src/components/**', 'src/lib/**', 'src/stores/**'], features, app, http),
  forbid(['src/api/**'], features, app, { regex: '^@/components/', message: 'api draws nothing.' }),
  forbid(['src/features/**'], app, http),
);
