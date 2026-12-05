#!/usr/bin/env node
// Refreshes the upstream sidecars of the /for-agents/ language pages (grammars, full examples)
// listed in src/content/languages/sources.json, at their pinned ref. Review with `git diff`.
//
//   npm run sync:languages                       fetch from raw.githubusercontent.com
//   npm run sync:languages -- --local <dir>...   read `git show <ref>:<path>` from local clones
//                                                (<dir>/<repo name>), falling back to the network
//
// To move to a new grammar or example, change `ref` in sources.json and run it again.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const languagesDir = path.join(root, 'src/content/languages');
const sources = JSON.parse(fs.readFileSync(path.join(languagesDir, 'sources.json'), 'utf8'));

const args = process.argv.slice(2);
const localRoots = args[0] === '--local' ? args.slice(1) : [];

function fromLocal({ repo, ref, path: file }) {
  const name = repo.split('/').pop();
  for (const dir of localRoots) {
    const clone = path.join(dir, name);
    if (!fs.existsSync(path.join(clone, '.git'))) continue;
    try {
      return execFileSync('git', ['-C', clone, 'show', `${ref}:${file}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    } catch {
      console.warn(`  ${clone}: no ${ref}:${file}`);
    }
  }
  return undefined;
}

async function fromNetwork({ repo, ref, path: file }) {
  const [owner, name] = new URL(repo).pathname.split('/').filter(Boolean);
  const kind = /^v?\d/.test(ref) || ref.includes('/') ? 'tags' : 'heads';
  const url = `https://raw.githubusercontent.com/${owner}/${name}/refs/${kind}/${ref}/${file}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}

let failed = 0;
for (const [language, files] of Object.entries(sources)) {
  if (language.startsWith('$')) continue;
  for (const [target, source] of Object.entries(files)) {
    const out = path.join(languagesDir, language, target);
    try {
      const content = fromLocal(source) ?? (await fromNetwork(source));
      fs.writeFileSync(out, content);
      console.log(`updated ${path.relative(root, out)} <- ${source.repo}@${source.ref}:${source.path}`);
    } catch (error) {
      failed++;
      console.error(`FAILED ${path.relative(root, out)}: ${error.message}`);
    }
  }
}
process.exit(failed ? 1 : 0);
