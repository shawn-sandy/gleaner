import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parse } from 'yaml';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const adapter = read('plugins/gleaner/skills/glean/references/chatgpt-pages.md');
const glean = read('plugins/gleaner/skills/glean/SKILL.md');

// These are instruction-contract checks, not an executable host/router simulation.
test('Page instructions require both ChatGPT host and a selected or retained Page destination', () => {
  assert.match(adapter, /active assistant host is ChatGPT and an explicit destination request/);
  assert.match(adapter, /selected Page, or visible Page tools alone do not select/);
  assert.match(adapter, /Never use this route in Claude Code, Claude web, Cowork/);
  assert.match(glean, /Do not load or use this route on Claude, even if Page tools are visible/);
  assert.match(adapter, /retained Page is a session override for that clip only/);
  assert.match(adapter, /destination flag beats destination wording/);
  assert.match(adapter, /`--to chat` with “as a Page” still selects chat/);
});

test('all skill entry points and shared presentation expose the scoped Page adapter', () => {
  for (const path of ['glean/SKILL.md', 'youtube/SKILL.md', 'follow-up/SKILL.md', 'preferences/SKILL.md', 'glean/references/bookmark.md']) {
    assert.match(read(`plugins/gleaner/skills/${path}`), /chatgpt-pages\.md/);
  }
  assert.match(glean, /host-gated storage and failure recovery take precedence/);
  assert.match(read('plugins/gleaner/skills/glean/references/bookmark.md'), /After readback verifies a Page save\/update/);
  assert.match(adapter, /show the full clip here/);
  assert.match(adapter, /An uncertain or failed|failed.*Page|failed.*write/i);
});

test('Page updates preserve current content and reconcile uncertain writes before retrying', () => {
  assert.match(adapter, /authoritative clip, including manual changes/);
  assert.match(adapter, /block IDs and hashes from the read/);
  assert.match(adapter, /structural operations for new headings, sections, or list items/);
  assert.match(adapter, /reread and rebuild only unapplied changes/);
  assert.match(adapter, /unknown outcome, read and reconcile before another write/);
  assert.match(adapter, /Never replay an applied insertion/);
  assert.match(adapter, /already present, skip the write/);
  assert.match(adapter, /Do not use glean's generic automatic update-failure copy or fallback/);
  assert.match(adapter, /same key and arguments/);
  assert.match(adapter, /earlier-session updated-copy policy/);
  assert.match(adapter, /read candidates to verify Saved, Category, and canonical Source/);
});

test('Page capabilities, exports, and formats cannot silently change preferences or delivery', () => {
  assert.match(adapter, /new editable clip requires create, read, and edit/);
  assert.match(adapter, /Wait for that choice rather than silently changing destination/);
  assert.match(adapter, /raw-Markdown\/HTML-only request needs a choice/);
  assert.match(adapter, /built-in default, not a storable provider/);
  assert.match(adapter, /Read the current Page, including manual edits/);
  assert.match(adapter, /older export is not automatically synchronized/);
  assert.match(adapter, /Do not automatically generate HTML companions/);
  assert.match(adapter, /ask whether a Page meets the request/);
  assert.match(adapter, /never source extraction|never.*extraction/i);
});

test('Page destination descriptions stay synchronized without new manifest permissions', () => {
  const marketplace = JSON.parse(read('.claude-plugin/marketplace.json'));
  const plugin = JSON.parse(read('plugins/gleaner/.claude-plugin/plugin.json'));
  const frontmatter = parse(glean.split('---')[1]);
  for (const description of [marketplace.plugins[0].description, plugin.description, frontmatter.description, read('README.md').split('\n\n')[2]]) {
    assert.match(description, /editable Pages?|editable Page/);
    assert.match(description, /no destination or raw-file request wins/);
    assert.match(description, /Page tools are available/);
  }
  assert.equal(marketplace.version, undefined);
  assert.equal(plugin.mcpServers, undefined);
});

test('Claude renderer, preferences, dependencies, hooks, and release tooling match the pre-feature baseline', () => {
  const fixture = JSON.parse(read('scripts/fixtures/chatgpt-pages-protected.json'));
  for (const [path, expected] of Object.entries(fixture.sha256)) {
    const actual = createHash('sha256').update(readFileSync(new URL(`../${path}`, import.meta.url))).digest('hex');
    assert.equal(actual, expected, `Protected file changed: ${path}`);
  }
});

test('Claude HTML templates, chat delivery, video extraction, and follow-up rules remain unchanged', () => {
  const fixture = JSON.parse(read('scripts/fixtures/chatgpt-pages-protected.json'));
  for (const { path, start, end, sha256 } of fixture.sections) {
    const source = read(path);
    const section = source.slice(source.indexOf(start), source.indexOf(end));
    assert.equal(createHash('sha256').update(section).digest('hex'), sha256, `Protected section changed: ${path} ${start}`);
  }
});

test('explicit older-Page follow-ups and Page-scoped finds can enter the ChatGPT route', () => {
  const boundary = adapter.slice(adapter.indexOf('Use this reference only'), adapter.indexOf('This reference takes precedence'));
  const entry = glean.split('\n').find(line => line.startsWith('**ChatGPT Page route:**'));
  for (const text of [boundary, entry]) {
    assert.match(text, /follow-up explicitly identif/);
    assert.match(text, /earlier session|older clip/);
    assert.match(text, /find (?:is )?explicitly scoped to Pages/);
    assert.match(text, /read-only presentation or export request/);
    assert.match(text, /ChatGPT/);
    assert.match(text, /Claude/);
  }
  assert.match(boundary, /selected Page, or visible Page tools alone do not select/);
  assert.match(adapter, /do not overwrite or delete the older Page/);
});

test('failed readback after a write remains pending instead of claiming no save', () => {
  const capabilities = adapter.slice(adapter.indexOf('## Capabilities and format'), adapter.indexOf('## Identity and duplicate handling'));
  assert.match(capabilities, /Before any write is attempted/);
  assert.match(capabilities, /After an attempted creation or update/);
  assert.match(capabilities, /confirmed rejection as not committed only when the tool establishes/);
  assert.match(capabilities, /write may have committed or readback fails/);
  assert.match(capabilities, /uncertain or verification pending/);
  assert.match(capabilities, /retain any returned Page ID, canonical URL, creation key, and original arguments/);
  assert.match(capabilities, /do not prompt for a duplicate creation/);
  assert.doesNotMatch(capabilities, /When required tools or access are unavailable, report that no Page was saved/);
});

test('Android acceptance verifies desktop edits through mobile reading without requiring mobile edits', () => {
  for (const path of ['docs/plans/chatgpt-editable-pages.md', 'docs/chatgpt-pages-testing.md']) {
    const rows = read(path).split('\n').filter(line => /^\| (Mobile reading|Android reading) \|/.test(line));
    assert.equal(rows.length, 1);
    assert.match(rows[0], /Edit the Page on web or desktop/);
    assert.match(rows[0], /no Android editing required/);
    assert.doesNotMatch(rows[0], /reopen and request an edit/);
  }
});


test('built-in routing preserves destination and format precedence without changing other hosts', () => {
  for (const text of [adapter, read('plugins/gleaner/skills/preferences/references/contract.md')]) {
    assert.match(text, /built-in Page default/);
    assert.match(text, /raw Markdown/);
    assert.match(text, /session.*project.*user/);
  }
  assert.match(adapter, /explicit destination flag, explicit destination wording, identified retained clip destination and format, session destination, project destination, user destination/);
  assert.match(adapter, /missing required tools permit automatic Markdown chat\/file fallback only for the built-in default/);
  assert.match(adapter, /Access denial or confirmed write rejection.*never silent fallback/);
  assert.match(adapter, /preserve the existing full in-chat clip output/);
  assert.match(adapter, /Page-only delivery/);
  assert.match(adapter, /without suppressing available in-chat content/);
  assert.match(adapter, /find explicitly scoped to Pages or using the resolved built-in Page default/);
  assert.doesNotMatch(glean, /default on every surface|Otherwise the default is This conversation/);
  for (const path of ['youtube/SKILL.md', 'follow-up/SKILL.md', 'glean/references/bookmark.md']) {
    const text = read(`plugins/gleaner/skills/${path}`);
    assert.doesNotMatch(text, /short confirmations instead of full|without repeating the full clip unless requested|short confirmation and canonical link instead/);
  }
});


test('save and find sections agree with host defaults and README destinations', () => {
  const storage = glean.slice(glean.indexOf('   **ChatGPT Page delivery:**'), glean.indexOf('   **Google Drive**'));
  assert.match(storage, /This conversation.*only when resolved to chat; the default on Claude hosts/);
  assert.doesNotMatch(storage, /This conversation.*\(the default\)/);
  const find = glean.slice(glean.indexOf('## Clip index (on demand)'));
  assert.match(find, /Search the resolved host destination/);
  assert.match(find, /In ChatGPT, when the built-in Page default applies, search Pages/);
  assert.match(find, /Explicit non-Page scopes never run Page search/);
  assert.match(find, /unchanged Claude default/);
  assert.match(find, /existing unscoped conversation-tag search/);
  assert.doesNotMatch(find, /With none set, the default is This conversation/);
  const table = read('README.md').split('### Choosing where clips go')[1].split('Folders are created')[0];
  assert.match(table, /Editable Page.*ChatGPT default.*raw-file request wins/);
  assert.match(table, /This conversation.*Claude default/);
  assert.doesNotMatch(table, /Default everywhere/);
});


test('quick starts and acceptance checks distinguish Page defaults from chat fallback', () => {
  for (const path of ['README.md', 'plugins/gleaner/skills/README.md']) {
    const text = read(path);
    assert.doesNotMatch(text, /its default, the chat|ChatGPT gives you the clip as a Markdown file in the conversation/);
    assert.match(text, /Missing.*Page tools before a write/);
  }
  const checks = read('docs/chatgpt-pages-testing.md');
  assert.match(checks, /Missing tools, built-in default.*Automatic Markdown chat\/file delivery/);
  assert.match(checks, /Missing tools, explicit or retained Page.*ask for an alternative/);
  const install = read('docs/chatgpt-marketplace.md');
  assert.match(install, /Page tools available, and no raw-file request.*one private editable Page/);
  assert.match(install, /winning explicit or saved raw Markdown request/);
  assert.doesNotMatch(install, /With Drive connected but no preferences or destination request, a save stays in the chat/);
});


test('README unreachable-destination guidance preserves Page recovery semantics', () => {
  const readme = read('README.md');
  assert.doesNotMatch(readme, /If a destination can't be reached, Gleaner gives you the clip as a file/);
  assert.match(readme, /For destinations using the generic fallback/);
  assert.match(readme, /after a refusal or confirmed rejection, report the failure and ask for an alternative/);
  assert.match(readme, /after an uncertain write or failed readback, retain the Page identity and reconcile the same operation/);
  assert.match(readme, /Do not claim that no Page was saved while its write outcome is uncertain/);
});


test('bundled storage disclosures and requirements identify the ChatGPT Page default', () => {
  for (const path of ['plugins/gleaner/README.md', 'docs/requirements.md', 'docs/bookmark-previews.md']) {
    const text = read(path);
    assert.match(text, /private editable Page/);
    assert.match(text, /raw-file request/);
    assert.match(text, /missing required Page tools before any write/i);
    assert.match(text, /explicit or retained Pages require an alternative choice/);
    assert.doesNotMatch(text, /Writes clips\*\* only where you choose|Sends\*\* clip content only to the destinations you choose|Clips come back in the conversation by default|default destination remains the conversation/);
  }
});


test('overview and preference scenarios do not promise default Markdown files', () => {
  const overview = read('README.md').split('## Skills')[0];
  assert.doesNotMatch(overview, /hands it to you as a Markdown file in ChatGPT|Gives you each clip as a Markdown file in ChatGPT/);
  assert.match(overview, /private editable Page/);
  const checks = read('docs/preferences-testing.md');
  assert.match(checks, /ChatGPT raw-file exception/);
  assert.match(checks, /ChatGPT missing Page tools/);
  assert.match(checks, /Host-specific chat delivery.*explicitly select `--to chat`/);
  assert.match(checks, /Chat-only delivery without attachments.*Explicitly select `--to chat`/);
  assert.doesNotMatch(checks, /a normal save still uses the conversation/);
});


test('YouTube completion delegates delivery instead of selecting a chat-file default', () => {
  const intro = read('plugins/gleaner/skills/youtube/SKILL.md').split('## Get the video')[0];
  assert.match(intro, /Finish with glean steps 6 and 7 through the resolved delivery route/);
  assert.match(intro, /Only when the resolved destination is This conversation, use host-specific chat-file delivery/);
  assert.match(intro, /A resolved Page uses native Page delivery.*do not generate an unrequested file or export/);
  assert.doesNotMatch(intro, /including host-specific file delivery \(Markdown in ChatGPT/);
});

const youtube = read('plugins/gleaner/skills/youtube/SKILL.md');
const route = glean.slice(glean.indexOf('## Route YouTube saves first'), glean.indexOf('## Shared bookmark workflow'));

test('every YouTube URL form glean routes is one the youtube skill can parse', () => {
  const idStep = youtube.split('\n').find(line => line.startsWith('1. **Find the video ID**'));
  assert.ok(route && idStep);
  for (const form of ['/watch?v=', '/shorts/', '/live/', '/embed/', 'music']) {
    if (route.includes(form)) assert.ok(idStep.includes(form), `routed but not parseable: ${form}`);
  }
});

test('collected parts or a highlight decide a bare "save this" before video-tab routing', () => {
  const paragraph = route.split('\n\n').find(p => p.includes('without a URL'));
  assert.ok(paragraph);
  const precedence = paragraph.search(/collected|highlight/i);
  assert.ok(precedence >= 0, 'no collected-parts or highlight rule');
  assert.ok(precedence < paragraph.search(/identify the requested tab/), 'precedence must come before tab identification');
});

test('ChatGPT read-only transcript step saves from a usable description first', () => {
  const step = youtube.split('\n').find(line => line.startsWith('5. If the browser can click'));
  assert.ok(step);
  assert.match(step, /description/);
  assert.match(step, /transcript lines/);
});

test('ChatGPT later-edit guidance limits in-place Page updates to Page clips and defers other clips to glean', () => {
  const start = youtube.indexOf('### Continue or correct a saved clip');
  const paragraph = youtube.slice(start, youtube.indexOf('\n\n', youtube.indexOf('\n\n', start) + 2));
  assert.ok(start >= 0);
  assert.match(paragraph, /Page clip/);
  assert.match(paragraph, /glean/);
});

test('every new Page save explicitly verifies the originating chat backlink', () => {
  const origin = adapter.split('## Original chat provenance')[1].split('## Create and verify')[0];
  assert.match(origin, /required verification step for every new ChatGPT Page clip/);
  assert.match(origin, /actively check trusted host context and discover available native conversation tools/);
  assert.match(origin, /Never construct a URL from a conversation ID/);
  assert.match(origin, /owner-only access are both established/);
  assert.match(origin, /direct, inherited, and link access/);
  assert.match(origin, /mandatory post-create check/);
  assert.match(origin, /guarded structural edit; verify the exact link/);
  assert.match(origin, /same Page ID and do not create another Page/);
  assert.match(origin, /same link already exists, verify it instead/);
  assert.match(origin, /Do not silently omit the backlink/);
  assert.match(origin, /ask once for the private URL/);
  assert.match(origin, /native evidence ties its conversation identity/);
  assert.match(origin, /shared Page or uncertain owner-only access, omit the URL/);
  assert.match(origin, /Never change permissions/);
  assert.match(origin, /uncertain create, reuse identical original arguments and creation key/);
  assert.match(origin, /later explicit request to add the original chat link/);
  assert.match(origin, /metadata-only repair, not an updated copy/);
  assert.match(glean, /explicit original-chat backlink request identifying a Page clip/);
  assert.match(adapter, /explicit original-chat backlink request identifies a Page clip/);
  assert.match(origin, /Preserve an existing Original chat field during ordinary edits/);
  assert.match(origin, /do not carry forward the older Page's Original chat field/);
  assert.match(origin, /not Source or Further reading/);
  assert.match(adapter, /Complete the mandatory Original chat provenance check/);
  assert.match(adapter, /backlink as verified, not added with its specific blocker, or verification pending/);
  assert.match(adapter, /report the Original chat backlink outcome separately/);
  assert.match(read('docs/chatgpt-pages-testing.md'), /Origin or sharing evidence arrives after creation/);
  assert.match(read('docs/chatgpt-pages-testing.md'), /Explicit same-Page repair/);
  assert.match(read('docs/chatgpt-pages-testing.md'), /Backlink write uncertain/);
});

test('explicit rename skill separates suggestions, confirmation, identity checks and verified outcomes', () => {
  const rename = read('plugins/gleaner/skills/rename/SKILL.md');
  assert.equal(parse(rename.split('---')[1]).name, 'rename');
  assert.match(rename, /Suggest chat title.*Never write/);
  assert.match(rename, /Wait for explicit confirmation.*even for a single chat/);
  assert.match(rename, /titles of unknown provenance by default/);
  assert.match(rename, /title alone is not proof/);
  assert.match(rename, /Deduplicate by verified conversation ID/);
  assert.match(rename, /ChatGPT renames require an authorized browser tool/);
  assert.match(rename, /Immediately before each write, use the browser to reread the stable conversation identity and current title/);
  assert.match(rename, /visible ChatGPT Rename menu to apply the confirmed title once/);
  assert.match(rename, /Do not use native title-writing tools\b/);
  assert.match(rename, /Independently use the browser to read back the actual title for that same conversation ID or URL/);
  assert.match(rename, /never blindly retry/);
  assert.match(rename, /If browser access, target identity, or the Rename menu is unavailable, skip the affected targets/);
  assert.match(rename, /give suggested titles when enough context is available, and state that those titles did not change/);
  assert.match(rename, /Do not invoke this skill during automatic clip naming/);
  assert.match(rename, /do not change session names or files/);
});

test('private Page labels follow verified automatic and confirmed renames', () => {
  const renameSkill = read('plugins/gleaner/skills/rename/SKILL.md');
  assert.ok(adapter.includes('[<verified chat title>](<verified chat URL>)'));
  assert.match(adapter, /preserving the exact URL/);
  assert.match(adapter, /Skip shared, ambiguous, conflicting or unverifiable Pages/);
  assert.match(adapter, /legacy Open original chat links/);
  assert.match(glean, /After a verified automatic rename.*#refresh-original-chat-titles/);
  assert.match(renameSkill, /Only after exact successful rename readback.*#refresh-original-chat-titles/);
  assert.match(renameSkill, /Never sync on preview, cancellation, refusal/);
});
