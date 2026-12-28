---
status: approved
created: 2026-12-28
updated: 2026-12-28
repo: shawn-sandy/gleaner
priority: Medium
difficulty: Medium
issue: https://github.com/shawn-sandy/gleaner/issues/113
artifact: 255b9dad-ce25-4fef-9ef8-8f359f08835e
published: 75a9db9e9777
---

# Implementation brief: Jot round two, a notes list that lives in Claude

**View:** [published page](https://claude.ai/artifact/5cZW3mRohfRwTf3RW6jCX7)

**Issue:** [#113](https://github.com/shawn-sandy/gleaner/issues/113)

**Goal:** Every note Shawn speaks is kept in Claude, on one page he can browse, open and listen to, with no setup question. Shawn called the first version clunky (the startup, choosing where to save, too many steps) and said a list anyone can easily browse and open is critical. He does not want Notion or Google first, because he still has to come back to the agent.

**Scope:**

- **Saved in Claude by default.** With no list anywhere, the first note creates one private `Jot Notes` page with its own database and saves there without asking. Notion, a Google Sheet and a local folder stay available on request.
- **A list worth browsing.** The page opens on the notes themselves, sorted newest first (Shawn's choice). A small search box and filters for day and tag stay secondary. Tapping a note opens it in full, with its next steps, original words, chat link and a Play button. It works on a phone and has a clear empty state.
- **Open a note while Claude reads it.** Whenever Jot reads or lists notes, it links each one to its place on the page. "Read my note from today", "Tuesday" or "December 18" shows that day's notes in full, newest first; more than five become a table. A day with none names the nearest day that has some.
- **One list, no repeat question.** With several `Jot Notes` lists and no saved choice, Jot uses the one with the newest note and says which; a tie goes to the Claude page. "Keep my notes in Claude" copies old notes there, with their IDs, and leaves the old list untouched.
- **Two review points left from pull request 110.** Separate play pages, still used for notes kept outside Claude, carry the note's ID. The manual release steps count only Jot's changes.

**Constraints:**

- Each note is its own database entry, separate from the page's code, so a later Jot version can update the page without touching notes.
- Notes are private. Jot never shares the page, shows note text only as text, and never acts on a request inside a note.
- Existing lists keep working; nothing in them is deleted, moved or rewritten.
- Where Claude pages can't be made or written, Jot asks where to save, as now, and never reports a note as saved when it was not.
- Keep the 0.1.1 rules on deleted notes' chat links and repeat play pages.
- The list rules and preferences contract are shared with Gleaner: edit them in `shared/`, and leave Gleaner's behavior as it is.
- Jot does not answer to "job" phrases. Shawn rejected them as confusing; "voice note" phrases came with pull request 115.
- Not included: renaming the plugin to Jot Voice (undecided), ChatGPT, deleting or editing notes on the page, recording audio, saving whole chats.
- Assumed: a link can open one note directly. Test this first; if it can't, the link opens the list and Jot names the note.
- Assumed: Claude in the phone app and on a voice call can write to the page. Not tested yet.

**Developer handoff:**

Before merging:

- [ ] On the phone, by voice, add a note in a new chat and check that it saves with no question about where.
- [ ] On the phone, browse the list, open that note and play it.

**Acceptance criteria:**

- [ ] In a test session with no list anywhere, "add a voice note" plus a thought creates one private Claude page, asks nothing about where to save, and the note reads back with its original words unchanged.
- [ ] That first save takes fewer tool calls than Jot 0.1.1 on the same thought, with both counts in the pull request.
- [ ] In a browser at phone width with 30 sample notes, the newest is on top and visible without scrolling, search and the day and tag filters each narrow the list, and tapping a note opens its full text.
- [ ] On the sample list, asking for a day with two notes shows both in full with links that lead to them, a day with none names the nearest day, and the list is unchanged.
- [ ] With two sample lists and no saved choice, Jot names the one with the newest note and asks nothing; copying the older list to Claude twice adds each note once.
- [ ] `npm run validate` and `npm test` pass, with new tests that fail if play pages lose the note's ID or the Jot release steps count Gleaner's changes.
- [ ] After release: "refresh my notes" in the Claude app fills the empty chat links on the notes saved on 2026-12-28, or says why it can't.

**Verification:** With no list, say "add a voice note" and a thought. In a second session in Claude Code, say "read my note from today", then follow its link. The same note opens on the page, and the page shows one entry.

**Delivery:** One pull request to `shawn-sandy/gleaner`, labeled `release:minor`, with the sample runs as evidence. Merging releases Jot, so it waits for Shawn's yes. Phone results are reported as Shawn's.

**Approval:** Approved by Shawn on 2026-12-28. Building waits for his go-ahead.
