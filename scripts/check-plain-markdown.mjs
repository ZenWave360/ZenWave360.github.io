#!/usr/bin/env node
// Checks generated Markdown twins (dist/<slug>.md next to dist/<slug>/index.html) for
// JSX/HTML leftovers outside code: any `<` or `{` outside fenced/inline code and autolinks fails.
// Usage: node scripts/check-plain-markdown.mjs [distDir]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'dist';
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    // only page twins, not other .md assets copied from public/
    else if (name.endsWith('.md') && existsSync(join(dir, name.slice(0, -3), 'index.html'))) files.push(path);
  }
};
walk(root);

let failures = 0;
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split('\n');
  let fence = null;
  let inFrontmatter = lines[0] === '---';
  lines.forEach((line, i) => {
    if (inFrontmatter) {
      if (i > 0 && line === '---') inFrontmatter = false;
      return;
    }
    const marker = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !line.trim().slice(marker[1].length)) fence = null;
      return;
    }
    if (marker) {
      fence = marker[1];
      return;
    }
    const prose = line
      .replace(/(`+)[\s\S]*?\1/g, '') // inline code
      .replace(/<https?:\/\/[^>\s]+>/g, '') // autolinks
      .replace(/\\[<{]/g, ''); // escaped literals (`\<`, `\{`) are prose, not JSX
    if (/[<{]/.test(prose)) {
      failures++;
      console.log(`${file}:${i + 1}: ${line.trim().slice(0, 140)}`);
    }
  });
  if (fence) {
    failures++;
    console.log(`${file}: unclosed code fence`);
  }
}
console.log(`${files.length} markdown files checked, ${failures} problem(s).`);
if (!files.length) console.log('no markdown twins found (build first?)');
process.exit(failures || !files.length ? 1 : 0);
