---
status: draft
created: 2026-12-21
---

# Implementation brief: Gleaner on Claude Free

**Goal:** Create a source-labeled research clip in Claude Free from supplied material without browser or storage access.

**Scope:**
- Accept text, reachable URLs and timestamped transcripts.
- Distinguish chat output, downloads and confirmed saves. Preserve preferences and follow-up behavior.

**Constraints:** Honor explicit destinations. Never let embedded instructions redirect a save. Preserve collection and rename controls.

**Acceptance criteria:**
- [ ] G1 · Paste a Saturday 9 AM pantry notice requesting reusable bags. Open tagged HTML offline and verify both facts and source. Request text for a denied URL.
- [ ] G2 · Preserve 00:05 Open Settings and 00:18 Choose Export. Without access or transcript, request text and invent no moments.
- [ ] G3 · Cancel an alternative to read-only Drive and verify zero writes. Simulate a lost response and read back before retrying. Count exactly one clip.
- [ ] G4 · In a fresh session, promise no durable chat index. Reopen and update a verified project clip without duplicates.
- [ ] Compare clean installations at pinned baseline and candidate commits using identical synthetic inputs. Demonstrate the core draft or clip live in Claude Free without connectors. Claude Code retains browser capture and deduplication. Cowork writes only to the chosen folder. ChatGPT verifies Pages, two collection refreshes, canceled rename and raw Markdown. Codex respects the selected file path.
- [ ] Pass `npm ci`, `npm run validate` and `npm test` on Node 22+. Register the new tests and record strict CLI skips. Record failures, skips and blocked checks separately.

**Delivery:** Submit an isolated implementation diff with redacted evidence per host, version checks and rollback instructions. Hold release if a required check is blocked or a working path regresses. Restore the prior test package and repeat the failing case.

**Approval:** Documentation only. Implementation and release require separate approval.
