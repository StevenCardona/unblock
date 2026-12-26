import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const contractsElement = { type: 'contracts', pattern: 'packages/contracts' };
const dbElement = { type: 'db', pattern: 'packages/db' };

// Layers of the API and what each one may import (backend/architecture.md §1)
const apiLayers = [
  { category: 'routes', pattern: 'apps/api/src/**/*.{routes,admin-routes,job}.ts' },
  { category: 'use-case', pattern: 'apps/api/src/modules/**/*.use-case.ts' },
  { category: 'repository', pattern: 'apps/api/src/modules/**/repositories/*.ts' },
  { category: 'rule', pattern: 'apps/api/src/modules/**/rules/*.ts' },
  { category: 'mapper', pattern: 'apps/api/src/modules/**/mappers/*.ts' },
  { category: 'infrastructure', pattern: 'apps/api/src/{ai,infrastructure}/**/*.ts' },
  { category: 'shared', pattern: 'apps/api/src/shared/**/*.ts' },
  { category: 'app', pattern: 'apps/api/src/{main,worker,app,dependencies,env,jobs,openapi}.ts' },
];

// Only these layers know the database package
const layersWithDatabase = ['repository', 'infrastructure', 'shared', 'app'];

function allowLayer(category, importedLayers, externalModules) {
  const from = { file: { categories: category } };
  const packages = layersWithDatabase.includes(category) ? ['contracts', 'db'] : ['contracts'];

  return [
    { from, allow: { to: { file: { categories: importedLayers } } } },
    { from, allow: { to: { element: { type: packages } } } },
    { from, allow: { to: { module: { origin: ['external', 'core'], source: externalModules } } } },
  ];
}

const deepRelativeImports = {
  group: ['../../*'],
  message: 'Use the @/ alias or the package name (typescript.md §3).',
};

export default defineConfig(
  { ignores: ['**/dist/**', '**/.next/**', '**/coverage/**', '**/.claude/**'] },
  {
    files: ['**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true },
    },
    rules: {
      curly: ['error', 'all'],
      eqeqeq: 'error',
      'no-console': 'error',
      'no-nested-ternary': 'error',
      'no-restricted-exports': [
        'error',
        {
          restrictDefaultExports: {
            direct: true,
            named: true,
            defaultFrom: true,
            namedFrom: true,
            namespaceFrom: true,
          },
        },
      ],
      'no-restricted-imports': ['error', { patterns: [deepRelativeImports] }],
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },
  {
    // code-quality.md §3: contracts imports only zod and its own files
    files: ['packages/contracts/src/**/*.ts'],
    ignores: ['**/*.test.ts'],
    plugins: { boundaries },
    settings: {
      'boundaries/root-path': import.meta.dirname,
      'boundaries/elements': [contractsElement],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          checkAllOrigins: true,
          policies: [
            {
              from: { element: { type: 'contracts' } },
              allow: { to: { element: { type: 'contracts' } } },
            },
            {
              from: { element: { type: 'contracts' } },
              allow: { to: { module: { origin: 'external', source: 'zod' } } },
            },
          ],
        },
      ],
    },
  },
  {
    // code-quality.md §3: db imports only Drizzle, the driver and its own files
    files: ['packages/db/src/**/*.ts'],
    ignores: ['**/*.test.ts'],
    plugins: { boundaries },
    settings: {
      'boundaries/root-path': import.meta.dirname,
      'boundaries/elements': [dbElement],
      'import/resolver': { typescript: { project: 'packages/db/tsconfig.json' } },
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          checkAllOrigins: true,
          policies: [
            {
              from: { element: { type: 'db' } },
              allow: { to: { element: { type: 'db' } } },
            },
            {
              from: { element: { type: 'db' } },
              allow: { to: { module: { origin: ['external', 'core'], source: ['drizzle-orm', 'pg', 'node:*'] } } },
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/api/src/**/*.ts'],
    ignores: ['**/*.test.ts', 'apps/api/src/testing/**'],
    plugins: { boundaries },
    settings: {
      'boundaries/root-path': import.meta.dirname,
      'boundaries/elements': [contractsElement, dbElement],
      'boundaries/files': apiLayers,
      'import/resolver': { typescript: { project: 'apps/api/tsconfig.json' } },
    },
    rules: {
      'boundaries/no-unknown-files': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          checkAllOrigins: true,
          policies: [
            ...allowLayer('routes', ['use-case', 'shared', 'app'], ['express']),
            ...allowLayer('use-case', ['use-case', 'repository', 'rule', 'mapper', 'shared', 'app'], ['!express']),
            ...allowLayer('repository', [], ['drizzle-orm']),
            ...allowLayer('rule', ['rule'], []),
            ...allowLayer('mapper', [], []),
            ...allowLayer('infrastructure', ['infrastructure', 'shared', 'app'], ['**']),
            ...allowLayer('shared', ['shared', 'app'], ['**']),
            ...allowLayer('app', ['app', 'routes', 'infrastructure', 'shared'], ['**']),
          ],
        },
      ],
    },
  },
  {
    // gateway.md §4: only the adapters talk to an AI provider
    files: ['apps/api/src/**/*.ts'],
    ignores: ['apps/api/src/ai/adapters/**'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'Call AI with ai.run(); only ai/adapters/ calls a provider.' },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            deepRelativeImports,
            {
              group: ['@google/*', '@google-cloud/*', 'groq-sdk', 'openai', '@anthropic-ai/*', '@ai-sdk/*'],
              message: 'Provider SDKs live only in ai/adapters/.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.config.ts'],
    rules: { 'no-restricted-exports': 'off' },
  },
);
