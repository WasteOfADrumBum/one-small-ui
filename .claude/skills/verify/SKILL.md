---
name: verify
description: Verifies a change to OneSmallUI (the @onesmall/ui package and its docs site) with the repo's real checks, accessibility suites and deployment checks; use after any code, style, docs or config change and before opening or merging a pull request.
---

# Verify a change to OneSmallUI

Run the steps that apply to the change. Report each as passed, failed or not run (with the reason), quoting the command and its summary line. Never skip or weaken a check to get green. Node 22.13 or newer.

1. **Install:** `npm ci` (workspaces: `packages/onesmallui`, `apps/docs`).
2. **Static checks:** `npm run check:contrast` (every token pair at AAA), `npm run typecheck`, `npm run lint` (ESLint with jsx-a11y strict, react-hooks and security rules). There is no separate formatter script; `.editorconfig` applies.
3. **Tests:** `npm test` (Vitest + Testing Library + jest-axe in `packages/onesmallui/test/`) and `npm run test:scripts` (release, theme and docs-host script tests). `npm run check` runs steps 2 and 3 together, as CI's `check` job does. Add a test for changed behavior; add new components to `test/ssr.test.tsx`.
4. **Build:** `npm run build` (library to `packages/onesmallui/dist`, docs to `apps/docs/dist`). Then `npm run package:check -- --out artifacts` to pack and check the tarball.
5. **Browser, layout and accessibility suites** (need Playwright browsers: `npx playwright install --with-deps chromium`, plus `firefox` / `webkit` for step 5c):
   - a. `npm run test:a11y` (`scripts/a11y-audit.mjs`: axe A/AA/AAA on every docs page, light and dark; `ROUTES=menu,nav` filters). Run after `npm run build`.
   - b. `npm run test:layout` (`scripts/layout-test.mjs`, fixtures in `packages/onesmallui/test/layout/fixtures.tsx`).
   - c. `npm run test:browsers -- --browser=firefox` and `--browser=webkit` for overlay, focus or keyboard changes.
   - d. `npm run test:consumer` (packed tarball in clean React 18 and 19 apps) for exports, SSR or packaging changes.
   - e. `npm run audit:deps` for dependency changes.
6. **Manual accessibility:** keyboard-only pass of each changed component or docs page (Tab order, visible focus, Escape, arrow-key patterns, focus return), then a screen reader pass (NVDA or VoiceOver) of the same flow. List each as not run if you could not do it.
7. **Pull request CI:** confirm the **CI gate** check is green (`.github/workflows/ci.yml`), plus CodeQL (`codeql.yml`) and Checkpoint contract (`checkpoint.yml`). ModsPack (`modspack.yml`) is advisory; read its summary but it does not block.
8. **Live deployment:**
   - Docs: Vercel Git integration builds every push (`vercel.json`: `npm ci`, `npm run build`, output `apps/docs/dist`). PR previews appear as a Vercel deployment on the PR and sit behind Vercel Authentication, so they may not be viewable without access.
   - After merge, production is https://ui.onesmall.company (`one-small-ui.vercel.app` redirects there with a 308). Watch `.github/workflows/docs-smoke.yml` ("Docs smoke (production)"), which waits for the deployed commit and checks headers, pages and 404s. To rerun by hand: `npm run test:docs-smoke -- https://ui.onesmall.company`.
   - npm: never publish. Publishing is the maintainer's `publish.yml` run; an agent may run it only with `dry_run` left on, and only if asked.

## Report format

One line per step:

- `1 Install`: passed, `npm ci` ("added N packages")
- `5a test:a11y`: failed, `npm run test:a11y` ("2 violations on /dialog dark"), details below
- `6 Screen reader pass`: not run, no screen reader available in this environment

End with the commit SHA tested and any check you could not run.
