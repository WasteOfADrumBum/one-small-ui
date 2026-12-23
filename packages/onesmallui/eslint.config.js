import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'coverage'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  jsxA11y.flatConfigs.strict,
  reactHooks.configs.flat.recommended,
  {
    // Strict, plus the options jsx-a11y's own recommended config sets for these rules, so
    // documented WAI-ARIA patterns stay allowed:
    rules: {
      // Focusable tab panels (APG Tabs) and named scroll regions (WCAG 2.1.1; axe scrollable-region-focusable).
      'jsx-a11y/no-noninteractive-tabindex': [
        'error',
        { tags: [], roles: ['tabpanel', 'region'], allowExpressionValues: true },
      ],
      // <table role="grid"> with gridcells (APG Date Picker Dialog); <fieldset role="radiogroup">;
      // <ul role="tree"> with <li role="treeitem"> (APG Tree View).
      'jsx-a11y/no-noninteractive-element-to-interactive-role': [
        'error',
        { table: ['grid'], td: ['gridcell'], fieldset: ['radiogroup'], ul: ['tree'], li: ['treeitem'] },
      ],
      // Still flags the DOM autoFocus attribute; a component prop named autoFocus is not that attribute.
      'jsx-a11y/no-autofocus': ['error', { ignoreNonDOM: true }],
      // Our SSR-safe layout effect gets the same dependency checks as useLayoutEffect.
      'react-hooks/exhaustive-deps': ['warn', { additionalHooks: 'useIsomorphicLayoutEffect' }],
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
  },
  {
    // Unsafe rendering and URL handling in shipped code. Static markup strings are allowed; anything built
    // from values goes through DOM APIs (textContent, setAttribute) instead. CodeQL covers data flow.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-script-url': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']", message: 'Render markup as React elements; dangerouslySetInnerHTML is not allowed in the library.' },
        {
          selector: "AssignmentExpression[left.property.name=/^(innerHTML|outerHTML)$/]:not([right.type='Literal']):not([right.type='TemplateLiteral'][right.expressions.length=0])",
          message: 'Only static markup may be assigned to innerHTML/outerHTML; build dynamic content with DOM APIs.',
        },
        { selector: "CallExpression[callee.property.name=/^(insertAdjacentHTML|write|writeln)$/]", message: 'Use DOM APIs instead of HTML string insertion.' },
        { selector: "CallExpression[callee.property.name='createContextualFragment']", message: 'Use DOM APIs instead of HTML string parsing.' },
      ],
    },
  },
  {
    files: ['test/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node, ...globals.vitest } },
  },
  {
    files: ['*.{js,mjs,ts}', 'cli/**/*.mjs'],
    languageOptions: { globals: { ...globals.node } },
  },
);
