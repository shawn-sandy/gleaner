import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
  existsSync,
} from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import {
  reconcile,
  snapshot,
} from '../plugins/gleaner/skills/sites/scripts/library.mjs';

const root = resolve('plugins/gleaner/skills/sites');
const clip = (id, scope = 'pages', extra = {}) => ({
  id,
  scope,
  kind: 'Video',
  title: 'Same title',
  url: 'https://example.org/' + id,
  saved: '2027-01-01T10:00:00Z',
  ...extra,
});
const scan = (scope, clips = [], status = 'complete') => ({
  scope,
  clips,
  status,
});
const batch = (...scans) => ({
  owner: 'synthetic-owner',
  project: 'synthetic-project',
  privateOnly: true,
  scopes: scans.map((s) => s.scope),
  approvedAdditions: scans
    .filter((s) => s.scope !== 'pages')
    .map((s) => s.scope),
  scans,
});
const drive = 'drive:approved-folder';
const pages = scan('pages', [clip('a'), clip('b')]);
const initial = reconcile(null, batch(pages));

test('skill routing and daily opt-in contract (static, no native scheduler)', () => {
  const skill = readFileSync(join(root, 'SKILL.md'), 'utf8');
  const driver = readFileSync(
    join(root, 'references/chatgpt-sites.md'),
    'utf8',
  );
  for (const condition of [
    /Open.*Do not inspect clip sources/,
    /Pages only/,
    /before any external clip access/,
    /Refresh.*runs once/,
    /Daily refresh.*off by default/,
  ])
    assert.match(skill, condition);
  for (const condition of [
    /Before consent/,
    /Reuse a matching enabled daily task/,
    /IANA time zone/,
    /Refresh.*approved scopes/i,
  ])
    assert.match(driver, condition);
});
test('two Pages plus one approved Drive clip stay at three after repeat refresh', () => {
  const input = batch(pages, scan(drive, [clip('c', drive)]));
  const once = reconcile(initial, input);
  assert.equal(snapshot(once).clips.length, 3);
  assert.deepEqual(reconcile(once, input), once);
});
test('verified copies keep both links while matching titles and URLs stay separate', () => {
  const same = { source: 'https://example.org/topic', copyKey: 'receipt' };
  const state = reconcile(
    null,
    batch(
      scan('pages', [
        clip('1', 'pages', same),
        clip('2', 'pages', { source: same.source }),
      ]),
      scan(drive, [clip('3', drive, same)]),
    ),
  );
  assert.deepEqual(
    snapshot(state).clips.map((x) => x.links.map((l) => l.label)),
    [['Page', 'Drive'], ['Page']],
  );
  const removed = reconcile(
    state,
    batch(scan('pages'), scan(drive, [], 'revoked')),
  );
  assert.equal(snapshot(removed).clips[0].links.length, 1);
  assert.deepEqual(removed.scopes, ['pages']);
});
test('reject account, project, audience, duplicate scan and container mismatches', () => {
  for (const field of [
    { owner: 'someone-else' },
    { project: 'another' },
    { privateOnly: false },
  ])
    assert.throws(() => reconcile(initial, { ...batch(pages), ...field }));
  assert.throws(() => reconcile(initial, batch(pages, pages)));
  assert.throws(() =>
    reconcile(initial, batch(scan('pages', [clip('bad', 'notion:unknown')]))),
  );
  assert.throws(() =>
    reconcile(initial, { ...batch(pages), scans: [scan(drive)] }),
  );
});
test('partial and unavailable sources preserve records, confirmed deletions and deselection remove them', () => {
  const state = reconcile(
    initial,
    batch(pages, scan(drive, [clip('c', drive)])),
  );
  const partial = reconcile(
    state,
    batch(
      { ...scan('pages', [], 'partial'), removed: ['a'] },
      scan(drive, [], 'offline'),
    ),
  );
  assert.equal(snapshot(partial).partial, true);
  assert.deepEqual(
    partial.records.map((r) => r.id),
    ['b', 'c'],
  );
  assert.deepEqual(
    reconcile(partial, {
      ...batch(scan('pages')),
      approvedRemovals: [drive],
    }).records.map((r) => r.id),
    ['b'],
  );
});
test('only link metadata is emitted and untrusted links are rejected', () => {
  for (const extra of [
    { url: 'javascript:alert(1)' },
    { source: 'https://user:secret@example.org' },
    { chat: 'https://chatgpt.com/share/example' },
  ]) {
    assert.throws(() =>
      reconcile(null, batch(scan('pages', [clip('1', 'pages', extra)]))),
    );
  }
  const data = snapshot(
    reconcile(
      null,
      batch(
        scan('pages', [
          clip('1', 'pages', {
            body: 'secret',
            token: 'secret',
            copyKey: 'secret',
            chat: 'https://chatgpt.com/c/example?secret',
          }),
        ]),
      ),
    ),
  );
  assert.doesNotMatch(
    JSON.stringify(data),
    /secret|synthetic-owner|synthetic-project/,
  );
});
test('static build keeps source state private, refuses replacement and refreshes in place', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'sites-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, '.openai'));
  writeFileSync(
    join(cwd, '.openai/hosting.json'),
    JSON.stringify({
      project_id: initial.project,
      static: { directory: 'dist' },
    }),
  );
  const build = (operation, input) =>
    spawnSync(process.execPath, [join(root, 'scripts/build.mjs')], {
      cwd,
      encoding: 'utf8',
      input: JSON.stringify({ operation, ...input }),
    });
  writeFileSync(join(cwd, 'gleaner-state.json.tmp'), 'stale');
  assert.equal(build('create', batch(pages)).status, 0);
  assert.equal(
    readFileSync(join(cwd, 'gleaner-state.json.tmp'), 'utf8'),
    'stale',
  );
  assert.notEqual(build('create', batch(pages)).status, 0);
  assert.notEqual(
    build('refresh', { ...batch(pages), project: 'wrong' }).status,
    0,
  );
  assert.equal(
    build('refresh', batch(pages, scan('notion:db', [clip('n', 'notion:db')])))
      .status,
    0,
  );
  assert.equal(existsSync(join(cwd, 'dist/gleaner-state.json')), false);
  assert.equal(
    JSON.parse(readFileSync(join(cwd, 'dist/library.json'))).clips.length,
    3,
  );
  const manifest = JSON.parse(
    readFileSync(join(cwd, 'dist/manifest.webmanifest')),
  );
  for (const { src } of manifest.icons)
    assert.ok(existsSync(join(cwd, 'dist', src)));

  const asset = join(cwd, 'dist/app.js');
  const original = readFileSync(asset);
  const stateFile = join(cwd, 'gleaner-state.json');
  const state = readFileSync(stateFile);
  const refresh = () => build('refresh', batch(pages, scan('notion:db')));
  writeFileSync(asset, 'customized');
  assert.notEqual(refresh().status, 0);
  assert.equal(readFileSync(asset, 'utf8'), 'customized');
  assert.deepEqual(readFileSync(stateFile), state);
  writeFileSync(asset, original);
  writeFileSync(stateFile, 'null');
  assert.notEqual(refresh().status, 0);
  writeFileSync(stateFile, state);
  rmSync(asset);
  assert.notEqual(refresh().status, 0);
});

test('unattended runs cannot silently add or drop external sources', () => {
  const approved = batch(pages, scan(drive, [clip('c', drive)]));
  const unattended = { ...approved, approvedAdditions: [] };
  assert.throws(() => reconcile(initial, unattended), /consent/);
  const current = reconcile(initial, approved);
  assert.throws(() => reconcile(current, batch(pages)), /previously selected/);
  assert.deepEqual(reconcile(current, unattended), current);
});

test('consent and removals require lists of exact IDs, never substring matches', () => {
  const input = batch(pages, scan(drive));
  assert.throws(() =>
    reconcile(initial, { ...input, approvedAdditions: drive + '-other' }),
  );
  const current = reconcile(initial, input);
  assert.throws(() =>
    reconcile(current, { ...batch(pages), approvedRemovals: drive + '-other' }),
  );
  assert.throws(() =>
    reconcile(initial, batch({ ...scan('pages'), removed: 'abc' })),
  );
  assert.throws(() => reconcile(initial, batch(pages, scan([drive]))));
});

test('missing clips stay visible with a warning until verified or removed', () => {
  const omitted = reconcile(initial, batch(scan('pages', [clip('a')])));
  assert.equal(snapshot(omitted).clips.length, 2);
  assert.equal(snapshot(omitted).partial, true);
  assert.deepEqual(omitted.stale, ['pages']);
  assert.deepEqual(reconcile(omitted, batch(pages)), initial);
  const confirmed = reconcile(
    omitted,
    batch({ ...scan('pages', [clip('a')]), removed: ['b'] }),
  );
  assert.equal(snapshot(confirmed).partial, false);
  assert.deepEqual(
    confirmed.records.map((r) => r.id),
    ['a'],
  );
});

test('revocation removes Pages and a later refresh needs explicit consent to re-add them', () => {
  const revoked = reconcile(initial, batch(scan('pages', [], 'revoked')));
  assert.equal(revoked.records.length, 0);
  assert.deepEqual(reconcile(revoked, batch()), revoked);
  assert.throws(() => reconcile(revoked, batch(pages)), /consent/);
  assert.deepEqual(
    reconcile(revoked, { ...batch(pages), approvedAdditions: ['pages'] }),
    initial,
  );
});

test('remaining approved sources can refresh independently after Pages revocation', () => {
  const external = scan(drive, [clip('before', drive)]);
  const current = reconcile(initial, batch(pages, external));
  const revoked = reconcile(
    current,
    batch(scan('pages', [], 'revoked'), external),
  );
  assert.deepEqual(revoked.scopes, [drive]);
  const next = reconcile(revoked, {
    ...batch(scan(drive, [...external.clips, clip('after', drive)])),
    approvedAdditions: [],
  });
  assert.deepEqual(
    next.records.map((row) => row.id),
    ['before', 'after'],
  );
  assert.equal(snapshot(next).partial, false);
  assert.throws(() => reconcile(null, batch(external)), /Invalid source scope/);
});

test('offline scans cannot add or delete records', () => {
  for (const patch of [{ removed: ['a'] }, { clips: [clip('c')] }])
    assert.throws(
      () =>
        reconcile(
          initial,
          batch({ ...scan('pages', [], 'offline'), ...patch }),
        ),
      /Offline scan/,
    );
  assert.deepEqual(
    reconcile(initial, batch(scan('pages', [], 'offline'))).records,
    initial.records,
  );
});

test('grouping verified copies preserves both prior favorite IDs without exposing source IDs', () => {
  const original = batch(
    scan('pages', [clip('one')]),
    scan(drive, [clip('two', drive)]),
  );
  const before = reconcile(null, original);
  const ids = snapshot(before).clips.map((item) => item.id);
  for (const source of original.scans)
    source.clips[0].copyKey = 'verified-receipt';
  const grouped = snapshot(reconcile(before, original));
  assert.equal(grouped.clips.length, 1);
  assert.deepEqual(grouped.clips[0].favoriteAliases, ids);
  assert.doesNotMatch(
    JSON.stringify(grouped),
    /verified-receipt|approved-folder/,
  );
});
