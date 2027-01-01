'use strict';
const group = $('#group'),
  kind = $('#kind'),
  sort = $('#sort'),
  fav = $('#fav'),
  query = $('input'),
  out = $('#results');
const nav = [...document.querySelectorAll('nav button')],
  views = [...document.querySelectorAll('.views button')];
const theme = $('#theme'),
  dark = matchMedia('(prefers-color-scheme: dark)');
const notice = $('#notice');
function remember(key, value) {
  try {
    localStorage.setItem('gleaner.' + key, JSON.stringify(value));
  } catch {}
}
function recall(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('gleaner.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
theme.value = recall('theme', 'system');
function applyTheme() {
  document.documentElement.dataset.theme =
    theme.value === 'system' ? (dark.matches ? 'dark' : 'light') : theme.value;
}
theme.onchange = () => {
  remember('theme', theme.value);
  applyTheme();
};
dark.addEventListener('change', applyTheme);
applyTheme();

const stars = recall('favorites', []);
let favorites = new Set(Array.isArray(stars) ? stars : []);
let list = recall('list', false),
  page = 0,
  only = false,
  clips = [],
  chats = [],
  collections = [];
const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries)
      if (isIntersecting) {
        paint(target, Number(target.dataset.n));
        observer.unobserve(target);
      }
  },
  { rootMargin: '350px' },
);
function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}
function link(url, label) {
  const a = element('a', '', label);
  if (new URL(url).protocol !== 'https:') throw Error('Invalid link');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}
function reset(next) {
  page = next;
  query.value = group.value = kind.value = '';
  only = false;
  sort.selectedIndex = next === 1 ? 2 : 0;
  render();
}
nav.forEach((button, i) => (button.onclick = () => reset(i)));
$('.brand').onclick = () => reset(0);
views.forEach(
  (button, i) =>
    (button.onclick = () => {
      list = !!i;
      remember('list', list);
      render();
    }),
);
fav.onclick = () => {
  only = !only;
  render();
};
query.oninput = group.onchange = kind.onchange = sort.onchange = render;
document.onkeydown = (e) => {
  if (
    !document.querySelector('dialog[open]') &&
    e.key === '/' &&
    e.target !== query &&
    !e.metaKey &&
    !e.ctrlKey
  ) {
    e.preventDefault();
    query.focus();
  }
};
function card(row, i) {
  const article = element('article'),
    body = element('div', 'body'),
    heading = element('h2');
  if (page !== 2) {
    const art = element('canvas');
    art.setAttribute('aria-hidden', 'true');
    art.dataset.n = row.id ? parseInt(row.id.slice(0, 6), 16) % 18 : i;
    article.append(art);
    observer.observe(art);
  }
  article.append(body);
  if (page === 1) {
    const button = element('button', '', row.title);
    button.onclick = () => {
      reset(0);
      group.value = row.title;
      render();
      group.focus();
    };
    heading.append(button);
    body.append(heading, element('div', 'meta', row.total + ' gleans'));
    return article;
  }
  if (page === 2) {
    heading.append(link(row.url, row.title));
    body.append(element('div', 'meta', 'ChatGPT'), heading);
    return article;
  }
  const star = element('button', 'star');
  star.setAttribute('aria-label', 'Favorite ' + row.title);
  star.setAttribute('aria-pressed', favorites.has(row.id));
  star.innerHTML = icon('star');
  star.onclick = () => {
    if (favorites.has(row.id)) favorites.delete(row.id);
    else favorites.add(row.id);
    remember('favorites', [...favorites]);
    star.setAttribute('aria-pressed', favorites.has(row.id));
    if (only) {
      render();
      fav.focus();
    }
  };
  article.prepend(star);
  const meta = element('div', 'meta'),
    badge = element('b');
  badge.innerHTML = icon(Object.hasOwn(paths, row.kind) ? row.kind : 'Article');
  badge.append(row.kind);
  meta.append(badge);
  if (row.source) {
    const domain = element('span');
    domain.append(
      link(row.source, new URL(row.source).hostname.replace(/^www\./, '')),
    );
    meta.append(domain);
  }
  heading.append(link(row.links[0].url, row.title));
  const base = element('div', 'base'),
    date = element(
      'time',
      '',
      new Date(row.saved).toLocaleDateString(undefined, {
        dateStyle: 'medium',
      }),
    );
  date.dateTime = row.saved;
  base.append(element('span', 'tag', row.category), date);
  for (const copy of row.links.slice(1))
    base.append(link(copy.url, copy.label));
  row.chats.forEach((url, index) =>
    base.append(link(url, index ? 'Chat ' + (index + 1) : 'Chat')),
  );
  body.append(meta, heading, base);
  return article;
}
function render() {
  observer.disconnect();
  nav.forEach((button, i) =>
    i === page
      ? button.setAttribute('aria-current', 'page')
      : button.removeAttribute('aria-current'),
  );
  $('h1').textContent = [group.value || 'All gleans', 'Collections', 'Chats'][
    page
  ];
  query.placeholder = [
    'Search gleans…',
    'Search collections…',
    'Search chats…',
  ][page];
  query.setAttribute('aria-label', query.placeholder);
  $('.filters').hidden = page !== 0;
  fav.setAttribute('aria-pressed', only);
  views.forEach((v, i) => v.setAttribute('aria-pressed', !!i === list));
  out.className = list ? 'list' : '';
  const needle = query.value.trim().toLowerCase();
  const items = [clips, collections, chats][page].filter(
    (row) =>
      (page !== 0 ||
        ((!group.value || row.category === group.value) &&
          (!kind.value || row.kind === kind.value) &&
          (!only || favorites.has(row.id)))) &&
      [row.title, row.category, row.kind, row.source]
        .join(' ')
        .toLowerCase()
        .includes(needle),
  );
  items.sort((a, b) =>
    sort.selectedIndex >= 2
      ? a.title.localeCompare(b.title)
      : b.saved.localeCompare(a.saved),
  );
  if (sort.selectedIndex % 2) items.reverse();
  $('#count').textContent = items.length;
  out.replaceChildren(...items.map(card));
  if (!items.length) {
    const empty = element(
      'div',
      'empty',
      !clips.length
        ? 'No saved gleans yet.'
        : page === 2 && !chats.length
          ? 'No linked chats.'
          : 'No matching results.',
    );
    if (query.value || only || group.value || kind.value) {
      const clear = element('button', '', 'Clear filters');
      clear.onclick = () => {
        reset(page);
        query.focus();
      };
      empty.append(clear);
    }
    out.append(empty);
  }
}
async function loadLibrary() {
  try {
    const response = await fetch('/library.json', {
      cache: 'no-store',
      mode: 'same-origin',
      redirect: 'error',
    });
    if (!response.ok) throw Error('Library unavailable');
    const data = await response.json();
    clips = data.clips.sort((a, b) => b.saved.localeCompare(a.saved));
    let migrated = false;
    for (const item of clips) {
      for (const alias of item.favoriteAliases ?? []) {
        if (favorites.delete(alias)) {
          favorites.add(item.id);
          migrated = true;
        }
      }
    }
    if (migrated) remember('favorites', [...favorites]);
    const categories = new Map(),
      threads = new Map();
    for (const item of clips) {
      if (!categories.has(item.category))
        categories.set(item.category, {
          title: item.category,
          saved: item.saved,
          total: 0,
        });
      categories.get(item.category).total++;
      for (const url of item.chats)
        if (!threads.has(url))
          threads.set(url, { url, title: item.title, saved: item.saved });
    }
    collections = [...categories.values()];
    chats = [...threads.values()];
    for (const name of [...categories.keys()].sort())
      group.add(new Option(name, name));
    for (const type of [...new Set(clips.map((x) => x.kind))].sort())
      kind.add(new Option(type + 's', type));
    notice.hidden = !data.partial;
    notice.textContent = data.partial
      ? 'Some sources were unavailable. Saved results may be out of date.'
      : '';
    render();
  } catch {
    clips = [];
    collections = [];
    chats = [];
    out.replaceChildren();
    notice.hidden = false;
    notice.textContent =
      'Could not open this private library. Check access and reload.';
  }
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload();
});
loadLibrary();
