---
status: approved
created: 2026-12-28
updated: 2026-12-28
repo: shawn-sandy/gleaner
priority: Medium
difficulty: Medium
issue: https://github.com/shawn-sandy/gleaner/issues/108
artifact: eb8ef7c7-bbf3-4675-97be-23f8e1194999
published: 9586ccc6bb5d
---

# Implementation brief: Save chats in Gleaner

**View:** [published page](https://claude.ai/artifact/W66EnvN1RPyCQXJoupqLuv)

**Issue:** [#108](https://github.com/shawn-sandy/gleaner/issues/108)

**Goal:** Shawn can keep a chat worth remembering by saying "save this chat", and find it again from one list. It gives Gleaner in Claude the chat collection it already has in ChatGPT.

**Scope:**

- A new `clip-chat` skill in the Gleaner plugin, started by "save this chat" or "clip this chat". It saves a summary, not a word-for-word copy: what the chat was about, decisions, answers worth keeping, open questions, tags, and a link back to the chat.
- A new Chats List with one row for each saved chat. The first saved chat asks once where it lives: Notion, Google Drive (a Sheet), or a local folder.
- The `collection` skill works in Claude: open or refresh the Chats List and the Clip List. A refresh adds past Gleaner chats to the matching list and fills in missing chat links.

**Constraints:**

- Build after the Jot brief, and reuse the shared saving and list rules it adds.
- Keep the list under `skills.gleaner.chats_list`, beside `clip_list`. The lists never share a file, sheet or database.
- Saved chats get their own chat tag line, `Gleaner chat`, so a refresh can tell them from web clips.
- A saved chat never includes passwords, keys or other secrets that appear in it.
- Chat links come only from Claude's past-chat search, never built from an ID. The current chat may not be searchable yet, so its link can stay empty until the next refresh. With search off, or inside a Project, coverage is limited and the reply says so.
- A refresh never deletes, reorders or rewrites the person's own rows and notes.
- ChatGPT Pages and collections, web clips and YouTube saves stay as they are.
- Not included: saving an older chat from inside a different one, and full transcripts.
- Assumed: the name `clip-chat`.
- Assumed: the summary goes to the person's usual save location. With none set, it stays in the chat and the list row links to it.

**Developer handoff:**

Before merging:

- [ ] Save one real chat by voice, and check that the summary keeps what matters.
- [ ] Try one save and one refresh with a real Notion list and a real Google Sheet.

**Acceptance criteria:**

- [ ] "Save this chat" on a sample chat with a decision, an open question and a fake API key saves the first two and leaves out the key.
- [ ] Saving that sample chat a second time updates its one entry in the Chats List.
- [ ] Refreshing both sample lists twice from the same saved search results adds each chat once, with its link, and leaves manual rows unchanged.
- [ ] Saved chats and web clips each land only in their own list, and a chat that only mentions Gleaner lands in neither.
- [ ] With chat search unavailable, the row is saved with no link and the reply says so.
- [ ] `npm run validate` and `npm test` pass with `clip-chat` included and the ChatGPT tests unchanged.

**Verification:** With a local folder for both lists, say "save this chat" in a session with a real decision in it, refresh from saved search results, then open the Chats List. It shows one row with the summary and chat link, and refreshing again changes nothing.

**Delivery:** One pull request to `shawn-sandy/gleaner`, labeled `release:minor`, with the sample runs as evidence. Live Notion, Google and voice results are reported as the developer's, not the agent's.

**Approval:** Approved 2026-12-28.
