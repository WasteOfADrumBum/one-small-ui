// npm run theme:generate -- <options>: the same generator as `npx @onesmall/ui theme`, run from the repository.
// The code lives in packages/onesmallui/cli/theme.mjs (shipped in the package); --help lists the options.
import { runTheme } from '../packages/onesmallui/cli/theme.mjs';

process.exitCode = runTheme(process.argv.slice(2));
