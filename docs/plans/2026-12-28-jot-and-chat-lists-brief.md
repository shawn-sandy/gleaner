---
status: approved
created: 2026-12-28
updated: 2026-12-28
repo: shawn-sandy/gleaner
priority: Medium
difficulty: Medium
issue: https://github.com/shawn-sandy/gleaner/issues/106
artifact: db00764c-b81b-4af5-8820-621982934110
published: f0ed59f87363
---

# Implementation brief: Jot and chat lists for Claude

**View:** [published page](https://claude.ai/artifact/U3WamuMBDZefNE3t9FoyZZ)

**Issue:** [#106](https://github.com/shawn-sandy/gleaner/issues/106)

**Goal:** Shawn can speak a rough thought in Claude, get a clear note back, and find that chat again from a notes list. It brings Gleaner's ChatGPT chat collection to Claude, kept in the app each person chooses.

**Scope:**

- A new `jot` skill, started by "jot this down" or "I have an idea". It writes a short note: title, the idea in plain words, next steps, tags, and the original words underneath.
- It saves first, then asks at most one "is this what you meant?" question, only when the thought is unclear. The answer updates the same note.
- Each note adds a row to a new Notes List, with a link back to its chat. Web clips keep their own Clip List.
- The `collection` skill works in Claude: open or refresh either list. A refresh adds past note chats to the Notes List and past clip chats to the Clip List, and fills in missing chat links.
- The first note asks once where the Notes List lives: Notion, Google Drive (a Sheet), or a local folder. The choice is kept in Gleaner's shared preferences.

**Constraints:**

- Add a `notes_list` setting beside `clip_list`, with the same choices and rules. Notes get their own chat tag line, `Gleaner note`, so a refresh can tell them from clips.
- The two lists never share a file, sheet or database. A list that is not set up is skipped, and the reply says so.
- Chat links come only from Claude's past-chat search, never built from an ID. The current chat may not be searchable yet, so its link can stay empty until the next refresh.
- Where chat search is off or missing, rows are still saved and the reply says links could not be added. Search inside a Claude Project sees only that Project's chats.
- A refresh never deletes, reorders or rewrites the person's own rows and notes.
- ChatGPT Pages and collections, web clips and YouTube saves stay as they are.
- Not included: a phone widget, audio recording, and an artifact as a list's home.
- Assumed: the name `jot`.

**Developer handoff:**

Before merging:

- [ ] Jot a thought by voice on the Android phone, then refresh and open its chat from the Notes List.
- [ ] Try one save and one refresh with a real Notion Notes List and a real Google Sheet.

**Acceptance criteria:**

- [ ] A rambling sample produces a note with a title, a clear idea, tags and the unchanged original words.
- [ ] An unclear sample is saved before exactly one question, and the answer updates that note. A clear sample gets no question.
- [ ] Refreshing both sample lists twice from the same saved search results adds each chat once, with its link, and leaves manual rows unchanged.
- [ ] Note chats land only in the Notes List, clip chats only in the Clip List, and a chat that only mentions Gleaner in neither.
- [ ] With chat search unavailable, the row is saved with no link and the reply says so.
- [ ] `npm run validate` and `npm test` pass with `jot` included and the ChatGPT tests unchanged.

**Verification:** Using a local folder for both lists, jot an unclear thought, answer the question, refresh from saved search results, then open the Notes List. It shows one row for the note, with its chat link, the Clip List has no row for it, and running the refresh again changes nothing.

**Technical notes, Claude playback (follow-up, not part of this build):** Playback reads the cleaned-up note aloud in a Claude voice. It needs its own approved brief before anyone builds it.

- **Page:** each note can open as a private artifact that declares the `tts` capability. The note's text always stays on screen.
- **Play:** `await claude.use("tts")` returns the voice service, or `null` where it is not offered. A tap on play calls `speak()` with one line per paragraph.
- **Controls:** `pause()`, `resume()`, `stop()`, and `setRate()` from 0.7 to 1.5. There are four voices: buttery, airy, glassy and rounded.
- **Highlight:** `onLine()` says which paragraph is being read.
- **Limits:** 2,000 characters a line and 100 lines a reading. It starts only after a tap, has no skipping ahead, and leaves no audio file. Heavy use can be rate limited.
- **Phones:** the capability's reference is inconsistent. One part says the Claude phone apps get `null`; another says they draw their own sound button through `soundButton()`. Support both, and settle it with a test on a real phone.

```ts
const tts = await claude.use("tts");
if (tts) {
  const lines = paragraphs.map((text, i) => ({ text, id: String(i) }));
  await tts.speak(lines, { rate: 1, language: "en" });
}
```

**Delivery:** One pull request to `shawn-sandy/gleaner`, labeled `release:minor`, with the sample runs as evidence. Live Notion, Google and phone results are reported as the developer's, not the agent's.

**Approval:** Approved by Shawn on 2026-12-28, with an issue at Medium priority. Building starts on request.
