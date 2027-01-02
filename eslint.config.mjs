import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import boundaries from 'eslint-plugin-boundaries';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const contractsElement = { type: 'contracts', pattern: 'packages/contracts' };
const dbElement = { type: 'db', pattern: 'packages/db' };

// Layers of the API and what each one may import (backend/architecture.md §1)
const apiLayers = [
  { category: 'routes', pattern: 'apps/api/src/**/*.{routes,admin-routes,job}.ts' },
  {
    category: 'auth',
    pattern:
      'apps/api/src/modules/auth/{auth,admin-auth,auth-options,auth.service,auth-hooks,auth-settings,sign-in-lockout}.ts',
  },
  { category: 'service', pattern: 'apps/api/src/modules/entitlements/entitlements.service.ts' },
  { category: 'use-case', pattern: 'apps/api/src/modules/**/*.use-case.ts' },
  { category: 'repository', pattern: 'apps/api/src/modules/**/repositories/*.ts' },
  { category: 'rule', pattern: 'apps/api/src/modules/**/rules/*.ts' },
  { category: 'mapper', pattern: 'apps/api/src/modules/**/mappers/*.ts' },
  { category: 'infrastructure', pattern: 'apps/api/src/{ai,infrastructure}/**/*.ts' },
  { category: 'shared', pattern: 'apps/api/src/shared/**/*.ts' },
  { category: 'script', pattern: 'apps/api/src/scripts/*.ts' },
  { category: 'app', pattern: 'apps/api/src/{main,worker,app,dependencies,env,jobs,openapi}.ts' },
];

// Only these layers know the database package
const layersWithDatabase = ['auth', 'repository', 'infrastructure', 'shared', 'app'];

function allowLayer(category, importedLayers, externalModules) {
  const from = { file: { categories: category } };
  const packages = layersWithDatabase.includes(category) ? ['contracts', 'db'] : ['contracts'];

  return [
    { from, allow: { to: { file: { categories: importedLayers } } } },
    { from, allow: { to: { element: { type: packages } } } },
    { from, allow: { to: { module: { origin: ['external', 'core'], source: externalModules } } } },
  ];
}

// Folders of the web and the panel, and what each one may import (frontend/architecture.md §4)
const frontends = ['apps/web', 'apps/admin'];
const webModuleElement = { type: 'web-module', pattern: 'apps/{web,admin}/src/modules/*', capture: ['moduleName'] };
const webLayers = [
  { category: 'web-app', pattern: 'apps/{web,admin}/src/{app/**,proxy.ts}' },
  { category: 'module-face', pattern: 'apps/{web,admin}/src/modules/*/{components,hooks,models}/**' },
  { category: 'module-screen', pattern: 'apps/{web,admin}/src/modules/*/screens/**' },
  { category: 'module-inside', pattern: 'apps/{web,admin}/src/modules/*/{apis,stores,schemas,constants,utils}/**' },
  { category: 'web-shared', pattern: 'apps/{web,admin}/src/shared/**' },
  { category: 'web-providers', pattern: 'apps/{web,admin}/src/providers/**' },
  { category: 'web-ui', pattern: 'apps/{web,admin}/src/components/ui/**' },
  { category: 'web-base', pattern: 'apps/{web,admin}/{messages/**,src/{lib,i18n}/**,src/env.ts}' },
];

function allowWebLayer(category, importedLayers) {
  return { from: { file: { categories: category } }, allow: { to: { file: { categories: importedLayers } } } };
}

const deepRelativeImports = {
  group: ['../../*'],
  message: 'Use the @/ alias or the package name (typescript.md §3).',
};

export default defineConfig(
  { ignores: ['**/dist/**', '**/.next/**', '**/coverage/**', '**/.claude/**'] },
  {
    files: ['**/*.{ts,tsx}'],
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
            // Better Auth runs our rules in its hooks, so its setup reaches use cases and repositories (auth.md §1)
            ...allowLayer('auth', ['auth', 'use-case', 'repository', 'shared', 'app'], ['**']),
            ...allowLayer('service', ['repository', 'rule', 'shared', 'app'], []),
            ...allowLayer('use-case', ['use-case', 'repository', 'rule', 'mapper', 'shared', 'app'], ['!express']),
            ...allowLayer('repository', [], ['drizzle-orm']),
            ...allowLayer('rule', ['rule'], []),
            ...allowLayer('mapper', [], []),
            ...allowLayer('infrastructure', ['infrastructure', 'shared', 'app'], ['**']),
            ...allowLayer('shared', ['shared', 'app'], ['**']),
            ...allowLayer('script', ['use-case', 'repository', 'shared', 'app'], ['core']),
            ...allowLayer('app', ['app', 'routes', 'auth', 'service', 'infrastructure', 'shared'], ['**']),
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
    files: ['apps/{web,admin}/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended, nextPlugin.configs['core-web-vitals'], jsxA11y.flatConfigs.strict],
    settings: { next: { rootDir: frontends.map((app) => `${import.meta.dirname}/${app}`) } },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [{ name: 'axios', message: 'Call the API with httpClient or serverApi (data-and-state.md §1).' }],
          patterns: [
            deepRelativeImports,
            { group: ['@unblock/db', '@unblock/db/*'], message: 'Only the API talks to the database.' },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'Only shared/seo/JsonLd.tsx writes raw HTML (D-55).',
        },
      ],
    },
  },
  {
    // next/og draws the preview image from plain tags
    files: ['apps/web/src/shared/seo/buildOpenGraphImage.tsx'],
    rules: { '@next/next/no-img-element': 'off' },
  },
  {
    files: ['apps/{web,admin}/src/shared/api/httpClient.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: [deepRelativeImports] }] },
  },
  ...frontends.map((app) => ({
    files: [`${app}/src/**/*.{ts,tsx}`],
    ignores: ['**/*.test.{ts,tsx}', '**/*.d.ts', `${app}/src/testing/**`],
    plugins: { boundaries },
    settings: {
      'boundaries/root-path': import.meta.dirname,
      'boundaries/elements': [webModuleElement],
      'boundaries/files': webLayers,
      'import/resolver': { typescript: { project: `${app}/tsconfig.json` } },
    },
    rules: {
      'boundaries/no-unknown-files': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            allowWebLayer('web-app', [
              'web-app',
              'module-face',
              'module-screen',
              'web-shared',
              'web-providers',
              'web-ui',
              'web-base',
            ]),
            // A module uses all its own files, and only the public face of another one
            {
              from: { element: { type: 'web-module' } },
              allow: {
                to: {
                  element: { type: 'web-module', captured: { moduleName: '{{ from.element.captured.moduleName }}' } },
                },
              },
            },
            allowWebLayer(
              ['module-face', 'module-screen', 'module-inside'],
              ['module-face', 'web-shared', 'web-ui', 'web-base'],
            ),
            allowWebLayer('web-shared', ['web-shared', 'web-ui', 'web-base']),
            allowWebLayer('web-providers', ['web-providers', 'web-shared', 'web-base']),
            allowWebLayer('web-ui', ['web-ui', 'web-base']),
            allowWebLayer('web-base', ['web-base']),
          ],
        },
      ],
    },
  })),
  {
    // The browser runs this file as it is, so it is JavaScript
    files: ['apps/web/public/sw.js'],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: { self: 'readonly', caches: 'readonly', fetch: 'readonly', URL: 'readonly', Response: 'readonly' },
    },
    rules: { curly: ['error', 'all'], eqeqeq: 'error', 'no-console': 'error' },
  },
  {
    // Next.js reads the default export of these files
    files: [
      'apps/{web,admin}/src/app/**/{page,layout,loading,not-found,error,global-error,global-not-found,opengraph-image,sitemap,robots,manifest}.{ts,tsx}',
      'apps/{web,admin}/src/i18n/request.ts',
    ],
    rules: { 'no-restricted-exports': 'off' },
  },
  {
    files: ['**/*.config.ts'],
    rules: { 'no-restricted-exports': 'off' },
  },
);
