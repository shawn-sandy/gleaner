# Jot

Say a rough thought to Claude and get a clear note back. Jot writes a title, the idea in plain words, next steps, and tags, and keeps your original words underneath. Every note goes to one Notes List, where you can find it later and hear it read aloud.

Jot is separate from Gleaner: install either one, or both. Gleaner saves web pages and videos. Jot saves your own thoughts.

## Install

In the Claude app, open **Customize → Plugins**, choose **Add → Add marketplace**, enter `shawn-sandy/gleaner`, and install **Jot**.

In Claude Code, run these in your shell:

```bash
claude plugin marketplace add shawn-sandy/gleaner
claude plugin install jot@gleaner --scope user
```

## Use it

| Say | What happens |
| --- | --- |
| "Jot this down: …", "take a note", "add a voice note", "save this thought" | Saves one note. If the thought is unclear, Jot saves it first, then asks one question and updates the note. |
| "Jot this down" and nothing else | Jot asks "What's the thought?" and saves your next message. |
| "Open my notes", "list my voice notes" | Shows your newest notes, with links. |
| "Refresh my notes" | Adds notes that are missing from the list, and links to the chats they came from. |
| "Play that note" | Makes a private page that reads the note aloud when you tap Play. |

"I have an idea" on its own saves nothing, so you can talk an idea through first.

When you speak, dictation can hear "Jot" as "job". Say "voice note" instead: "add a voice note", "list my voice notes", "read my voice note".

## Start by voice

Claude's own microphone does the listening. Jot only receives the text, so speaking and typing work the same way, and Jot cannot turn on the microphone for you.

- **Android:** add Claude's widget to your home screen. Tap its microphone button to start a new chat with dictation, then say "jot this down" and your thought.
- **iPhone:** add Claude's widget to your home screen and tap its microphone button, then speak in the same way.
- **Computer:** open a chat, start dictation from the message box or your computer's own dictation, then speak in the same way.

## Where notes are kept

Your first note asks where the list should live. It is called `Jot Notes`.

- **Notion:** a database with one page per note. Needs the Notion connector.
- **Google Drive:** a Google Sheet with one row per note, full text included. Needs the Google Drive and Google Sheets connectors.
- **Local folder:** a `Jot Notes.md` table and one file per note. Needs a session that can write files, such as Claude Code or Cowork.

If you don't choose, or a save fails, the note stays in the chat and Jot says it was not stored. Jot never deletes or reorders your notes, and a refresh leaves rows you made yourself alone.

**Chat links** come from Claude's search of past chats, so that has to be turned on. A new chat often can't be found right away: say "refresh my notes" later to add its link. If you edited the note's original words, Jot asks before adding it. Inside a Project, search covers only that Project's chats.

**Reading aloud** uses Claude's voices on a private page. Where Claude doesn't offer that, the page shows the note as text.

## Privacy

Jot has no server and collects nothing. Notes go only to the list you choose and, when you ask to hear one, to a private page in your Claude account. The location is saved in the same preferences file Gleaner uses, on your computer. Nothing here needs Node.js or npm.

## Changelog

**0.1.2** (2026-12-28)

- Say "add a voice note", "list my voice notes" or "read my voice note", which dictation hears more reliably than "Jot".

**0.1.1** (2026-12-28)
- A refresh no longer gives a note the chat link of a deleted note that had the same ID.
- Playing a note finds the page an earlier chat made when saving its link failed, where Claude can search past chats.

**0.1.0** (2026-12-28)

- Save a spoken or typed thought as a clear note with next steps, tags, and your original words.
- Keep every note in one Notes List in Notion, Google Drive, or a local folder, with a link to its chat.
- Open and refresh your notes, and play a note aloud from a private page.
