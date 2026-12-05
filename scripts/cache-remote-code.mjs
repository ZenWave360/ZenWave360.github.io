// Fills src/remote-code-cache.json with the code shown by <RemoteCode> / <CodeGeneration>.
// Usage: npm run sync:remote-code [-- --refresh]
//   default: fetch only entries missing from the cache
//   --refresh: refetch every referenced entry
// Never drops existing entries.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { remoteCodeCacheKey, transformGitHubUrl } from '../src/utils/remote-code-url.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cachePath = path.join(root, 'src/remote-code-cache.json');
const refresh = process.argv.includes('--refresh');

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (/\.(mdx|astro)$/.test(entry.name)) out.push(p);
  }
  return out;
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return m ? m[1] : undefined;
}

function collectRefs() {
  const refs = [];
  for (const file of walk(path.join(root, 'src'))) {
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(/<(RemoteCode|CodeGeneration)\b[^>]*?\/?>/gs)) {
      const tag = m[0];
      const prefixes = m[1] === 'RemoteCode' ? [['url', 'visibleRange', 'language']] : [
        ['sourceUrl', 'sourceVisibleRange', 'sourceLanguage'],
        ['outputUrl', 'outputVisibleRange', 'outputLanguage'],
      ];
      for (const [u, r, l] of prefixes) {
        const url = attr(tag, u);
        if (url && url.startsWith('https://github.com/')) {
          refs.push({ url, visibleRange: attr(tag, r), language: attr(tag, l), file: path.relative(root, file) });
        }
      }
    }
  }
  return refs;
}

function slice(content, visibleRange) {
  if (!visibleRange) return content;
  const [start, end] = visibleRange.split(',').map((part) => Number(part.trim()));
  const lines = content.split('\n');
  if (!(start >= 1 && end >= start && end <= lines.length)) {
    throw new Error(`visibleRange ${visibleRange} out of bounds (${lines.length} lines)`);
  }
  return lines.slice(start - 1, end).join('\n');
}

const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
const fetched = new Map();
let added = 0;
let failed = 0;
for (const ref of collectRefs()) {
  const key = remoteCodeCacheKey(ref.url, ref.visibleRange);
  if (cache[key] && !refresh) continue;
  const fetchUrl = transformGitHubUrl(ref.url);
  try {
    if (!fetched.has(fetchUrl)) {
      const res = await fetch(fetchUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      fetched.set(fetchUrl, (await res.text()).replace(/\r\n/g, '\n'));
    }
    const ext = path.extname(new URL(fetchUrl).pathname).slice(1);
    cache[key] = {
      originalUrl: ref.url,
      url: fetchUrl,
      sourceUrl: ref.url,
      language: ref.language || ext || 'text',
      visibleRange: ref.visibleRange || null,
      content: slice(fetched.get(fetchUrl), ref.visibleRange),
    };
    added++;
    console.log(`ok   ${key}`);
  } catch (error) {
    failed++;
    console.error(`FAIL ${key} (${ref.file}): ${error.message}`);
  }
}

fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2) + '\n');
console.log(`${added} entries written, ${failed} failed, ${Object.keys(cache).length} in cache`);
if (failed) process.exitCode = 1;
