// @ts-check
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, cpSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skill = 'plugins/jot/skills/jot';
const samples = 'scripts/fixtures/jot';
/** @param {string} path */
const read = path => readFileSync(join(root, path), 'utf8');

test('a changed shared copy fails the check and is named, and a sync repairs it', t => {
  const repo = mkdtempSync(join(tmpdir(), 'jot-shared-'));
  t.after(() => rmSync(repo, { recursive: true, force: true }));
  for (const folder of ['scripts', 'shared', 'plugins']) cpSync(join(root, folder), join(repo, folder), { recursive: true });
  /** @param {string[]} args */
  const sync = (...args) => spawnSync(process.execPath, [join(repo, 'scripts/sync-shared.mjs'), ...args], { encoding: 'utf8' });
  assert.equal(sync('--check').status, 0);
  for (const copy of ['plugins/gleaner/skills/preferences/references/contract.md', `${skill}/references/contract.md`, `${skill}/references/lists.md`]) {
    appendFileSync(join(repo, copy), 'Drift.\n');
    const checked = sync('--check');
    assert.equal(checked.status, 1, copy);
    assert.ok((checked.stdout + checked.stderr).includes(copy), copy);
    assert.equal(sync().status, 0);
    assert.equal(sync('--check').status, 0);
  }
});

test('Jot works without Gleaner: no link leaves its folder, and it ships no package', () => {
  const files = readdirSync(join(root, 'plugins/jot'), { recursive: true, encoding: 'utf8' });
  assert.deepEqual(files.filter(file => /(^|\/)(package(-lock)?\.json|node_modules)$/.test(file)), []);
  for (const file of files.filter(name => name.startsWith('skills/') && name.endsWith('.md'))) {
    assert.doesNotMatch(read(`plugins/jot/${file}`), /\]\((\.\.\/){2,}/, file);
  }
});

test('the sample search results use the tag line the skill writes, and give a refresh work to do', () => {
  const results = JSON.parse(read(`${samples}/past-chats.json`)).results;
  const tag = /^Jot note · (\d{4}-\d{2}-\d{2}-[a-z0-9-]+) · /m;
  assert.match(read(`${skill}/SKILL.md`), /^`Jot note · <ID> · <title> · /m);
  const ids = results.flatMap((/** @type {{ text: string }} */ hit) => hit.text.match(tag)?.[1] ?? []);
  assert.ok(ids.length > 2);
  const table = read(`${samples}/list/Jot Notes.md`);
  const stored = readdirSync(join(root, samples, 'list/Jot Notes')).map(name => name.replace(/\.md$/, ''));
  for (const id of stored) assert.ok(table.includes(`(Jot%20Notes/${id}.md)`), id);
  // A refresh has something to add, something to link, and something to leave alone.
  assert.ok(ids.some((/** @type {string} */ id) => !stored.includes(id)));
  assert.ok(ids.some((/** @type {string} */ id) => stored.includes(id)));
});

test('the player page loads nothing, starts nothing by itself, and takes a note with markup in it', () => {
  const page = read(`${skill}/assets/player.html`);
  assert.doesNotMatch(page, /(src|href)="|https?:\/\/|\bimport\b|@import|url\(/);
  assert.doesNotMatch(page, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
  assert.equal(page.split('__JOT_TITLE__').length, 2);
  assert.equal(page.split('__JOT_NOTE__').length, 2);
  const note = { title: 'Soup & <bread>', original: 'um </script><b>soup' };
  const filled = page.replace('__JOT_NOTE__', () => JSON.stringify(note).replaceAll('<', '\\u003c'));
  const data = filled.match(/<script type="application\/json" id="note">([\s\S]*?)<\/script>/)?.[1] ?? '';
  assert.deepEqual(JSON.parse(data), note);
});
