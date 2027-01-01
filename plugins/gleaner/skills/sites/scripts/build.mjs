import {
  readFileSync,
  writeFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  lstatSync,
  renameSync,
} from 'node:fs';
import { reconcile, snapshot } from './library.mjs';

const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const hosting = read('.openai/hosting.json');
const batch = read(0);
if (
  !hosting.project_id ||
  hosting.project_id !== batch.project ||
  hosting.static?.directory !== 'dist'
)
  throw Error('Expected a matching private static Site');
const stateFile = 'gleaner-state.json';
const exists = existsSync(stateFile);
if (batch.operation !== (exists ? 'refresh' : 'create'))
  throw Error('Unexpected site state');
const template = new URL('../assets/site/', import.meta.url);
const expected = new Set([...readdirSync(template), 'library.json']);
if (existsSync('dist')) {
  if (
    !lstatSync('dist').isDirectory() ||
    readdirSync('dist', { withFileTypes: true }).some(
      (f) => !f.isFile() || !expected.has(f.name),
    )
  )
    throw Error('Unexpected site contents');
}
if (exists && !lstatSync(stateFile).isFile())
  throw Error('Unexpected state file');
if (!exists && existsSync('dist') && readdirSync('dist').length)
  throw Error('Refusing to replace an existing site');
const state = reconcile(exists ? read(stateFile) : null, batch);
const view = snapshot(state);
mkdirSync('dist', { recursive: true });
cpSync(template, 'dist', {
  recursive: true,
});
writeFileSync('dist/library.json', JSON.stringify(view));
writeFileSync(stateFile + '.tmp', JSON.stringify(state, null, 2) + '\n', {
  mode: 0o600,
  flag: 'wx',
});
renameSync(stateFile + '.tmp', stateFile);
console.log(
  JSON.stringify({ count: view.clips.length, partial: view.partial }),
);
