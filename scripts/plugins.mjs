// @ts-check
// The plugins this repository releases, each with its own version, changelog, and tags.

/** @typedef {{ title: string, manifest: string, readme: string, tag: string, branch: string }} Plugin */
// readme: holds the changelog as its last section. tag and branch: what goes before X.Y.Z.

/** @type {Record<string, Plugin>} */
export const plugins = {
  gleaner: { title: 'Gleaner', manifest: 'plugins/gleaner/.claude-plugin/plugin.json', readme: 'README.md', tag: 'v', branch: 'release/' },
  jot: { title: 'Jot', manifest: 'plugins/jot/.claude-plugin/plugin.json', readme: 'plugins/jot/README.md', tag: 'jot-v', branch: 'release/jot-' },
};

/**
 * @param {string} name
 * @returns {Plugin}
 */
export function plugin(name) {
  const found = Object.hasOwn(plugins, name) ? plugins[name] : undefined;
  if (!found) throw new Error(`unknown plugin "${name}": expected ${Object.keys(plugins).join(' or ')}`);
  return found;
}
