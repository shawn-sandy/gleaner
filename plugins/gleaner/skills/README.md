# Gleaner skills

Gleaner ships seven skills. In ChatGPT, type `@` and select Gleaner from the plugin picker, then describe the task (for example, `@gleaner save this page`). The mention selects the plugin; Gleaner chooses the appropriate skill from the request. In Claude Code, invoke supported skills with `/gleaner:<skill>` or ask in plain language. Collection, Rename and Sites work only in ChatGPT.

| Skill | ChatGPT example | Claude Code command | Use it for |
| --- | --- | --- | --- |
| [glean](glean/SKILL.md) | `@gleaner save this page` | `/gleaner:glean` | Web pages, parts of pages, Claude's answers about them, and finding saved clips |
| [preferences](preferences/SKILL.md) | `@gleaner set up my save preferences` | `/gleaner:preferences` | Shared destinations, formats, setup, show, update, reset, and sync |
| [youtube](youtube/SKILL.md) | `@gleaner save this video` | `/gleaner:youtube` | YouTube videos and moments from them |
| [follow-up](follow-up/SKILL.md) | `@gleaner suggest follow-ups for this clip` | `/gleaner:follow-up` | Three suggested next steps for a saved clip, saved into it |
| [collection](collection/SKILL.md) | `@gleaner open my Gleaner collection` | Not supported (ChatGPT only) | Open, create, or refresh a native ChatGPT collection of clip Pages and Gleaner conversations |
| [rename](rename/SKILL.md) | `@gleaner suggest chat title` | Not supported (ChatGPT only) | Suggest or explicitly rename verified conversations in ChatGPT only; Claude reports unsupported |
| [sites](sites/SKILL.md) | `@gleaner create my library website` | Not supported (ChatGPT only) | Create, open or refresh a private library in ChatGPT Sites and check or upgrade supported sites |

The youtube skill handles only what's different about video: reading the video's transcript or description and its channel, and writing a summary with timestamped key moments. Everything else (notes, parts, destinations, categories, saving, and search) comes from glean. A video clip lands in the same folder, with the same categories and tags, as a page clip, and "what did I save about X?" finds both.

For installation and the full feature guide, see the [main README](../../../README.md).

## Upgrading to 2.0.0

The `clip` skill is now named `glean`. Use `/gleaner:glean` wherever you previously used `/gleaner:clip`, including saved prompts and shortcuts. The old command is no longer available; `/gleaner:youtube` is unchanged.

The rename does not change existing clips or plain-language requests such as "save this page" and "done." If you customize the skill, edit [glean/SKILL.md](glean/SKILL.md). See the [upgrade instructions](../../../README.md#upgrading-from-clip-to-glean) if the new command is not available after updating.

## preferences: shared save settings

Gleaner skips first-save setup for its built-in defaults: an editable Page in ChatGPT and chat delivery in Claude. Page creation requires no setup or test Page; creation and readback establish the save. It mentions preference setup once instead. Ask `@gleaner set up my save preferences` in ChatGPT or run `/gleaner:preferences setup` in Claude Code to choose a verified default destination, a format (left unset by default, so chat clips are Markdown in ChatGPT and HTML in Claude, and stored clips are Markdown where supported; `default_format` is written only if you pick `auto` or `markdown`), and optional Drive sync, or choose “just this save” to keep session settings. Existing environment defaults remain when setup is skipped. Both page and video saves use the same preferences.

```text
/gleaner:preferences setup
always save here
use markdown for this project
show my preferences
reset my project format override
sync my preferences
```

“Always” persists at user scope unless project/session scope is explicit; “save this here” stays temporary. Precedence is explicit request (`--to` before words), session, project, user, then environment defaults. With no format set, chat clips are Markdown in ChatGPT and HTML in Claude and Gleaner saves raw `markdown` wherever another destination supports it. `auto` preserves native output, such as Markdown chat files in ChatGPT, HTML chat files in Claude, or Google Docs in Drive; raw `markdown` supports the chat, local/Cowork, and capable Drive connectors, with a prompt for incompatible Notion/artifact saves.

Preferences use local user storage and optional project overrides. Drive sync runs only during invocations, keeps project overrides and metadata local, and asks about conflicts. Disconnected writes stay pending; cloud-only hosts can persist in Drive, otherwise settings are session-only. See [storage and sync details](../../../README.md#shared-preferences) and the [shared contract](preferences/references/contract.md).

## Before you start

- **A page Claude can see.** Use the Claude side panel in Chrome, or the Browser pane in Claude Code desktop (Cmd+Shift+B on Mac, Ctrl+Shift+B on Windows). In ChatGPT, use connected Chrome tabs or the Work browser. Or skip browsing and put a URL in the request.
- **A destination.** Unconfigured ChatGPT saves use a private editable Page with full in-chat content and a verified Page link when required tools and access are available. Explicit/saved destinations and raw-file requests win. Missing required Page tools before a write allow explained Markdown chat/file fallback only for the built-in default; an explicit or retained Page requires an alternative choice. Claude keeps its HTML chat delivery. Other destinations need their connector or app; see [Choosing where clips go](../../../README.md#choosing-where-clips-go).

## glean: pages, parts, answers, and search

### Save a whole page

Open the page and ask:

```text
save this page
keep this article for later, good intro to view transitions
save https://example.com/article
```

Gleaner reads the page, skips navigation and ads, and saves a plain-language clip of up to ~400 words: a TL;DR, key points (or a numbered Steps section for a tutorial), notable details, and takeaways, plus a short explanation of how the main idea works when the TL;DR can't cover it. Technical terms are explained the first time they appear. Anything you add after the request ("good intro to view transitions") is saved as the clip's note.

### Collect parts, then save once

Highlight text and say "add this", or describe the part and let Gleaner find it. Parts can come from several tabs and sites. In ChatGPT, where highlights usually can't be read, describe the part or paste it.

```text
grab the part about animation lengths, for the motion post
and this table too
what have I got so far?
drop the second one
done
```

Each part is confirmed with its first few words. Nothing is saved until you say "done" (or "save them", "wrap it up"); then all the parts go into one clip. Parts live only in the conversation, so save before you close it.

Once a page has a clip from this session, more saves and parts from that page go into that clip, which is saved again right away, instead of starting a new doc. Say "as a new clip" to keep one separate.

### Save an answer

Ask Claude about the page, such as a clarification or a list of steps, then save the answer:

```text
how do I rotate an API key in these docs?
save that
explain the auth flow and save it
```

"Save that" right after an answer saves the answer and says so; say "save the page" if you meant the whole page. While you're collecting parts, an answer is added as the next part instead. Answers are kept as given, headed by your question, with anything that didn't come from the page marked "(not from the page)". See [Saving answers](../../../README.md#saving-answers).

### Choose where it goes

Name the destination in words, or add `--to` (short form `-t`) for that one save:

```text
save this page to Notion
save this page as an artifact
done --to ./notes
/gleaner:glean --to drive:"Design Inspiration"
```

A flag beats words, and words beat the default. Every flag value is listed under [The `--to` flag](../../../README.md#the---to-flag).

### Set the category and tags

Gleaner picks one category and 3 to 6 tags on its own. Override either in the request:

```text
file this under design
tag it motion and css
```

### Find what you saved

```text
what did I save about Cowork?
show my #prompting clips
clips from this week
which chat did I save that in?
make me an index sheet
```

You get a table, newest first, with a link to each clip. Every save tags its chat with a plain `Gleaner clip` line, so where your host can search past conversations, a search can also point you to the chat a clip was kept in, marked "(chat)". "Make me an index sheet" creates a Google Sheet snapshot that doesn't update itself; ask for a new one when you need it.

## youtube: videos and moments

### Save a whole video

Open the video (a watch page, a Short, or a live replay), or pass its link:

```text
save this video
clip this talk, for the motion post
save https://youtu.be/<video-id> --to notion
```

Gleaner reads the video's transcript from YouTube's own **Show transcript** panel when the browser allows it, and its description, and saves the same plain-language clip as for a page, with **key moments** from the transcript, or the video's chapters without one, that each link to the second they start, in place of key points. A **Channel** line names and links the channel, and a **Video** line records the publish date, length, and what the summary was written from. A **Links** section keeps the description's useful links, such as docs and repos, and leaves out sponsor, social, subscribe, merch, and shortened links. Every link to a video is saved as its canonical watch URL, so saving it again from a different link is still caught as a duplicate.

### Collect moments

With a transcript (see [Transcripts and missing descriptions](#transcripts-and-missing-descriptions)), pick parts by time, by topic, or by where you are in the video:

```text
keep 3:10 to 5:40
grab the part about generics
add this part
done
```

"Add this part" takes the chapter you're watching, or the last minute or so if the video has no chapters.

### Transcripts and missing descriptions

In your own Chrome (the Chrome side panel or Claude in Chrome), Gleaner opens the video's **Show transcript** panel and reads it. YouTube sends the panel empty to the Claude Code Browser pane, even signed in, so Claude Code reads the transcript through Claude in Chrome when it's connected, or else through the Playwright browser tools if the session has them; otherwise a clip is written from the video's description and chapters unless you paste the transcript. If the video has no description and no transcript, Gleaner asks for a short description, which is optional; say "skip" to save it from the title alone.

A part can't be clipped without the transcript. If you ask for one anyway, Gleaner asks you to paste the transcript and offers a clip of the whole video instead.

To copy a transcript on YouTube, open **…more** under the video, then **Show transcript**. Paste it before saving, or after, to get a fuller summary: a clip saved this session is refreshed, and one from an earlier session gets an updated copy.

### Things to know

- **Transcripts:** Gleaner checks names and code terms against the title, description, and the video's keywords, since transcripts from auto-captions often mishear them. When the panel's transcript isn't in the video's language, Gleaner says which language the clip was written from.
- **Private, members-only, or age-restricted videos:** sign in to YouTube in the browser Gleaner is using. The Claude Code Browser pane has its own sign-ins, separate from Chrome.
- **ChatGPT without a JavaScript tool** (connected Chrome tabs, or a Work browser without one): Gleaner uses a transcript when the video's tab shows one. Where it would ask you to paste one, it first asks you to open **Show transcript** in the video's tab, unless a Work browser that can click opens it itself; otherwise paste it (see [Transcripts and missing descriptions](#transcripts-and-missing-descriptions)). It also can't read where you are in the video, so give "add this part" a time range or topic instead.

## follow-up: what to do next with a clip

Ask right after a save, or point at any saved clip by link, path, or topic:

```text
what should I follow up on?
suggest follow-ups for my view transitions clip
/gleaner:follow-up ./browser-research/design-engineering/2026-10-18-motion-timing.md
```

Gleaner reads the clip's link, TL;DR, note, content, and the links inside it, then suggests three follow-ups, each tied to something in the clip, such as reading a linked page, moving the post your note mentions forward, or comparing it with clips that share its tags. Pick one, or say what you'd rather do. When the clip has no note, takeaways, or links to work from, Gleaner asks what you want instead of guessing. If your session lists a skill that turns a video or page into something, such as youtube-to-blog, one follow-up may hand the clip to it; Gleaner never suggests a skill your session doesn't list. The follow-ups are saved after the clip's takeaways, under a dated Follow-ups heading. A clip from an earlier session is never edited: you get an updated copy that links to the original. Nothing else is saved unless you ask.

## rename: ChatGPT conversation titles

Gleaner 2.15.16 introduced one descriptive title suggestion after the first completed clip in an eligible new Gleaner-only ChatGPT conversation. It can automatically rename only with verified current-chat identity, system-generated title provenance, and a native conditional title write. Otherwise it returns a suggestion, without claiming that the title changed. Subsequent saves, clip edits, and follow-ups do not repeat the suggestion; existing manual titles are preserved. Video saves follow the same first-save rule, including link-only clips when authorized.

The separate Rename skill in 2.15.17 is for explicit title work, never for automatic clip naming or clip storage. Use these examples in ChatGPT with Gleaner enabled:

```text
@gleaner suggest chat title
@gleaner rename this chat
@gleaner rename this chat to "Gleaner — Web Accessibility — W3C Fundamentals"
@gleaner rename my Gleaner chats in this project
```

For a title suggestion, no write occurs. For any rename, Gleaner verifies the conversation identity and actual current title, shows the old and proposed title and the conversation link, and waits for explicit confirmation. If it cannot identify the current conversation, provide its exact ChatGPT conversation URL. For example:

```text
Preview renaming this exact ChatGPT conversation: <conversation URL>.
Proposed title: Gleaner — Web Accessibility — W3C Fundamentals.
Do not apply yet.
```

After checking the preview, confirm the exact row you want changed, or cancel:

```text
Confirm only the verified conversation at <conversation URL> from
<current title> to Gleaner — Web Accessibility — W3C Fundamentals.
Cancel the proposed rename.
```

For batch requests, limit the scope to a project or named conversation links. Gleaner verifies actual clip activity rather than relying on title prefixes, preserves manual and unknown-origin titles unless individually selected and approved, and reports skipped or uncertain candidates. Confirm only the rows you want changed. If a preview becomes stale because the title or target changed, Gleaner skips the change and requests a fresh preview and approval.

Explicit renames require an authorized browser tool. The agent verifies the chat and current title, applies the confirmed title through ChatGPT's visible Rename menu, and independently reads the title back in the browser. If browser access or the Rename menu is unavailable, it gives manual Rename instructions. After verifying the rename, Gleaner refreshes the **Original chat** link label on matching private clip Pages and reports the rename and sync outcomes.

This feature is ChatGPT-only. In Claude Code, Claude web, or Cowork, the `/gleaner:rename` skill reports that ChatGPT renaming is unsupported; it does not rename Claude sessions or files.

## More help

- [What a clip looks like](../../../README.md#what-a-clip-looks-like): the page, part, and video clip formats.
- [Phrase cheat sheet](../../../README.md#phrase-cheat-sheet): more ways to ask.
- [Troubleshooting](../../../README.md#troubleshooting): common problems and fixes.
- [Customizing](../../../README.md#customizing): changing the default folder, categories, and summary length.

## Automatic bookmark previews

All existing save commands show the full clip in the conversation after saving, wherever it was stored, including `@gleaner save <URL>` in ChatGPT and `/gleaner:glean <URL>` in Claude Code. Both use one bookmark model for metadata, summary, HTML, and the conversation copy. The stored format and configured destination remain independent of presentation. Say "short preview" for a compact layout, or "no preview" for just the outcome, for one request without changing storage preferences. With nothing saved or attached, the clip is shown anyway, since it's the only copy.

See [the cross-platform examples](../../../docs/bookmark-previews.md) for the same bookmark in ChatGPT and Claude Code, HTML companion behavior, and offline versus live testing limits.

## Editable Pages in ChatGPT

ChatGPT defaults to a private editable Page when no explicit, retained, session, project, or user destination and no raw-file request wins. Preserve the full in-chat clip and follow-up output alongside a verified Page link; honor explicit short-response or Page-only requests. Missing required tools before any write allow Markdown chat/file fallback only for the built-in default, with a truthful explanation. Refusals and uncertain writes require recovery, never silent redirection. Exports read current Page content, including manual edits, and are not automatically synchronized. Pages are not a schema-1 provider or traditional chat Canvas. Claude workflows remain unchanged.

## Sites private library

Use ChatGPT with the Gleaner plugin, Sites, private Pages, and a workspace that can run the bundled builder. Start with `@gleaner create my library website`. If offered additional clip sources, choose the folders or databases to include, or say “Pages only”. Your original clips stay in place. No additional sources are read without permission.

- `@gleaner open my library website` returns the verified site link without refreshing.
- `@gleaner add my Browser Research Drive folder to my library website` adds the approved folder after verifying its identity.
- `@gleaner refresh my library` updates clips and collections once without upgrading the template.
- `@gleaner check for site updates` compares the deployed template with your installed plugin without changing the site.
- `@gleaner upgrade my site` checks compatibility, then upgrades the same site. Repeating it skips deployment when current.
- `@gleaner roll back my site upgrade` restores the previous supported template and keeps later clip refreshes.
- `@gleaner refresh my library website daily at 8 AM America/New_York` requests an optional daily refresh where scheduling is available.
- `@gleaner open my Gleaner collection` still opens the private Page collection.

The private site holds selected clip metadata and links. Source access is checked on refresh. If you revoke access, refresh and verify removal. Use the footer to choose System, Light or Dark. Favorites and display settings belong to this browser. Installation depends on your browser and device.

Updates support the stock private library and the existing Gleaner public worker with owner-only chats (2.15.23-r2.1). Unknown versions or custom files stop the update. Keep using the same address and browser to retain favorites and display settings. Checking a site does not install a new plugin version.
