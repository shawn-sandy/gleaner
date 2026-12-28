---
status: in-progress
type: feature
priority: Medium
difficulty: High
created: 2026-12-28
updated: 2026-12-28
repo: shawn-sandy/gleaner
branch: feat/jot-plugin
issue: https://github.com/shawn-sandy/gleaner/issues/106
artifact: db00764c-b81b-4af5-8820-621982934110
published: c2c2705da978
---

# Blueprint: Jot, a voice notes plugin beside Gleaner

**View:** [published page](https://claude.ai/artifact/U3WamuMBDZefNE3t9FoyZZ)

**Issue:** [#106](https://github.com/shawn-sandy/gleaner/issues/106)

## Objective

Shawn can speak a rough thought in Claude, get a clear note back, find it again later, and hear it read aloud. Jot is its own plugin beside Gleaner, so capturing thoughts stays separate from clipping pages and can grow into a voice diary. Done when: with only Jot installed, saying "jot this down" and a rambling thought saves one full note to the Notes List, and a new session can find that note and open its page, ready to play.

## Scope

- A new `jot` plugin in `plugins/jot`, listed in the Gleaner marketplace. It installs and works on its own, without Gleaner.
- A `jot` skill, started by "jot this down", "take a note" or "save this thought". It writes a title, the idea in plain words, next steps, tags, and the original words underneath. It saves first, then asks at most one "is this what you meant?" question, only when the thought is unclear. The answer updates the same note.
- A Notes List that holds every full note, original words included, with a link to its chat. "Open my notes" shows it, and "refresh my notes" adds missing notes and chat links. The first note asks once where it lives: Notion, Google Drive (a Sheet), or a local folder.
- Playback: "play that note" opens a private page with the note's text and a play button. Claude reads the cleaned-up note aloud, with pause, stop, speed and voice controls.
- Shared code: the saving, preferences and list rules are written once in the repository and copied into both plugins. The validation and release scripts handle both plugins, each with its own version.

## Context

Gleaner clips web pages. Jot captures thoughts. They share how things are saved, so this change also turns a repository built for one plugin into one that holds two.

Rules carried over from the approved discussion:

- An installed plugin cannot read files outside its own folder, so each plugin ships its own copy of the shared rules. Validation fails when a copy differs from the source.
- Both plugins read the same preferences file. Jot keeps its list under `skills.jot.notes_list`, and Gleaner's `clip_list` stays as it is.
- The Notes List is the only place notes are saved, so there is one location to set up. In Notion each note is a page in the list, in Google Drive its text sits in the Sheet's row, and in a local folder it is a file the list links to.
- If the person does not choose a location, the note stays in the chat and the reply says it was not stored.
- A refresh copies a missing note's text from its chat. If that text cannot be read, it adds the link and says the text is missing.
- Notes get their own chat tag line, `Jot note`, so a refresh can find them.
- Chat links come only from Claude's past-chat search, never built from an ID. The current chat may not be searchable yet, so its link can stay empty until the next refresh. With search off, or inside a Project, coverage is limited and the reply says so.
- Saying "I have an idea" on its own does not save a note, since people say it when they want to talk an idea through.
- If a save fails, the full note appears in the chat and the reply says it was not stored. A note is never reported as saved when it was not.
- A request with several thoughts makes one note, unless the person asks for separate ones.
- A refresh never deletes, reorders or rewrites the person's own rows and notes.
- Gleaner's skills behave as they do today. Its releases keep their `vX.Y.Z` tags, and Jot's use `jot-vX.Y.Z` with their own changelog.
- The Gleaner website builds its changelog from this repository's releases, so Jot's must be kept out of it or shown as Jot's.
- Playback only reads text the note already holds, and never starts without a tap. Where it is not offered, or pages cannot be made, the note stays readable as text and the reply says so.
- Not included: saving whole chats (that is Gleaner's `clip-chat`, in its own brief), a voice diary, deleting notes by voice, a phone widget, and recording audio.
- Assumed: a playback page is made only when asked for, one per note, and its link is kept with the note. When the note changes, that page is updated.
- Assumed: Jot is built for Claude first, and ChatGPT support comes later.

Starting by voice:

- Voice is optional. Jot only ever receives text, so speaking and typing work the same way.
- A skill cannot turn on the microphone. No Claude help page describes a way to do it, and typing "jot this down" does not start voice. The person taps the microphone or voice button first.
- The quickest way in on Android is Claude's own home screen widget: its microphone button starts a new chat with dictation. The iPhone widget has one too. Jot's README explains both.
- "Jot this down" with nothing after it gets one short reply, "What's the thought?", and the next message becomes the note.

No npm packages:

- Nothing in the installed Jot plugin needs Node or npm. It is text files and one web page that loads no libraries.
- This work adds no npm package to the repository. Its scripts and tests use only what is built into Node, plus the `yaml` package the repository already has.
- The type check and browser tests in step 8 run with tools on the builder's machine. They are not added to the repository.

Known risks:

- **Locked files:** `scripts/fixtures/chatgpt-pages-protected.json` holds a hash for the preferences contract, `package.json`, `scripts/release.mjs`, `scripts/auto-release.mjs` and the four release and validation workflows. Steps 1, 2, 4, 5 and 9 change some of them on purpose, so each updates only its own hashes and says why in the pull request.
- **Release mistakes reach people at once:** every merge to `main` that changes a plugin is released automatically. Step 9 is the riskiest step, and it is tested in throwaway repositories first.
- **A phone chat keeps no local files:** the saved list location can be missing in the next chat. Jot looks for its own list before it asks again (step 6).

## Playback notes

How the page reads a note aloud in a Claude voice.

- **Page:** a private artifact that declares the `tts` capability. The note's text always stays on screen.
- **Play:** `await claude.use("tts")` returns the voice service, or `null` where it is not offered. A tap on play calls `speak()` with one line per paragraph.
- **Controls:** `pause()`, `resume()`, `stop()`, and `setRate()` from 0.7 to 1.5. There are four voices: buttery, airy, glassy and rounded.
- **Highlight:** `onLine()` says which paragraph is being read.
- **Limits:** 2,000 characters a line and 100 lines a reading, so longer paragraphs are split. It starts only after a tap, has no skipping ahead, and leaves no audio file. Heavy use can be rate limited.
- **Phones:** Shawn tried a test page on his Android phone on 2026-12-28 and the note was read aloud well. iPhone is untested. The capability's reference is inconsistent about phones, so keep support for the app's own sound button (`soundButton()`) and for `null`.

```ts
const tts = await claude.use("tts");
if (tts) {
  const lines = paragraphs.map((text, i) => ({ text, id: String(i) }));
  await tts.speak(lines, { rate: 1, language: "en" });
}
```

## Decisions

- One `jot` skill with reference files, not a skill per action, because capture, list and playback share the same note.
- `shared/` at the repository root holds the source files. `scripts/sync-shared.mjs` copies them into each plugin, and its `--check` mode fails when a copy differs. Links between plugins were passed over because it is unconfirmed that they work in ChatGPT and in plugins synced from claude.ai.
- The shared files are the preferences contract and a new set of list rules. Gleaner's own clip list steps stay where they are, so its behavior does not change here. The Gleaner chats brief will use the shared list rules.
- Gleaner gets a patch release from this work, because its copy of the contract gains Jot's setting.
- A pull request's release label applies to each plugin that pull request changes.
- Jot starts at version 0.1.0. Its GitHub releases are never marked as the latest one, and they do not rebuild the Gleaner website.
- Found while building: a refresh names a note that its chat says was saved, or that the person chose not to store, and adds it back only on a yes, because they may have deleted it.
- Found while building: a change to Jot's entry in the marketplace file counts as Jot's, so rewording it does not release Gleaner.
- Assumed: the list is named `Jot Notes`, so it can be found again by name.

## Files

- shared/contract.md (new) — source of the preferences contract
- shared/lists.md (new) — source of the list, chat link and refresh rules
- scripts/sync-shared.mjs (new) — copies the shared files and checks the copies
- scripts/jot.test.mjs (new) — tests for Jot, the shared copies and the player
- scripts/fixtures/jot/ (new) — sample thoughts, lists and saved search results
- plugins/jot/ (new) — manifest, icon, README with changelog, and the `jot` skill
- plugins/gleaner/skills/preferences/references/contract.md (generated) — copy of the shared contract
- .claude-plugin/marketplace.json (modified) — lists Jot
- scripts/validate-skills.mjs and scripts/validate-codex-edit.mjs (modified) — check both plugins
- scripts/plugins.mjs (new) — each plugin's manifest, changelog and tag prefix
- scripts/release.mjs, scripts/auto-release.mjs, scripts/release-notes.mjs and their tests (modified) — one release path per plugin
- .github/workflows/release.yml, auto-release.yml, cut-release.yml and validate.yml (modified) — the same
- scripts/fixtures/chatgpt-pages-protected.json (modified) — new hashes for the files changed on purpose
- package.json (modified) — runs the new test file
- README.md, CLAUDE.md, AGENTS.md, docs/requirements.md (modified) — describe two plugins

## Developer Handoff

### Before merging

- [ ] Start a note from the microphone button on Claude's Android widget. Why you: it needs your phone and your voice. Blocks: the merge. Confirm: one tap, then "jot this down" and a thought, saves a note.
- [ ] Jot a thought by voice on the Android phone, then refresh and open its chat from the Notes List. Why you: it needs your voice and your phone. Blocks: the merge. Confirm: the note reads right and its link opens the chat.
- [ ] Play that note on the Android phone, and try pause, stop and speed. Why you: only a person can hear it, and no phone can be reached from here. Blocks: the merge. Confirm: you hear the note, and each control works.
- [ ] Try one save and one refresh with a real Notion list and a real Google Sheet. Why you: the repository keeps live Notion and Drive tests for you. Blocks: the merge. Confirm: both lists show the note once.

### After merge

- [ ] Check that the Gleaner website's changelog is still right after Jot's first release. Why you: the website is not in this repository. Confirm: Gleaner's changelog shows no Jot release as its own.
- [ ] Install Jot from the marketplace and turn it on in Claude. Why you: it is your Claude account. Confirm: "jot this down" works in a new chat.

## Steps

1. [x] Move the preferences contract to `shared/contract.md` and add `scripts/sync-shared.mjs`, with a `--check` mode that `npm run validate` runs. Why: moves "new tests that fail when the shared copies differ"; both plugins need the same saving rules. Verify: after a sync, Gleaner's copy is byte-for-byte what it was; changing one word in the copy makes `npm run validate` fail and name the file.
2. [x] Add `skills.jot.notes_list` to the shared contract and to the preference checks in `scripts/validate-skills.mjs`. Why: moves "one Notes List entry holding the full note"; Jot must remember where the list lives, and a Gleaner reset must not remove a location Jot still uses. Verify: tests accept a Notion, Drive, Cowork or local list and reject an artifact or an unknown location; every existing preference test still passes.
3. [x] Write `shared/lists.md`: how to find or create a list, add an entry, update it, link its chat, and refresh without touching the person's own rows, for Notion, a Google Sheet and a local folder. Why: moves "adds each note once, with its chat link, and leaves manual rows unchanged". Verify: a review against glean's clip list rules in step 6 of its `SKILL.md` finds no contradiction, and the synced copies pass `--check`.
4. [x] Create `plugins/jot` with its manifest, icon and an empty-bodied skill outline, list it in the marketplace, and make both validation scripts loop over the two plugins. Why: moves "With only Jot installed"; the plugin must install without Gleaner. Verify: `claude plugin validate . --strict` and `claude plugin validate ./plugins/jot --strict` pass; removing a required field from Jot's manifest makes `npm run validate` fail.
5. [x] Write the capture part of `plugins/jot/skills/jot/SKILL.md`: trigger phrases, the note's format, the single question, the reply to a bare "jot this down", labeled suggestions, and the `Jot note` tag line. Add `scripts/jot.test.mjs` to `npm test`. Why: moves "An unclear sample is saved before exactly one question" and the routing check. Verify: in headless Claude sessions with only Jot loaded, the rambling, clear and unclear samples behave as their criteria say; with both plugins loaded, each trigger phrase reaches the right one and "I have an idea, what do you think?" saves nothing.
6. [x] Add saving to the skill: the first-note choice of location, finding an existing `Jot Notes` list before asking, writing the full note, updating it after an answer, and the failed-save reply. Why: moves "one Notes List entry holding the full note" and "When the Notes List cannot be reached". Verify: with a local folder, a note is saved in full and its answer updates the same entry; with an unwritable folder, the note appears in the chat with the not-stored line; a second session with no preferences file finds the list and does not ask again.
7. [x] Add "open my notes" and "refresh my notes". Why: moves "Refreshing a sample list twice" and "With chat search unavailable". Verify: refreshing the sample list twice from the saved search results changes it once and then not at all; a session with no chat search saves the row without a link and says so.
8. [x] Add playback: `references/playback.md` and a type-checked `assets/player.html`, filled from the note in the list and republished to the same page when the note changes. Why: moves "On a sample note's page". Verify: with tools outside the repository, `tsc --checkJs --strict` passes on the page's script, and browser tests with a stand-in voice service cover play, pause, stop, speed, a note with a paragraph over 2,000 characters, a phone's own sound button, and no voice service.
9. [x] Teach the release scripts and workflows about both plugins: which files belong to which plugin, `jot-vX.Y.Z` tags, Jot's own changelog, and no website rebuild for Jot. Why: moves "when a Jot-only change would release Gleaner". Verify: in throwaway repositories, a Jot-only change plans only a Jot release, a Gleaner-only change plans exactly what it plans today, a change to both plans both, and an untagged Jot 0.1.0 is published as it is; the existing release tests pass unchanged.
10. [x] Update `README.md`, `CLAUDE.md`, `AGENTS.md`, `docs/requirements.md` and Jot's own README for two plugins, and add the changelog entries. Jot's README shows how to start by voice on Android, iPhone and a computer. Why: moves the final checks passing; the next person must know which plugin a change belongs to. Verify: `npm run validate` and `npm test` exit 0 with the Claude command-line tool installed, and every install command in the docs names a plugin the marketplace lists.

## Acceptance Criteria

- [x] With only Jot installed, a rambling sample produces a note with a title, a clear idea, tags and the unchanged original words, and one Notes List entry holding the full note.
- [x] An unclear sample is saved before exactly one question, and the answer updates that note. A clear sample gets no question.
- [x] Refreshing a sample list twice from the same saved search results adds each note once, with its chat link, and leaves manual rows unchanged.
- [x] With chat search unavailable, the row is saved with no link and the reply says so.
- [x] On a sample note's page, play, pause, stop and speed work with a stand-in voice service and read only the cleaned-up note. With no voice service, the page shows the text and no controls.
- [x] When the Notes List cannot be reached, the full note appears in the chat and the reply says it was not stored.
- [x] With both plugins installed, "jot this down" goes to Jot and "save this page" goes to Gleaner. "I have an idea, what do you think?" saves nothing.
- [x] `npm run validate` and `npm test` pass, with new tests that fail when the shared copies differ or when a Jot-only change would release Gleaner.
- [x] In a new session with no saved preferences, Jot finds its existing Notes List and does not ask where to keep notes again.
- [x] "Jot this down" with nothing after it gets one question, and the next message is saved as the note.
- [x] `package.json` and `package-lock.json` list no package that was not there before, and `plugins/jot` contains no `package.json`.
- [x] A Gleaner-only change plans the same version, tag and release notes as it does today.
- [ ] In a new session that can make pages, "play that note" makes the note's page, and it opens with the play controls showing.
  Blocked: the command-line test sessions have no tool for making pages. A sample page made by hand from the same instructions opened with its full text, but the app's built-in browser does not offer Claude's voices, so it showed no controls. Trying Jot in the Claude app settles it.

## Tests

- `node --test scripts/jot.test.mjs`: the shared copies, Jot's prose rules, the sample lists and the player page.
- `node --test scripts/auto-release.test.mjs scripts/release.test.mjs`: one release path per plugin.
- Headless Claude sessions with `--plugin-dir`, using the samples in `scripts/fixtures/jot/`: capture, saving, routing and refresh. Their transcripts are the evidence in the pull request.

## Verification

In a session with only Jot installed and a local folder as the list, jot an unclear thought, answer the question, and refresh from saved search results. "Open my notes" shows one row with its chat link, and refreshing again changes nothing. In a new session, "play that note" finds it in the list and opens its page with the full text, ready to play.

Anyone can repeat it with `claude --plugin-dir plugins/jot` and the samples in `scripts/fixtures/jot/`.

Ran: with only Jot loaded and a local folder as the list, the unclear sample was saved, one question was asked, and the answer updated the same note. A refresh from saved search results filled in its chat link, a second refresh changed no file, and "open my notes" showed the one row. A new session found the note for "play that note" and showed its text, but could not make its page. That part is the open check above.

## Follow-ups

- Save chats in Gleaner, which has its own brief and uses `shared/lists.md`.
- Remove `markdownlint-cli2` from this repository. It brings in nearly all of the 90 packages here and both open Dependabot alerts. A small built-in check, or running it only in the release workflow, could replace it.
- Set one npm rule for the whole plugin library, using this plugin as the first example.
- A voice diary, a phone widget that shows recent notes, and Jot in ChatGPT.
