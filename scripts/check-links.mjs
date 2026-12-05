#!/usr/bin/env node
// Checks built site (dist/) for broken internal links, anchors and images.
// Scans HTML pages (a/link href, img/source src+srcset, og:image, inline + CSS url())
// and Markdown twins (dist/<slug>.md next to dist/<slug>/index.html), plus src/redirects.json targets.
// Usage: node scripts/check-links.mjs [distDir]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, posix, relative, sep } from 'node:path';

const root = process.argv[2] ?? 'dist';
const SITE_HOSTS = ['www.zenwave360.io', 'zenwave360.io', 'zenwave360.github.io'];
// paths on the site domain served by other GitHub Pages repos, not by this build
const EXTERNAL_PREFIXES = ['/maven-snapshots/'];

if (!existsSync(root)) {
  console.log(`${root} not found (build first?)`);
  process.exit(1);
}

const html = [];
const twins = [];
const css = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name !== 'pagefind') walk(path);
    } else if (name.endsWith('.html')) html.push(path);
    else if (name.endsWith('.css')) css.push(path);
    else if (name.endsWith('.md') && existsSync(join(dir, name.slice(0, -3), 'index.html'))) twins.push(path);
  }
};
walk(root);

const toUrlPath = (file) => '/' + relative(root, file).split(sep).join('/');
const decode = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};
const unescapeHtml = (s) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// resolve a URL path to a file in dist, or null
const resolveFile = (path) => {
  const p = decode(path);
  const candidates = p.endsWith('/') ? [p + 'index.html', p.slice(0, -1) + '.html'] : [p, p + '/index.html', p + '.html'];
  for (const c of candidates) {
    const f = join(root, ...c.split('/').filter(Boolean));
    if (existsSync(f) && statSync(f).isFile()) return f;
  }
  return null;
};

const idCache = new Map();
const idsOf = (file) => {
  if (!idCache.has(file)) {
    const src = readFileSync(file, 'utf8');
    const ids = new Set();
    for (const m of src.matchAll(/\s(?:id|name)=["']?([^"'\s>]+)/g)) ids.add(decode(unescapeHtml(m[1])));
    idCache.set(file, ids);
  }
  return idCache.get(file);
};
// astro redirect pages: <meta http-equiv="refresh" content="0;url=...">
const redirectTarget = (file) => {
  const m = readFileSync(file, 'utf8').match(/http-equiv="refresh"\s+content="\d+;url=([^"]+)"/);
  return m ? unescapeHtml(m[1]) : null;
};

const problems = [];
const report = (from, kind, url, why) => problems.push(`${from}: [${kind}] ${url} -> ${why}`);

// check one reference; base is the URL path of the referencing document
const check = (from, base, kind, raw, { anchors = true } = {}) => {
  let url = unescapeHtml(raw.trim());
  if (!url || /^(mailto:|tel:|javascript:|data:|blob:|#$)/i.test(url)) return;
  if (/^(https?:)?\/\//i.test(url)) {
    const u = new URL(url, 'https://x');
    if (!SITE_HOSTS.includes(u.hostname)) return;
    url = u.pathname + u.search + u.hash;
  } else if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return;
  const resolved = new URL(url, 'https://site' + base);
  if (EXTERNAL_PREFIXES.some((prefix) => resolved.pathname.startsWith(prefix))) return;
  const file = resolveFile(resolved.pathname);
  if (!file) return report(from, kind, url, 'missing');
  if (!anchors || !resolved.hash || resolved.hash === '#' || !file.endsWith('.html')) return;
  let target = file;
  const redirect = redirectTarget(file);
  if (redirect) {
    if (/^https?:/.test(redirect)) return;
    target = resolveFile(new URL(redirect, 'https://site' + resolved.pathname).pathname);
    if (!target) return report(from, kind, url, `redirect target ${redirect} missing`);
  }
  const id = decode(resolved.hash.slice(1));
  if (id === 'top' || id.startsWith(':~:')) return;
  if (!idsOf(target).has(id)) report(from, kind, url, `anchor #${id} not found`);
};

const srcsetUrls = (v) => v.split(/,\s+/).map((s) => s.trim().split(/\s+/)[0]).filter(Boolean);
const cssUrls = (text) => [...text.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)]
    .map((m) => m[2])
    .filter((u) => !/^(#|%23)/.test(u)); // in-document SVG references

for (const file of html) {
  const base = toUrlPath(file);
  const from = relative(root, file);
  // strip code/pre content and scripts so example snippets are not checked
  const src = readFileSync(file, 'utf8').replace(/<script\b[\s\S]*?<\/script>/gi, '');
  for (const m of src.matchAll(/<(a|link|img|source|meta|image|use|video|audio|iframe)\b([^>]*)>/gi)) {
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    const attr = (n) => attrs.match(new RegExp(`\\s${n}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
    const val = (n) => {
      const a = attr(n);
      return a ? (a[1] ?? a[2] ?? a[3]) : null;
    };
    if (tag === 'a' || tag === 'link') {
      const href = val('href');
      const rel = (val('rel') || '').toLowerCase();
      if (href && !/preconnect|dns-prefetch|alternate/.test(rel)) check(from, base, tag === 'a' ? 'link' : 'asset', href);
      else if (href && rel.includes('alternate')) check(from, base, 'asset', href, { anchors: false });
    } else if (tag === 'meta') {
      const prop = (val('property') || val('name') || '').toLowerCase();
      if (/^(og:image|twitter:image)$/.test(prop) && val('content')) check(from, base, 'image', val('content'));
    } else {
      for (const n of ['src', 'href', 'xlink:href', 'poster']) if (val(n)) check(from, base, 'image', val(n), { anchors: false });
      if (val('srcset')) for (const u of srcsetUrls(val('srcset'))) check(from, base, 'image', u);
    }
  }
  for (const m of src.matchAll(/style="([^"]*)"/gi)) for (const u of cssUrls(unescapeHtml(m[1]))) check(from, base, 'image', u);
  for (const m of src.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) for (const u of cssUrls(m[1])) check(from, base, 'image', u);
}

for (const file of css) {
  const base = toUrlPath(file);
  for (const u of cssUrls(readFileSync(file, 'utf8'))) check(relative(root, file), base, 'image', u);
}

for (const file of twins) {
  // links in twins are written for the HTML page, so resolve against /<slug>/
  const base = toUrlPath(file).slice(0, -3) + '/';
  const from = relative(root, file);
  const text = readFileSync(file, 'utf8')
    .replace(/^---\n[\s\S]*?\n---\n/, '')
    .replace(/^(\s*)(`{3,}|~{3,})[^\n]*\n[\s\S]*?\n\s*\2[^\n]*$/gm, '')
    .replace(/`[^`\n]*`/g, '');
  for (const m of text.matchAll(/(!?)\[(?:[^\]\[]|\[[^\]]*\])*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
    check(from, base, m[1] ? 'image' : 'link', m[2]);
  }
  for (const m of text.matchAll(/^\s*\[[^\]]+\]:\s*<?(\S+?)>?(?:\s|$)/gm)) check(from, base, 'link', m[1]);
}

// redirects.json targets
const redirectsFile = join(dirname(root), 'src', 'redirects.json');
if (existsSync(redirectsFile)) {
  const redirects = JSON.parse(readFileSync(redirectsFile, 'utf8'));
  for (const [source, target] of Object.entries(redirects)) {
    if (!resolveFile(source)) report('src/redirects.json', 'redirect', source, 'source page not generated');
    if (!/^https?:/.test(target)) check('src/redirects.json', '/', 'redirect', target);
  }
}

const unique = [...new Set(problems)].sort();
for (const p of unique) console.log(p);
console.log(`${html.length} html, ${twins.length} markdown twins, ${css.length} css checked, ${unique.length} problem(s).`);
process.exit(unique.length ? 1 : 0);
