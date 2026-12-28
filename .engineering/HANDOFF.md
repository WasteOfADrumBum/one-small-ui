<!-- generated from .engineering/state.json (revision 6) -->

# Handoff: one-small-ui

Read this, then **verify against GitHub** (branch head, open PRs, CI) before continuing. Nothing below is independently verified.

- Checkpoint: revision 6, `handoff-refresh-2026-12-28`, 2026-12-28T16:14:09Z by Claude Code (claude-opus-5-5)
- Written by: a local edit that the agent then pushed; confirm the branch head matches
- Uncommitted work outside this checkpoint: **none**

## Continue with

Trust GitHub over this file. Context docs: docs/PRODUCT.md, docs/DESIGN.md, docs/SECURITY.md (threat model), .claude/skills/verify/SKILL.md. Protect main ruleset is active (checked 2026-12-28). Never publish, tag or change dist-tags from an agent session.

## Unfinished

- Owner: npm trusted publisher and a protected npm-publish environment, then run Publish package with dry_run off for the release
- Owner: provenance choice for 0.6.0 (docs/releases/0.6.0-acceptance.md section E)
- Owner decisions in ROADMAP: source maps in the tarball (item 1), per-component Sass entries (item 2), ModsPack advisory to enforce
- Page-block (Phase 5) scope needs an owner-written spec before any work

## Blockers

- npm publish is owner-only

## Decisions

- [agent] No page-block spec existed in the repo, project files or hub, so 0.6.0 was frozen as a hardening release (security, short viewports, compatibility, packaging, docs). Page blocks deferred. Documented in docs/releases/0.6.0-scope.md.
- [agent] Root workspace engines raised to node >=22.13 for dev tooling (ESLint 10, Vitest 5); the published library keeps >=18.18, verified by the Consumer CI matrix.
- [agent] Package description and README claim WCAG 2.2 AA with AAA contrast (automated checks), not blanket AAA; manual assistive-technology verification is listed as pending.
- [agent] main is protected on one aggregate check, CI gate; publish.yml verifies every mandatory job itself, so job renames can't silently drop a requirement.
- [agent] Releases publish the tarball CI built for the exact candidate, after an independent byte-identical rebuild; no rebuild-and-publish.

## Constraints

- Never publish to npm or create release tags without the owner; release approval belongs to Joshua Small.
- Every PR targets main; npm scripts must stay cross-platform (Windows).
- Do not run npm audit fix --force or disable audit rules or tests.

## Unresolved decisions

- release-provenance for 0.6.0: option A, B or C (owner, docs/releases/0.6.0-acceptance.md section E)
- Page-block (Phase 5) scope needs an owner-written spec
- Scrollable Popover bodies without focusable content are not keyboard-scrollable in Safari (known limitation, documented)
