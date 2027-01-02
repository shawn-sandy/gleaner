// Run from a clean, isolated checkout of the deployed revision. No network or site code.
import {
  lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync,
} from 'node:fs';
import { randomUUID } from 'node:crypto';
import { profiles, revisions, digest } from './templates.mjs';
import { snapshot } from './library.mjs';

function requireMatch(ok, message) {
  if (!ok) throw Error(message);
}
function read(path) {
  requireMatch(lstatSync(path).isFile(), 'Expected a regular file');
  return readFileSync(path);
}
function directory(path) {
  requireMatch(lstatSync(path).isDirectory(), 'Expected a real directory');
  return readdirSync(path).sort();
}
function inspect(input) {
  const { project, owner, audience, revision, ownerVerified } = input;
  requireMatch(ownerVerified === true &&
    [project, owner, revision].every(v => typeof v === 'string' && v.trim()) &&
    ['private', 'public'].includes(audience), 'Verify owner, project, revision and audience');
  directory('.openai');
  const manifest = read('.openai/hosting.json');
  const host = JSON.parse(manifest);
  requireMatch(host.project_id === project, 'Wrong project');
  const profile = profiles[audience];
  const dir = audience === 'private' ? 'dist' : 'web';
  const files = directory(dir);
  const index = dir + '/index.html';
  const html = read(index).toString();
  const { installed, current, legacy } = revisions(html, profile);
  let data, workerFiles;
  if (audience === 'private') {
    requireMatch(host.static?.directory === 'dist' && !host.r2 && !host.d1,
      'Expected private static hosting');
    const template = new URL('../assets/site/', import.meta.url);
    const expected = [...readdirSync(template), 'library.json'].sort();
    requireMatch(JSON.stringify(files) === JSON.stringify(expected), 'Unexpected site contents');
    for (const name of files) {
      if (name === 'library.json') continue;
      const bytes = name === 'index.html' ? Buffer.from(current) : read('dist/' + name);
      requireMatch(bytes.equals(readFileSync(new URL(name, template))), 'Modified site template');
    }
    const state = read('gleaner-state.json');
    const saved = JSON.parse(state);
    requireMatch(saved.version === 1 && saved.owner === owner && saved.project === project,
      'Wrong library identity');
    requireMatch(read('dist/library.json').toString() === JSON.stringify(snapshot(saved)),
      'Library and private state disagree');
    data = digest(state);
  } else {
    requireMatch(!host.static && host.r2 === 'BUCKET' && host.d1 === 'DB' &&
      !lstatSync('gleaner-state.json', { throwIfNoEntry: false }), 'Expected public R2 hosting');
    const paths = ['worker.mjs', 'build.mjs',
      ...files.filter(n => n !== 'index.html').map(n => 'web/' + n)];
    workerFiles = new Map(paths.map(p => [p, read(p)]));
    data = digest(JSON.stringify(paths.map(p => [p, digest(workerFiles.get(p))])));
    requireMatch(data === profile.assets, 'Unrecognized worker, build or web assets');
  }
  const token = digest(JSON.stringify([owner, project, audience, revision, digest(manifest),
    data, installed, profile.target]));
  return { index, current, legacy, html, files, workerFiles, report: {
    installed, target: profile.target, available: installed !== profile.target,
    changes: installed === profile.target ? [] : ['Template identification and named results region'],
    token,
  } };
}

function run(input) {
  const { operation, token } = input;
  requireMatch(['check', 'upgrade', 'rollback', 'bundle'].includes(operation), 'Unknown site operation');
  const { index, current, legacy, html, files, workerFiles, report } = inspect(input);
  if (operation === 'check') return report;
  requireMatch(token === report.token, 'Site changed or check missing');
  if (operation === 'bundle') {
    requireMatch(input.audience === 'public', 'Only public workers use a bundle');
    const types = {
      svg: 'image/svg+xml', html: 'text/html', webmanifest: 'application/manifest+json',
      js: 'text/javascript', css: 'text/css', png: 'image/png',
    };
    const assets = {};
    for (const name of files) {
      const ext = name.split('.').pop();
      const bytes = name === 'index.html' ? Buffer.from(html) : workerFiles.get('web/' + name);
      assets['/' + name] = [types[ext], bytes.toString(ext === 'png' ? 'base64' : 'utf8')];
    }
    const source = 'const assets=' + JSON.stringify(assets) + ';\n' + workerFiles.get('worker.mjs');
    requireMatch(inspect(input).report.token === token, 'Concurrent edit');
    mkdirSync('dist');
    mkdirSync('dist/server');
    writeFileSync('dist/server/index.js', source, { flag: 'wx' });
    return { bundled: true, installed: report.installed };
  }
  const rollback = operation === 'rollback';
  const alreadyAtTarget = rollback ? report.available : !report.available;
  if (alreadyAtTarget) return { changed: false, ...report };
  // One file changes. The host builds and deploys separately after verification.
  const temp = '.gleaner-update-' + randomUUID();
  try {
    writeFileSync(temp, rollback ? legacy : current, { flag: 'wx', mode: 0o644 });
    requireMatch(inspect(input).report.token === token, 'Concurrent edit');
    renameSync(temp, index);
  } finally {
    rmSync(temp, { force: true });
  }
  return { changed: true, ...inspect(input).report };
}

try {
  console.log(JSON.stringify(run(JSON.parse(readFileSync(0, 'utf8')))));
} catch (error) {
  // Avoid echoing private JSON or unchecked file names on malformed input.
  console.error(error.constructor === Error ? error.message : 'Invalid or unavailable site files');
  process.exitCode = 1;
}
