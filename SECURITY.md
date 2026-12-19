# Security policy

## Reporting a vulnerability

Please report security problems privately, not in a public issue, pull request or discussion.

Use GitHub's private vulnerability reporting:
https://github.com/WasteOfADrumBum/one-small-ui/security/advisories/new

(The form works once private vulnerability reporting is switched on for this repository. If the link shows a 404,
open a public issue that says only "security contact needed", with no details, and a private channel will be
arranged.)

Helpful details: the package version, the component or file, what an attacker can do, and a minimal reproduction.

## Scope

In scope:

- The `@onesmall/ui` npm package: its React components, the vanilla `dom` layer, styles, icons, the shipped
  `agent/SKILL.md`, and the published tarball itself (contents, metadata, provenance).
- The docs site at https://ui.onesmall.company/ (`apps/docs`, plus the headers and Content Security Policy in
  `vercel.json`), including `llms.txt`, `llms-full.txt` and `components.json`.
- This repository's build, release and CI workflows.

Out of scope:

- Vulnerabilities in third-party dependencies with no demonstrated impact through this package (report those
  upstream; `npm run audit:deps` tracks them here).
- Apps that use the package incorrectly, for example by passing unsanitised HTML into a slot that renders it.
- Vercel and npm themselves, preview deployments, volume attacks and automated scanner output with no demonstrated
  impact.

## Supported versions

Only the latest minor release on npm gets security fixes (currently 0.6.x; see
https://www.npmjs.com/package/@onesmall/ui). Fixes ship as a new patch release of that minor; older minors are not
patched. The docs site is supported in its current production deployment only.

## What to expect

This is a one-person project, so handling is best effort: an acknowledgement within about 7 days, then an
assessment and, if the report is valid, a fix, a release and a GitHub security advisory crediting you if you wish.
There is no bug bounty. Please allow a reasonable time to fix before any public disclosure.
