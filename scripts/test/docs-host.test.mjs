// node --test scripts/test/docs-host.test.mjs   (part of npm run test:scripts)
// The docs have one canonical host, https://ui.onesmall.company. vercel.json sends the project's
// production alias there and nothing else (previews keep working), and every file that tells people
// or agents where the docs live uses the canonical host.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const vercel = JSON.parse(read('vercel.json'));
const CANONICAL = 'https://ui.onesmall.company';

/** Vercel's `has` host condition compares the request's host name with the value. */
function redirectFor(host, path, search = '') {
  for (const rule of vercel.redirects ?? []) {
    assert.equal(rule.source, '/:path*', 'only whole-site redirects are emulated here');
    const hostRule = rule.has?.find((h) => h.type === 'host');
    if (!hostRule || host.toLowerCase().replace(/:\d+$/, '') !== hostRule.value) continue;
    return { status: rule.permanent ? 308 : 307, location: rule.destination.replace(':path*', path.replace(/^\//, '')) + search };
  }
  return null;
}

test('the vercel.app production alias redirects to the canonical host, keeping path and query', () => {
  assert.deepEqual(redirectFor('one-small-ui.vercel.app', '/'), { status: 308, location: `${CANONICAL}/` });
  assert.deepEqual(redirectFor('one-small-ui.vercel.app', '/llms.txt', '?v=1'), { status: 308, location: `${CANONICAL}/llms.txt?v=1` });
});

test('the canonical host and preview deployments are not redirected', () => {
  for (const host of [
    'ui.onesmall.company',
    'one-small-ui-git-some-branch-task-forge3.vercel.app',
    'one-small-ui-a1b2c3d4e-task-forge3.vercel.app',
    'one-small-ui-task-forge3.vercel.app',
    'localhost:4173',
  ]) {
    assert.equal(redirectFor(host, '/'), null, host);
  }
});

test('every docs pointer uses the canonical host', () => {
  assert.equal(JSON.parse(read('packages/onesmallui/package.json')).homepage, CANONICAL);
  for (const file of [
    'packages/onesmallui/agent/SKILL.md',
    'packages/onesmallui/README.md',
    'scripts/build-llms.mjs',
    'apps/docs/src/docs/ai-agents.ts',
    'apps/docs/index.html',
  ]) {
    const text = read(file);
    assert.ok(text.includes(CANONICAL), `${file} names ${CANONICAL}`);
    assert.ok(!text.includes('one-small-ui.vercel.app'), `${file} still points at one-small-ui.vercel.app`);
  }
});
