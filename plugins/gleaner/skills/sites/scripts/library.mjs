// This module runs in the private Sites checkout, never in the visitor's browser.
// Only the agent can verify host permissions and attest to a clip's provenance.
import { createHash } from 'node:crypto';

function check(condition, message) {
  if (!condition) throw new Error(message);
}
function text(value) {
  check(typeof value === 'string' && value.trim(), 'Expected non-empty text');
  return value.trim();
}
function link(value) {
  const url = new URL(text(value));
  check(
    url.protocol === 'https:' && !url.username && !url.password,
    'Only HTTPS links without credentials',
  );
  return url.href;
}
function normalize(record, scope) {
  const url = link(record.url);
  const kind = text(record.kind);
  const saved = new Date(text(record.saved)).toISOString();
  check(record.scope === scope, 'Clip outside selected source');
  const clip = {
    scope,
    id: text(record.id),
    title: text(record.title),
    kind,
    saved,
    url,
    category: record.category ? text(record.category) : 'Other',
  };
  if (record.source) clip.source = link(record.source);
  if (record.chat) {
    const chat = new URL(link(record.chat));
    check(
      chat.hostname === 'chatgpt.com' && /^\/c\/[\w-]+\/?$/.test(chat.pathname),
      'Expected a private conversation',
    );
    clip.chat = chat.origin + chat.pathname;
  }
  // copyKey is supplied only by the importer after verifying a shared save receipt.
  if (record.copyKey) clip.copyKey = text(record.copyKey);
  return clip;
}
const identity = (clip) => JSON.stringify([clip.scope, clip.id]);
const singleKey = (clip) => JSON.stringify(['clip', identity(clip)]);
const groupKey = (clip) =>
  clip.copyKey ? JSON.stringify(['copy', clip.copyKey]) : singleKey(clip);

const validScope = (s) =>
  typeof s === 'string' && (s === 'pages' || /^(drive|notion):\S+$/.test(s));

export function reconcile(previous, batch) {
  const { owner, project, privateOnly, scopes, scans } = batch;
  text(owner);
  text(project);
  check(privateOnly === true, 'Owner-only access required');
  if (previous)
    check(
      previous.version === 1 &&
        previous.owner === owner &&
        previous.project === project &&
        Array.isArray(previous.scopes) &&
        previous.scopes.every(validScope) &&
        Array.isArray(previous.records),
      'Wrong library identity',
    );
  check(
    Array.isArray(scopes) &&
      (previous || scopes.includes('pages')) &&
      scopes.every(validScope),
    'Invalid source scope',
  );
  const selected = new Set(scopes);
  // Changes to the source list must be deliberate even during unattended runs.
  const { approvedAdditions = [], approvedRemovals = [] } = batch;
  check(
    [approvedAdditions, approvedRemovals].every(
      (list) => Array.isArray(list) && list.every(validScope),
    ),
    'Expected a list of exact source approvals',
  );
  for (const scope of selected) {
    if (previous ? !previous.scopes.includes(scope) : scope !== 'pages')
      check(approvedAdditions.includes(scope), 'New source requires consent');
  }
  for (const scope of previous?.scopes ?? []) {
    if (!selected.has(scope))
      check(
        approvedRemovals.includes(scope),
        'Missing previously selected source',
      );
  }
  check(
    Array.isArray(scans) &&
      selected.size === scopes.length &&
      scans.length === selected.size,
    'Missing or duplicate scan',
  );
  const records = new Map();
  for (const old of previous?.records ?? []) {
    check(previous.scopes.includes(old.scope), 'Unexpected stored source');
    if (selected.has(old.scope)) {
      const row = normalize(old, old.scope);
      records.set(identity(row), row);
    }
  }
  const unconfirmed = new Set(records.keys());
  const stale = new Set();
  for (const { scope, status, clips = [], removed = [] } of scans) {
    check(selected.delete(scope), 'Unapproved or duplicate source');
    check(
      ['complete', 'partial', 'offline', 'revoked'].includes(status),
      'Unknown scan result',
    );
    check(
      Array.isArray(clips) && Array.isArray(removed),
      'Expected scan lists',
    );
    if (status === 'revoked') {
      for (const [key, row] of records)
        if (row.scope === scope) records.delete(key);
      continue;
    }
    if (status !== 'complete') stale.add(scope);
    if (status === 'offline')
      check(
        !clips.length && !removed.length,
        'Offline scan cannot change clips',
      );
    for (const input of clips) {
      const row = normalize(input, scope);
      unconfirmed.delete(identity(row));
      records.set(identity(row), row);
    }
    // Absence in a listing is not proof of deletion. Only confirmed losses remove data.
    for (const id of removed) records.delete(identity({ scope, id: text(id) }));
  }
  // A complete listing can still omit an old clip without confirming its loss.
  for (const key of unconfirmed) {
    if (records.has(key)) stale.add(records.get(key).scope);
  }
  const active = scopes.filter(
    (s) => !scans.some((x) => x.scope === s && x.status === 'revoked'),
  );
  return {
    version: 1,
    owner,
    project,
    scopes: active,
    stale: [...stale],
    records: [...records.values()],
  };
}

export function snapshot(state) {
  const publicId = (key) =>
    createHash('sha256')
      .update(JSON.stringify([state.project, key]))
      .digest('hex');
  const groups = new Map();
  for (const row of state.records) {
    const key = groupKey(row);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  const clips = [];
  for (const [key, rows] of groups) {
    rows.sort(
      (a, b) =>
        Number(b.scope === 'pages') - Number(a.scope === 'pages') ||
        b.saved.localeCompare(a.saved),
    );
    const { title, kind, category, saved } = rows[0];
    const id = publicId(key);
    // A later receipt can join copies already starred under separate IDs.
    const favoriteAliases = rows[0].copyKey
      ? rows.map((row) => publicId(singleKey(row)))
      : undefined;
    const links = rows.map(({ scope, url }) => ({
      label: { pages: 'Page', drive: 'Drive', notion: 'Notion' }[
        scope.split(':')[0]
      ],
      url,
    }));
    const source = rows.find((row) => row.source)?.source;
    const chats = [...new Set(rows.map((r) => r.chat).filter(Boolean))];
    clips.push({
      id,
      favoriteAliases,
      title,
      kind,
      category,
      saved,
      links,
      source,
      chats,
    });
  }
  return { clips, partial: state.stale.length > 0 };
}
