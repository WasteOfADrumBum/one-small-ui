# Design principles: OneSmallUI

How this product looks, reads and behaves. Agents read this before UI work. This repo is itself the design system, so these rules apply to the library and to the docs site that dogfoods it.

## Principles

1. **Futuristic, but legible.** The look (Orbitron display type, cockpit and solar-system motifs on the docs site) never costs contrast, focus visibility or reading order.
2. **Tokens only.** No raw colors, hardcoded durations or physical sizes in component SCSS. This rules out one-off hex values and `!important`.
3. **Native first.** Use the platform element and its semantics; ARIA only fills gaps. This rules out div-based buttons, ARIA grid for data tables and custom scroll containers that fight the browser.
4. **Motion is optional.** Every animation runs through motion tokens so reduced motion or `data-os-motion="off"` sets durations to 0 while callbacks still fire.

## Visual language

- **Source of truth:** `packages/onesmallui/tokens/themes.json` (published as `@onesmall/ui/tokens.json`). `light` and `dark` palettes (surfaces, text, focus, and `base / hover / on- / soft / text` per theme color) plus the reserved `motion` key.
- `scripts/build-tokens.mjs` generates `scss/abstracts/_themes.scss`, `_motion.scss` and `src/tokens.ts`. Read tokens only through `cli/tokens-lib.mjs`. Contrast pairs live in `CONTRAST_PAIRS` there.
- **Color:** in SCSS use `token('name')` and `@include color-vars;` (8 theme colors plus `neutral`). Overlays can set `appearance="dark" | "translucent"`.
- **Type:** `--os-font-sans` and `--os-font-display`; the docs site loads Space Grotesk, Orbitron and JetBrains Mono from Google Fonts (`apps/docs/index.html`).
- **Motion:** `dur('fast'|'base'|'slow'|'slower')` and `ease('standard'|'enter'|'exit'|'emphasized')` in SCSS, `motion.duration.*` in TS.
- **Layout:** logical properties only (`inline-size`, `margin-inline-start`) so RTL works; horizontal transforms multiply by `var(--os-dir)`. Cascade layers `os.tokens`, `os.reset`, `os.base`, `os.components`, `os.utilities`.
- **Icons:** 24x24 viewBox, stroke only (`currentColor`, width 2, round caps), originals only, `createIcon('<Name>', paths)`.

## Components and patterns

- Reuse before building: overlays compose `useFocusTrap`, `useFocusReturn`, `useScrollLock`; animated parts run on `useTransition` / `<Transition>`; anchored popups use `useFloating` + `showInTopLayer()`; status messages use `useAnnouncer` (assertive for errors only).
- Forms: `useControllableState`, `useFieldControl`, hidden inputs for `name`, `invalid` / `readOnly` / `disabled`, `size?: ExtendedSize`.
- Anchored inputs follow the Combobox pattern (`role="combobox"`, `aria-activedescendant`).
- Navigation items take `href` plus `as` or `render`; shortcuts go through `utils/hotkeys.ts` and show with `<Kbd>`.
- Empty states use `EmptyState`; status in `Timeline` is icon plus hidden text, never color alone.
- Root class `os-<name>`, BEM parts, ids `os-<thing>-<useId>`, `forwardRef` with `...rest` spread.
- Docs pages: one `apps/docs/src/docs/<slug>.ts` per page, live examples in `apps/docs/src/examples/` that import only from `'@onesmall/ui'`.

## Content voice

- Plain, technical and short. Docs copy states what a component does, its keyboard model and its accessibility notes; a page can lead with a `callout` for a warning.
- Default accessible strings are concrete ("Dismiss notification", "4.5 out of 5 stars").
- Examples are realistic and copy-ready. Avoid filler text and marketing adjectives.

## Accessibility bar

- Owner minimum: WCAG 2.2 AA including screen reader support. **This repo sets a stricter bar: WCAG 2.2 AAA** where achievable (`CONTRIBUTING.md`): text 7:1, UI boundaries 3:1, 44x44 px targets, no timing by default, WAI-ARIA APG patterns, visible focus via `@include focus-ring`, forced colors support, 320 px reflow.
- How it is checked:
  - `npm run check:contrast` (`scripts/check-contrast.mjs`): every token pair at AAA.
  - `npm run lint`: `eslint-plugin-jsx-a11y` strict.
  - `npm test`: Vitest + Testing Library + jest-axe on every component (`packages/onesmallui/test/a11y.test.tsx` and per-area tests).
  - `npm run test:a11y` (`scripts/a11y-audit.mjs`): axe tags `wcag2a`, `wcag2aa`, `wcag2aaa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice` on every docs page in light and dark, interactive states, forced colors and 320 px reflow.
  - `npm run test:browsers` (`scripts/browser-compat.mjs`): focus containment and return, Escape, keyboard patterns in Firefox and WebKit.
  - Manual keyboard-only and screen reader passes of changed components: not automated; record them in the PR.

## Non-goals

- Modifier classes, `!important`, raw colors and hardcoded durations.
- Auto-advancing or auto-dismissing UI by default.
- Virtualized trees or ARIA grid tables.
- Copying icon path data from other icon sets.
