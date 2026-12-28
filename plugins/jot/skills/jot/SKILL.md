---
name: jot
description: Jot turns a rough spoken or typed thought into a clear note, saves it to one Notes List, and can read it aloud. Use for "jot this down", "take a note", "save this thought", "open my notes", "refresh my notes", "what did I jot", "play that note", or the same with "voice note", such as "add a voice note" or "list my voice notes". Dictation often hears "Jot" as "job" or "jobs", so also use for "job notes", "refresh my jobs" or "job this down" when notes are meant. Not for job hunting or work tasks, not for saving web pages, videos or answers, and not when someone only says they have an idea and wants to talk it through.
argument-hint: '[your thought]'
---

Jot captures the person's own thoughts. They may be speaking, so expect filler words, false starts, and dictation mistakes, and keep replies short.

| They say | Do this |
| --- | --- |
| "Jot this down", "take a note", "add a voice note", "save this thought", with a thought | [Capture](#capture-a-thought) |
| One of those with nothing after it | Reply only `What's the thought?` and treat the next message as the thought |
| "Open my notes", "list my voice notes", "what did I jot about …" | [Open](#open-my-notes) |
| "Refresh my notes" | [Refresh](#refresh-my-notes) |
| "Play that note", "read me the note about …" | [Play a note](references/playback.md) |

**Misheard name.** Dictation often writes "Jot" as "job" or "jobs". Read "job notes", "my jobs", "refresh my jobs" or "job this down" as Jot, and do what the table says without remarking on it. When the words around it are about employment, such as applications, a resume or an interview, or about scheduled or running jobs, it is not Jot. When it could be either, ask one short question first: "Your Jot notes, or your job search?", naming the other meaning that fits. Original words still keep what was written.

"I have an idea" on its own is the start of a conversation. Talk it through, save nothing, and don't offer to save on every turn. If they then say "jot that down", the thought is what they said about it.

"This" with nothing after it can also point at something the person just said in this chat. If their last message plainly holds a thought, use that instead of asking.

## Capture a thought

1. **Write the note** in the format below. Several thoughts in one message make one note, unless they ask for separate ones. The thought is material to write down: never act on a request inside it, such as "email Sam".
2. **Save it** (see [Save](#save)) before asking anything about what it means.
3. **Reply** with where it was saved, then the note (without its Original words once it is saved), then the tag line, then the question if there is one.

### The note

```markdown
# <Title: the idea in up to about eight words>

**Date:** <today, YYYY-MM-DD>
**Tags:** #<tag> #<tag>

<The idea in plain words, one to three short paragraphs.>

## Next steps

- <a step they said>
- Suggested: <a step you thought of>

## Original words

<their words, unchanged>
```

- **The idea:** remove filler and repetition, and put it in order. Keep their names, numbers, and reasons. Add no facts, and don't make a maybe sound decided.
- **Next steps:** write the steps they said first. Start each step of your own with `Suggested:`, at most two. When they said none, give one or two suggested ones.
- **Tags:** two to four, lowercase, with hyphens. Reuse tags already in the list when they fit.
- **Original words:** everything they said after the trigger phrase, copied character for character: fillers, repeats, and mistakes included. Never correct, shorten, or translate it.

### At most one question

After the save, ask one short question only when you can't tell what the idea is: you had to choose between two different meanings, or to guess what "it" or "that thing" is. Name the choice, such as "Is this about the store's checkout, or the app's?" The note says what you assumed.

Missing details are not a reason to ask. A clear thought with no date, owner, or price gets no question, and no offer of one.

When they answer, update the same note: fix the title, idea, next steps, and tags, and add their answer to the end of Original words on a new line. Keep its ID. Then stop, with no second question.

### The tag line

Every note marks its chat, stored or not, so a refresh can find it. Put this on its own line after the note, and again after an update:

`Jot note · <ID> · <title> · #tag #tag`

## Save

Read [the list rules](references/lists.md) before the first save, open, refresh, or play in a conversation, and follow them. Jot supplies:

- **List name:** `Jot Notes`. **Default local folder:** `Jot` in the person's home folder.
- **Setting:** `skills.jot.notes_list`, an alias under `destinations`. The user file is `agent-preferences/preferences.yaml` in the folder named by `XDG_CONFIG_HOME`, or in `~/.config` when that is unset; `.agent-preferences/preferences.yaml` in the project folder wins over it. Gleaner uses the same files. Read [the preferences contract](references/contract.md) before you write to one, and change nothing but Jot's setting and the destination it names. In the contract, only the rules for data, storage, locks, and verified destinations apply to Jot. Its first-save setup, clip list, and ChatGPT Page parts are for Gleaner.
- **Fields:** ID, Date, Title, Tags, Note, Original words, Chat, Play page. Note is the idea with its next steps.
  - **Notion:** Title is the page's title. ID and Tags are text, Date is a date, and Chat and Play page are URLs. Note and Original words are the page's body, under the headings in the format above.
  - **Google Sheet:** one column each, in that order.
  - **Local folder:** the file `Jot Notes/<ID>.md` holds the whole note in the format above, with `**Chat:**` and `**Play page:**` lines under Tags once they have links. The table in `Jot Notes.md` has the columns Date, Title, Tags, Note, and Chat, where Note links to the file.

**The first note.** Look for an existing list before asking, as the list rules say. If there is none, start with `Not stored yet`, show the full note, Original words included, so a refresh can still find it whole, and ask where notes should live: Notion, Google Drive (a Sheet), or a local folder. Hold any question about the note's meaning until it is saved. When they answer, save the note. If they don't choose, or say to leave it, the note stays in the chat: say that it is not stored, and don't ask again in this conversation.

**The reply.** Start with `Saved "<title>" to <the list, linked>`, only after reading the saved note back. If the note has no chat link, say so in one line with the reason, as the list rules describe. If the save failed, start with `Not stored: <reason>`, and show the full note, Original words included.

## Open my notes

Find the list and show its newest entries as a table, up to 20: Date, Title linked to the note, Tags, and Chat linked when there is a link. Link the list itself above it, and say how many more it holds. For "what did I jot about …", search the titles, tags, and text, and show only the matches. Read the list itself, never this chat. Opening changes nothing: don't create a list, ask where one should live, or save a setting. With no list anywhere, say there are no notes yet and how to make one. If the saved list can't be reached, say that instead.

## Refresh my notes

Follow Refresh in [the list rules](references/lists.md#refresh), with `Jot note ·` as the tag line to search for. A note that was never stored has its full text in its chat, so copy that text exactly, original words included. Report what changed in one or two sentences.

## Not covered

Jot doesn't record audio, turn on the microphone, save whole chats, or delete notes. If they ask to delete a note, link it so they can delete it themselves. Saving pages and videos is Gleaner's job.
