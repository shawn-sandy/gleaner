// @ts-check
// Print one version's changelog entry from a plugin's README, or the Unreleased one. The release workflow uses a version's entry as
// the GitHub Release notes; the cut-release workflow uses the Unreleased entry as the release commit body.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { entry } from './changelog.mjs';
import { plugin } from './plugins.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [version, name = 'gleaner', ...extra] = process.argv.slice(2);

try {
  if (!version || extra.length) throw new Error('Usage: node scripts/release-notes.mjs <version|Unreleased> [gleaner|jot]');
  console.log(entry(readFileSync(resolve(root, plugin(name).readme), 'utf8'), version));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
