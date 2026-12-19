# OneSmallUI (1SmUI)

A futuristic, accessible (WCAG 2.2 AA, AAA contrast) React + TypeScript + SCSS component library, published as [`@onesmall/ui`](https://www.npmjs.com/package/@onesmall/ui). Home: https://ui.onesmall.company · Docs: https://one-small-ui.vercel.app

| Path | What |
| --- | --- |
| `packages/onesmallui` | The npm package `@onesmall/ui`: React components (TypeScript), SCSS, tokens |
| `apps/docs` | Showcase and documentation site with live examples and copyable code |
| `scripts/` | Token generator, AAA contrast check, axe accessibility audit |

## Develop

Needs Node 22.13 or newer (Vite 8, Vitest 5, ESLint 10). The published package itself runs on Node 18.18+.

```bash
npm install
npm run dev            # docs site with hot reload against the library source
```

## Check

```bash
npm run check          # contrast + typecheck + lint + tests (CI runs this, then build)
npm run check:contrast # every token pair must reach WCAG AAA
npm run lint           # ESLint with jsx-a11y strict and react-hooks
npm test               # component tests (Vitest + Testing Library + jest-axe on every component)
npm run build          # library (dist/) and docs site (apps/docs/dist)
npm run test:a11y      # axe WCAG A/AA/AAA audit of every docs page, light and dark
npm run test:consumer  # packed tarball in clean React 18 and 19 apps (ESM, CJS, types, SSR, hydration)
```

## Change colors

Edit `packages/onesmallui/tokens/themes.json`, then `npm run build`. The build regenerates the SCSS maps and
`src/tokens.ts`; `npm run check:contrast` tells you if a change breaks AAA.

For a company theme on top of the library, `npx @onesmall/ui theme --primary '#0c5d56' --out my-theme` derives
every related token from brand colors, checks the same pairs, and writes `themes.json`, `theme.css` and
`_theme.scss` (`--help` lists the options; see "Generate a company theme" on the Theming docs page). It ships in the
package (`packages/onesmallui/cli/`, the `onesmallui` bin) from 0.6.1; in this repository
`npm run theme:generate -- <options>` runs the same code.

## Security and repository protection

- Reporting a vulnerability: [SECURITY.md](SECURITY.md).
- [`.github/rulesets/main.json`](.github/rulesets/main.json) mirrors the active "Protect main" ruleset (pull request
  required, **CI gate** required and up to date, no force push or deletion, no bypass list). If it is ever lost,
  re-create it at https://github.com/WasteOfADrumBum/one-small-ui/settings/rules (New ruleset > Import a ruleset).

## Publish to npm

Maintainer only. Follow [docs/RELEASING.md](docs/RELEASING.md): version bump, checks, tarball checksum, dry run,
then:

```bash
npm login
npm publish -w @onesmall/ui
```

`prepublishOnly` runs typecheck, lint, tests and the build first; `publishConfig.access` is `public`.

The docs site deploys from `apps/docs/dist` (see `vercel.json`) to its one canonical host, https://ui.onesmall.company.
The project's production alias, `one-small-ui.vercel.app`, answers a 308 redirect to the same path and query there; preview
URLs are not redirected.
