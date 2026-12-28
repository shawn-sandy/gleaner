// @ts-check
// Copy the shared rule files into each plugin, since an installed plugin cannot read files outside its own folder.
// Usage: node scripts/sync-shared.mjs          write the copies
//        node scripts/sync-shared.mjs --check  exit 1 and name each copy that differs from its source
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** @type {{ source: string, copy: string, unlink?: boolean }[]} */
const copies = [
  { source: 'shared/contract.md', copy: 'plugins/gleaner/skills/preferences/references/contract.md' },
  { source: 'shared/contract.md', copy: 'plugins/jot/skills/jot/references/contract.md', unlink: true },
  { source: 'shared/lists.md', copy: 'plugins/jot/skills/jot/references/lists.md' },
];

/**
 * The text a copy must hold. With unlink, links to Gleaner's own files become plain text, since Jot does not ship them.
 * @param {{ source: string, unlink?: boolean }} entry
 * @returns {string}
 */
function expected({ source, unlink }) {
  const text = readFileSync(resolve(root, source), 'utf8');
  return unlink ? text.replace(/\[([^\]\n]+)\]\((?![a-z][a-z\d+.-]*:|#)[^)\n]+\)/gi, '$1 (in the Gleaner plugin)') : text;
}

/** @param {string} path */
function current(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
}

const check = process.argv[2] === '--check';
for (const entry of copies) {
  const path = resolve(root, entry.copy);
  const text = expected(entry);
  if (current(path) === text) continue;
  if (check) {
    console.error(`FAIL shared copy: ${entry.copy} differs from ${entry.source}. Edit ${entry.source}, then run node scripts/sync-shared.mjs`);
    process.exitCode = 1;
  } else {
    writeFileSync(path, text);
    console.log(`Wrote ${entry.copy}`);
  }
}
if (check && !process.exitCode) console.log('PASS shared copies match their sources');
