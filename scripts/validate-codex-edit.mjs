import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const { cwd, tool_input: input } = JSON.parse(readFileSync(0, 'utf8'));
if (typeof input?.command !== 'string') process.exit(0);

const fileHeader = /^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$/;
const touchesPlugin = input.command.split(/\r?\n/).some(line => {
  const file = fileHeader.exec(line)?.[1];
  if (!file) return false;
  const path = relative(root, resolve(cwd, file));
  return path.startsWith(`.claude-plugin${sep}`) || path.startsWith(`plugins${sep}`);
});
if (!touchesPlugin) process.exit(0);

for (const target of ['.', './plugins/gleaner', './plugins/jot']) {
  const result = spawnSync('claude', ['plugin', 'validate', target, '--strict'], {
    cwd: root,
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    const details = result.error?.message ?? `${result.stdout}${result.stderr}`.trim();
    console.error(`claude plugin validate ${target} --strict failed${details ? `:\n${details}` : ''}`);
    process.exitCode = 2;
  }
}
