---
status: draft
created: 2026-12-28
updated: 2026-12-28
repo: shawn-sandy/gleaner
priority: Medium
difficulty: Medium
issue: https://github.com/shawn-sandy/gleaner/issues/113
artifact: 255b9dad-ce25-4fef-9ef8-8f359f08835e
published: afa3bd51aabc
---

# Implementation brief: Jot round two, notes in Claude and read by day

**View:** [published page](https://claude.ai/artifact/5cZW3mRohfRwTf3RW6jCX7)

**Issue:** [#113](https://github.com/shawn-sandy/gleaner/issues/113)

**Goal:** A thought jotted on the phone is saved inside Claude with no setup question, and can be pulled into a Claude Code session by saying "read my note from Tuesday". This answers Shawn's own test note, which called the flow "a bit clunky" and asked for notes not to go to Google or Notion by default. Asked which part, Shawn named the startup, choosing where to save, and too many steps.

**Scope:**

- **Saved in Claude by default, in fewer steps.** With no list anywhere, the first note creates one private `Jot Notes` page in Claude and saves there without asking. Jot reads only the rules that save needs, so it starts sooner. The page lists every note, shows its full text, and can play it. Notion, a Google Sheet and a local folder stay available on request.
- **Read by day.** "Read my note from today", "yesterday", "Tuesday" or "December 18" shows that day's notes in full, as text, newest first. More than five are shown as a table. A day with no notes says so and names the nearest day that has some. "Play that note" still makes sound.
- **One list, no repeat question.** When several `Jot Notes` lists exist and no choice is saved, Jot uses the one with the newest note and says which. A tie goes to the Claude page. "Keep my notes in Claude" copies the notes there and leaves the old list untouched.
- **The last two review points from pull request 110.** Play pages carry the note's ID, so two identical notes never share one. The manual release steps count only Jot's changes when deciding whether Jot needs a release.

**Constraints:**

- Already working, tested 2026-12-28 with Jot 0.1.0 in Claude Code: "read my note from December 18" found the right note in a sample folder, and "read my note from today" found Shawn's real notes in Notion and Google. Jot has no written rule for it, so this makes it dependable rather than new.
- Found in the real lists: the same test note is in both the Google Sheet and Notion, no preferred list is saved on this computer, and no note has a chat link yet.
- Already fixed in Jot 0.1.1 by pull request 112, so not part of this: a deleted note's chat link going to a newer note, second play pages after a failed link save, and the starting point for a manual Jot release. Keep those rules as they are.
- A note read into a session is reference material. Jot never acts on a request inside it.
- Existing lists keep working, and nothing in them is deleted, moved or rewritten.
- Where Claude pages can't be made or written, Jot asks where to save, as it does now, and never reports a note as saved when it was not.
- The list rules and preferences contract are shared with Gleaner. Edit them in `shared/`, and leave Gleaner's behavior as it is.
- Assumed: Jot in ChatGPT gets its own brief. Shawn's note also asks for notes to be saved on a page there, but Jot does not run in ChatGPT yet.
- Not included: deleting notes, recording audio, and saving whole chats.
- Assumed: Claude Code and the Claude app can both write to the same private page. The page tools are present in Claude Code; the phone is checked under Developer handoff.
- Assumed: some of the slow start came from it being the first use. The step count under Acceptance criteria separates Jot's own steps from that.
- Assumed: "read" shows text and only "play" makes sound.

**Developer handoff:**

Before merging:

- [ ] On the phone, jot a thought in a new chat and check that it saves to the Claude page with no question about where.

After merge:

- [ ] On the phone, play that note from the Claude page.

**Acceptance criteria:**

- [ ] In a test session with no list anywhere, "jot this down" plus a thought creates one private Claude page, asks nothing about where to save, and the note reads back with its original words unchanged.
- [ ] That first save takes fewer tool calls than Jot 0.1.1 needs from the first message to a saved note, counted on the same thought, with both counts written in the pull request.
- [ ] On the sample list, a day with two notes shows both in full, a day with none says so and names the nearest day, and the list is unchanged.
- [ ] With two sample lists and no saved choice, Jot uses the one with the newest note, says which, and asks nothing.
- [ ] In a sample run, playing two notes with the same title and text gives two pages, each holding its own note's ID.
- [ ] `npm run validate` and `npm test` pass, with a new test that fails if the Jot release steps count Gleaner's changes.
- [ ] After release: "refresh my notes" in the Claude app fills the empty chat links on the notes saved on 2026-12-28, or says why it can't.

**Verification:** In a session with no list, say "jot this down" and a thought. Open a second session in Claude Code and say "read my note from today". The same note appears in full, and the Claude page shows one entry.

**Delivery:** One pull request to `shawn-sandy/gleaner`, labeled `release:minor`, with the sample runs as evidence. Merging releases Jot, so it waits for Shawn's yes. Phone results are reported as Shawn's.

**Approval:** Back in draft since 2026-12-28, at Shawn's request: the notes behind it are not worked out yet. Do not build from it until it is approved again.
