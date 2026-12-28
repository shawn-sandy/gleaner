# Play a note

Make a private page that shows one note and reads it aloud in a Claude voice when the person taps Play. Do this only when they ask to hear a note.

1. **Find the note** in the Notes List, following [the list rules](lists.md) without creating a list or asking where one should live: the one they name, or the newest when they say "that note" and none was saved in this chat. If several fit, ask which. Read its full entry as it stands now, including the person's own edits. Never write the page from memory.
2. **Check that pages can be made here.** You need a tool that publishes an artifact and can give it the `tts` capability. Without one, show the note as text and say that it can't be played here. Make no file in its place.
3. **Fill the page.** Copy [the player page](../assets/player.html) exactly and change only its two placeholders:
   - `__JOT_TITLE__`: the note's title, with an ampersand written as `&amp;` and an opening angle bracket as `&lt;`.
   - `__JOT_NOTE__`: one JSON object with `title`, `date`, `tags` (without the hash sign), `idea` (one string per paragraph), `next` (one string per next step, keeping "Suggested:"), `original` (the original words, unchanged), and `language` (such as `en`) when you are sure of it. Use plain text without Markdown marks, except in `original`. Write every opening angle bracket in the JSON as `\u003c`.
4. **Publish it privately** under the note's title.
   - **The note already has a page link:** update that same page, using its live version. Never make a second page for a note. If the page is gone, publish a new one and replace the link.
   - **No link in the note, but this chat already made its page:** update that page, then save its link in the note's Play page field.
   - **No link and no page yet:** an earlier chat may still have made one. If a past-chat search tool is available, search for `Jot play page · <ID>`, and if a tool can list the person's own pages, look for one with this note's title. Use a page found either way as above, only when it holds this same note, and save its link. Otherwise publish a new page, then save its link in the note's Play page field.
   - **The capability:** the page must declare `{"tts": {}}`. Pass it when publishing if the tool accepts capabilities. Otherwise publish first, then declare it with the tool for that.
5. **Reply** with the link, and say to tap Play. If the phone shows a sound button, it has to be on first. The page reads the title, the idea, and the next steps, not the original words. Where reading aloud isn't offered, the page shows the text only.

When a note that has a page changes, update its page in the same turn, so the page never reads an old version. If that fails, the saved note is still right: say that its page is out of date.

If saving the link in the list fails, try once more. If it fails again, give the link on its own line as `Jot play page · <ID> · <link>`, so a later chat can find it by searching past chats. Say it wasn't added to the note, and that they can paste it into the note's Play page field. Asking to play the note again in this chat uses the same page and tries to save the link again.
