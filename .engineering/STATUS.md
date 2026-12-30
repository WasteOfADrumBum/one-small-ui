<!-- generated from .engineering/state.json (revision 8); edit state.json through a checkpoint, not this file -->

# one-small-ui: development status

All values are **agent-reported**, not independently verified. Check GitHub before relying on them.

- Milestone: 0.6.1 candidate on main, unpublished (npm latest is 0.6.0, checked 2026-12-28)
- Active task: none recorded
- Branch: `claude/prevention`
- Recorded commit: `43d2116` on `claude/prevention`
- Last checkpoint: 2026-12-30T18:14:21Z by Claude Code (Claude Duet)

## Next action

Merge #92 when CI gate is green; check #93 (major) against the test suite before merging. The next npm release (0.6.1 or 0.7.0) is Joshua Small's to publish; TaskForge phase 2 waits on it.

## Completed

- Dec 2026 audit PRs merged: #76 canonical host ui.onesmall.company, #77, #78 SECURITY.md, #80 theme bin, #81, #82, #83 CSS docs, #86 checkpoint freshness
- PR #85 (2026-12-23): BotOffIcon for TaskForge
- PR #90 (2026-12-26): product, design and threat model docs plus a verify skill
- PR #91 (2026-12-28): actions bump
- PR #96 (2026-12-28): AI provenance adopted: agents sign commits (AI-Agent trailers), fill the PR Provenance section and append .engineering/PROVENANCE.md; advisory Provenance check added
- PR #97 (2026-12-30): Dependabot auto-merge for non-major updates once required checks pass (One Small Engineering docs/pr-watch.md)

## In progress

- Dependabot PRs #92 (dev tooling) and #93 (@testing-library/jest-dom 8, major) open

## Tests (agent-reported)

- `npm run check (CI, ubuntu + windows)`: pass at `a787950`, 2026-11-01T03:30:00Z
- `npm run test:layout / test:a11y (CI Playwright)`: pass at `a787950`, 2026-11-01T03:30:00Z
- `npm run test:consumer (CI Node 18/20/22/24)`: pass at `a787950`, 2026-11-01T03:30:00Z
- `CI on main candidate (all jobs)`: pass at `9a13c9e`, 2026-11-01T03:37:34Z
- `node scripts/consumer-smoke.mjs onesmall-ui-0.6.0.tgz (local, Node 22, 48 checks)`: pass at `9a13c9e`, 2026-11-01T03:38:00Z
- `npm audit --omit=dev`: pass at `979381e`, 2026-11-01T02:30:00Z
- `npm view @onesmall/ui@0.6.0 --json; npm pack @onesmall/ui@0.6.0; sha256sum`: pass at `9a13c9e`, 2026-11-02T16:55:00Z
- `clean worktree at v0.6.0: npm ci && npm run build:lib && npm pack -w @onesmall/ui (sha256 compared with npm tarball)`: pass at `9a13c9e`, 2026-11-02T17:05:00Z
- `npm run check (local, Node 22: 720 tests, 8 script tests) (run on ee62089 + uncommitted branch changes)`: pass, 2026-11-05T19:40:00Z
- `npm run build; npm run package:check (local) (run on ee62089 + uncommitted branch changes)`: pass, 2026-11-05T19:45:00Z
- `npm run test:browsers (local, Chromium, 26 checks) (run on ee62089 + uncommitted branch changes)`: pass, 2026-11-05T17:30:00Z
- `node scripts/consumer-smoke.mjs (local, Node 22, 56 checks) (run on ee62089 + uncommitted branch changes)`: pass, 2026-11-05T16:30:00Z
- `CI (all jobs, PR head)`: pass at `2446d47`, 2026-11-06T00:55:22Z
- `CI on main (attempt 1 webkit timeout; attempt 2 green)`: pass at `acc4dbc`, 2026-11-06T01:19:46Z
- `CodeQL on main`: pass at `acc4dbc`, 2026-11-06T00:59:32Z
- `Docs smoke (production, 48 checks)`: pass at `acc4dbc`, 2026-11-06T00:59:32Z
- `Publish package dry run (dry_run true)`: pass at `acc4dbc`, 2026-11-06T05:25:47Z
- `npm view @onesmall/ui dist-tags versions`: pass at `acc4dbc`, 2026-11-06T05:33:00Z

## Unverified changes

- Owner reported a manual acceptance pass in Chrome with Windows Narrator and accepted the live docs (2026-11-02); recorded as the owner's statement, not as agent verification. Other screen readers and browsers were not covered.
- Short-viewport behaviour verified in Chromium only (Playwright); Firefox and Safari not exercised.
- Branch protection for the Consumer checks could not be read from the agent session.
- The real publish path (OIDC trusted publishing, npm-publish environment, provenance, registry integrity check) cannot be exercised without publishing; it is unverified.
