# Gleaner requirements

Everything Gleaner needs, by surface, destination, and skill. Only a host and a readable page are required; the rest depends on where you want clips to go. For installation steps, see [Install](../README.md#install) in the README.

## Required

### A host

Any one of:

- **Claude, on a paid plan,** with the new Chrome side panel (the Cowork-style panel; its three-dot menu shows "Switch back to classic"). The classic panel doesn't work.
- **Claude Code**, in the CLI or the desktop app.
- **Cowork**, in the Claude desktop app.
- **ChatGPT**, in a workspace that supports GitHub marketplace imports: a workspace admin imports `https://github.com/shawn-sandy/gleaner` from the Plugins settings. Where marketplace import is unavailable, install the skills individually instead. Importing the plugin doesn't connect your browser, Drive, or Notion; connect those separately. See [ChatGPT marketplace installation](chatgpt-marketplace.md).

### A page Gleaner can read

Any one of:

- The Claude side panel in Chrome.
- The Browser pane in Claude Code desktop (Cmd+Shift+B on Mac, Ctrl+Shift+B on Windows). It has its own sign-ins, separate from Chrome, and asks you to allow each new site once.
- Claude in Chrome (Claude Code started with `--chrome`, or Cowork). It works only in tabs Gleaner opens, so give the page's URL; it can't see highlights in your own tabs.
- In ChatGPT, connected Chrome tabs, or the Work browser in Work mode. A Chrome extension or side panel alone doesn't give ChatGPT tab access.
- No browser: paste the text, or put a URL in the request for the session's web-fetch tool (such as WebFetch in Claude Code) to read. Highlights don't apply. Saving an answer Claude gave needs no browser at all.

## Destinations

ChatGPT defaults to a private editable Page when no explicit, retained, session, project, or user destination and no raw-file request wins, preserving the full in-chat clip with a verified Page link. Claude keeps conversation delivery by default. Missing required Page tools before any write allow explained Markdown chat/file fallback only for the built-in default; explicit or retained Pages require an alternative choice. Refusals and uncertain writes use Page recovery, never silent fallback.

| Destination | Needs |
| --- | --- |
| Editable Page (ChatGPT built-in default) | Current Page create/read/edit tools and access; Gleaner does not install tools or grant access |
| This conversation (`.md` in ChatGPT, `.html` in Claude; explicit, raw-file, or eligible fallback delivery in ChatGPT) | Nothing. Finding that chat again in a later session needs a host that can search past conversations, such as Claude Code desktop, or claude.ai with chat search turned on |
| Google Drive | The Google Drive connector, with permission to create files in the target folder |
| Cowork project | The Claude desktop app, open and connected |
| This project (`--to local`) | A Claude Code session |
| Any local folder (`--to <path>`, such as `./notes`) | Local file access: Claude Code, or a desktop session with the folder connected |
| Notion | The Notion connector |
| Artifact | A session that can publish artifacts, such as Claude Code |

claude.ai Projects aren't a destination: Cowork can read them but not write to them. See [Choosing where clips go](../README.md#choosing-where-clips-go).

## By skill

- **glean:** in ChatGPT, reading highlights and following an article's later pages need a browser with a JavaScript tool. With connected Chrome tabs, or a Work browser without one, name the part or paste it. Chrome allows one highlight at a time, so collect parts one by one.
- **youtube:** the transcript comes from YouTube's **Show transcript** panel in your own Chrome (the side panel or Claude in Chrome). In ChatGPT, a Work browser that can click opens that panel itself; with connected tabs, you open it in the video's tab. YouTube sends the panel empty to the Claude Code built-in browser, so without Claude in Chrome or Playwright connected, clips there are written from the description and chapters; paste the transcript for a fuller summary or to clip parts. Private, members-only, and age-restricted videos need you signed in to YouTube in that browser.
- **follow-up:** needs a Gleaner clip, recognized by its **Saved:** and **Category:** lines, its Notion properties, or the `Gleaner clip` generator line in an HTML clip. It reads a stored clip with its destination's tool (the Drive or Notion connector, the Artifact tool, or a local file read), so that tool must be available; an attached or pasted clip needs none. A clip given only in the conversation isn't stored, so a later session can't find it.
- **preferences:** settings persist in local user storage, with optional project overrides. Drive sync needs a Drive connector that can read and update the preferences document; a create-only connector leaves sync pending. Hosts without local file access can keep settings in a Google Drive document instead, if you choose to, which needs a connector that can create, read, and update it. Without either, settings last for the session only. See [Shared preferences](../README.md#shared-preferences).

Node.js isn't needed to use Gleaner. The plugin ships only instructions, metadata, and icons, and every host follows the same instructions directly.

## Jot

Jot is a separate plugin in the same marketplace, built for Claude first. It works without Gleaner.

- **A place for the Notes List,** one of: the Notion connector; the Google Drive and Google Sheets connectors; or a session that can write local files, such as Claude Code or Cowork. Without one, notes stay in the chat.
- **Links to chats:** Claude's search of past chats, turned on.
- **Reading a note aloud:** a session that can publish artifacts, and a view that offers Claude's voices. Elsewhere the page shows the note as text.
- **Speaking a note:** any microphone or dictation that puts text in the chat. Jot can't turn one on.

## Developing Gleaner and Jot

- Node.js 22 or newer and npm, then `npm ci`, `npm run validate`, and `npm test`.
- The Claude CLI on `PATH`, for the strict `claude plugin validate` checks. `npm run validate` prints a skip without it and the Validate workflow always runs them, but `npm run release` refuses to run without it.

See [Local development and validation](../README.md#local-development-and-validation).
