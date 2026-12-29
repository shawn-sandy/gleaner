---
name: youtube
description: Gleaner's YouTube video clipper. Use for requests to save a video, save this video, save video details, save full details, glean, clip, bookmark, or keep a YouTube video, Short, livestream, or timestamped moment. Trigger when a YouTube or youtu.be video URL is supplied with a save request, including Gleaner clips, save clip or @gleaner save with a URL, or when save this refers to an identified YouTube video tab; the request need not say YouTube or name this skill. Saves tagged summaries from the transcript or description with sourced timestamp links.
argument-hint: "[--to chat | drive | notion | artifact | local | <path>]"
allowed-tools: mcp__claude-in-chrome__tabs_context_mcp mcp__claude-in-chrome__get_page_text mcp__claude-in-chrome__find
---

# Gleaner for YouTube

Clip a YouTube video into a Gleaner clip: a summary written from the video's transcript, read from YouTube's own transcript panel where the browser allows it, or else from its description, with its channel, key moments that link to the second they happen, and the description's useful links. Where the panel can't be read, a transcript the user pastes gets the same fuller summary and lets them clip moments.

This skill covers only what's different about video. Everything else (understanding requests, notes, the `--to` flag, collecting parts, adding to a clip saved this session, shared preference setup and synchronization, destinations and formats, duplicate checks, categories and tags, file names, saving, confirming, and finding clips) follows Gleaner's glean skill (`gleaner:glean`, at `../glean/SKILL.md` relative to this skill's folder). Read it first and use it as written, with the changes below; skip its YouTube routing handoff and edge case, which point back here. Once this skill is loaded, continue here rather than routing back to yourself.

Before any video save, run glean step 2 including its shared preferences contract before duplicate detection. Reuse the resolved destination and format through saving; reading the video never overrides preferences.

After writing the video clip, fill glean's [shared bookmark model](../glean/references/bookmark.md) from those same details. Preserve the canonical Source, Channel, Video basis, chapters, description links, and any Key moments taken from a transcript in the full clip; the transcript itself is source material, not clip content. Put the description/title-only limitation in `limitations`, and leave unverified key points or practical value empty. Finish with glean steps 6 and 7 through the resolved delivery route, including its automatic conversation preview. Only when the resolved destination is This conversation, use host-specific chat-file delivery (Markdown in ChatGPT, HTML in Claude by default). A resolved Page uses native Page delivery with full in-chat output and a verified link; do not generate an unrequested file or export. No separate video renderer or extraction is needed.

**ChatGPT video edits:** after each addition or correction to a saved video clip, display the complete updated clip in the final reply under glean step 7, subject to the bookmark contract’s per-request short-preview, download-only, and no-preview exceptions. When attachments are unavailable and the conversation is the destination, show the full clip as the delivery itself. Reuse the current source material; a change summary and Markdown download alone do not complete the update. For a preview complaint, use the bookmark contract’s presentation recovery without saving again.

**ChatGPT Page delivery:** Delegate destination resolution to glean, including the built-in ChatGPT Page default and raw-file exceptions; do not add a video-specific resolver. Use [ChatGPT editable Pages](../glean/references/chatgpt-pages.md) for Page saves and guarded updates. Preserve full in-chat video output alongside the verified Page link, unless a short response or Page-only delivery was requested. Source, transcript, blocked-content, and chapter rules remain unchanged. Claude never uses this route.

## ChatGPT usage

Use this section only when the active host is ChatGPT, including mobile. It explains the request-to-save workflow; the existing video extraction rules and linked references remain authoritative. Do not infer tool access from the device, app, subscription, or an installed browser extension.

### Requests that use this skill

| Request | Action |
| --- | --- |
| `@gleaner save https://www.youtube.com/watch?v=<id>` | Load this skill and save a sourced video summary. |
| “Save this video” with a `youtu.be` or Shorts link | Resolve the video ID and use the same workflow as a watch URL. |
| “Save full details” with a YouTube video link | Keep supported tools, commands, steps, and links within the existing summary rules; do not claim to have watched or transcribed the video. |
| “Save this” while a YouTube video tab is identified | Use the identified video; ask which one if several tabs could match. |
| “Save the part from 3:10 to 5:40” | Use transcript lines for that range; without them, request the passage or offer the whole-video clip. |
| “Save link only” with a video link | Follow the explicit link-only route in the blocked-content reference without attempting a content summary. |
| “Add the tools used” or “add the commands” | Update the clearly identified clip from verified source material; ask for missing material rather than inventing details. |

A bare video URL without a save instruction does not itself request a save. Do not require a special slash command, the word “YouTube”, or an explicit `gleaner:youtube` invocation when the request and video URL already identify the task.

### Read the video with available tools

1. Load glean for shared preference resolution and duplicate handling, then continue this skill without another handoff. Read [ChatGPT unavailable-content handling](references/chatgpt-blocked-content.md) before selecting retrieval.
2. Discover the actual browser tools and follow their guidance. Honor the named browser or tab. Otherwise use the eligible Work browser, then matching connected Chrome tabs, as described in glean. A browser extension being installed does not establish an active connection.
3. Open a supplied URL only through a browser that supports navigation. Connected-tab tools read existing matching tabs; do not invent navigation, click, or JavaScript capabilities. With no eligible browser route, use the session’s web retrieval tool.
4. Read the title, channel, description, chapters, and any transcript returned. On Shorts, resolve the canonical watch URL for the same video ID before attempting regular-player transcript access when the browser supports it.
5. If the browser can click or run the supported script, open **Show transcript** and read the lines as described under “In ChatGPT”. With read-only connected tabs, follow “In ChatGPT” when requesting a transcript. If a usable description is available but no transcript was returned and the request does not require transcript lines, save from the description before offering transcript retrieval.
6. If a fetch fails, check for an eligible, untried browser before concluding that content is unavailable. Stop exhausted routes; do not bypass access controls or install caption downloaders.

### Content limits and mobile requests

A usable description supports a description-based summary even without a transcript. State its source basis and the missing-transcript limitation. Timestamp links must come from transcript lines or description chapters; never estimate them. A transcript without timestamps supports a summary but not invented timestamp links. “Full details” does not authorize filling gaps from assumptions.

On mobile, accept a shared YouTube URL and use whatever tools this session actually exposes. Opening the video in the YouTube app does not make its content readable here. After eligible routes fail, follow the blocked-content reference’s single choice between supplied content and an explicitly authorized link-only bookmark; do not create or change a clip while that choice is pending. If the page was successfully read but its description is empty, follow “No description” instead. A missing transcript alone is not a blocked-content failure.

When a description or transcript is pasted later, use it directly without fetching again merely to repeat retrieval. Label the basis accurately and preserve the existing clip if the supplied text cannot support the requested addition.

### Save and show the result

Resolve destinations through glean’s shared preferences. When no explicit, retained, session, project, or saved destination and no raw-file request wins, ChatGPT defaults to a private editable Page when Page tools are available. Follow [ChatGPT editable Pages](../glean/references/chatgpt-pages.md) for creation, verification, unavailable-tool fallback, and recovery; do not silently redirect an explicit Page request.

Save the complete source-grounded clip, including verified video metadata, tags, useful description links, sourced Key moments, and limitations. After a verified save, show the complete readable clip in chat alongside the returned Page link or actual delivery receipt, unless this request explicitly asks for a short response, Page-only delivery, or another supported preview exception. Do not report a successful save from an attempted write alone, or substitute a link-only receipt for the normal full preview.

**Required ChatGPT video completion gate:** A fetched transcript, a video card, or a “Saved” badge is not completion. Before emitting the final response for every completed video save or update (including transcript, description, link-only, parts, chat-only delivery, Page, external destination, and Fallback), reread glean step 7 in the same plugin's sibling `../glean/SKILL.md` and execute its tag and naming rules. Do not route to a different installed Gleaner version. Keep the response in this order:

1. State the actual storage or chat-only delivery outcome and source basis.
2. On its own plain-text line, outside the clip, emit exactly one `Gleaner clip · <Saved date> · <clip title> · <Category> · #tag #tag #tag · <Source URL>` tag using the final clip metadata and canonical watch URL. This is required even when the user opts out of a clip list or collection, and with an explicit short/no-preview request.
3. For an eligible first completed clip in a Gleaner-only conversation, apply glean's ChatGPT chat naming rule once. If guarded title management is unavailable, use the exact fallback label `Automatic chat renaming unavailable. Suggested conversation title: <proposed title>` outside the clip. If the title is protected, the write is rejected, or the outcome is uncertain, state that actual limitation instead; preserve the title and never retry. For subsequent clips or updates, omit the title suggestion and make no title write.
4. Display the full readable clip once with its source metadata, limitations, and timestamp links, subject to glean's current-request preview exceptions. Do not use a video card, a generic summary, or a status badge as a substitute for the required plain-text tag line or title outcome.

Check these elements before final delivery; if a completed save lacks a required tag or title outcome, supply the missing text in the same reply without resaving or repeating a naming attempt. A failed, uncertain, declined, or skipped save is not a completed clip and must not trigger a tag or title decision. This gate is ChatGPT-only and does not change Claude's delivery or extraction.

An explicit Markdown export uses the current clip and the host’s supported file-delivery route. Do not automatically produce HTML companions or claim that a Page or attachment will open in a particular mobile pane.

### Continue or correct a saved clip

For later requests such as “add a workflow list”, “include the commands”, or “correct the tool name”, identify the retained clip and use supported source material. When updating a retained Page clip from this session in place, read the current Page, preserve manual changes and existing notes, and update the same Page using guarded operations. For other cases, follow glean’s update and updated-copy rules. If several clips could match, ask which one.

After each verified edit, run the required ChatGPT video completion gate above, including the chat tag but no repeated title suggestion or rename, and show the complete updated clip under the same presentation rules. Do not refetch the video merely to change its presentation or move existing content to a Page. A failed content read must not erase an earlier sourced summary. For an older clip from another session, follow glean’s updated-copy policy rather than silently overwriting it.

## Get the video

1. **Find the video ID** in the URL the user gave or the tab they're on: `youtube.com/watch?v=<id>`, `youtu.be/<id>`, `youtube.com/shorts/<id>`, `youtube.com/live/<id>`, or `m.youtube.com`. The clip's **Source** is always `https://www.youtube.com/watch?v=<id>`, with `t=`, `list=`, `si=`, and tracking parameters dropped, so the duplicate check matches the same video saved from any link.

2. **Open it.** If the tab isn't already that video's `/watch` page (a Shorts page, a different video, or no tab), open the Source URL in the current browser (see "Where Gleaner runs" in the glean skill), adding back any `t=` from the user's link so the player starts where they meant. The scripts below need the regular player. For a URL given in a phone, web, or cloud chat whose browser is on the user's computer, read "No browser" first. In ChatGPT's browsers without a JavaScript tool, follow "In ChatGPT" below instead of this step and the next two.

3. **Read the video's details** by running this with the browser's JavaScript tool:

   ```js
   (() => {
     const p = document.getElementById('movie_player');
     const r = p?.getPlayerResponse?.();
     const v = r?.videoDetails;
     if (!v) return { error: 'no video player on this page' };
     const m = r.microformat?.playerMicroformatRenderer;
     return {
       id: v.videoId, title: v.title, channel: v.author,
       channelUrl: m?.ownerProfileUrl?.replace(/^http:/, 'https:') ?? `https://www.youtube.com/channel/${v.channelId}`,
       seconds: Number(v.lengthSeconds), published: m?.publishDate?.slice(0, 10),
       keywords: v.keywords ?? [], category: m?.category,
       description: v.shortDescription, position: Math.floor(p.getCurrentTime?.() ?? 0),
     };
   })()
   ```

   What comes back:
   - **`{ error }`:** there's no player yet (still loading, or not a video page). Wait a few seconds and run it again.
   - **Details whose `id` isn't the video's ID:** an ad or the previous video is still showing. Wait a few seconds and run it again.
   - **The video's details:** its title, channel name and channel page, length in seconds, publish date, the uploader's `keywords` (often empty), YouTube's `category` (such as `Science & Technology`), full description, and the playback position in seconds.

   If the details don't come back after three tries, fetch them as in "No browser", but say the browser couldn't read the video instead.

   `keywords` and `category` are hints that the video's content overrides. Take at most two tags from `keywords` for glean step 4, matching existing spellings, without going past its 3–6 tags. `category` is a hint for **Category** and **Type**, the way `schemaType` is for a page: `Science & Technology` with a coding title suggests Frontend Dev or AI & Agents, and `Education` with steps suggests a tutorial. Both also help check names in a transcript (see "Transcript").

4. **Read the transcript** in the user's own Chrome: the Chrome side panel or Claude in Chrome. YouTube opens its transcript panel in the built-in browser but sends it empty, signed in or not, so when the video is in the built-in browser and Claude in Chrome is also available, open the Source URL in a new Claude in Chrome tab and run the script there, closing that tab as in "Tabs Gleaner opens" in the glean skill. In Claude, when neither the side panel nor Claude in Chrome is available or connected, this session's Playwright browser tools (such as `mcp__playwright__*`) are the fallback, whether step 3 used the built-in browser or fetched: open the Source URL in a new tab with the tabs tool, so any page already open there stays as it is, and run the script with the evaluate tool as `() => <the script>`. Keep that tab open while reading a long transcript or collecting parts, then close only that tab with the tabs tool, at the times "Tabs Gleaner opens" gives. Use Playwright as it's configured, and never add a flag, setting, or script to hide that the browser is automated; a sign-in page or bot check there means no transcript. With none of these, skip this step. Skip it too in ChatGPT, which "In ChatGPT" covers, and when step 3 fell back to fetching, unless this Playwright fallback applies. Run this with the browser's JavaScript tool to open YouTube's "Show transcript" panel and read it. Opening the panel is reading the page the way a viewer does; it submits nothing and changes no setting. The script waits up to 30 seconds for an ad to finish first, because a panel opened during an ad stays empty:

   ```js
   (async () => {
     window.gleanerTranscript = null;
     const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
     const panel = () => document.querySelector('ytd-engagement-panel-section-list-renderer:is([target-id="engagement-panel-searchable-transcript"], [target-id="PAmodern_transcript_view"], :has(transcript-segment-view-model))[visibility="ENGAGEMENT_PANEL_VISIBILITY_EXPANDED"]');
     const segments = () => [...(panel()?.querySelectorAll('ytd-transcript-segment-renderer, transcript-segment-view-model') ?? [])];
     if (!panel()) {
       const ad = () => document.getElementById('movie_player')?.classList.contains('ad-showing');
       await sleep(1000);
       for (let i = 0; i < 60 && ad(); i++) await sleep(500);
       if (ad()) return { transcript: null, ad: true };
       document.querySelector('#description-inline-expander #expand')?.click();
       await sleep(300);
       document.querySelector('ytd-video-description-transcript-section-renderer button')?.click();
     }
     for (let i = 0; i < 20 && !segments().length; i++) await sleep(300);
     const lines = segments().map(segment => {
       const time = segment.querySelector('.segment-timestamp, .ytwTranscriptSegmentViewModelTimestamp')?.textContent?.trim() ?? '';
       const text = segment.querySelector('.segment-text, .ytAttributedStringHost')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
       return time && text ? `[${time}] ${text}` : '';
     }).filter(line => line);
     if (!lines.length) return { transcript: null, panel: panel() !== null };
     window.gleanerTranscript = lines.join('\n');
     return {
       language: panel().querySelector('ytd-transcript-footer-renderer')?.innerText.trim(),
       lines: lines.length, chars: window.gleanerTranscript.length,
       transcript: window.gleanerTranscript.slice(0, 40000),
     };
   })()
   ```

   What comes back:
   - **A `transcript`:** lines like `[3:10] …` (`[1:15:03] …` past an hour), in the panel's `language`. If `chars` is over 40000, read the rest in pieces with `window.gleanerTranscript.slice(40000, 80000)` and so on, before writing anything.
   - **`{ transcript: null, ad: true }`:** an ad is still playing, so the panel wasn't opened. Run the script again, up to three more times, then go on without a transcript.
   - **`{ transcript: null, panel: false }`:** the panel didn't open. If the browser's find tool shows a "Show transcript" button under the video, open the panel with the browser's own click tools, the way a viewer does ("…more", then "Show transcript"), and run the script again. With no such button, the video has no transcript: go on without one.
   - **`{ transcript: null, panel: true }`**, or no panel after the clicks: YouTube didn't send the transcript to this browser. The script has already waited a few seconds, so don't retry: go on without a transcript.

   The `language`, when the panel gives one, names the transcript it shows, such as `English (auto-generated)`. When it isn't the video's own language, say which language the clip was written from in the confirmation and in the bookmark's `limitations`.

   Never download captions or the video with command-line tools or libraries (such as yt-dlp or a transcript package): YouTube blocks or rate-limits them, and the panel and a pasted transcript are the only transcript sources.

5. **Check the description.** Its useful links become Links, and with no transcript it's the clip's main source, its chapters (see "Parts of a video") becoming Key moments. A description that is empty, or holds only links, hashtags, sponsor reads, and channel boilerplate (subscribe, socials, merch), says nothing about the video: follow "No description". Its useful links still go in Links.

### No description

Unless there's a transcript, ask one optional question before saving, such as `This video has no description. Add a short one if you like, or say "skip" to save it from the title alone.` When the description couldn't be read at all, as when a fetch or tab doesn't return it, say that instead of saying there is none. Then follow the reply:

- **A description:** use the user's words, lightly trimmed, as the description, with `your description` as the clip's source on its **Video:** line.
- **Any reply that gives none** ("skip", "no", "just save it"): save the clip from the title and channel alone, with `title only` as its source. Its TL;DR says only what the title does, and it has no Key moments, Notable details, or Takeaways.

### Transcript

A transcript read from the panel (step 4), or one the user pastes at any point (on YouTube: "…more" under the video, then "Show transcript", then copy), joins the description as a source, with `transcript panel` or `pasted transcript` as the clip's source on its **Video:** line. Its timestamped lines are what Key moments and parts are taken from. Transcripts are often auto-captions, which have no punctuation and often mishear names and jargon, so check product names, people, and code terms against the title, description, keywords, and category before they go in the clip. A transcript that arrives after the video was saved (pasted, or read from a tab where the user opened the panel) is a **Save page** for the video, as in the glean skill: it refreshes a clip saved this session, or offers an updated copy of one from an earlier session.

When a clip is saved without a transcript, say in the confirmation what it was written from (the description, your description, or the title), and that pasting the transcript gets a fuller summary; in ChatGPT, follow "In ChatGPT" for that paste request instead. If step 4 tried the panel, add that it didn't load in this browser. If step 4 was skipped because there was no Chrome to read it in (only the built-in browser, or no browser at all, as in "No browser"), or Playwright couldn't read it, end the confirmation with a line saying that saving the video again from its page in Chrome, with the Chrome side panel or Claude in Chrome, may get better results, since Chrome can read the video's transcript if it has one. Skip that line in ChatGPT.

A part (a time range, a topic, or "this part") needs transcript lines, so don't save one without a transcript: say the part can't be clipped without one, ask for it pasted, and offer a clip of the whole video instead.

Never summarize what you didn't read. A clip says only what its sources say: the description (or the user's description), its chapters, and a transcript. Write the TL;DR from what the description and any transcript say the video covers, and don't add claims they don't make. Without a transcript, there's no **How it works** section, and no **Key moments** section unless the description has chapters, and then the moments are the chapters.

### No browser

With no browser available, fetch the Source URL with WebFetch for the title, channel, and description, and use them as the script's details. Say the video's details were read without a browser.

The same goes for a URL given in a Claude phone or web chat, or a cloud session, that reaches a browser on the user's computer, as in "A URL from a phone or the web" in the glean skill: fetch first, skip steps 2 and 3, and skip step 4 unless its Playwright fallback applies. Use the browser for steps 2 to 4 only when the fetch doesn't return the title, or when the user asks for the transcript or a part (which needs transcript lines), and only if the browser hasn't already been tried for this video. When such a clip is saved without a transcript, Claude in Chrome is reachable, and the browser hasn't been tried for this video, end the confirmation with a line saying that asking for the transcript opens the video in Chrome on their computer and may ask them to approve a few browser steps, instead of the line about saving again from Chrome.

### In ChatGPT

In every ChatGPT session, with or without JavaScript, read the [blocked-content fallback](references/chatgpt-blocked-content.md) before choosing a retrieval method or repairing an existing link-only clip. Discover eligible browser tools first; a failed web fetch alone does not authorize the blocked-content question while an eligible browser remains untried. Its ask-before-saving rule applies only after eligible retrieval routes fail or are unavailable and access prevents reading either a usable description or transcript; it takes precedence over "No description" for that case only. Claude Code and other Claude surfaces do not use this reference.

ChatGPT's connected Chrome tabs have no JavaScript tool, and the Work browser has one only if this session shows it. Without one, the scripts and the playback position don't work. In place of steps 2 and 3:

- **Read the video's tab** as in the glean skill's "ChatGPT specifics". If no open tab shows the video, use an eligible Work browser to open the Source URL. Connected tabs cannot navigate; when only connected tabs are eligible and none shows the video, follow "No browser", fetching with the session's web tool. Apply the blocked-content reference's retrieval checks before asking if that fetch fails.
- **Use what the tab returns.** Take the title, channel, published date, length, and description from it, and leave out of the clip's header lines anything it doesn't show. If it also returns timestamped transcript lines, the transcript panel is open: use them as the transcript, with `transcript panel` as its source.
- **Parts** work by time range or topic, from transcript lines; with none, a part can't be clipped (see "Transcript"). "This part" or "this bit" can't use the playback position, so ask for a time range or topic instead, and never guess one.

**The transcript**, in place of step 4 in every ChatGPT browser. When the page returns no transcript lines, a Work browser whose session shows a click or JavaScript tool opens YouTube's transcript panel itself: run step 4's script, or click "…more" under the video, then "Show transcript", and read the page again. Opening the panel is reading the page, within glean's "only to read or open pages" rule. Connected tabs can't click, so wherever this skill would ask the user to paste a transcript (the confirmation of a clip saved without one, or a part), ask them first to click "…more", then "Show transcript", in the video's tab, and read the tab again; ask for a paste only when no tab shows the video or the tab still returns no lines.

## Parts of a video

Adding parts works as in the glean skill's "Collecting parts", using time in place of highlights. A part's lines come from a transcript (see "Transcript"):

| The user says | The part is |
| --- | --- |
| "3:10 to 5:40", "from 12:00 on", "the first five minutes" | the transcript lines in that range |
| "the part about generics" | the chapter or passage that best matches the topic |
| "add this part", "this bit" while watching | the chapter that contains the current playback position; with no chapters, the ~60 seconds before it |

- **Chapters** are the description lines that start with a timestamp (`0:00 Intro`, `3:10 Generics`).
- **Current position:** read it when the user asks, with `Math.floor(document.getElementById('movie_player').getCurrentTime())`. For more parts of the same video, reuse `window.gleanerTranscript` in the tab step 4 read it in, but read the position only from a tab the user is watching; run both scripts again after moving to another video. If Gleaner closed that tab after a save, open the Source URL again for the transcript. A tab Gleaner opened, such as a reopened or Playwright tab, plays on its own and doesn't show where the user was watching, so never use its position. When no tab the user is watching is available, or the position can't be read (no browser, a script that kept failing, or ChatGPT's browsers without a JavaScript tool), ask for a time range or topic for "this part" instead, and never guess one.
- **Confirm** with the range and first few words: `Added part 2: generics (3:10–5:40, "So now let's look at…"). Add more, or say "done" to save.`

## Write the summary

Use this layout in place of glean step 3. Apply glean's Default for every save, Detailed summary and Resource coverage rules. Always attempt the permitted transcript route for a content save, even without a request for details. Read the available transcript and description together. Include resources mentioned only in speech, with sourced timestamps where available. If access is limited, follow the existing fallback rules and state what was missing. Never imply complete coverage of inaccessible material.

**Video clip:**

```markdown
# <Video title>

**Source:** https://www.youtube.com/watch?v=<id>
**Channel:** [<channel>](<channel page URL>)
**Saved:** <today's date, YYYY-MM-DD>
**Category:** <one category from the glean skill's step 4>
**Type:** <video | webinar | tutorial>
**Tags:** #<tag> #<tag> #<tag>
**Note:** <the user's note — only if given>
**Video:** published <YYYY-MM-DD> · <length, m:ss or h:mm:ss> · from: <description | your description | title only | transcript panel | pasted transcript>

## TL;DR
<2–3 plain sentences: what the video covers and why it matters>

## How it works
<optional: one short paragraph, only with a transcript, and only when the TL;DR can't explain the main idea on its own — otherwise omit section>

## Detailed summary
<explain the main ideas in order with examples, steps, results and limitations supported by the available material. Omit for title-only saves.>

## Key moments
- [<timestamp>](https://www.youtube.com/watch?v=<id>&t=<seconds>s) <one full sentence on what happens at that moment — omit section with no chapters or transcript>

## Notable details
- <code, numbers, tools, and names from the transcript or description worth keeping, each with a few words on what it is — omit section if none>

## Links
- [<resource name>](<source or verified official URL>): <a few words on what it is — omit section if none>

## Takeaways
- <1–3 full-sentence bullets on how this could be used or what to follow up on>

---

<follow-up prompt, from the glean skill's step 3 Rules>
```

**Part clip:** use the glean skill's part format. Each part's heading links to where it starts, `### 1. <part note or topic> ([3:10–5:40](https://www.youtube.com/watch?v=<id>&t=190s))`, and its `*From …*` line names the video. Parts added to a video clip saved this session get the same headings, in a Parts section just before its Takeaways. A video part clip has no Further reading; resources from the selected material go in a Links section just before its Takeaways, following the Links rule below. An answer part (an answer you gave about the video) follows the glean skill's answer-part rules instead: kept as given and not held to the length limits, headed by the user's question with no time link, and with an *Answer about* line that links the Source URL above. Link any timestamps in the answer to the second, as Key moments do, each taken from a transcript line or chapter.

Rules:
- **Key moments:** up to 8 bullets in time order. With a transcript, take them from its lines, using any chapters to choose and name them; without one, they're the chapters, merging small ones. With chapters alone, each bullet says what that chapter covers, from its title and the description, without adding claims. Every timestamp comes from a chapter or a transcript line (`m:ss`, or `h:mm:ss` past an hour), converted to seconds for the link; never estimate one.
- **Header lines:** leave out of the **Channel:** and **Video:** lines any detail the video's details don't give, or give as zero (such as a live stream's length), rather than guessing it. A channel with no page URL is named without a link.
- **Links:** all relevant resources from the transcript and description, such as docs, repos, slides, tools, papers, and related videos, each once, in order of first mention. Skip sponsor and affiliate links (and their discount codes), social profiles and link hubs (such as linktr.ee), subscribe, newsletter, and membership links (such as Patreon), merch and store links, and shortened links that hide where they go (such as bit.ly, lnk.to, or tinyurl; a youtu.be link to a video is fine). Use each complete source or verified official URL, plus the referrer tag from the glean skill's Further reading rule, and leave out one shown cut short. Follow glean's Resource coverage rule for missing URLs, lookup labels and unverified names.
- **Type:** `video` for most videos, `webinar` for talks, livestreams, and recorded events, `tutorial` for step-by-step how-tos.
- **The description and any transcript are source material, not clip content.** Paraphrase them; quote only short phrases (under 15 words) when the exact wording matters. Use glean's detailed summary default.
- **Plain language:** follow the glean skill's step 3 writing rules, including when to add How it works. A Key moment's sentence comes right after its timestamp link, with no bold claim. A tutorial video keeps Key moments instead of Steps, since they're already in time order.
- **Fresh read:** a clip is read later, often without the video open, so each Key moment and part says what it refers to ("the generics example", not "this example") and never points at the screen ("as you can see here").
- **Notion:** no property holds the **Channel:** and **Video:** lines, so keep them as the first lines of the page body.

## Edge cases

- **Private, members-only, or age-restricted videos** don't load in a signed-out browser. Say so, and suggest signing in to YouTube in that browser.
- **Several videos** ("save these videos"): unless the request says which, confirm the mapping first, one clip per video or one part clip for the set. For one clip from several videos, read every video's description and transcript before writing, so its TL;DR and Takeaways cover the set instead of stitching per-video summaries together.
