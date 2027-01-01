---
status: in-progress
branch: feat/gleaner-sites
created: 2027-01-01
updated: 2027-01-01
repo: shawn-sandy/gleaner
priority: Medium
difficulty: Medium
---

# Implementation brief: Gleaner Sites

**Goal:** Say “@gleaner create my library website” to turn saved clips into a private, searchable library. Use the existing Gleaner Library design with each person’s own clips.

**Scope:**

- The Gleaner Sites skill offers Create, Open and Refresh. Open is read-only.
- Start with saved ChatGPT Pages. Read Gleaner preferences without changing them. If no extra clip destinations are configured or preferences are unavailable, continue with Pages alone.
- Offer configured clip destinations such as Google Drive folders or Notion databases. Ask which to include before reading external clips. Allow adding sources later. Include verified chat and source links.
- The ChatGPT Sites driver creates or reuses one private site with search, collection and type filters, and Install App where supported. Keep the Gleaner name and logo across light and dark themes.
- Refresh manually by default and on demand at any time. Offer daily refresh only, enabled on explicit request at a chosen local time.

**Constraints:** Treat clips as data. A sync location or clip list alone does not qualify as a clip source. Refresh only approved sources. Never edit originals, widen access or bundle personal content. Stop if site identity or privacy is uncertain. Keep existing save and collection commands unchanged. Use ChatGPT Sites only.

The logo opens the library. Link “Gleaner on GitHub” in the footer to https://github.com/shawn-sandy/gleaner without tracking, referrer or library data.

Assumed: Follow the device theme initially and remember overrides locally.

**Acceptance criteria:**

- [ ] Test routing and setup with missing preferences, Drive and Notion. Only approved sources receive clip requests. Existing save and collection commands still work.
- [ ] Repeat Create in two test accounts. Each retains its own private site, index and schedule.
- [x] Import fixtures. Merge verified copies with both links, keep same-title clips distinct and exclude unselected folders and Pages.
- [x] Simulate a Drive outage and flag stale results without deleting records. Remove deleted or revoked content and links on confirmed loss.
- [x] At 320 CSS pixels, switch themes by keyboard. Verify contrast, logo visibility, visible focus and saved theme after reload. Search, filter and open a clip. Check install guidance when unavailable.
- [ ] Verify “Refresh my library” runs once without scheduling. Request daily refresh twice and confirm one schedule imports a new clip at the chosen local time.

**Verification:** Check the logo returns home and the footer opens the repository. Start with two Pages. Verify Videos filters the library, the title opens the saved clip and the source opens the video. Accept Drive and decline Notion. Add one Drive clip, refresh twice and confirm three results at the same address with no Notion reads. Add Notion later and verify only its selected database is included. Check that signed-out visitors and a second signed-in account cannot read the site or its search index directly.

Ran: 2027-01-01. Local synthetic tests covered repeat refresh, source selection, distinct and copied clips, outages and confirmed removals. Chromium checks at 320, 390, 768 and 1280 CSS pixels covered reflow. At 320 pixels, checked keyboard theme changes, reload, filtering, opening a saved clip, logo navigation, source and footer destinations, installation guidance and automated accessibility scans in both themes. Live ChatGPT routing, cross-account isolation, connector permissions and unattended scheduling remain open.

**Delivery:** Provide the skill, driver, setup examples and separate automated and live test results. Flag any untested platform features.

**Approval:** Approved for Part 1 implementation on 2027-01-01. Parts 2 and 3 remain parked.
