# Threat model: OneSmallUI

What this project protects, from whom, and how. Agents use it to calibrate security work: keep every control listed here, and do not add friction for threats marked accepted or out of scope. Vulnerability reporting: see the root [`SECURITY.md`](../SECURITY.md).

## System summary

- `@onesmall/ui` on npm: client-side React components, the vanilla `dom` layer, SCSS, tokens, the `onesmallui` theme CLI (`packages/onesmallui/cli/`, Node built-ins only) and `agent/SKILL.md`. No runtime dependencies; `react` and `react-dom` are peers.
- Docs site: a static Vite build of `apps/docs` served by Vercel at https://ui.onesmall.company, with headers and CSP from `vercel.json`. No backend, no accounts, no data store, no cookies set by the app.
- CI and release: GitHub Actions (`ci.yml`, `codeql.yml`, `publish.yml`, `docs-smoke.yml`, `checkpoint.yml`, `modspack.yml`). Publishing uses npm trusted publishing (OIDC) from the `npm-publish` environment.

## Assets

| Asset | Why it matters |
| --- | --- |
| npm package name `@onesmall/ui` and its published tarballs | Code that runs in every consumer's app and build; a malicious release is a supply-chain attack on them. |
| Release pipeline (`publish.yml`, `npm-publish` environment, npm trusted publisher) | Controls what gets published under the name. |
| `main` branch and the "Protect main" ruleset (`.github/rulesets/main.json`) | Source of every release and production docs deploy. |
| Docs site origin and domain | Visitors copy code from it; it serves `llms.txt`, `llms-full.txt` and `components.json` that AI tools ingest. |
| `agent/SKILL.md` in the package | Instructions that consumers' coding agents read. |
| Maintainer accounts (GitHub, npm, Vercel) | Full control over the above. |

## Actors

- Anonymous visitor of the docs site: reads static pages, can craft URLs.
- Consumer app developer: passes props, including user-controlled content, into components.
- End users of consumer apps: supply text, files (DropZone) and keyboard input through the components.
- Outside contributor: opens pull requests; workflows run on their code with read-only tokens.
- Compromised dependency or GitHub Action: runs during install, build or CI.
- AI agents (the maintainer's or a consumer's) that read repo docs, `SKILL.md` or `llms*.txt`.

## Entry points and trust boundaries

- Component props and children from consumer apps (React escapes text; the library never renders raw HTML).
- `dom` layer options and `data-os-*` attributes read from consumer markup.
- Files dropped or picked in `DropZone` (client-side only; the consumer's server is the trust boundary).
- Theme CLI arguments and output paths (`npx @onesmall/ui theme --out ...`) on a developer machine.
- Pull requests and Dependabot updates into CI.
- Vercel build of `main` and previews; npm registry on publish.
- Text that agents ingest: repo docs, issues, PR bodies, `SKILL.md`, `llms*.txt`.

## Threats and controls

| Threat | Control | Enforced in | Status |
| --- | --- | --- | --- |
| XSS through library rendering of untrusted content | No `dangerouslySetInnerHTML`, dynamic `innerHTML`/`outerHTML`, `eval` or `new Function` in library source; `dom` layer sets text with `textContent` | `packages/onesmallui/eslint.config.js`, `packages/onesmallui/src/dom/index.ts` | in place |
| Script injection or framing on the docs site | CSP with hashed inline script, `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `nosniff`, Referrer and Permissions policies, COOP; build fails if an inline script hash is missing from the CSP | `vercel.json`, docs build (see `docs/ci-cd.md`) | in place |
| Malicious or tampered npm release | Publish only the CI-built tarball for the exact candidate on `main`; byte-identical rebuild; consumer smoke; OIDC trusted publishing with provenance; registry integrity compared after publish; environment approval | `.github/workflows/publish.yml`, `scripts/release-verify.mjs`, `scripts/package-artifact.mjs` | in place (owner must keep the environment's required reviewer and the npm trusted publisher configured) |
| Unwanted files or install scripts in the tarball | Contents allowlist, no source, tests, secrets or install scripts, publint `--strict`, Are the Types Wrong | `scripts/package-artifact.mjs`, `packages/onesmallui/package.json` `files` | in place |
| Compromised dependency | Zero runtime deps; lockfile with `npm ci`; `npm run audit:deps` fails on any advisory not reviewed; `npm audit signatures`; Dependabot with 7/30-day cooldown | `scripts/audit-deps.mjs`, `security/audit-exceptions.json`, `ci.yml`, `.github/dependabot.yml` | in place |
| Compromised or mutable GitHub Action | Actions pinned to full SHAs; tool binaries pinned and sha256-checked; actionlint and zizmor | `.github/workflows/*.yml`, `ci.yml` Security job | in place |
| Workflow token abuse or script injection from PR input | `permissions: {}` or `contents: read` by default, per-job grants; `persist-credentials: false`; inputs reach shell only via `env`; no PR artifacts consumed in privileged jobs | `.github/workflows/*.yml`, `docs/ci-cd.md` | in place |
| Secrets committed to the repo | gitleaks over full history in CI | `ci.yml` Security job | in place |
| Unreviewed change reaching `main` | Ruleset: PR required, **CI gate** required and current, no force push, deletion or bypass | `.github/rulesets/main.json` (mirror of the GitHub setting) | in place |
| Code-level flaws in library, scripts or workflows | CodeQL (security-extended) on PRs, `main` and weekly | `.github/workflows/codeql.yml` | in place |
| Malicious upload accepted because the UI said it was valid | `DropZone` `accept`, `maxSize`, `maxFiles` and `validator` are UX only; consumers must validate on their server (the docs page does not say this yet) | consumer apps (out of this repo) | accepted (library cannot enforce) |
| Prompt injection through agent-read content (`SKILL.md`, `llms*.txt`, repo docs) | Content changes go through reviewed PRs on protected `main`; agents treat repo, issue and PR text as data | ruleset, `.ai/shared/security.md` | partial (relies on review) |
| Theme CLI writing outside the intended folder | Writes only to the `--out` path the caller passes; runs with the caller's own permissions | `packages/onesmallui/cli/theme.mjs` | accepted (local developer tool) |

## Secrets and configuration

- No application secrets. The library and docs read no secrets at runtime.
- Build-time variable read: `VERCEL_GIT_COMMIT_SHA` (Vercel system variable, for `build-info.json`).
- Local and CI test variables: `ROUTES`, `SCREENSHOTS`, `BROWSER_NAME`, `PW_CHROMIUM_PATH`, `NODE_ENV`.
- CI uses only the per-run `GITHUB_TOKEN` (`github.token`). Publishing uses OIDC (`id-token: write`), so no npm token is stored in GitHub secrets.

## Accepted risks

- DropZone validation is client-side only; consumers must validate on their server. Reason: a UI library has no server. Review at each minor.
- Docs site loads fonts from Google Fonts and gallery images from `images.unsplash.com` (allowed in the CSP). Reason: visual quality on a static docs site; no user data is sent beyond normal requests. Review 2027-06.
- `modspack.yml` runs in advisory mode and is not a required check. Reason: findings are being cleaned up first.

## Out of scope

- Apps that pass unsanitized HTML into a slot that renders it, or misuse the components (per root `SECURITY.md`).
- Vercel and npm platform security, preview deployments (behind Vercel Authentication), volume attacks.
- Third-party dependency advisories with no impact through this package (tracked by `npm run audit:deps`).

## Guidance for agents

- Free to change without extra review: component styling and docs copy, tests, new tokens that pass `check:contrast`, Dependabot bumps that pass CI, new CSP hashes generated by the build for new inline scripts.
- Never weaken: the ESLint bans on `innerHTML`/`eval`, the CSP and security headers in `vercel.json`, SHA pinning and least-privilege permissions in workflows, the **CI gate** job and its `needs`, `publish.yml` candidate checks and `dry_run` default, the tarball checks in `scripts/package-artifact.mjs`, `audit:deps` (accept advisories only through `security/audit-exceptions.json` with owner and review date), gitleaks. Never publish to npm or change dist-tags; the maintainer does that.

## Review log

- 2026-12-26: first version, written from the code at a21c455.
