# H · Plain / LLM-friendly renderer

## Goal
Every doc page has a clean Markdown twin rendered **from the same MDX source**, which agents can read. G (the agent-followable guide) and L (the ZDL/ZFL LLM reference) both depend on it.

## Context
- Current implementation: `src/pages/plain/[...slug].txt.ts`.
  - It uses a regex `stripMdx` that deletes JSX tags.
  - `RemoteCode` becomes a placeholder string.
  - It appends **the whole** `remote-code-cache.json` to every page.
  - It only covers `/docs/examples/`, `/zenwave-sdk/plugins/` and `/docs/event-driven-design/`.
- `src/pages/llms.txt.ts` exists.
- Components used in MDX: `RemoteCode`, `CodeGeneration`, `Image`, plus Starlight `Tabs`/`TabItem`, `Aside` and others (grep `src/content/docs` for the full list).

## Tasks
1. Replace the regex with a real transform: an MDX AST via remark/mdast, or a component → Markdown mapping.
   - `RemoteCode` → a fenced block in the right language, filled from the cache entry for **that URL only**, plus a source link and the `visibleRange` if set.
   - `CodeGeneration` → its snippets as fenced blocks with file paths.
   - `Image` → `![alt](absolute url)`.
   - `Tabs` → `### <label>` subsections.
   - `Aside` → `> **Note:**` blockquote.
   - Unknown components → their children's text; log a build warning.
2. Serve the output as `.md` (`/plain/<slug>.md`, with `text/markdown` content type where possible). Keep the `.txt` route, or redirect it.
3. Cover all docs pages, including SDK, SDD, platform and future guides.
4. Each HTML page gets `<link rel="alternate" type="text/markdown" href="...">` and a small "View as Markdown" link.
5. `llms.txt` lists every page with its `.md` URL, grouped by sidebar section.

## Acceptance
- `/plain/docs/examples/ddd-examples/modulith-clinical-tool-jpa.md` contains that page's ZDL from the cache and no other page's code.
- There are no JSX leftovers (`<`, `{`) outside code fences in any generated `.md`.
- The build passes and `llms.txt` is valid.
