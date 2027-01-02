# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A Claude Code plugin marketplace (`gleaner`) that ships two plugins: `gleaner`, with seven skills, `glean`, `youtube`, `preferences`, `follow-up`, `collection`, `rename`, and `sites`; and `jot`, with one skill, `jot`, that saves the person's own thoughts. They install, version, and release separately, and Jot must work without Gleaner. There is no build. The product is the prose in the `SKILL.md` files under `plugins/*/skills/` (mostly `glean/SKILL.md`) and their `references/` files, which the model reads raw at runtime. Tests cover the validator, the release scripts, and assertions about the skill prose.

## Validate

Run local validation before pushing (Node.js 22 or newer and npm required):

```bash
npm ci
npm run validate
npm test
```

Markdownlint takes its globs and rule overrides from `.markdownlint-cli2.jsonc`, where the disabled rules record house style; fix findings rather than disabling more rules. A PostToolUse hook in `.claude/settings.json` reruns the marketplace and Gleaner strict `claude plugin validate` checks (not Jot's) after a Write or Edit under `.claude-plugin/` or `plugins/`; shell edits (`sed`, heredocs) bypass it, and it runs neither `validate-skills.mjs` nor markdownlint.

Local validation checks the shared copies, parses all eight Skills' frontmatter and Gleaner's ChatGPT metadata, checks manifests, required files and local references, and lints Markdown. It runs the strict Claude validator on the marketplace and both plugins when `claude` is on `PATH` and reports a skip otherwise. The Validate workflow (`.github/workflows/validate.yml`) runs `npm run validate` and `npm test` with the Claude CLI installed on every pull request and every push to `main`, so the strict checks always run there. Live testing against Chrome, Drive, Notion, and Cowork is done by the maintainer; never report a change as live-tested.

## Versioning and changelog

- Each plugin has its own version, changelog, and tags; `scripts/plugins.mjs` lists them. The rules below describe Gleaner. For Jot, the version is in `plugins/jot/.claude-plugin/plugin.json`, the changelog ends `plugins/jot/README.md`, tags are `jot-vX.Y.Z`, and `npm run release` takes `--plugin jot`. A change to one plugin must never release the other. In `marketplace.json`, Jot's entry counts as Jot's and everything else as Gleaner's.
- Gleaner's version lives only in `plugins/gleaner/.claude-plugin/plugin.json`. `marketplace.json` has no version field; do not add one.
- The changelog is the last section of `README.md` (there is no CHANGELOG.md). New entries start under a `**Unreleased**` line; write them in the PR that changes the plugin.
- Releases are automatic: `.github/workflows/auto-release.yml` releases every merge to `main` that changes a file under `plugins/` or `.claude-plugin/`, except READMEs, changelogs, and `docs/` folders. It runs `npm run release`, pushes the release commit to `main`, and dispatches `release.yml`. The bump is patch unless the PR is labeled `release:minor` or `release:major`; `release:skip` holds a change for the next release. `scripts/auto-release.mjs` decides what is releasable; keep its `releasable()` and the workflow's `paths` filter in step; `scripts/auto-release.test.mjs` asserts the filter, so update it too. Do not bump the version in a feature PR.
- Write PR titles as changelog lines: when a PR doesn't edit README.md, auto-release adds its Unreleased bullet from the PR title, and the release commit subject comes from PR titles.
- `/release` and the Cut release workflow (`.github/workflows/cut-release.yml`) still cut a version by hand on a `release/X.Y.Z` branch; auto-release leaves a merged version bump to `release.yml`, and starts it on the next plugin merge if the version is still untagged. Never put `[skip ci]` on a version commit: GitHub then skips `release.yml`, so the version stays untagged and no release goes out until that next merge. Unreleased bullets merged with no plugin change get a "Release owed" warning from the Validate workflow until a release includes them.
- Merging a version change to `main` runs `.github/workflows/release.yml`, which tags `vX.Y.Z` and publishes a GitHub Release from that changelog entry. Do not create tags or GitHub Releases directly; to publish a version the workflow missed, run it from the Actions tab.
- Bump only for changes to what the skill does. Doc-only fixes never trigger a release; label a wording or typo fix under `plugins/` `release:skip` so it waits for the next release.

## Editing rules

- `shared/contract.md` and `shared/lists.md` are the sources of rules both plugins ship. Edit them there and run `node scripts/sync-shared.mjs`; validation fails when a copy differs.
- The list of Gleaner's destinations and surfaces appears in five places: the `marketplace.json` plugin description, the `plugin.json` description, the glean SKILL.md frontmatter `description`, the README intro paragraph, and `plugins/gleaner/README.md` (the directory listing: destinations in its intro, surfaces in its "Reads pages" bullet). When destinations or surfaces change, update all five in the same commit. The glean description must stay at most 500 characters and keep the "glean", "glean it", and "Gleaner" triggers.
- The README "Customizing" section refers to the glean SKILL.md by step number (steps 2, 3, 4 of `## Steps`). Renumbering or reordering steps means updating those references.
- Each Gleaner skill's `agents/openai.yaml` holds its ChatGPT display metadata and points at that skill's own `assets/icon-small.png` and `icon-large.png` (identical copies; replace all seven sets together). Validation fails if those paths stop resolving.
- Adding a skill means adding it to its plugin's `skills` array in `scripts/validate-skills.mjs`; otherwise it is silently not validated.
- Because SKILL.md is read as raw text, avoid literal backticks inside code spans and be deliberate with backslashes: describe awkward characters in words; a backtick inside a code span once produced a garbled escape list.

## Git

Work on a branch, run local validation, and open a PR to `main` so the Validate workflow runs before merge. Release commits use the subject `Gleaner X.Y.Z: <lowercase summary>` or `Jot X.Y.Z: <lowercase summary>`; other commits use a plain imperative subject.
