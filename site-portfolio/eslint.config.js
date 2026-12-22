import tseslint from 'typescript-eslint';
export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'verification/local-review/**',
      'verification/dg7-client/**',
      'verification/dg7-ssr/**',
      'verification/dg7-preview/**',
      '.prerender/**',
      'test-results/**',
      'playwright-report/**',
      'node_modules/**',
    ],
  },
  ...tseslint.configs.recommended,
);
