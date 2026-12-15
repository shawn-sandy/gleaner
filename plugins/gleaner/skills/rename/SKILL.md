---
name: rename
description: Suggest descriptive ChatGPT conversation titles or explicitly rename a current Gleaner chat or a batch of verified Gleaner conversations. Use for "suggest chat title", "rename this chat", "rename this chat to", or "rename my Gleaner chats". Never invoke as part of saving, editing, or collecting clips.
---

# Rename Gleaner conversations

Use only in ChatGPT. In Claude Code, Claude web, or Cowork, explain that ChatGPT conversation renaming is unsupported here; do not change session names or files. Keep this workflow separate from saving clips.

## Commands and scope

- **Suggest chat title:** Read the requested conversation's actual content or verified clip metadata and return a descriptive title. Never write.
- **Rename this chat:** Identify the current ChatGPT conversation by a verified stable conversation ID or URL, read its actual title, and propose a new title. If the request includes an exact title, use it verbatim after checking it is nonempty and accepted by the host.
- **Rename my Gleaner chats:** Search or list conversations only in the requested scope (for example, a specified project). Read candidates and verify Gleaner activity using clip content, tags, or saved-clip confirmations; the title alone is not proof. Deduplicate by verified conversation ID. Report incomplete discovery rather than claiming all chats were found. Do not include unrelated chats.

For derived titles, use the first meaningful clip or the conversation's main topic: Gleaner — Source or Topic — Specific Subject. Avoid fabricated details, generic labels, sensitive personal information, and duplicate prefixes. If there is insufficient context, ask rather than guessing.

## Preview and confirmation

ChatGPT renames require an authorized browser tool with access to the visible ChatGPT interface. Before previewing an explicit rename, use the browser to verify each target's stable conversation ID or URL, read its current title, and check that its Rename menu is available. Do not assume a browser tab is the current chat. If browser access, target identity, or the Rename menu is unavailable, skip the affected targets. Explain how to rename them manually, give suggested titles when enough context is available, and state that those titles did not change.

Include automatic private clip Page title synchronization in the rename preview. Before any write, display the verified conversation link or identifier, its exact current title, and the proposed title. Skip unchanged titles. For a batch, list each proposed change and skipped or uncertain candidates. Preserve manually assigned titles and titles of unknown provenance by default; only include such a title for replacement after the person explicitly selects that specific conversation and approves its old-to-new change. Never assume a generic title proves automatic origin.

Wait for explicit confirmation of the displayed plan, even for a single chat or exact-title request. Apply only confirmed rows; confirmation is not reusable for a later request or changed plan. A new title, a changed target, or a changed current title requires a fresh preview and confirmation. Cancellation makes no changes.

## Apply and verify

1. Immediately before each write, use the browser to reread the stable conversation identity and current title. If either differs from the confirmed preview, skip that row and request fresh confirmation. Never rename a different chat, move, delete, archive, or modify its content, clip body, collection, or preferences.
2. Use the verified conversation's visible ChatGPT Rename menu to apply the confirmed title once. If the menu is unavailable before the write, give manual Rename instructions for that row. Do not use native title-writing tools, hidden endpoints, session credentials, or browser automation that bypasses a restriction or refusal.
3. Independently use the browser to read back the actual title for that same conversation ID or URL. Mark renamed only if the readback exactly matches. On refusal, stop that row. If the write outcome is uncertain, reread before any further action and never blindly retry. If verification remains unavailable, report the outcome as unverified and stop the batch.
4. Only after exact successful rename readback, automatically run [Refresh original chat titles](../glean/references/chatgpt-pages.md#refresh-original-chat-titles) for that conversation using its verified identity and final title. This is the sole exception for clip metadata. Never sync on preview, cancellation, refusal, stale confirmation or uncertain rename.
5. Report verified renamed, unchanged, skipped, failed, and unverified rows separately. Include old and new titles and verified links where available. Never claim a full batch succeeded if any result is uncertain.

Do not invoke this skill during automatic clip naming or save completion. The existing clip-saving title suggestion and native-tool safeguards remain unchanged.
