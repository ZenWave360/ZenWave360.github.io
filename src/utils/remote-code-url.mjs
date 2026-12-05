// Shared by RemoteCode.astro and scripts/cache-remote-code.mjs: keep cache keys identical.

// Tags, mapped to refs/tags. Refs that contain a slash are ambiguous in GitHub blob URLs, so they are listed here.
// Single-segment tags with no branch of the same name are listed too (v20260120 is also a branch: refs/heads).
const TAG_REFS = [/^(website-docs\/[^/]+)\/(.+)$/, /^(v20261205)\/(.+)$/];

/** github.com blob URL -> raw.githubusercontent.com URL (the cache key prefix). */
export function transformGitHubUrl(inputUrl) {
  if (!inputUrl) return inputUrl;
  const match = inputUrl.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
  if (!match) return inputUrl;
  const [, user, repo, refAndPath] = match;
  for (const pattern of TAG_REFS) {
    const tag = refAndPath.match(pattern);
    if (tag) return `https://raw.githubusercontent.com/${user}/${repo}/refs/tags/${tag[1]}/${tag[2]}`;
  }
  // single-segment ref: unchanged mapping, existing cache keys use it
  const slash = refAndPath.indexOf('/');
  if (slash < 0) return inputUrl;
  const branch = refAndPath.slice(0, slash);
  const filePath = refAndPath.slice(slash + 1);
  return `https://raw.githubusercontent.com/${user}/${repo}/refs/heads/${branch}/${filePath}`;
}

/** Cache key used by RemoteCode and the sync script. */
export function remoteCodeCacheKey(url, visibleRange) {
  return `${transformGitHubUrl(url) || ''}:${visibleRange || 'full'}`;
}
