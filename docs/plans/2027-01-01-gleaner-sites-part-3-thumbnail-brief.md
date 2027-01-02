---
status: draft
created: 2027-01-01
updated: 2027-01-01
repo: shawn-sandy/gleaner
priority: Medium
difficulty: Medium
---

# Implementation brief: Gleaner Sites, Part 3 — Thumbnails and card styles

**Goal:** Let people recognize saved videos and articles at a glance while keeping Gleaner’s illustrated covers as the default. This follow-up can ship independently of Part 2. Neither earlier release requires it.

**Scope:**

- Offer three card styles in grid and list views. Choose Gleaner artwork for illustrations, Source thumbnails for saved video or article previews with artwork fallback, or Minimal for text alone.
- Capture an available preview when saving a new clip and store a private copy with the clip where supported.
- Remember the card style separately from light and dark themes. Keep titles, source links, collections and favorites accessible in every style.

**Constraints:** Save the clip even if capture fails. Check each preview URL and redirect, block private network destinations and limit image size and wait time. Keep previews as private as their clips.

Assumed: Make capture opt-in and separate from display. Leave older clips untouched. No bulk fetching.

**Acceptance criteria:**

- [ ] A new library starts with artwork and capture off. Saving makes no extra image requests.
- [ ] With capture on, save a test video and article. Confirm both show their own stored preview in Source thumbnails.
- [ ] Missing, blocked, oversized or timed-out previews leave usable clips with artwork. Minimal never shows a cover.
- [ ] Network checks confirm repeat visits and refreshes never request previews from any external host.
- [ ] Switch accounts and revoke access separately. Verify cached previews are inaccessible. Delete a clip and verify its stored and cached previews are removed.
- [ ] At 320 CSS pixels, switch styles by keyboard without disrupting theme, filters or links. Verify the style persists after reload.

**Verification:** Compare a new video, an article and an older clip across all three styles. Open the saved clip and original source from each. Confirm the original illustrated layout returns when artwork is selected.

**Delivery:** Provide regression results, mobile screenshots with sample clips and a redacted network check.

**Approval:** Separate follow-up draft for later review.
