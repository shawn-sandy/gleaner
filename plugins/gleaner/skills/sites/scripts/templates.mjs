// Supported revisions are measured from files, never from a site's claims.
import { createHash } from 'node:crypto';

export const digest = (data) => createHash('sha256').update(data).digest('hex');
const title = '<title>Gleaner · Personal library</title>';
const results = '<div id="results"></div>';
const region = '<div id="results" role="region" aria-label="Library results"></div>';
const marker = (id) => id ? `<meta name="gleaner-template" content="${id}" />` : '';

export const profiles = {
  private: {
    base: '2.15.23',
    target: 'static-2',
    original: '66b482d63350d10d61d52cfa87cc0822d01fbf5d7305de4fe0bd834e779f1e91',
  },
  public: {
    base: '2.15.23-r2.1',
    target: 'r2-2',
    original: '847c8d3dbf32261a00b969d3c6bd27c8475efcd78436d935c44e7e47d77beefe',
    // Known R2/D1 shell with server-side owner filtering. Never replace with static files.
    assets: 'ea97eb3ab1dea9a4fd1c681c1d3b4788d888b052e0dfd1e0969423f5cfb08d17',
  },
};

export function revisions(html, profile) {
  const previous = marker(profile === profiles.private ? null : profile.base) + title;
  const next = marker(profile.target) + title;
  const legacy = html.replace(next, previous).replace(region, results);
  const current = legacy.replace(previous, next).replace(results, region);
  if (digest(legacy) !== profile.original || (html !== legacy && html !== current))
    throw Error('Unknown or customized site template');
  return { legacy, current, installed: html === current ? profile.target : profile.base };
}
