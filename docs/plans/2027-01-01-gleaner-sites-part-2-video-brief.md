---
status: draft
created: 2027-01-01
updated: 2027-01-01
repo: shawn-sandy/gleaner
priority: Medium
difficulty: Medium
---

# Implementation brief: Gleaner Sites, Part 2 — Video details and transcript search

**Goal:** Find a saved video by a phrase you remember, then jump to the relevant moment. This follow-up builds on Part 1’s private library and can ship separately.

**Scope:**

- Add a Show details button to video cards in grid and list views. Keep the title linked to the saved clip and the source linked to the original video.
- Show saved summaries, takeaways, resources, usage guides and original chat links when available.
- Search saved transcripts from the library. Show a matching excerpt, expand the transcript on request and link verified timestamps to playback.
- Offer an embedded player on request where supported. Keep the original video link available.

**Constraints:** Use only approved sources. Keep transcripts and results private. Never invent timestamps.

Assumed: Search existing transcripts only. Load external players only after Play is selected.

**Acceptance criteria:**

- [ ] Regression tests preserve both links, filters, favorites and non-video cards in both views.
- [ ] At 320 CSS pixels, keyboard and screen reader checks confirm a named button, announced expanded state and predictable focus on collapse.
- [ ] A unique phrase spanning adjacent captions finds the correct video and highlights the full match.
- [ ] A timed match starts playback at the first matching caption. Untimed text remains readable without a jump link.
- [ ] Network checks show no player request before Play. When embedding fails, the original link still works.
- [ ] Switch accounts in the same browser, then separately revoke access. In both tests, protected results and details stay inaccessible, including cached copies.

**Verification:** Use three test videos. Search a timed transcript, play the match and return to the filtered list. Check that untimed text is searchable. For a video without a transcript, verify the source opens and no empty panel appears.

**Delivery:** Provide regression results and separate live playback, accessibility and privacy evidence using synthetic clips or redacted records. Identify untested platforms.

**Approval:** Follow-up draft awaiting review. Part 1 remains unchanged.
