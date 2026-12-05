// Shared by RemoteCode.astro and scripts/cache-remote-code.mjs: keep cache keys identical.

// Refs that contain a slash. GitHub blob URLs are ambiguous for them, so they are listed here.
const MULTI_SEGMENT_TAGS = [/^(website-docs\/[^/]+)\/(.+)$/];

/** github.com blob URL -> raw.githubusercontent.com URL (the cache key prefix). */
export function transformGitHubUrl(inputUrl) {
  if (!inputUrl) return inputUrl;
  const match = inputUrl.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
  if (!match) return inputUrl;
  const [, user, repo, refAndPath] = match;
  for (const pattern of MULTI_SEGMENT_TAGS) {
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
