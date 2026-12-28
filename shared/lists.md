# Shared list rules

How a skill keeps a list of saved entries in Notion, a Google Sheet, or a local folder. The skill that uses these rules supplies the list's name, its fields, its preference setting, and its chat tag line. The list belongs to the person: add to it, and never tidy it.

## Identity

- Every entry has an **ID**: `<yyyy-mm-dd>-<short-kebab-title>`, at most about 60 characters, lowercase letters, digits, and hyphens only. Before adding an entry, look for that ID in the list; if a different entry has it, add `-2`, then `-3`.
- An ID never changes, even when the title does. It is how an update or a refresh finds the entry, so match on the ID, never on the title or the row's position.
- An entry without an ID was made by the person. Leave it exactly as it is, and count it only when showing the list.

## Find the list

Stop at the first step that gives one list, and reuse that answer for the rest of the conversation.

1. **Saved setting.** Resolve the skill's setting from the preferences files, and open the list it names. If the place can be reached but holds no list with this name yet, create the list there without asking. If it can't be reached, or the setting names a list that is gone, that is a failed save (below), not a reason to pick another list.
2. **By name, before asking.** With no setting, look for a list with exactly this name in every place you can reach: a Notion database, a Google Sheet that is not in the trash, and `<List name>.md` in the session's working folder or its direct subfolders, or in the default local folder the skill names. Read every result page. One match is the list: use it and say so in a few words, without asking. Ask which one only when several match.
3. **Ask once.** With no match, ask where the list should live: Notion, Google Drive (a Sheet), or a local folder. Say which of them can't be reached here. A choice covers creating the list there; for Notion, also ask which page should hold it unless the person said, and for Drive use a folder they name or the top of their Drive.

After step 2 or 3, save the location as the skill's setting when this host can write the preferences file, following the preferences contract. If it can't, or the write fails, carry on: the next session finds the list by its name. Never report a setting as saved when it was not.

## The three kinds of list

**Notion.** A database with the list's name, used for nothing else. Each entry is a page in it: short fields are properties, and the full text is the page's body. Create the ID as a text property and links as URL properties. If the database lacks a property the skill needs, add it; never rename or delete one the person has.

**Google Sheet.** A Sheet with the list's name, one header row, and one row per entry with the full text in its cells. Create it by uploading a CSV that holds only the header row (`contentMimeType: text/csv`), so Drive converts it to a Sheet. Find each column by its header, since the person may have moved or added some. Append with the Google Sheets connector's append tool, and change single cells with its update tool, after rereading the ID column to find the row. Never rewrite, re-upload, sort, or replace the Sheet. Start any cell that begins with an equals sign, plus, minus, or at sign with an apostrophe, so it stays text. A cell holds at most 50,000 characters: treat a longer text as a failed save rather than cutting it.

**Local folder** (a Cowork project's folder too). `<List name>.md` in the chosen folder holds a heading, a blank line, and one Markdown table with a row per entry. The full text of each entry is its own file, `<List name>/<ID>.md` beside it, and the row links to that file, which is also where the row's ID is found. Write the entry's file first, then append its row. Never overwrite a file that belongs to another entry. In table cells, keep the text on one line and put a backslash before a pipe character or other Markdown symbol. In a link's address, percent-encode spaces as %20, parentheses as %28 and %29, and a pipe as %7C.

## Add and update

- **Add:** write the whole entry in one go, then read it back and check that the full text is there. Only then say it was saved, with the link or path the save returned.
- **Update:** find the entry by its ID, read it as it stands now, and change only the parts that are new. Keep anything the person edited. An update never adds a second entry.
- **Unclear result:** after a timeout or an error, look for the ID before trying again, so a retry can't make a duplicate.
- **Failed save:** if the list can't be reached, a call is refused, or the check does not find the text, show the full entry in the chat and say it was not stored and why. Don't switch to another place on your own. Never say it was saved.

## Chat links

- A chat link comes only from a link that a past-chat search tool returned (Claude's chat search, or a host's session search that returns links). Never build one from an ID, a title, or a pattern, and never use the address of a scratch file.
- The current chat is often not searchable yet. When you save an entry and a past-chat search tool is available, search once for the entry's ID. Take a link only from a result that holds the words just saved: another result with that ID may be the chat of a deleted entry. If no result does, leave the link empty.
- With an empty link, say so in one line with the reason: the search is off or not offered here, or this chat can't be found yet and a refresh can check for the link later, asking first if the entry has been edited since.

## Refresh

A refresh adds what is missing and fills empty links. It never deletes, reorders, renames, or rewrites a row, and never touches an entry the person made.

1. **Read the list.** Take every entry's ID and chat link, across all result pages.
2. **Search past chats** for the skill's chat tag line, reading every result page. A hit counts only when it holds a real tag line with an ID; the same words in ordinary text do not count. Lines with the same ID in one chat are one entry: use the latest line.
3. **Compare by ID.** Take the hits one at a time, counting entries just added.
   - Its chat says the entry was saved: that ID was free when it was saved, so match by ID alone, even if the person has edited the words since.
   - Any other hit may share its ID with a different entry, because it was written while the list couldn't be reached, and an earlier refresh may have added it under a numbered ID, such as one ending in `-2`. Check it against the entry with its ID and every entry with that ID plus a number. Skip a numbered entry whose own ID also has a tag line in this chat: that is another note. It is the same entry when the chat link or the own words match, or when its text can't be read. If it matches none of them, treat it as not in the list, with the next free number on its ID.

   Then act on the result:
   - In the list with a chat link: change nothing.
   - In the list with an empty chat link: fill in that one field, but only when this chat is where the entry came from, shown by its own words matching the entry's, even if its chat says the entry was saved. If they differ or can't be read, leave the field empty and name the entry in the report: it may be a newer one that took a deleted entry's ID. Fill it if they say yes.
   - Not in the list, though its chat says it was saved, or the person said not to store it: they may have deleted it or never wanted it kept. Add nothing. Name it in the report, and add it only if they say yes.
   - Not in the list otherwise: copy the entry's full text from its chat and add it once, with the chat link. If the text can't be read, add the entry with its title, date, and link, and write `Text missing: open the chat to read it.` where the text belongs. Never rebuild the text from memory or from the tag line.
   - In the list with exactly that missing-text line: put the text in when it can be read now.
4. **Report** how many entries were added and how many links were filled, or that nothing changed. Say what the search could not cover: with past-chat search off or not offered, nothing could be checked; inside a Project it covers only that Project's chats; and outside one it leaves Project chats out.
