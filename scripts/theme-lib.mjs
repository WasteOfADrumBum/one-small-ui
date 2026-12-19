// The theme generator's logic ships in the package (packages/onesmallui/cli/theme-lib.mjs) so that
// `npx @onesmall/ui theme` runs it from npm. This re-export keeps the repository's imports working.
export * from '../packages/onesmallui/cli/theme-lib.mjs';
