// @ts-check
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parse } from 'yaml';
import { entry } from './changelog.mjs';
import { pickBump, releasable, summarize, withUnreleased } from './auto-release.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = 'plugins/gleaner/.claude-plugin/plugin.json';
const changelog = '# Gleaner\n\n## Changelog\n\n**1.0.0** (2026-01-01)\n- First.\n';

/**
 * @param {string} directory
 * @param {string[]} args
 * @returns {string}
 */
function git(directory, ...args) {
  const result = spawnSync('git', args, { cwd: directory, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
}

/**
 * Write a file in the repository and commit it with the subject.
 * @param {string} repo
 * @param {string} path
 * @param {string} subject
 */
function commit(repo, path, subject) {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), `${subject}\n`);
  git(repo, 'add', '.');
  git(repo, 'commit', '-q', '-m', subject);
}

/**
 * A git repository on main with the scripts, plugin.json, and a README holding only a changelog, tagged as released.
 * @param {import('node:test').TestContext} t
 */
function fixture(t) {
  const repo = mkdtempSync(join(tmpdir(), 'gleaner-auto-release-'));
  t.after(() => rmSync(repo, { recursive: true, force: true }));
  for (const file of ['scripts', manifest]) cpSync(join(root, file), join(repo, file), { recursive: true });
  writeFileSync(join(repo, 'README.md'), changelog);
  git(repo, 'init', '-q', '-b', 'main');
  git(repo, 'config', 'user.name', 'Test');
  git(repo, 'config', 'user.email', 'test@example.com');
  git(repo, 'config', 'commit.gpgsign', 'false');
  git(repo, 'add', '.');
  git(repo, 'commit', '-q', '-m', 'Initial');
  const version = /** @type {{ version: string }} */ (JSON.parse(readFileSync(join(repo, manifest), 'utf8'))).version;
  git(repo, 'tag', `v${version}`);
  return repo;
}

/**
 * @param {string} repo
 * @param {string} mode
 * @param {string[]} plugin
 */
function run(repo, mode, ...plugin) {
  const { GITHUB_REPOSITORY, GITHUB_OUTPUT, ...env } = process.env;
  return spawnSync(process.execPath, [join(repo, 'scripts/auto-release.mjs'), mode, ...plugin], { cwd: repo, encoding: 'utf8', env: { ...env, RUNNER_TEMP: repo } });
}

test('only shipped plugin files are releasable', () => {
  for (const path of ['plugins/gleaner/skills/glean/SKILL.md', 'plugins/gleaner/skills/youtube/references/chatgpt-blocked-content.md', 'plugins/gleaner/skills/glean/agents/openai.yaml', 'plugins/gleaner/.claude-plugin/plugin.json', '.claude-plugin/marketplace.json']) {
    assert.ok(releasable(path), path);
  }
  for (const path of ['README.md', 'docs/requirements.md', 'plugins/gleaner/skills/README.md', 'plugins/gleaner/docs/notes.md', 'plugins/gleaner/CHANGELOG.md', 'scripts/release.mjs', '.github/workflows/release.yml']) {
    assert.ok(!releasable(path), path);
  }
});

test('the workflow paths filter covers the same files as releasable', () => {
  const workflow = parse(readFileSync(join(root, '.github/workflows/auto-release.yml'), 'utf8'));
  assert.deepEqual(workflow.on.push.paths, ['plugins/**', '.claude-plugin/**', '!**/README.md', '!**/CHANGELOG.md', '!**/docs/**']);
});

test('picks the largest labeled bump, patch by default, and skips only when every change says so', () => {
  assert.equal(pickBump([[]]), 'patch');
  assert.equal(pickBump([['bug'], ['release:minor']]), 'minor');
  assert.equal(pickBump([['release:major'], ['release:minor']]), 'major');
  assert.equal(pickBump([['release:skip']]), 'skip');
  assert.equal(pickBump([['release:skip', 'release:major'], []]), 'patch');
});

test('summarizes changes as one lowercase line', () => {
  assert.equal(summarize(['Close the Chrome tabs Gleaner opens (#42)']), 'close the chrome tabs gleaner opens');
  assert.equal(summarize(['Fix A', 'Add B']), 'add b and 1 more change');
  assert.equal(summarize(['Fix A', 'Fix B', 'Add C']), 'add c and 2 more changes');
});

test('adds an Unreleased entry from PR titles when the changelog has none', () => {
  const changes = [{ sha: 'a', title: 'Close the Chrome tabs (#42)', number: 42, labels: [], notes: false }, { sha: 'b', title: 'Fix a typo.', number: null, labels: [], notes: true }];
  const added = withUnreleased(changelog, changes);
  assert.equal(entry(added, 'Unreleased'), '- Close the Chrome tabs (#42).\n- Fix a typo.');
  assert.equal(entry(added, '1.0.0'), '- First.');
});

test('appends title bullets to an existing Unreleased entry only for changes that wrote none', () => {
  const written = changelog.replace('## Changelog\n\n', '## Changelog\n\n**Unreleased**\n- Written by hand.\n\n');
  const wrote = { sha: 'a', title: 'Add a thing', number: 1, labels: [], notes: true };
  assert.equal(withUnreleased(written, [wrote]), written);
  const added = withUnreleased(written, [wrote, { sha: 'b', title: 'Add another', number: 2, labels: [], notes: false }]);
  assert.equal(entry(added, 'Unreleased'), '- Written by hand.\n- Add another (#2).');
  assert.equal(entry(added, '1.0.0'), '- First.');
});

test('pending and plan find nothing when only docs changed since the release tag', t => {
  const repo = fixture(t);
  commit(repo, 'docs/notes.md', 'Document something');
  commit(repo, 'plugins/gleaner/skills/README.md', 'Reword the skills README');
  assert.equal(run(repo, 'pending').status, 1);
  const plan = run(repo, 'plan');
  assert.equal(plan.status, 0, plan.stderr);
  assert.match(plan.stdout, /^release=false$/m);
});

test('runs when started through a symlinked path, as macOS temp folders are', t => {
  const repo = fixture(t);
  const link = `${repo}-link`;
  symlinkSync(repo, link);
  t.after(() => rmSync(link));
  const pending = run(link, 'pending');
  assert.equal(pending.status, 1, pending.stderr);
  // A crash also exits 1, so require the report only main() prints.
  assert.ok(pending.stdout.trim(), pending.stderr);
});

test('plan releases plugin changes since the tag as a patch and writes the changelog entry and commit body', t => {
  const repo = fixture(t);
  commit(repo, 'plugins/gleaner/skills/glean/SKILL.md', 'Save answers as gleans');
  commit(repo, 'docs/notes.md', 'Document something');
  assert.equal(run(repo, 'pending').status, 0);
  const plan = run(repo, 'plan');
  assert.equal(plan.status, 0, plan.stderr);
  assert.match(plan.stdout, /^release=true$/m);
  assert.match(plan.stdout, /^bump=patch$/m);
  assert.match(plan.stdout, /^summary=save answers as gleans$/m);
  assert.equal(entry(readFileSync(join(repo, 'README.md'), 'utf8'), 'Unreleased'), '- Save answers as gleans.');
  assert.equal(readFileSync(join(repo, 'release-body.md'), 'utf8'), '- Save answers as gleans.\n- README: add and date the changelog entry\n');
});

test('plan adds bullets for later changes when an earlier one wrote the Unreleased entry', t => {
  const repo = fixture(t);
  writeFileSync(join(repo, 'README.md'), changelog.replace('## Changelog\n\n', '## Changelog\n\n**Unreleased**\n- Written by hand.\n\n'));
  commit(repo, 'plugins/gleaner/skills/glean/SKILL.md', 'Add a thing');
  commit(repo, 'plugins/gleaner/skills/youtube/SKILL.md', 'Add another');
  const plan = run(repo, 'plan');
  assert.equal(plan.status, 0, plan.stderr);
  assert.equal(entry(readFileSync(join(repo, 'README.md'), 'utf8'), 'Unreleased'), '- Written by hand.\n- Add another.');
  assert.match(plan.stdout, /^summary=add another and 1 more change$/m);
});

test('plan leaves a merged version bump to release.yml until it is tagged', t => {
  const repo = fixture(t);
  const path = join(repo, manifest);
  writeFileSync(path, readFileSync(path, 'utf8').replace(/"version": "[^"]+"/, '"version": "99.0.0"'));
  git(repo, 'commit', '-q', '-am', 'Gleaner 99.0.0: bump');
  const plan = run(repo, 'plan');
  assert.equal(plan.status, 0, plan.stderr);
  assert.match(plan.stdout, /v99\.0\.0 is not tagged yet, so release\.yml publishes it and then runs this workflow again/);
  assert.match(plan.stdout, /^release=false$/m);
  assert.doesNotMatch(plan.stdout, /^publish=true$/m);
});

test('plan publishes a version that later commits passed without a tag, as a [skip ci] bump leaves it', t => {
  const repo = fixture(t);
  const path = join(repo, manifest);
  writeFileSync(path, readFileSync(path, 'utf8').replace(/"version": "[^"]+"/, '"version": "99.0.0"'));
  git(repo, 'commit', '-q', '-am', 'Gleaner 99.0.0: bump [skip ci]');
  commit(repo, 'plugins/gleaner/skills/glean/SKILL.md', 'Add a thing');
  const plan = run(repo, 'plan');
  assert.equal(plan.status, 0, plan.stderr);
  assert.match(plan.stdout, /^publish=true$/m);
  assert.match(plan.stdout, /^release=false$/m);
});

test('plan leaves a version bump merged with a merge commit to release.yml', t => {
  const repo = fixture(t);
  const main = git(repo, 'rev-parse', '--abbrev-ref', 'HEAD');
  git(repo, 'checkout', '-q', '-b', 'release/99.0.0');
  const path = join(repo, manifest);
  writeFileSync(path, readFileSync(path, 'utf8').replace(/"version": "[^"]+"/, '"version": "99.0.0"'));
  git(repo, 'commit', '-q', '-am', 'Gleaner 99.0.0: bump');
  git(repo, 'checkout', '-q', main);
  git(repo, 'merge', '-q', '--no-ff', '-m', 'Merge release/99.0.0', 'release/99.0.0');
  const plan = run(repo, 'plan');
  assert.equal(plan.status, 0, plan.stderr);
  assert.match(plan.stdout, /^release=false$/m);
  assert.doesNotMatch(plan.stdout, /^publish=true$/m);
});

test('plan leaves a version bump to release.yml when only docs follow it, as a rebase merge can', t => {
  const repo = fixture(t);
  const path = join(repo, manifest);
  writeFileSync(path, readFileSync(path, 'utf8').replace(/"version": "[^"]+"/, '"version": "99.0.0"'));
  git(repo, 'commit', '-q', '-am', 'Gleaner 99.0.0: bump');
  commit(repo, 'docs/notes.md', 'Document something');
  const plan = run(repo, 'plan');
  assert.equal(plan.status, 0, plan.stderr);
  assert.match(plan.stdout, /^release=false$/m);
  assert.doesNotMatch(plan.stdout, /^publish=true$/m);
});

test('the auto-release workflow starts release.yml when the plan says to publish', () => {
  const workflow = parse(readFileSync(join(root, '.github/workflows/auto-release.yml'), 'utf8'));
  const step = workflow.jobs.release.steps.find((/** @type {{ if?: string }} */ candidate) => candidate.if === "steps.plan.outputs.publish == 'true'");
  assert.match(step?.run ?? '', /gh workflow run release\.yml/);
});

const jotManifest = 'plugins/jot/.claude-plugin/plugin.json';
const jotReadme = 'plugins/jot/README.md';
const marketplace = '.claude-plugin/marketplace.json';

/**
 * The fixture repository with Jot in it too and released.
 * @param {import('node:test').TestContext} t
 */
function both(t) {
  const repo = fixture(t);
  for (const file of [jotManifest, marketplace]) cpSync(join(root, file), join(repo, file), { recursive: true });
  writeFileSync(join(repo, jotReadme), changelog.replace('# Gleaner', '# Jot'));
  git(repo, 'add', '.');
  git(repo, 'commit', '-q', '-m', 'Add Jot');
  const { version } = JSON.parse(readFileSync(join(repo, manifest), 'utf8'));
  // The commit that added Jot also added the marketplace, so move Gleaner's tag past it.
  git(repo, 'tag', '-f', `v${version}`);
  git(repo, 'tag', `jot-v${JSON.parse(readFileSync(join(repo, jotManifest), 'utf8')).version}`);
  return repo;
}

/**
 * The plan each plugin gets, as the release output of the auto-release script.
 * @param {string} repo
 */
function plans(repo) {
  return Object.fromEntries(['gleaner', 'jot'].map(name => {
    const result = run(repo, 'plan', name);
    assert.equal(result.status, 0, result.stderr);
    return [name, result.stdout.match(/^release=(\w+)$/m)?.[1]];
  }));
}

/**
 * Change one marketplace entry's description and commit it.
 * @param {string} repo
 * @param {string} name
 */
function describeEntry(repo, name) {
  const file = JSON.parse(readFileSync(join(repo, marketplace), 'utf8'));
  file.plugins.find((/** @type {{ name: string }} */ item) => item.name === name).description = 'Changed.';
  writeFileSync(join(repo, marketplace), JSON.stringify(file, null, 2));
  git(repo, 'commit', '-q', '-am', `Describe ${name}`);
}

test('a change releases only the plugin it belongs to', t => {
  const jot = both(t);
  commit(jot, 'plugins/jot/skills/jot/SKILL.md', 'Ask fewer questions');
  assert.deepEqual(plans(jot), { gleaner: 'false', jot: 'true' });
  assert.equal(entry(readFileSync(join(jot, jotReadme), 'utf8'), 'Unreleased'), '- Ask fewer questions.');
  assert.throws(() => entry(readFileSync(join(jot, 'README.md'), 'utf8'), 'Unreleased'));

  const gleaner = both(t);
  commit(gleaner, 'plugins/gleaner/skills/glean/SKILL.md', 'Save faster');
  assert.deepEqual(plans(gleaner), { gleaner: 'true', jot: 'false' });
  assert.throws(() => entry(readFileSync(join(gleaner, jotReadme), 'utf8'), 'Unreleased'));

  const shared = both(t);
  mkdirSync(join(shared, 'plugins/gleaner/skills/glean'), { recursive: true });
  writeFileSync(join(shared, 'plugins/gleaner/skills/glean/SKILL.md'), 'x\n');
  commit(shared, 'plugins/jot/skills/jot/SKILL.md', 'Change the shared contract');
  assert.deepEqual(plans(shared), { gleaner: 'true', jot: 'true' });
});

test('moving a file from one plugin to the other releases both', t => {
  const repo = both(t);
  commit(repo, 'plugins/gleaner/skills/glean/references/moved.md', 'Add a reference');
  git(repo, 'tag', '-f', `v${JSON.parse(readFileSync(join(repo, manifest), 'utf8')).version}`);
  mkdirSync(join(repo, 'plugins/jot/skills'), { recursive: true });
  git(repo, 'mv', 'plugins/gleaner/skills/glean/references/moved.md', 'plugins/jot/skills/moved.md');
  git(repo, 'commit', '-q', '-m', 'Move it');
  assert.deepEqual(plans(repo), { gleaner: 'true', jot: 'true' });
});

test('a marketplace change releases only the plugin whose entry changed', t => {
  const jot = both(t);
  describeEntry(jot, 'jot');
  assert.deepEqual(plans(jot), { gleaner: 'false', jot: 'true' });
  const gleaner = both(t);
  describeEntry(gleaner, 'gleaner');
  assert.deepEqual(plans(gleaner), { gleaner: 'true', jot: 'false' });
});

test("Jot's README and docs do not release it", t => {
  const repo = both(t);
  commit(repo, 'plugins/jot/docs/notes.md', 'Document something');
  writeFileSync(join(repo, jotReadme), `${changelog}- More.\n`);
  git(repo, 'commit', '-q', '-am', 'Reword the README');
  assert.deepEqual(plans(repo), { gleaner: 'false', jot: 'false' });
});

test('an untagged first Jot version is published as it is, once, from the merge that added it', t => {
  const repo = both(t);
  // Take Jot out and merge it back from a branch with several commits, as its first pull request does.
  git(repo, 'tag', '-d', `jot-v${JSON.parse(readFileSync(join(repo, jotManifest), 'utf8')).version}`);
  const source = readFileSync(join(repo, jotManifest), 'utf8');
  git(repo, 'rm', '-q', jotManifest);
  git(repo, 'commit', '-q', '-m', 'Before Jot');
  git(repo, 'checkout', '-q', '-b', 'feat/jot');
  commit(repo, jotManifest, 'Add the manifest');
  writeFileSync(join(repo, jotManifest), source);
  git(repo, 'commit', '-q', '-am', 'Set the version');
  commit(repo, 'plugins/jot/skills/jot/SKILL.md', 'Write the skill');
  git(repo, 'checkout', '-q', 'main');
  git(repo, 'merge', '-q', '--no-ff', '-m', 'Merge feat/jot', 'feat/jot');
  const waiting = run(repo, 'plan', 'jot');
  assert.match(waiting.stdout, /is not tagged yet/);
  assert.match(waiting.stdout, /^release=false$/m);
  assert.doesNotMatch(waiting.stdout, /^publish=true$/m);

  // The workflow's own command picks the commit to tag.
  const steps = parse(readFileSync(join(root, '.github/workflows/release.yml'), 'utf8')).jobs.publish.steps;
  const step = steps.find((/** @type {{ id?: string }} */ candidate) => candidate.id === 'jot');
  const command = step.run.match(/target=\$\((git log .*)\)/)?.[1];
  const target = spawnSync('sh', ['-c', command], { cwd: repo, encoding: 'utf8' }).stdout.trim();
  assert.equal(target, git(repo, 'rev-parse', 'HEAD'));
  git(repo, 'tag', `jot-v${JSON.parse(source).version}`, target);
  assert.equal(run(repo, 'pending', 'jot').status, 1);
});

test('the workflows release each plugin on its own, and Jot is never the latest release or a site rebuild', () => {
  const read = (/** @type {string} */ name) => parse(readFileSync(join(root, '.github/workflows', name), 'utf8'));
  const auto = read('auto-release.yml').jobs.release;
  assert.deepEqual(auto.strategy.matrix.plugin, ['gleaner', 'jot']);
  // Both jobs push to main, so they must not run together.
  assert.equal(auto.strategy['max-parallel'], 1);
  const release = read('release.yml');
  assert.deepEqual(release.on.push.paths, [manifest, jotManifest]);
  /** @type {{ id?: string, name?: string, if?: string, run?: string }[]} */
  const steps = release.jobs.publish.steps;
  const jot = steps.find(step => step.id === 'jot');
  assert.match(jot?.run ?? '', /gh release create "jot-v\$version"[^\n]*--latest=false/);
  const rebuild = steps.find(step => step.run?.includes('NETLIFY_BUILD_HOOK'));
  assert.equal(rebuild?.if, "steps.publish.outputs.released == 'true'");
});
