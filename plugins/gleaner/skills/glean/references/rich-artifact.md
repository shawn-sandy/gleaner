# Rich artifact clip

Read this with glean step 6 when the destination is Artifact. It replaces the plain step 6 template for artifacts only; chat HTML files, HTML companions, and attachments keep the plain template. The clip's content is unchanged: same sections, same order, same links, same follow-up prompt. Only the page around it is richer.

## What makes it rich

Fill the template below from the step 3 summary, with the plain template's rules (header rows, headings, escaping, short title, no copy of the source's branding). Then add only the parts the clip earns:

- **Hero:** the category as a small label, the full title as the h1, the TL;DR as a lead paragraph under it, and a row with the Saved date, the Type, and an "Open source" link. The other header lines (Note, Scope, Supersedes, Channel, Video, Tags) go in the details list under the hero, as rows. A clip with no TL;DR (a single answer) shows the question as the lead instead.
- **Key points as cards:** each Key point becomes a card, its bold claim as the card's heading and the rest as its text. Takeaways become cards too, in their own section. Notable details and Further reading stay lists.
- **Steps as a numbered track:** a tutorial's Steps section keeps its numbered list, styled as a track with large step numbers. Video Key moments keep their timestamp links first on each line.
- **Copy buttons on code:** every code block, and the follow-up prompt, gets a Copy button. The template's script adds them, so write each block as a plain pre with a code element inside, as the plain template does. Never add a copy button to anything that isn't code or the prompt.
- **Interactive data, only from real figures:** when the clip itself holds at least three comparable numbers in one unit (prices, timings, sizes, counts, percentages, scores), add a Data section after Key points (or Steps) with a chart and a table of those same figures. Take every value and label from the clip's text; never estimate, round further, or add a figure the clip doesn't state, and leave the section out when the figures aren't comparable or there are fewer than three. Put the figures in the JSON block (see below); the script draws the bars and makes the table sortable. A table the clip already has that is mostly numbers gets the same sort buttons by adding `data-sortable` to it; it needs no chart.
- **Nothing else is added.** No images from the source, no embedded pages, no external scripts, fonts, or stylesheets, and no network requests: the page must work offline and inside a sandbox.

## The data block

Write the figures as JSON in a script element of type `application/json` with the id `clip-data`, an object with `unit` (a short unit string, or an empty string) and `points` (an array of objects with `label` and `value`, value a plain number). Escape every less-than sign in the JSON as the six characters backslash, u, 0, 0, 3, c, so page text can't close the script. Example: `{"unit": "ms", "points": [{"label": "Fade", "value": 150}, {"label": "Slide", "value": 300}]}`.

## Template

Replace each `[[…]]` placeholder and leave out the parts the clip doesn't earn, along with their wrapper elements. Keep the style and script as written, so every clip looks and behaves the same.

```html
<title>[[short name]]</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="generator" content="Gleaner clip">
<style>
  :root { --bg: #f6f7f4; --fg: #1f2523; --muted: #5d6863; --line: #d8ded9; --card: #ffffff; --accent: #2d6a5d; --accent-soft: #dcebe6; --code: #eaeeeb; --sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace }
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #151a18; --fg: #e3e8e5; --muted: #9ba6a1; --line: #2d3633; --card: #1c2220; --accent: #80c4b3; --accent-soft: #23352f; --code: #1e2522; color-scheme: dark } }
  :root[data-theme="dark"] { --bg: #151a18; --fg: #e3e8e5; --muted: #9ba6a1; --line: #2d3633; --card: #1c2220; --accent: #80c4b3; --accent-soft: #23352f; --code: #1e2522; color-scheme: dark }
  * { box-sizing: border-box }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 1rem/1.6 var(--sans) }
  main { max-width: 48rem; margin: 0 auto; padding-block: 0 3rem; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)) }
  .hero { padding: 2.5rem 0 1.5rem; border-bottom: 1px solid var(--line) }
  .label { display: inline-block; font-size: 0.75rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--accent); background: var(--accent-soft); border-radius: 999px; padding: 0.15rem 0.6rem }
  h1 { font-size: clamp(1.75rem, 4vw, 2.5rem); line-height: 1.2; text-wrap: balance; margin: 0.75rem 0 }
  .lead { font-size: 1.125rem; color: var(--fg); margin: 0 0 1rem }
  .meta { display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; font-size: 0.875rem; color: var(--muted) }
  h2 { font-size: 1.25rem; margin: 2.5rem 0 0.75rem }
  h3 { font-size: 1rem; margin: 1.5rem 0 0.25rem }
  a { color: var(--accent); overflow-wrap: anywhere }
  a:focus-visible, button:focus-visible, pre:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px }
  dl { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 0.25rem 1rem; margin: 1.25rem 0 0; font-size: 0.875rem }
  dt { color: var(--muted); font-size: 0.75rem; letter-spacing: 0.06em; text-transform: uppercase; padding-top: 0.125rem }
  dd { margin: 0; min-width: 0 }
  .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr)); gap: 0.75rem; padding: 0; list-style: none }
  .cards li { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 1rem }
  .cards li + li { margin-top: 0 }
  .cards h3 { margin: 0 0 0.25rem; font-size: 1rem }
  .cards p { margin: 0; color: var(--muted) }
  ol.track { list-style: none; counter-reset: step; padding: 0 }
  ol.track li { counter-increment: step; position: relative; padding: 0 0 1rem 3rem }
  ol.track li::before { content: counter(step); position: absolute; left: 0; top: 0; width: 2rem; height: 2rem; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); font-weight: 600 }
  ul { padding-left: 1.25rem }
  li + li { margin-top: 0.375rem }
  code { font-family: var(--mono); font-size: 0.875em; background: var(--code); border-radius: 4px; padding: 0.1em 0.3em }
  .code { position: relative }
  pre { overflow-x: auto; background: var(--code); border-radius: 8px; padding: 0.75rem 1rem; margin: 0.75rem 0 }
  pre code { background: none; padding: 0 }
  pre.prompt { white-space: pre-wrap; overflow-wrap: anywhere; padding-right: 5rem }
  .copy { position: absolute; top: 0.4rem; right: 0.4rem; font: 0.75rem var(--sans); color: var(--fg); background: var(--card); border: 1px solid var(--line); border-radius: 6px; padding: 0.25rem 0.6rem; cursor: pointer }
  .copy:hover { border-color: var(--accent) }
  figure { margin: 0.75rem 0; background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 1rem }
  .bars { display: grid; gap: 0.5rem }
  .bar { display: grid; grid-template-columns: minmax(6rem, 30%) 1fr; gap: 0.75rem; align-items: center; font-size: 0.875rem; border-radius: 6px }
  .bar:focus-visible, .bar:hover { background: var(--accent-soft) }
  .bar span:first-child { overflow-wrap: anywhere }
  .bar i { display: block; height: 1.25rem; border-radius: 4px; background: var(--accent); min-width: 2px; transition: width 0.4s ease }
  .bar b { font-weight: 600; margin-left: 0.5rem; white-space: nowrap }
  .track-bar { display: flex; align-items: center }
  table { width: 100%; border-collapse: collapse; font-size: 0.875rem; margin-top: 0.75rem }
  th, td { text-align: left; padding: 0.4rem 0.5rem; border-bottom: 1px solid var(--line) }
  th button { font: inherit; font-weight: 600; color: inherit; background: none; border: 0; padding: 0; cursor: pointer }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums }
  hr { border: 0; border-top: 1px solid var(--line); margin: 2.5rem 0 1.5rem }
  @media (prefers-reduced-motion: reduce) { .bar i { transition: none } }
</style>
<main>
  <header class="hero">
    <span class="label">[[category]]</span>
    <h1>[[clip title]]</h1>
    <p class="lead">[[TL;DR, or the question for a single-answer clip]]</p>
    <div class="meta"><span>Saved [[YYYY-MM-DD]]</span><span>[[type]]</span><a href="[[URL]]">Open source</a></div>
    <dl>
      <dt>Tags</dt><dd>[[#tag #tag #tag]]</dd>
      <dt>Note</dt><dd>[[the user's note]]</dd>
    </dl>
  </header>
  <h2>How it works</h2>
  <p>[[one short paragraph]]</p>
  <h2>Key points</h2>
  <ul class="cards">
    <li><h3>[[bold claim]]</h3><p>[[what it means]]</p></li>
  </ul>
  <h2>Data</h2>
  <figure>
    <figcaption>[[what the figures measure, with the unit]]</figcaption>
    <div class="bars" id="clip-bars"></div>
    <table data-sortable>
      <thead><tr><th>[[label heading]]</th><th class="num">[[value heading]]</th></tr></thead>
      <tbody><tr><td>[[label]]</td><td class="num">[[value]]</td></tr></tbody>
    </table>
  </figure>
  <script type="application/json" id="clip-data">[[the data block]]</script>
  <h2>Notable details</h2>
  <ul>
    <li>[[one detail]]</li>
  </ul>
  <h2>Takeaways</h2>
  <ul class="cards">
    <li><h3>[[bold claim]]</h3><p>[[what to do with it]]</p></li>
  </ul>
  [[the clip's remaining sections, in order]]
</main>
<script>
// @ts-check
(() => {
  /** Copies text, falling back to a selection where the clipboard API is blocked. */
  /** @param {HTMLElement} source @returns {Promise<boolean>} */
  const copyText = async source => {
    const text = source.textContent ?? '';
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      try { return document.execCommand('copy'); } catch { return false; }
    }
  };

  for (const pre of document.querySelectorAll('pre')) {
    if (!(pre instanceof HTMLElement)) continue;
    pre.tabIndex = 0;
    const wrap = document.createElement('div');
    wrap.className = 'code';
    pre.replaceWith(wrap);
    wrap.append(pre);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', pre.classList.contains('prompt') ? 'Copy follow-up prompt' : 'Copy code');
    button.addEventListener('click', async () => {
      const ok = await copyText(pre);
      button.textContent = ok ? 'Copied' : 'Press Ctrl+C';
      window.setTimeout(() => { button.textContent = 'Copy'; }, 1800);
    });
    wrap.append(button);
  }

  /** @typedef {{ label: string, value: number }} Point */
  /** @param {unknown} value @returns {value is Point} */
  const isPoint = value => typeof value === 'object' && value !== null
    && typeof (/** @type {Record<string, unknown>} */ (value)).label === 'string'
    && Number.isFinite((/** @type {Record<string, unknown>} */ (value)).value);

  const dataEl = document.getElementById('clip-data');
  const bars = document.getElementById('clip-bars');
  if (dataEl && bars) {
    try {
      /** @type {unknown} */
      const parsed = JSON.parse(dataEl.textContent ?? '');
      const record = /** @type {Record<string, unknown>} */ (parsed ?? {});
      const unit = typeof record.unit === 'string' ? record.unit : '';
      const points = Array.isArray(record.points) ? record.points.filter(isPoint) : [];
      const max = Math.max(...points.map(p => Math.abs(p.value)), 0);
      if (points.length >= 3 && max > 0) {
        for (const point of points) {
          const row = document.createElement('div');
          row.className = 'bar';
          row.tabIndex = 0;
          row.setAttribute('role', 'img');
          row.setAttribute('aria-label', `${point.label}: ${point.value}${unit ? ` ${unit}` : ''}`);
          const name = document.createElement('span');
          name.textContent = point.label;
          const track = document.createElement('span');
          track.className = 'track-bar';
          const fill = document.createElement('i');
          fill.style.width = '0%';
          const amount = document.createElement('b');
          amount.textContent = `${point.value.toLocaleString()}${unit ? ` ${unit}` : ''}`;
          track.append(fill, amount);
          row.append(name, track);
          bars.append(row);
          requestAnimationFrame(() => { fill.style.width = `${(Math.abs(point.value) / max) * 80}%`; });
        }
      } else {
        bars.remove();
      }
    } catch {
      bars.remove();
    }
  }

  for (const table of document.querySelectorAll('table[data-sortable]')) {
    const body = table.querySelector('tbody');
    if (!body) continue;
    table.querySelectorAll('thead th').forEach((th, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = th.textContent ?? '';
      th.textContent = '';
      th.append(button);
      th.setAttribute('aria-sort', 'none');
      button.addEventListener('click', () => {
        const ascending = th.getAttribute('aria-sort') !== 'ascending';
        table.querySelectorAll('thead th').forEach(other => other.setAttribute('aria-sort', 'none'));
        th.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
        /** @param {Element} row */
        const cell = row => row.children[index]?.textContent?.trim() ?? '';
        const rows = [...body.querySelectorAll('tr')].sort((a, b) => {
          const [x, y] = [cell(a), cell(b)];
          /** @param {string} text @returns {number | null} */
          const numeric = text => {
            const digits = text.replace(/[^\d.-]/g, '');
            const value = Number(digits);
            return /\d/.test(digits) && Number.isFinite(value) ? value : null;
          };
          const [nx, ny] = [numeric(x), numeric(y)];
          const order = nx !== null && ny !== null ? nx - ny : x.localeCompare(y);
          return ascending ? order : -order;
        });
        body.append(...rows);
      });
    });
  }
})();
</script>
```

## Checks before publishing

- Every value in the data block and table appears in the clip's own text, with the same label and unit.
- No external URL appears in a src, link, or script; the only links are the clip's own anchors.
- The page reads correctly with the script off: content, code, and the figures table are all in the HTML, and the script only adds buttons, bars, and sorting.
