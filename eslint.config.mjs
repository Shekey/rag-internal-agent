import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';
import { customRules } from './eslint.custom-rules.mjs';

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypeScript,
  {
    ignores: ['node_modules/**', '.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'src/eslint-rules/**'],
  },
  {
    plugins: {
      custom: customRules,
    },
  },
  {
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    ignores: ['src/eslint-rules/**'],
    rules: {
      'custom/no-process-env-in-services': 'error',
      'custom/require-error-service-in-catch': 'warn',
      'custom/api-cookies-nextresponse': 'error',
      'custom/route-guards-array': 'error',
    },
  },
];

export default eslintConfig;
