// Installs the packed @onesmall/ui tarball into clean, throwaway apps (one per React major) and checks what
// a consumer relies on: ESM and CommonJS entrypoints, the icons / dom / tokens subpaths, CSS and SCSS (also with
// a theme from the package's own `npx @onesmall/ui theme` command), type
// declarations (bundler and node16 resolution), server rendering and hydration without mismatches, a single
// React copy, and that no development or private files are published.
//
//   node scripts/consumer-smoke.mjs [path/to/onesmall-ui-x.y.z.tgz] [--react=18,19] [--sha256=<hex>]
//
// With --sha256 (CI passes the digest from the package manifest) the tarball is refused unless it matches,
// so the consumer jobs test exactly the artifact the build job produced.
//
// Without a tarball it packs packages/onesmallui (run `npm run build:lib` first). Needs network access for
// npm install. Works on Node 18+ so CI can run it on every Node version the package supports at runtime.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const lib = join(root, 'packages', 'onesmallui');
const args = process.argv.slice(2);
const reactArg = args.find((a) => a.startsWith('--react='));
const majors = reactArg ? reactArg.slice(8).split(',') : ['18', '19'];
const keep = args.includes('--keep');
let tarball = args.find((a) => a.endsWith('.tgz'));

const win = process.platform === 'win32';
function run(cmd, cmdArgs, cwd, { quiet = false } = {}) {
  const r = spawnSync(cmd, cmdArgs, { cwd, encoding: 'utf8', shell: win, env: { ...process.env, npm_config_fund: 'false', npm_config_audit: 'false' } });
  if (r.status !== 0) {
    throw new Error(`${cmd} ${cmdArgs.join(' ')} failed in ${cwd}\n${r.stdout}\n${r.stderr}`);
  }
  if (!quiet && r.stderr.trim()) process.stderr.write(r.stderr);
  return r.stdout;
}

if (!tarball) {
  if (!existsSync(join(lib, 'dist', 'index.js'))) throw new Error('Build the library first: npm run build:lib');
  const out = mkdtempSync(join(tmpdir(), 'os-pack-'));
  const json = JSON.parse(run('npm', ['pack', '--json', '--pack-destination', out], lib, { quiet: true }));
  tarball = join(out, json[0].filename);
}
tarball = resolve(tarball);
const digest = createHash('sha256').update(readFileSync(tarball)).digest('hex');
console.log(`Node ${process.version} · tarball ${tarball} · sha256 ${digest}`);
const expected = args.find((a) => a.startsWith('--sha256='))?.slice(9);
if (expected && expected.toLowerCase() !== digest) {
  console.error(`Tarball digest ${digest} does not match the expected ${expected}; refusing to test it.`);
  process.exit(1);
}

const failures = [];
let passed = 0;
const check = (ok, message) => {
  if (ok) passed++;
  else failures.push(message);
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${message}`);
};

// ---------- Files in the artifact ----------
const listing = run('tar', ['-tzf', tarball], root, { quiet: true }).split(/\r?\n/).filter(Boolean);
const forbidden = listing.filter((f) => /(^|\/)(test|src|node_modules|\.engineering|\.github|coverage|playwright-report)\/|\.test\.|\.env|tsconfig|vite\..*config|eslint\.config|\.map$/.test(f.replace(/^package\//, '')) && !f.endsWith('.js.map') && !f.endsWith('.cjs.map'));
check(forbidden.length === 0, `artifact has no test, source, config or private files${forbidden.length ? `: ${forbidden.slice(0, 5).join(', ')}` : ''}`);
for (const f of ['package/package.json', 'package/README.md', 'package/LICENSE', 'package/CHANGELOG.md', 'package/dist/index.js', 'package/dist/index.cjs', 'package/dist/index.d.ts', 'package/dist/index.d.cts', 'package/dist/onesmallui.css', 'package/dist/onesmallui.min.css', 'package/scss/index.scss', 'package/tokens/themes.json', 'package/agent/SKILL.md', 'package/cli/onesmallui.mjs', 'package/cli/theme.mjs', 'package/cli/theme-lib.mjs', 'package/cli/tokens-lib.mjs']) {
  check(listing.includes(f), `artifact contains ${f.replace('package/', '')}`);
}

const typesFor = { 18: '^18', 19: '^19' };
const jsdomRange = Number(process.versions.node.split('.')[0]) >= 20 ? '^26' : '^24';

for (const major of majors) {
  console.log(`\nReact ${major}`);
  const app = mkdtempSync(join(tmpdir(), `os-consumer-r${major}-`));
  writeFileSync(join(app, 'package.json'), JSON.stringify({ name: `consumer-r${major}`, private: true, version: '0.0.0' }, null, 2));
  run('npm', ['install', '--no-package-lock', '--loglevel=error', tarball, `react@${major}`, `react-dom@${major}`, `@types/react@${typesFor[major]}`, `@types/react-dom@${typesFor[major]}`, 'typescript@~5.9', 'ts-min@npm:typescript@5.0', `jsdom@${jsdomRange}`, 'sass', 'esbuild'], app);

  const installed = JSON.parse(readFileSync(join(app, 'node_modules', 'react', 'package.json'), 'utf8')).version;
  check(installed.startsWith(`${major}.`), `installs beside react ${installed} with no peer conflict`);
  const reactCopies = run('npm', ['ls', 'react', '--all', '--parseable'], app, { quiet: true }).split(/\r?\n/).filter((l) => /node_modules[\\/]react$/.test(l));
  check(reactCopies.length === 1, `one React copy (${reactCopies.length} found)`);

  // ESM: every subpath, server rendering of representative components, providers, overlays and hooks.
  writeFileSync(
    join(app, 'esm.mjs'),
    `import * as ui from '@onesmall/ui';
import * as icons from '@onesmall/ui/icons';
import * as dom from '@onesmall/ui/dom';
import { createRequire } from 'node:module';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
const require = createRequire(import.meta.url);
const tokens = require('@onesmall/ui/tokens.json');
const out = { warnings: [] };
// React 18 warns on stderr for things React 19 accepts silently (useLayoutEffect during SSR, say).
console.error = console.warn = (...a) => out.warnings.push(a.map(String).join(' ').slice(0, 200));
out.exports = Object.keys(ui).length;
out.icons = Object.keys(icons).filter((k) => k.endsWith('Icon')).length;
out.dom = typeof dom.init === 'function' || Object.keys(dom).length > 0;
out.tokens = Object.keys(tokens).filter((k) => k !== 'motion').length;
const tree = h(ui.AnnouncerProvider, null,
  h(ui.ToastProvider, null,
    h(ui.Button, { variant: 'solid' }, 'Launch'),
    h(ui.Field, { label: 'Name' }, h(ui.Input, { name: 'n' })),
    h(ui.Combobox, { 'aria-label': 'Planet', options: [{ value: 'mars', label: 'Mars' }] }),
    h(ui.Tooltip, { content: 'Tip' }, h('button', null, 'T')),
    h(ui.Dialog, { open: false, onClose() {}, title: 'D' }, 'body'),
    h(ui.Popover, { content: 'P' }, h('button', null, 'P')),
    h(ui.Accordion, null, h(ui.AccordionItem, { value: 'a', title: 'A' }, 'a')),
    h(ui.Rating, { 'aria-label': 'Score', defaultValue: 3 }),
    h(ui.Kbd, { combo: 'Mod+K' }),
    h(icons.CheckIcon, null),
  ));
out.html = renderToString(tree).length;
console.log(JSON.stringify(out));
`,
  );
  let esm;
  try {
    esm = JSON.parse(run('node', ['esm.mjs'], app, { quiet: true }).trim().split('\n').pop());
  } catch (e) {
    check(false, `ESM import and server render: ${String(e.message).slice(0, 600)}`);
  }
  if (esm) {
    check(esm.exports > 100, `ESM: ${esm.exports} exports from @onesmall/ui`);
    check(esm.icons >= 40, `ESM: ${esm.icons} icons from @onesmall/ui/icons`);
    check(esm.dom, 'ESM: @onesmall/ui/dom imports without a DOM');
    check(esm.tokens >= 2, `tokens.json: ${esm.tokens} themes`);
    check(esm.html > 500, `SSR: renderToString of providers, overlays and controls (${esm.html} chars)`);
    check(esm.warnings.length === 0, `SSR: no React warnings while server rendering${esm.warnings.length ? `: ${esm.warnings.join(' | ')}` : ''}`);
  }

  // CommonJS.
  writeFileSync(
    join(app, 'cjs.cjs'),
    `const ui = require('@onesmall/ui');
const icons = require('@onesmall/ui/icons');
const dom = require('@onesmall/ui/dom');
const { createElement: h } = require('react');
const { renderToString } = require('react-dom/server');
const html = renderToString(h(ui.Alert, { color: 'success', title: 'Ok' }, h(icons.CheckIcon)));
console.log(JSON.stringify({ exports: Object.keys(ui).length, icons: Object.keys(icons).length, dom: Object.keys(dom).length, html: html.length, same: require('react') === require(require.resolve('react', { paths: [require.resolve('@onesmall/ui')] })) }));
`,
  );
  try {
    const cjs = JSON.parse(run('node', ['cjs.cjs'], app, { quiet: true }).trim().split('\n').pop());
    check(cjs.exports === esm?.exports, `CJS: ${cjs.exports} exports (ESM ${esm?.exports})`);
    check(cjs.icons > 0 && cjs.dom > 0 && cjs.html > 50, 'CJS: icons, dom and server render');
    check(cjs.same, 'CJS: the library resolves the app\'s React');
  } catch (e) {
    check(false, `CJS require: ${String(e.message).slice(0, 600)}`);
  }

  // Hydration in jsdom: server HTML hydrated by the client build, with no recoverable errors or warnings.
  writeFileSync(
    join(app, 'hydrate.mjs'),
    `import { JSDOM } from 'jsdom';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
const tree = (ui) => h(ui.AnnouncerProvider, null, h(ui.ToastProvider, null,
  h(ui.Field, { label: 'Name' }, h(ui.Input, { name: 'n' })),
  h(ui.Accordion, null, h(ui.AccordionItem, { value: 'a', title: 'A' }, 'a')),
  h(ui.Tooltip, { content: 'Tip' }, h('button', null, 'T')),
  h(ui.Kbd, { combo: 'Mod+K' }),
  h(ui.Timeline, null, h(ui.TimelineItem, { title: 'Launch', time: '2026-10-09' })),
));
const problems = [];
console.error = console.warn = (...a) => { problems.push(a.map(String).join(' ').slice(0, 300)); };
const ui = await import('@onesmall/ui');
const html = renderToString(tree(ui));
const { window: win } = new JSDOM('<!doctype html><div id="root">' + html + '</div>', { pretendToBeVisual: true, url: 'http://localhost/' });
win.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
const define = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
define('window', win);
for (const k of ['document', 'navigator', 'HTMLElement', 'HTMLInputElement', 'Element', 'Node', 'MutationObserver', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'matchMedia', 'localStorage']) define(k, win[k]);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { hydrateRoot } = await import('react-dom/client');
const { act } = await import('react');
await (act ?? ((f) => f()))(async () => {
  hydrateRoot(document.getElementById('root'), tree(ui), { onRecoverableError: (e) => problems.push('recoverable: ' + e.message) });
});
console.log(JSON.stringify({ problems }));
`,
  );
  try {
    const hyd = JSON.parse(run('node', ['hydrate.mjs'], app, { quiet: true }).trim().split('\n').pop());
    check(hyd.problems.length === 0, `hydration with no errors or mismatches${hyd.problems.length ? `: ${hyd.problems.join(' | ')}` : ''}`);
  } catch (e) {
    check(false, `hydration: ${String(e.message).slice(0, 600)}`);
  }

  // Types: bundler (import condition, .d.ts) and node16 CommonJS (require condition, .d.cts).
  writeFileSync(
    join(app, 'app.tsx'),
    `import { Button, Dialog, Combobox, useDisclosure, type ButtonProps, type ComboboxOption } from '@onesmall/ui';
import { CheckIcon } from '@onesmall/ui/icons';
import { themes, motion } from '@onesmall/ui';
const opts: ComboboxOption[] = [{ value: 'a', label: 'A' }];
const props: ButtonProps = { variant: 'outline', size: 'sm' };
export function App() {
  const d = useDisclosure();
  const ms: number = motion.duration.fast;
  void themes; void ms;
  return (<>
    <Button {...props} onClick={d.open}><CheckIcon /> Open</Button>
    <Dialog open={d.isOpen} onClose={d.close} title="T">x</Dialog>
    <Combobox options={opts} aria-label="C" />
  </>);
}
// @ts-expect-error unknown prop must be rejected
export const bad = <Button notAProp />;
`,
  );
  mkdirSync(join(app, 'cts'), { recursive: true });
  writeFileSync(join(app, 'cts', 'app.cts'), `import ui = require('@onesmall/ui');\nimport icons = require('@onesmall/ui/icons');\nconst b: typeof ui.Button = ui.Button;\nvoid b; void icons.CheckIcon;\n`);
  const tsBase = { strict: true, skipLibCheck: false, noEmit: true, jsx: 'react-jsx', target: 'ES2022', lib: ['ES2022', 'DOM', 'DOM.Iterable'], types: [] };
  writeFileSync(join(app, 'tsconfig.json'), JSON.stringify({ compilerOptions: { ...tsBase, module: 'ESNext', moduleResolution: 'bundler' }, files: ['app.tsx'] }));
  writeFileSync(join(app, 'tsconfig.node16.json'), JSON.stringify({ compilerOptions: { ...tsBase, module: 'node16', moduleResolution: 'node16' }, files: ['cts/app.cts'] }));
  for (const [cfg, label] of [['tsconfig.json', 'bundler resolution (.d.ts)'], ['tsconfig.node16.json', 'node16 CommonJS resolution (.d.cts)']]) {
    try {
      run('npx', ['tsc', '-p', cfg], app, { quiet: true });
      check(true, `types: ${label}, strict, skipLibCheck off`);
    } catch (e) {
      check(false, `types: ${label}: ${String(e.message).slice(0, 900)}`);
    }
  }
  // The README promises TypeScript 5.x: the oldest 5.x must read the declarations too.
  try {
    run('node', [join('node_modules', 'ts-min', 'bin', 'tsc'), '-p', 'tsconfig.json'], app, { quiet: true });
    check(true, 'types: TypeScript 5.0 (oldest supported) reads the declarations, bundler resolution');
  } catch (e) {
    check(false, `types: TypeScript 5.0: ${String(e.message).slice(0, 900)}`);
  }

  // CSS and SCSS entrypoints.
  const cssPath = join(app, 'node_modules', '@onesmall', 'ui', 'dist', 'onesmallui.css');
  const css = readFileSync(cssPath, 'utf8');
  check(css.includes('.os-btn') && css.includes('--os-primary') && !/url\(["']?\.\.?\//.test(css), 'styles.css: components and tokens, no relative asset URLs');
  writeFileSync(join(app, 'app.scss'), `@use '@onesmall/ui/scss';\n.x { color: red; }\n`);
  try {
    run('npx', ['sass', '--load-path=node_modules', '--pkg-importer=node', 'app.scss', 'out.css'], app, { quiet: true });
    const out = readFileSync(join(app, 'out.css'), 'utf8');
    check(out.includes('.os-btn') && out.includes('.x'), 'SCSS: @use "@onesmall/ui/scss" compiles in a consumer');
  } catch (e) {
    check(false, `SCSS: ${String(e.message).slice(0, 600)}`);
  }

  // Partial Sass, exactly the recipe in the package README ("Smaller CSS: load only what you use"): tokens, reset,
  // one component and the forced-colors rules inside the library's cascade layers. It must compile, keep the layers, leave other
  // components out, and stay a small fraction of the full stylesheet (README quotes the measured sizes).
  writeFileSync(
    join(app, 'partial.scss'),
    `@use 'sass:meta';
@layer os.tokens, os.reset, os.base, os.components, os.utilities;
@layer os.tokens { @include meta.load-css('@onesmall/ui/scss/themes/index.scss'); }
@layer os.reset { @include meta.load-css('@onesmall/ui/scss/base/_reset.scss'); }
@layer os.components {
  @include meta.load-css('@onesmall/ui/scss/components/_button.scss');
  @include meta.load-css('@onesmall/ui/scss/components/_forced-colors.scss');
}
`,
  );
  try {
    run('npx', ['sass', '--load-path=node_modules', '--no-source-map', 'partial.scss', 'partial.css'], app, { quiet: true });
    run('npx', ['sass', '--load-path=node_modules', '--no-source-map', 'app.scss', 'full.css'], app, { quiet: true });
    const partial = readFileSync(join(app, 'partial.css'));
    const full = readFileSync(join(app, 'full.css'));
    const text = partial.toString('utf8');
    const kb = (b) => `${(b.length / 1024).toFixed(1)} KiB (${(gzipSync(b).length / 1024).toFixed(1)} KiB gzip)`;
    console.log(`  partial Sass (tokens + reset + Button + forced colors): ${kb(partial)}; full Sass: ${kb(full)}`);
    check(
      text.includes('.os-btn') && text.includes('--os-primary') && /@layer os\.components/.test(text) && !text.includes('.os-dialog') && partial.length < full.length / 4,
      'partial Sass (README recipe): Button with tokens, reset and forced colors, in the os.* layers, under a quarter of the full CSS',
    );
  } catch (e) {
    check(false, `partial Sass: ${String(e.message).slice(0, 600)}`);
  }

  // Company theme, generated by the installed package's bin exactly as the docs say (`npx @onesmall/ui theme`):
  // the generated CSS bundles after styles.css, and the generated Sass maps configure the library's
  // $theme-light / $theme-dark.
  try {
    const themeOut = run('npx', ['--no', '@onesmall/ui', 'theme', '--primary', '#0c5d56', '--out', join(app, 'brand'), '--strict'], app, { quiet: true });
    check(/all \d+ pairs pass/.test(themeOut), 'company theme: `npx @onesmall/ui theme` runs from the installed package');
    writeFileSync(join(app, 'brand.css'), `@import '@onesmall/ui/styles.css';\n@import './brand/theme.css';\n`);
    run('npx', ['esbuild', 'brand.css', '--bundle', '--outfile=brand-out.css', '--log-level=error'], app, { quiet: true });
    const bundled = readFileSync(join(app, 'brand-out.css'), 'utf8');
    const themeAt = bundled.search(/\[data-os-theme="?light"?\],\s*\.os-scheme-light/);
    check(themeAt > bundled.lastIndexOf('.os-btn') && /--os-primary: #0c5d56/.test(bundled.slice(themeAt)), 'company theme: generated theme.css bundles after styles.css');
    writeFileSync(join(app, 'brand.scss'), `@use 'brand/theme' as brand;\n@use '@onesmall/ui/scss' with ($theme-light: brand.$theme-light, $theme-dark: brand.$theme-dark);\n`);
    run('npx', ['sass', '--load-path=node_modules', '--pkg-importer=node', 'brand.scss', 'brand-scss.css'], app, { quiet: true });
    const compiled = readFileSync(join(app, 'brand-scss.css'), 'utf8');
    check(compiled.includes('.os-btn') && compiled.includes('--os-primary: #0c5d56') && !compiled.includes('--os-primary: #00557a'), 'company theme: generated Sass maps configure @onesmall/ui/scss');
  } catch (e) {
    check(false, `company theme: ${String(e.message).slice(0, 600)}`);
  }

  // Tree shaking: a bundle that imports only Button must not carry the rest of the library.
  writeFileSync(join(app, 'one.mjs'), `import { Button } from '@onesmall/ui';\nexport { Button };\n`);
  writeFileSync(join(app, 'all.mjs'), `export * from '@onesmall/ui';\n`);
  try {
    const size = (entry) => {
      run('npx', ['esbuild', entry, '--bundle', '--minify', '--format=esm', '--platform=browser', '--external:react', '--external:react-dom', '--external:react/jsx-runtime', `--outfile=${entry}.out.js`, '--log-level=error'], app, { quiet: true });
      return readFileSync(join(app, `${entry}.out.js`), 'utf8');
    };
    const one = size('one.mjs');
    const all = size('all.mjs');
    check(one.length * 10 < all.length && !one.includes('lightbox'), `tree shaking: Button alone is ${(one.length / 1024).toFixed(1)} kB of ${(all.length / 1024).toFixed(1)} kB (minified, React external)`);
  } catch (e) {
    check(false, `tree shaking: ${String(e.message).slice(0, 600)}`);
  }

  // Production app bundle the way a consumer writes it: documented CSS import plus components, React
  // bundled in. The metafile shows every input, so a second React copy or a private path would show up.
  writeFileSync(
    join(app, 'prod.jsx'),
    `import '@onesmall/ui/styles.css';\nimport { createRoot } from 'react-dom/client';\nimport { Button, Dialog } from '@onesmall/ui';\nimport { CheckIcon } from '@onesmall/ui/icons';\ncreateRoot(document.getElementById('root')).render(<><Button><CheckIcon /> Go</Button><Dialog open={false} onClose={() => {}} title="T">x</Dialog></>);\n`,
  );
  try {
    run('npx', ['esbuild', 'prod.jsx', '--bundle', '--minify', '--format=esm', '--platform=browser', '--jsx=automatic', '--define:process.env.NODE_ENV="production"', '--outdir=prod', '--metafile=prod-meta.json', '--log-level=error'], app, { quiet: true });
    const meta = JSON.parse(readFileSync(join(app, 'prod-meta.json'), 'utf8'));
    const inputs = Object.keys(meta.inputs).map((p) => p.split('\\').join('/'));
    const reactRoots = new Set(inputs.filter((p) => /node_modules\/react(-dom)?\//.test(p)).map((p) => p.slice(0, p.lastIndexOf('node_modules/')) + p.match(/node_modules\/(react(-dom)?)\//)[0]));
    const nested = inputs.filter((p) => /@onesmall\/ui\/node_modules\//.test(p));
    const libInputs = inputs.filter((p) => p.includes('@onesmall/ui/'));
    const privatePaths = libInputs.filter((p) => !/@onesmall\/ui\/dist\//.test(p));
    const cssOut = Object.keys(meta.outputs).find((o) => o.endsWith('.css'));
    const css = cssOut ? readFileSync(join(app, cssOut), 'utf8') : '';
    check(reactRoots.size === 2 && nested.length === 0, `production bundle: one react and one react-dom copy (${[...reactRoots].join(', ')})`);
    check(libInputs.length > 0 && privatePaths.length === 0, `production bundle: library code comes only from dist/${privatePaths.length ? `: ${privatePaths.slice(0, 3).join(', ')}` : ''}`);
    check(css.includes('.os-btn') && css.includes('--os-primary'), "production bundle: import '@onesmall/ui/styles.css' resolves and is emitted");
  } catch (e) {
    check(false, `production bundle: ${String(e.message).slice(0, 600)}`);
  }

  if (!keep) rmSync(app, { recursive: true, force: true });
  else console.log(`  kept ${app}`);
}

console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) {
  console.log(failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
