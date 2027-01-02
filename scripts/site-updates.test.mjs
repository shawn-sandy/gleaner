import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { profiles, revisions } from '../plugins/gleaner/skills/sites/scripts/templates.mjs';

const root = resolve('plugins/gleaner/skills/sites');
const binding = { project: 'fixture', owner: 'example', audience: 'private',
  revision: 'revision-1', ownerVerified: true };
const row = { id: '1', scope: 'pages', title: 'One', kind: 'Article',
  saved: '2027-01-01T00:00:00Z', url: 'https://example.org/one' };

function site(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'gleaner-updates-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const read = p => readFileSync(join(cwd, p), 'utf8');
  const write = (p, text) => writeFileSync(join(cwd, p), text);
  const run = (name, input) => spawnSync(process.execPath, [join(root, 'scripts', name + '.mjs')],
    { cwd, input: JSON.stringify(input), encoding: 'utf8' });
  const build = (operation, clips) => {
    const result = run('build', { operation, ...binding, privateOnly: true, scopes: ['pages'],
      scans: [{ scope: 'pages', status: 'complete', clips }] });
    assert.equal(result.status, 0, result.stderr);
  };
  const invoke = (operation, extra) => run('updates', { ...binding, operation, ...extra });
  const update = (operation, token) => {
    const result = invoke(operation, { token });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  };
  mkdirSync(join(cwd, '.openai'));
  write('.openai/hosting.json', JSON.stringify({ project_id: binding.project, static: { directory: 'dist' } }));
  build('create', [row]);
  const file = 'dist/index.html';
  const current = read(file);
  const { legacy } = revisions(current, profiles.private);
  write(file, legacy);
  return { cwd, file, read, write, update, invoke, build, legacy, current };
}

test('check is read-only, upgrade is repeatable and rollback keeps later refreshes', t => {
  const { cwd, file, read, update, build, legacy, current } = site(t);
  const listing = () => readdirSync(cwd, { recursive: true }).sort();
  const before = listing();
  const data = () => ['gleaner-state.json', 'dist/library.json', '.openai/hosting.json'].map(read);
  const original = data();
  const check = update('check');
  assert.equal(check.installed, '2.15.23');
  assert.equal(check.available, true);
  assert.deepEqual(listing(), before);
  assert.equal(read(file), legacy);
  assert.deepEqual(data(), original);
  const next = update('upgrade', check.token);
  assert.equal(next.changed, true);
  assert.equal(read(file), current);
  assert.match(current, /role="region" aria-label="Library results"/);
  assert.deepEqual(data(), original);
  assert.equal(update('upgrade', next.token).changed, false);
  build('refresh', [row, { ...row, id: '2', title: 'New' }]);
  const refreshed = data();
  assert.equal(JSON.parse(refreshed[1]).clips.length, 2);
  const restored = update('rollback', update('check').token);
  assert.equal(restored.changed, true);
  assert.equal(read(file), legacy);
  assert.deepEqual(data(), refreshed);
  assert.equal(update('rollback', restored.token).changed, false);
  build('refresh', [row]);
  assert.equal(read(file), legacy);
  assert.deepEqual(listing(), before);
});

test('missing checks, changed revisions, wrong identities and stale input never write', t => {
  const { file, read, update, invoke, build, legacy } = site(t);
  const { token } = update('check');
  for (const extra of [{ token: undefined }, { owner: 'other' }, { ownerVerified: false },
    { project: 'other' }, { audience: 'public' }, { audience: 'workspace' }, { revision: 'new' }])
    assert.notEqual(invoke('upgrade', { token, ...extra }).status, 0);
  assert.notEqual(invoke('bundle', { token }).status, 0);
  build('refresh', [{ ...row, title: 'Changed' }]);
  assert.notEqual(invoke('upgrade', { token }).status, 0);
  assert.equal(read(file), legacy);
});

test('custom assets, partial migrations, future versions and invalid state fail closed', t => {
  const { file, read, write, invoke, update, current, legacy } = site(t);
  const { token } = update('check');
  for (const [path, text] of [[file, current.replace('static-2', 'static-99')],
    [file, legacy.replace('results', 'custom')], [file, current.replace(' role="region"', '')],
    ['dist/app.js', 'custom'], ['gleaner-state.json', '{'], ['dist/library.json', '{}']]) {
    const old = read(path);
    write(path, text);
    assert.notEqual(invoke('upgrade', { token }).status, 0);
    assert.equal(read(path), text);
    write(path, old);
  }
  write('dist/custom.css', 'custom');
  assert.notEqual(invoke('check').status, 0);
});

test('refuse symlinks and never follow a public marker on an unknown worker', t => {
  const { cwd, file, invoke, write, read, legacy } = site(t);
  write('original', legacy);
  rmSync(join(cwd, file));
  symlinkSync(join(cwd, 'original'), join(cwd, file));
  assert.notEqual(invoke('check').status, 0);
  assert.equal(read('original'), legacy);
  mkdirSync(join(cwd, 'web'));
  write('web/index.html', '<meta name="gleaner-template" content="2.15.23-r2.1" />');
  write('.openai/hosting.json', '{"project_id":"fixture","r2":"BUCKET","d1":"DB"}');
  assert.notEqual(invoke('check', { audience: 'public' }).status, 0);
});

test('ChatGPT command routing separates read-only checks, upgrades, refresh and rollback', () => {
  const skill = readFileSync(join(root, 'SKILL.md'), 'utf8');
  for (const rule of [/Check for site updates.*read-only/, /Upgrade my site.*explicit request/,
    /Roll back my site upgrade/, /Refresh.*Never upgrade/]) assert.match(skill, rule);
});

test('the driver permits rollback on the current template and stops on the original', t => {
  const driver = readFileSync(join(root, 'references/updates.md'), 'utf8');
  assert.match(driver, /For rollback, continue to Apply and recover when the target is installed/);
  assert.match(driver, /If the original template is already installed, stop without publishing/);
  const { update } = site(t);
  const original = update('check');
  const upgraded = update('upgrade', original.token);
  assert.equal(upgraded.available, false);
  assert.equal(upgraded.installed, upgraded.target);
  const restored = update('rollback', update('check').token);
  assert.equal(restored.installed, original.installed);
  assert.equal(update('rollback', restored.token).changed, false);
});
