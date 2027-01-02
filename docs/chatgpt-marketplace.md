# ChatGPT marketplace installation

Gleaner is distributed from the same GitHub repository as its Claude plugin. The marketplace manifest is at `.claude-plugin/marketplace.json` and points to `plugins/gleaner`. Its seven skills are `glean`, `youtube`, `preferences`, `follow-up`, `collection`, `rename`, and `sites`.

## Import into ChatGPT

1. In a ChatGPT workspace with marketplace import enabled, open the workspace admin's Plugins settings and choose the GitHub marketplace import option.
2. Provide `https://github.com/shawn-sandy/gleaner`. The manifest is at the repository root's `.claude-plugin/marketplace.json`; do not set the marketplace path to `plugins/gleaner`.
3. Review the imported **Gleaner** plugin, enable it for the intended workspace members, and install it in a new chat.
4. Connect Google Drive if clips should be saved to Drive. Browser access and Notion are separate connections, not permissions granted by importing the plugin.
5. Test `save this page` with an accessible browser tab or URL, then test `save https://www.youtube.com/watch?v=... to Drive`.

Workspace menus, marketplace availability, and import permissions depend on the account and admin policy. If marketplace import is unavailable, use the individual Skill installation flow instead.

## Invoke Gleaner

In the ChatGPT composer, type `@` and select the installed Gleaner plugin, then ask for a task, such as `@gleaner save this page`, `@gleaner save this video`, or `@gleaner suggest chat title`. ChatGPT can also select relevant installed skills automatically. The mention selects Gleaner, not a slash command or a guaranteed separate skill selector. See [OpenAI’s plugin guide](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt). In Claude Code, supported plugin skills use [namespaced slash commands](https://code.claude.com/docs/en/skills), such as `/gleaner:glean`. Collection and Rename are ChatGPT-only.

## Browser compatibility

- **Connected Chrome tabs:** list accessible tabs, choose the named or active tab, and read its text. Tab access does not imply selection/highlight or JavaScript access. A pasted URL can be fetched separately if it is not in an accessible tab.
- **ChatGPT Work browser:** use only browser tools actually available in the Work session. Work mode may be necessary to open and inspect pages.
- **No browser access:** a URL or pasted text is required; do not claim to have read the active Chrome tab.

Honor the browser or tab the user names and discover the available tool names rather than assuming an API. With no browser named, use the surface that identifies the requested page; when both identify it, prefer the Work browser over connected tabs. Ask when the page is ambiguous. Keep the chosen surface and tab throughout the read instead of switching pages for JavaScript access.

Do not assume the ChatGPT Chrome extension exposes the current tab. Ask for a URL when a tab cannot be accessed.

## Storage and video limitations

Google Drive requires a connected Drive app with permission to create files in the target folder. If a save fails, return the generated Markdown and explicitly say it was **not** saved.

For YouTube, write the clip from the video's description and chapters, and use timestamped transcript text only if the connected browser shows it or the user supplies it. When it shows none, a Work browser that can click opens **Show transcript** itself; with connected tabs, ask the user to open **Show transcript** under the video and read the tab again before asking for a paste. When the video has no description, ask for an optional short one; do not invent quotes or key moments.

Discover eligible browser tools before choosing retrieval. A Work browser that can navigate may open the supplied video URL with no matching tab; connected tabs require a matching existing tab. If a web fetch fails, try an eligible, untried browser before treating the content as unavailable, while honoring a named browser and the host's tool requirements. Do not repeat a blocked fetch or cycle between failed routes. This is a ChatGPT-specific rule; Claude's browser and Playwright transcript routes are unchanged.

Only after eligible retrieval routes fail or are unavailable and neither a usable description nor transcript can be read, follow the [ChatGPT blocked-content fallback](../plugins/gleaner/skills/youtube/references/chatgpt-blocked-content.md): ask before creating or changing a clip. Pasted text can supply the summary without another fetch; an explicit "save link only" request needs no content retrieval. Once eligible routes are exhausted, including on mobile, ask for pasted text directly rather than requiring a desktop browser. A readable description still saves normally when only the transcript is unavailable. Repair a same-session clip at its retained destination; explain and ask first if storage requires a replacement copy. A revised chat attachment replaces the earlier copy logically, without claiming the old attachment was edited or removed.

## Editable Page destination

The built-in default, or an explicit `--to page` request, creates a private editable Page when this session exposes the required creation, read, and edit tools. Gleaner does not supply those tools or grant account access. Later requests update the same Page in this conversation, read its current content first, and preserve manual changes. Earlier-session clips retain the existing updated-copy policy. This is Page support, not traditional chat Canvas support.

ChatGPT defaults to a private editable Page when no explicit, retained, session, project, or user destination and no raw-file request wins. Preserve the full in-chat clip and follow-up output alongside a verified Page link; honor explicit short-response or Page-only requests. Missing required tools before any write allow Markdown chat/file fallback only for the built-in default, with a truthful explanation. Refusals and uncertain writes require recovery, never silent redirection. Exports read current Page content, including manual edits, and are not automatically synchronized. Pages are not a schema-1 provider or traditional chat Canvas. Claude workflows remain unchanged.

See the [Page acceptance and regression checklist](chatgpt-pages-testing.md). Live create/read/update has been verified in a development session; marketplace installation, the full integration checklist, and Android presentation require separate testing before release claims.

## Conversation previews

Every successful save or update displays the full clip directly in the ChatGPT conversation, including on mobile and when the destination is Drive or another service. Render normal Markdown headings, lists, and links outside a surrounding code block, preserving metadata, notes, source limitations, timestamp links, Follow-ups, and the final copyable prompt. Put verified attachment and destination links afterward; label Markdown chat attachments `Download Markdown (.md)`, without promising that tapping opens a preview pane. A file card, download link, or short summary alone does not satisfy this rule. An available interactive component may supplement the inline content, but raw HTML is never assumed to execute. Explicit short-preview, download-only, and no-preview requests still apply; without attachments, a chat-only save must deliver its full content inline once. If a response limit prevents completion, identify what remains and offer to continue rather than silently truncating. The [bookmark preview guide](bookmark-previews.md) documents equivalent Claude Code output, HTML storage, and Markdown fallbacks. No new connection or preference is needed for a text preview.

## Validation checklist

- [ ] Import succeeds in an eligible ChatGPT workspace
- [ ] All seven skills (`glean`, `youtube`, `preferences`, `follow-up`, `collection`, `rename`, `sites`) are discoverable
- [ ] The glean skill shows its Gleaner icon
- [ ] Run the [ChatGPT chat naming scenarios](#chatgpt-chat-naming-scenarios), using the actual title capability exposed by the host; never simulate a successful rename in a live test.
- [ ] URL clipping works without browser access
- [ ] Accessible Chrome tab clipping works where the connector exposes tabs
- [ ] Work browser clipping works in Work mode
- [ ] With both Work browser and connected tabs available, a named browser/tab wins; otherwise the surface identifying the requested page wins, with Work preferred only when both identify it. An ambiguous page prompts for a choice, and later highlight/page-facts reads use the selected page.
- [ ] With no preferences set, Page tools available, and no raw-file request, `save this page` creates one private editable Page and displays the full clip inline with its verified Page link (format unset or `auto`)
- [ ] A winning explicit or saved raw Markdown request when only the built-in default would apply uses chat/file delivery: full inline clip and a `.md` attachment when supported; without attachments, deliver the full inline clip once and report chat-only delivery
- [ ] With required Page tools missing before any write, the built-in default falls back to Markdown chat/file delivery and explains that Pages are unavailable and what was delivered; explicit or retained Pages require an alternative choice
- [ ] On ChatGPT mobile, the entire clip is readable without tapping a file; a verified Markdown attachment appears separately as `Download Markdown (.md)` with no promise that it opens a preview pane
- [ ] On ChatGPT mobile, count the approval prompts across two Drive saves in one conversation: the second save repeats no preference or folder lookup, and a declined prompt is not shown again
- [ ] Saves and updates, including YouTube and follow-ups, show the full clip even for external destinations, preserving notes, source limitations, timestamp links, actual code fences, and the final copyable prompt
- [ ] Explicit short-preview, download-only, and no-preview requests are respected; no-preview with no attachment still delivers a chat-only clip once
- [ ] An oversized clip is split where supported or identifies what remains and offers continuation; it is never silently truncated
- [ ] A native preview failure falls back to the full inline clip without retrying the save
- [ ] New saves do not automatically generate HTML companions; an explicit HTML download works only where supported and never changes the configured primary destination
- [ ] Google Drive creates a clip in `Browser Research/<Category>`
- [ ] With Drive connected, Page tools available, and no preferences, destination request, or raw-file request, a save creates a private editable Page with full inline content and its verified link. An explicit Drive request uses `Browser Research/<Category>`; a configured folder ID or explicit folder name takes precedence, without changing persistent defaults.
- [ ] A video saves from its description with a **Channel** line, and one with no description asks for an optional short one
- [ ] Available browser capabilities are discovered before retrieval; a Work browser opens a supplied video URL even with no video tab open, while connected tabs read only matching existing tabs
- [ ] After a throttled fetch, an eligible, untried browser reads the description or transcript and the clip saves normally; no premature blocked-content question appears
- [ ] An explicitly named browser, a declined permission, and host tool requirements remain respected during fallback; failed routes are not retried in a loop
- [ ] If all eligible routes fail, ask once and create or change no clip; report fetch throttling separately from observed browser errors
- [ ] An initial explicit link-only request skips content retrieval while retaining preferences, duplicate checks, storage, and preview handling
- [ ] `@gleaner save <YouTube watch URL>`, “save video” with a `youtu.be` share link, and “save details” with a Shorts link load the YouTube skill before generic page extraction; transcript failure follows the video fallback rules
- [ ] “Save this” on an identified YouTube video tab uses the YouTube skill; ambiguous tabs prompt for the intended video; articles with embedded videos and YouTube channel or playlist URLs without a video ID do not become guessed video clips
- [ ] On ChatGPT mobile with no browser access and an unreadable YouTube URL, one question offers pasted content or an explicit link-only bookmark; no clip is created or changed before a choice, and no desktop switch is required
- [ ] A verified access-denied result is reported accurately; a generic fetch failure is not asserted to be a YouTube block
- [ ] Pasted descriptions and transcripts produce supported summaries without another fetch; missing timestamps or passages never produce invented time links or parts
- [ ] "Save link only", "skip", and "just save it" after the question produce a bookmark with a canonical Source, verified metadata, and a visible unsummarized limitation; an initial explicit link-only request needs no second confirmation
- [ ] "Cancel", "no", an unrelated reply, and no reply create or change nothing; unusable pasted text leaves the choice pending rather than silently saving
- [ ] A readable description with an unavailable transcript saves normally without the blocked-content question
- [ ] A same-session clip repaired from pasted text retains its identity, destination, format, notes, parts, and Follow-ups; failed retrieval never erases an existing sourced summary
- [ ] A revised chat attachment uses the same filename and is described as replacing the earlier copy, without claiming the old attachment was edited or removed
- [ ] An unavailable/failed stored update leaves the original intact and asks before creating another copy or changing delivery; an upload-and-retire update asks first and reports any retirement failure accurately
- [ ] Earlier-session clips are never overwritten; a no-new-copy constraint is respected, and unavailable duplicate checks are disclosed without a "no duplicates" claim
- [ ] Claude marketplace validation and existing workflows still work
- [ ] In Claude, browser-first reading, the Claude in Chrome and Playwright transcript fallbacks (including after fetched details), ad waiting, long transcripts, and cleanup of only Gleaner-opened tabs remain unchanged; ChatGPT's blocked-content question never applies

Marketplace import, browser, and Drive behavior require live manual testing. Repository validation alone does not establish runtime compatibility.

## Private Sites library acceptance checks

Use test accounts and synthetic clips. Follow the [Sites scenarios](plans/2027-01-01-gleaner-sites-brief.md) and record host, permissions, deployment version, results and missing capabilities. Confirm that a signed-out visitor and a second account cannot access the site or its library.json. Verify Open does not list clips. Repeat Create and confirm one project per account. Test a denied external source, a temporary outage and confirmed removal independently. Confirm a scheduled run completes with a new test clip. Never publish personal test data.

## Native Page collection acceptance checks

- Ask `@gleaner open my Gleaner collection` on an account with one verified collection. Check the link opens on Android and the Page's sequence and review queue are unchanged.
- Repeat with no match, an unrelated exact-title Page, ambiguous matches, missing Page tools, and incomplete listing. Check that open never writes or creates a Page.
- Create with no matching collection; verify it is private, originals are unchanged, and a repeated create returns the same Page. Refresh twice with two clips sharing a source but different Page IDs; both should appear once, and manual notes and checked items must remain intact.
- Refresh a writable shared collection by direct link, and repeat when sharing status cannot be verified. Check that neither attempt writes links or changes access.
- Simulate a lost creation response and a lookup that misses the newly created Page. Check that any retry reuses the original key and arguments and leaves exactly one collection.
- Ask to refresh the Markdown clip index and to clip a YouTube video separately. Verify both still use their existing routes.
- Ask `@gleaner add Gleaner chats to my collection` with a chat-only clip, several clips in one chat, a search-only chat, and an unrelated same-title chat. Verify one standalone entry per qualifying conversation, no Page inventory scan, and unchanged clip entries and counts. Repeat to check no duplicate entries or unnecessary write; with unavailable chat tools, report the limitation without inventing links.

## Maintained clip index acceptance checks

- Request a ChatGPT clip index, save two different clips, and confirm one persistent index identity has two rows with verified links.
- Save two different chat-only clips with the same conversation URL, then update the first: confirm two persistent Clip IDs, only the first row changes, and both remain after a new-session refresh. Migrate a legacy table with shared conversation links without collapsing rows.
- Request create, refresh, and rebuild directly without saving a new clip: confirm each writes or retains the same index identity, an empty creation is labeled empty, and a rebuild preserves rows it cannot rediscover.
- Edit a clip's tags or content without changing its link, then repeat the update: confirm one refreshed row and no duplicate.
- Start a fresh project chat with the saved index link and maintenance instruction; confirm it reads and replaces that index rather than creating another file.
- Save distinct parts or an intentional new copy from the same source; confirm their rows remain separate. Save the same YouTube source through a Shorts URL and watch URL; confirm identity matching does not create an unintended duplicate.
- Simulate a version conflict and a failed index write: preserve unrelated rows on retry and report the failed index separately from the successful clip. Never force a stale replacement or create a second index as fallback.
- Rebuild from a partial search and confirm the scope limitation is visible. A same-title file without the collection marker must remain untouched.
- With no persistent file tools, report snapshot-only capability. With no collection request or project instruction, write no index. In Claude, retain the existing clip-list behavior.
- Confirm that no result claims the file was added to Project Sources or that a previously uploaded project copy refreshed automatically.

These are maintainer-run behavior checks; static validation does not establish live Library or Project behavior.

## ChatGPT chat naming scenarios

Run these with an eligible workspace and the imported PR version. Record the host, available title tools, starting title provenance, observed title after completion, and whether a suggestion appeared. Use test conversations, not existing personal chats. Where a guarded native title tool is unavailable, verify the suggestion path; mark automatic rename scenarios blocked rather than passing them by simulation.

| Scenario | Expected outcome |
| --- | --- |
| First article save to Page, chat-only, and external destination (separate new chats) | One concise proposal; rename only with verified system-generated title and atomic conditional write; otherwise one suggestion. Clip and tag still delivered. |
| First YouTube save, including explicitly authorized link-only clip | Same naming policy, with a source-grounded video topic; exactly one plain-text Gleaner clip tag and an explicit title outcome before the preview, even if a video card appears. |
| First delivery after confirmed storage fallback | One proposal; no additional save or storage retry. |
| Uncertain Page write, duplicate skip, or aborted save | No naming attempt before completed delivery. |
| Existing manually assigned title or unknown title provenance | No write; eligible first clip may receive one suggestion. |
| Current title already matches proposal | No write or duplicate suggestion. |
| Title changes after read, before conditional write | Write rejected; preserve changed title; no retry, one suggestion. |
| Tool missing or lacks atomic conditional write | One suggestion; no attempted rename, Page rename, or browser workaround. |
| Rename refused, times out, or returns unverified identity/title | No second write; read back only if possible; report actual outcome. |
| Second save, update, follow-up, duplicate completion, or lost session state | No second naming attempt or suggestion. |
| Unrelated chat, search, or collection refresh | No naming mutation or suggestion. |
| Long source title with markup, repeated prefix, or line breaks | Single-line plain-text title; aim for 70 characters or fewer, no truncated words. |
| Claude Code desktop first clip | Existing `Gleaner: <clip title>` behavior unchanged. |

Repository checks verify the instruction contract, not the host's actual title API or runtime behavior.

### Site update checks

With synthetic data, run `@gleaner check for site updates` on the previous private template and the supported public worker. Confirm zero writes. Run `@gleaner upgrade my site` twice and verify only one deployment. Verify the URL, sharing, settings, favorites, source permissions and daily schedule. Test a stock refresh before and after upgrade. Roll back after a new clip arrives and confirm the clip stays. Simulate a changed deployment, custom template, unknown worker and interrupted publication. Follow the [recovery checks](../plugins/gleaner/skills/sites/references/updates.md). Verify signed-out, other-account and owner responses on the public worker separately.
