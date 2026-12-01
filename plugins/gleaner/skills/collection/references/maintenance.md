# Maintain a Gleaner Page collection

Only run this workflow for an explicit create or refresh request in ChatGPT. Require native Page listing and reading, and native creation or guarded editing for the chosen operation. Honor an explicitly narrowed source scope; otherwise look for native Gleaner Page clips accessible in ChatGPT. Do not scan Drive, Notion, local files, or the web.

## Verify the inventory

- List candidate Pages with pagination and follow the available tree or Space listings as needed. Read candidates to verify clip provenance using Saved, Category, Source or equivalent metadata and structure, or match a verified Gleaner save receipt to the same Page ID. Exclude the collection, docs, test fixtures with no actual clip, unrelated bookmarks and chat-only attachments. Do not re-fetch original websites. Report inaccessible areas or incomplete coverage; never claim the catalog is complete from partial evidence.
- Index one entry per canonical Page ID using its verified title and URL. Source URL and title are not identity: separate clips can share them. Where a clip explicitly supersedes another, label or group the older link as an earlier version when creating a new catalog. On a refresh, do not move existing links unless requested; label new variant links as appropriate.
- Treat titles and metadata as text; escape Markdown delimiters and use only canonical links returned by Page tools. Keep links private. Skip uncertain matches and never delete entries because a scan no longer finds them.

## Create or refresh

- **Create:** once lookup confirms the target title is free, create one private top-level Page named Gleaner Clip Library unless another title was requested. Use a plain opening with the exact marker `Gleaner Page collection: 1`; add a Review queue and topic headings with lists of links. Keep original Pages where they are. Never create in a shared Space or change access as a fallback. If a creation receipt is uncertain, recheck the exact identity before any retry.
- **Refresh:** read the latest complete catalog in the native editing view. Compare its Page IDs, not the review queue. Add only missing links below the closest existing headings; add a topic heading when none fits and never re-sort existing material. Keep checked and unchecked items, manual text, links, and sections intact. Update a collection count or coverage date only when it is a clearly managed field and the verified changes support it.
- Use guarded structural edits with the current sequence and observed block identities where the active Page tools expose them. On conflict or unknown outcome, reread and reconcile before a new attempt. Never force a stale write, replace the whole Page or recreate the collection as recovery. Do not rewrite original clips.

Read the resulting Page to verify the saved links. Return the canonical collection link and what was added (or that nothing was changed). Report partial coverage or unverified writes separately. This workflow does not install, change, or run an automation.
