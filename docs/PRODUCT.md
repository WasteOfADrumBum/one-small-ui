# Product principles: OneSmallUI

What this product is for and how to decide when goals compete. Agents read this before changing behavior, scope or copy.

## Purpose

- OneSmallUI (1SmUI) is a React + TypeScript + SCSS component library published to npm as `@onesmall/ui`, with a docs and showcase site at https://ui.onesmall.company (`apps/docs`).
- Audience: developers building React 18/19 apps (SSR included) who want accessible components without a runtime dependency tree, plus non-React pages through the vanilla `@onesmall/ui/dom` layer.
- First real consumer: TaskForge, which is moving from Chakra UI v3 to this library (`docs/releases/0.7.0-scope.md`). Its needs drive the next minor.
- Owner: Joshua Small. It also serves as portfolio evidence of his front-end, design system and accessibility work.

## Principles

Ranked: when two conflict, the higher one wins.

1. **Accessibility first.** WCAG 2.2 AA is the floor and the repo targets AAA where it can (7:1 text contrast, 44x44 px targets, AAA axe tags). A feature that cannot meet the bar does not ship; a documented exception (for example `Rating` half-step targets at 24x44 px, AA not AAA) is the rare case.
2. **Consumers never break silently.** Changes are additive within a minor: no existing prop, class or token changes meaning. The packed tarball is tested in clean React 18 and 19 apps on Node 18 to 24 (`scripts/consumer-smoke.mjs`).
3. **Zero runtime dependencies.** Only `react` and `react-dom` as peers. Prefer native elements (`<dialog>`, `<details>`, real inputs) over re-implementations.
4. **One way to do each thing.** Shared hooks (`useFocusTrap`, `useTransition`, `useFloating`, `useAnnouncer`), one token file and one `data-state` vocabulary. Reuse them rather than add a parallel path (`CLAUDE.md`, `CONTRIBUTING.md`).
5. **Evidence over claims.** A release is the exact tarball CI built and checked, published with provenance (`docs/ci-cd.md`).
6. **Size matters, but after the above.** Named imports tree-shake; footprint work (ROADMAP items 1 and 2) waits behind correctness and accessibility.

## Scope

- In scope:
  - React components, hooks, icons, SCSS with cascade layers, light and dark themes from `packages/onesmallui/tokens/themes.json`.
  - The vanilla `dom` layer (`@onesmall/ui/dom`, plus an IIFE build) driven by `data-os-*` attributes.
  - The company theme generator CLI (`npx @onesmall/ui theme`, `packages/onesmallui/cli/`).
  - The agent guide shipped in the package (`agent/SKILL.md`) and the docs site's `llms.txt`, `llms-full.txt` and `components.json`.
- Out of scope (and why):
  - Page blocks and templates: deferred until there is a spec (`ROADMAP.md`).
  - Brand marks such as GitHub or LinkedIn icons: apps keep their own (`docs/releases/0.7.0-scope.md`).
  - A second UI framework or runtime dependencies: they would break principle 3.
  - Server-side behavior (upload handling, validation): the library is client-side only.

## Quality bar

- `npm run check`, `npm run build`, `npm run test:a11y`, `npm run test:layout` and `npm run test:consumer` pass (the 0.7.0 acceptance list).
- New behavior has unit tests with jest-axe checks, a docs page or example, and a CHANGELOG entry.
- New components are added to `test/ssr.test.tsx`; layout that jsdom cannot measure goes in `test:layout`; engine-specific overlay behavior goes in `scripts/browser-compat.mjs`.
- Every token pair passes `npm run check:contrast` at AAA.
- Keyboard path for every pointer interaction; Escape closes overlays and returns focus.

## Decisions already made

- Variants and states are `data-*` attributes, never modifier classes (`CONTRIBUTING.md`).
- One `data-state` vocabulary: `opening | open | closing | closed`; never add a new state name.
- `DataTable` keeps native `<table>` semantics, not ARIA grid; `TreeView` is not virtualized (it would break `aria-setsize`).
- `ChipInput` is deprecated in favor of `TagInput`. Irreversible actions use `Dialog`, not `Popconfirm`.
- Time values are always `"HH:mm"` 24-hour strings.
- Agents never publish to npm. The maintainer publishes through `.github/workflows/publish.yml` (OIDC trusted publishing, `npm-publish` environment, dry run by default).
- Only the latest minor gets security fixes (`SECURITY.md`).
- `@types/node` major follows the root `engines` floor (`.github/dependabot.yml`).

## Open questions

- Keep source maps in the tarball (about 44% of compressed size) or drop them? (ROADMAP item 1)
- Add per-component Sass entries, and for which components? (ROADMAP item 2)
- When should the ModsPack check (`modspack.config.json`, `mode: advisory`) switch to `enforce`?
- Has the owner finished the one-time publish setup (npm trusted publisher, protected `npm-publish` environment)? `.engineering/STATUS.md` lists it as the next owner action.
- Should the DropZone docs page state that its checks are client-side only and uploads must be validated on the server? (`docs/SECURITY.md`)
