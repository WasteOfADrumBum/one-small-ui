#!/usr/bin/env node
// The @onesmall/ui command line. It ships in the npm package, so it runs without cloning the repository:
//
//   npx @onesmall/ui theme --primary '#0c5d56' [options]   Generate a company theme (run `theme --help`).
//   npx @onesmall/ui --help                                 List the commands.
//
// No dependencies beyond Node itself (18 or newer).
import { readFileSync } from 'node:fs';
import { runTheme } from './theme.mjs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

const HELP = `@onesmall/ui ${pkg.version} command line

Usage: npx @onesmall/ui <command> [options]

Commands:
  theme      Generate a company theme (themes.json, theme.css, _theme.scss) from brand colors and check every
             contrast pair. Run "npx @onesmall/ui theme --help" for its options.

Options:
  --help, -h     Show this help.
  --version, -v  Print the package version.`;

const [command, ...rest] = process.argv.slice(2);

if (command === 'theme') {
  process.exitCode = runTheme(rest);
} else if (command === undefined || command === '--help' || command === '-h' || command === 'help') {
  console.log(HELP);
} else if (command === '--version' || command === '-v') {
  console.log(pkg.version);
} else {
  console.error(`onesmallui: unknown command "${command}".\n\n${HELP}`);
  process.exitCode = 2;
}
