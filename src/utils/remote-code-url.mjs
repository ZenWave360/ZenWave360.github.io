// Shared by RemoteCode.astro, plain-markdown.ts and scripts/cache-remote-code.mjs.

const BLOB = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/;

/** Strips the #fragment and ?query of a URL. */
function stripFragment(url) {
  return url.replace(/[?#].*$/, '');
}

/**
 * github.com blob URL -> raw.githubusercontent.com URL, used only to fetch.
 * raw.githubusercontent.com/<o>/<r>/<ref>/<path> resolves branches, tags and refs with slashes.
 */
export function transformGitHubUrl(inputUrl) {
  if (!inputUrl) return inputUrl;
  const match = stripFragment(inputUrl).match(BLOB);
  if (!match) return inputUrl;
  const [, user, repo, refAndPath] = match;
  return `https://raw.githubusercontent.com/${user}/${repo}/${refAndPath}`;
}

/**
 * Cache key used by RemoteCode, plain-markdown and the sync script.
 * Keyed by the source URL (no fragment) + visibleRange, independent of the fetch URL.
 */
export function remoteCodeCacheKey(url, visibleRange) {
  return `${url ? stripFragment(url) : ''}:${visibleRange || 'full'}`;
}
