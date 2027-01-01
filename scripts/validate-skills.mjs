import { readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parseDocument } from 'yaml';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const plugin = 'plugins/gleaner';
const jot = 'plugins/jot';
// ChatGPT display metadata is Gleaner's only: Jot is built for Claude first.
const plugins = [
  { directory: plugin, name: 'gleaner', skills: ['glean', 'youtube', 'preferences', 'follow-up', 'collection', 'rename', 'sites'], chatgpt: true },
  { directory: jot, name: 'jot', skills: ['jot'], chatgpt: false },
];
let failures = 0;

function check(label, action) {
  try {
    action();
    console.log(`PASS ${label}`);
  } catch (error) {
    failures++;
    console.error(`FAIL ${label}: ${error.message}`);
  }
}

function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}

function object(value, label) {
  requireValue(value && typeof value === 'object' && !Array.isArray(value), `${label} must be a mapping`);
}

function text(value, label, max = Infinity) {
  requireValue(typeof value === 'string' && value.trim().length > 0 && value.length <= max,
    `${label} must be a nonempty string${max === Infinity ? '' : ` of at most ${max} characters`}`);
}

// A plugin skill's allowed-tools pre-approves tools on every install, in the user's own signed-in
// browser, so only Claude in Chrome tools that inspect a page may be listed, each by its full name.
// Anything that opens, navigates, or closes tabs, clicks, types, fills forms, uploads, or runs
// scripts in the page keeps its prompt, since none of those limit which page or tab they touch.
const readOnlyTools = new Set(['tabs_context_mcp', 'get_page_text', 'read_page', 'find']
  .map(tool => `mcp__claude-in-chrome__${tool}`));
function allowedTools(value) {
  text(value, 'allowed-tools');
  for (const tool of value.split(/[\s,]+/).filter(Boolean)) {
    requireValue(readOnlyTools.has(tool), `allowed-tools may only pre-approve read-only Claude in Chrome tools: ${tool}`);
  }
}

function localPath(base, target, kind = 'file') {
  text(target, 'local path');
  requireValue(!isAbsolute(target), `expected a relative path: ${target}`);
  const path = realpathSync(resolve(base, target));
  const fromRoot = relative(realpathSync(root), path);
  requireValue(fromRoot !== '..' && !fromRoot.startsWith(`..${sep}`) && !isAbsolute(fromRoot),
    `path leaves the repository: ${target}`);
  const stat = statSync(path);
  requireValue(kind === 'directory' ? stat.isDirectory() : stat.isFile(), `expected ${kind}: ${target}`);
  return path;
}

function read(file) {
  return readFileSync(localPath(root, file), 'utf8');
}

function yaml(source) {
  const doc = parseDocument(source, { uniqueKeys: true });
  requireValue(doc.errors.length === 0 && doc.warnings.length === 0,
    [...doc.errors, ...doc.warnings].map(error => error.message).join('; '));
  const value = doc.toJS({ maxAliasCount: 100 });
  object(value, 'YAML document');
  return value;
}

// Check file targets, not remote URLs or heading anchors. Fenced examples are excluded.
function references(file) {
  const source = read(file).replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1\s*$/gm, '');
  const prose = source.replace(/`+[^`\n]*`+/g, '');
  const targets = [
    ...prose.matchAll(/\[[^\]\n]*\]\(<?([^\s)>]+)>?(?:\s+["'][^\n]*?["'])?\)/g),
    ...prose.matchAll(/^ {0,3}\[[^\]\n]+\]:\s*<?([^\s>]+)>?/gm),
    ...source.matchAll(/`((?:\.\.?\/)[^`\n]+\.[a-zA-Z0-9]+)`/g),
  ];
  for (const [, target] of targets) {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(target)) continue;
    const path = decodeURIComponent(target.split(/[?#]/)[0]);
    if (path) localPath(dirname(resolve(root, file)), path);
  }
}

check('marketplace and plugin manifests', () => {
  const marketplace = JSON.parse(read('.claude-plugin/marketplace.json'));
  object(marketplace, 'marketplace');
  text(marketplace.name, 'marketplace.name');
  text(marketplace.owner?.name, 'marketplace.owner.name');
  requireValue(!Object.hasOwn(marketplace, 'version'), 'version belongs in plugin.json only');
  requireValue(Array.isArray(marketplace.plugins) && marketplace.plugins.length > 0, 'plugins must be a nonempty array');
  const names = new Set();
  for (const entry of marketplace.plugins) {
    object(entry, 'plugin entry');
    text(entry.name, 'plugin entry name');
    text(entry.description, 'plugin entry description', 500);
    requireValue(!names.has(entry.name), `duplicate plugin: ${entry.name}`);
    names.add(entry.name);
    const directory = localPath(root, entry.source, 'directory');
    const manifest = JSON.parse(readFileSync(localPath(directory, '.claude-plugin/plugin.json'), 'utf8'));
    object(manifest, 'plugin manifest');
    requireValue(manifest.name === entry.name, 'marketplace and plugin names must match');
    text(manifest.description, 'plugin.description', 500);
    requireValue(typeof manifest.version === 'string' && /^\d+\.\d+\.\d+(?:-[\w.-]+)?(?:\+[\w.-]+)?$/.test(manifest.version),
      'plugin.version must be a semantic version');
    const known = plugins.find(candidate => candidate.name === entry.name);
    if (known) requireValue(directory === realpathSync(resolve(root, known.directory)), `${entry.name} source must point to ${known.directory}`);
  }
  for (const { name } of plugins) requireValue(names.has(name), `marketplace must register ${name}`);
});

for (const { name, base, chatgpt } of plugins.flatMap(({ directory, skills, chatgpt }) => skills.map(name => ({ name, base: directory, chatgpt })))) {
  const directory = `${base}/skills/${name}`;
  check(`${name} Skill frontmatter`, () => {
    const source = read(`${directory}/SKILL.md`);
    const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    requireValue(match, 'SKILL.md must start with delimited YAML frontmatter');
    const data = yaml(match[1]);
    requireValue(data.name === name, `name must match directory: ${name}`);
    text(data.description, 'description', 1024);
    requireValue(!/[<>]/.test(data.description), 'description must not contain angle brackets');
    if (data['argument-hint'] !== undefined) text(data['argument-hint'], 'argument-hint');
    if (data['allowed-tools'] !== undefined) allowedTools(data['allowed-tools']);
    requireValue(source.slice(match[0].length).trim(), 'Skill body must not be empty');
    if (name === 'glean') {
      text(data.description, 'description', 500);
      // A bare "glean" must stand on its own, not only inside "glean it".
      for (const [trigger, pattern] of [['glean', /\bglean\b(?!\s+it\b)/i], ['glean it', /\bglean\s+it\b/i], ['Gleaner', /\bGleaner\b/i]]) {
        requireValue(pattern.test(data.description), `description must name the "${trigger}" trigger`);
      }
    }
  });
  if (chatgpt) check(`${name} ChatGPT metadata`, () => {
    const data = yaml(read(`${directory}/agents/openai.yaml`));
    object(data.interface, 'interface');
    text(data.interface.display_name, 'interface.display_name');
    text(data.interface.short_description, 'interface.short_description', 64);
    requireValue(data.interface.short_description.length >= 25, 'short_description must contain at least 25 characters');
    if (data.interface.default_prompt !== undefined) text(data.interface.default_prompt, 'interface.default_prompt');
    for (const key of ['icon_small', 'icon_large']) {
      if (data.interface[key] !== undefined) localPath(resolve(root, directory), data.interface[key]);
    }
    if (data.policy !== undefined) {
      object(data.policy, 'policy');
      requireValue(typeof data.policy.allow_implicit_invocation === 'boolean', 'policy.allow_implicit_invocation must be boolean');
    }
  });
  check(`${name} local references`, () => references(`${directory}/SKILL.md`));
}

// Validate shipped contract examples only; this is not a runtime preference loader.
function preferences(data, inherited = {}) {
  object(data, 'preferences');
  requireValue(data.schema_version === 1, 'unsupported preferences schema version');
  const allowed = ['schema_version', 'destinations', 'default_destination', 'default_format', 'skills'];
  for (const key of Object.keys(data)) requireValue(allowed.includes(key), `unknown preferences field: ${key}`);
  if (data.destinations !== undefined) {
    object(data.destinations, 'destinations');
    for (const [alias, record] of Object.entries(data.destinations)) {
      text(alias, 'destination alias');
      object(record, `destination ${alias}`);
      requireValue(['drive', 'notion', 'cowork', 'local', 'artifact'].includes(record.provider), 'invalid destination provider');
      text(record.label, 'destination label');
      const locator = ['local', 'cowork'].includes(record.provider) ? 'path' : 'remote_id';
      text(record[locator], `destination ${locator}`);
      for (const key of Object.keys(record)) {
        requireValue(['provider', 'label', locator].includes(key), `invalid destination field: ${key}`);
      }
      if (locator === 'path') requireValue(isAbsolute(record.path), 'destination path must be absolute');
    }
  }
  if (data.default_format !== undefined) {
    requireValue(['auto', 'markdown'].includes(data.default_format), 'invalid default format');
  }
  if (data.skills !== undefined) {
    object(data.skills, 'skills');
    for (const [name, value] of Object.entries(data.skills)) {
      text(name, 'skill namespace');
      object(value, `skill namespace ${name}`);
    }
  }
  const destinations = { ...inherited.destinations, ...data.destinations };
  if (data.default_destination !== undefined) text(data.default_destination, 'default destination');
  const alias = data.default_destination === undefined ? inherited.default_destination : data.default_destination;
  if (alias !== undefined) {
    text(alias, 'default destination');
    requireValue(Object.hasOwn(destinations, alias), `invalid destination reference: ${alias}`);
  }
  // Each list resolves like default_destination, but only to a store an entry can be appended to.
  for (const [skill, key, label] of [['gleaner', 'clip_list', 'clip list'], ['jot', 'notes_list', 'notes list']]) {
    const own = data.skills?.[skill]?.[key];
    if (own !== undefined) text(own, label);
    const list = own === undefined ? inherited.skills?.[skill]?.[key] : own;
    if (list === undefined) continue;
    requireValue(Object.hasOwn(destinations, list), `invalid ${label} reference: ${list}`);
    requireValue(['drive', 'notion', 'cowork', 'local'].includes(destinations[list].provider), `invalid ${label} provider: ${destinations[list].provider}`);
  }
}

check('shared bookmark contract and references', () => {
  const file = `${plugin}/skills/glean/references/bookmark.md`;
  text(read(file), 'shared bookmark contract');
  references(file);
  requireValue(read(`${plugin}/skills/glean/SKILL.md`).includes('](references/bookmark.md)'), 'glean must link to bookmark contract');
});

const contract = `${plugin}/skills/preferences/references/contract.md`;
check('preferences shared contract and references', () => {
  text(read(contract), 'shared contract');
  references(contract);
  for (const name of ['glean', 'preferences']) {
    const file = `${plugin}/skills/${name}/SKILL.md`;
    const link = name === 'glean' ? '../preferences/references/contract.md' : 'references/contract.md';
    requireValue(read(file).includes(`](${link})`), `${name} must link directly to shared contract`);
  }
});
check('preferences example configurations', () => {
  const user = yaml(read(`${plugin}/skills/preferences/references/examples/user.yaml`));
  preferences(user);
  const project = yaml(read(`${plugin}/skills/preferences/references/examples/project.yaml`));
  preferences(project, user);
});

check('Jot shared references', () => {
  for (const file of ['contract.md', 'lists.md', 'playback.md']) {
    references(`${jot}/skills/jot/references/${file}`);
    requireValue(read(`${jot}/skills/jot/SKILL.md`).includes(`](references/${file})`), `jot must link to references/${file}`);
  }
});

for (const file of ['README.md', 'LICENSE', 'plugins/jot/README.md', 'plugins/gleaner/skills/README.md', 'docs/chatgpt-marketplace.md', 'docs/bookmark-previews.md', 'docs/preferences-testing.md']) {
  check(`${file} required file${file.endsWith('.md') ? ' and local references' : ''}`, () => {
    read(file);
    if (file.endsWith('.md')) references(file);
  });
}

// ENOENT alone means optional CLI absence; installed but broken CLIs must fail.
for (const target of ['.', ...plugins.map(({ directory }) => `./${directory}`)]) {
  const result = spawnSync('claude', ['plugin', 'validate', target, '--strict'], { cwd: root, stdio: 'inherit' });
  if (result.error?.code === 'ENOENT') {
    console.log('SKIP Claude marketplace/plugin validation: claude is not installed on PATH.');
    break;
  }
  check(`claude plugin validate ${target} --strict`, () => {
    if (result.error) throw result.error;
    requireValue(result.status === 0, `Claude exited with ${result.signal ?? result.status}`);
  });
}

console.log(failures ? `${failures} validation check(s) failed.` : 'Local Skill validation passed.');
process.exitCode = failures ? 1 : 0;
