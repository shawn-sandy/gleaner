import {
  readFileSync,
  writeFileSync,
  cpSync,
  existsSync,
  mkdtempSync,
  rmSync,
  readdirSync,
  lstatSync,
  renameSync,
} from 'node:fs';
import { profiles, revisions } from './templates.mjs';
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
const previous = exists ? read(stateFile) : null;
if (exists && !previous) throw Error('Missing previous state');
const state = reconcile(previous, batch);
const view = snapshot(state);
const index = 'dist/library.json';
if (exists) {
  // Refresh only an intact generated site. Never replace customized assets.
  for (const name of readdirSync(template)) {
    // Refresh data on either supported revision without installing an update.
    if (name === 'index.html') {
      revisions(readFileSync('dist/index.html', 'utf8'), profiles.private);
      continue;
    }
    if (
      !readFileSync('dist/' + name).equals(
        readFileSync(new URL(name, template)),
      )
    )
      throw Error('Modified site template');
  }
  if (readFileSync(index, 'utf8') !== JSON.stringify(snapshot(previous)))
    throw Error('Library and private state disagree');
}

// Stage both outputs outside the served directory. A stale temp file cannot
// block another build. A failed final rename restores the previous index.
const stage = mkdtempSync('.gleaner-build-');
try {
  writeFileSync(stage + '/state', JSON.stringify(state, null, 2) + '\n', {
    mode: 0o600,
    flag: 'wx',
  });
  if (exists) cpSync(index, stage + '/previous');
  else cpSync(template, stage + '/dist', { recursive: true });
  const next = exists ? stage + '/library.json' : stage + '/dist/library.json';
  writeFileSync(next, JSON.stringify(view), { flag: 'wx' });
  if (exists) renameSync(next, index);
  else renameSync(stage + '/dist', 'dist');
  try {
    renameSync(stage + '/state', stateFile);
  } catch (error) {
    if (exists) renameSync(stage + '/previous', index);
    else renameSync('dist', stage + '/dist');
    throw error;
  }
} finally {
  rmSync(stage, { recursive: true, force: true });
}
console.log(
  JSON.stringify({ count: view.clips.length, partial: view.partial }),
);
