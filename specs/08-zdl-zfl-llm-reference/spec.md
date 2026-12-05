# L · ZDL / ZFL: human docs + generated "for agents" pages

Depends on **H**.

## Goal
Agents increasingly consume the language docs. Each language gets:
- **The human page** (existing, editable). It is the source of truth: review it and add `rules`.
- **A "for agents" subpage, generated automatically at build time.** It is never edited by hand. It is a compact, self-contained Markdown/HTML page that agents read and zenwave-sdd syncs from.

Slugs:
- `/docs/event-driven-design/zenwave-domain-language/for-agents/` (+ `.md` twin via H)
- `/docs/event-driven-design/zenwave-flow-language/for-agents/` (+ `.md`)

## Context
- Human docs:
  - `src/content/docs/ZenWave360/ZDL-Domain-Language.mdx`
  - `src/content/docs/ZenWave360/ZFL-Flow-Language.mdx`
- zenwave-sdd keeps a hand copy in `C:\Users\ivangsa\workspace\zenwave\zenwave-sdd\templates\zenwave-languages\` (Zdl.g4, Zfl.g4, ZDL/ZFL .mdx, `modeling-rules.md`, `lint.md`, example models). `scripts/sync-references.sh` copies it into each skill.
- `rules` / `@invariant` / `@rules` syntax: see zenwave-sdd commit d5ec6c8 and the Arcadia models (tag `website-docs/2026-12`).

## Generation
The for-agents page is built from editable sources only:
1. **The human page**, rendered through H's MDX → Markdown pipeline. Tutorial-only parts are marked in the MDX, e.g. a `<HumanOnly>` wrapper, so the generator drops them.
2. **Sidecar sources** that move into the site repo and become the single source, e.g. `src/content/languages/zdl/`:
   - `Zdl.g4` / `Zfl.g4`, from the zenwave grammar repo, synced or linked
   - `modeling-rules.md` and `lint.md`, moved here from zenwave-sdd
   - one canonical full example (`.zdl` / `.zfl`)
3. An annotation/option table, generated from the grammar or a YAML sidecar if one exists. Otherwise it comes from the human page's tables.

Output order: purpose (3 lines) → syntax summary → annotations table → `rules` → modeling rules → lint rules → full example → link to the human page.

## Tasks
1. Human pages:
   - Add a `rules` section to ZDL (`rules (Entity) {}`, plain `rules {}`, `@invariant`) and to ZFL (rules inside flows, `@rules`). Present them as the natural-language spec for the LLM last mile.
   - Tighten the prose and mark tutorial-only parts.
2. Write the generator: an Astro route or a pre-build script, reusing H. Produce both HTML and `.md`. List both pages in `llms.txt` under "For agents". Link "For agents →" from each human page.
3. zenwave-sdd:
   - `scripts/update-references.sh` fetches the two `.md` pages (and the sidecars if needed) from the site into `templates/zenwave-languages/`.
   - Remove the hand-maintained doc copies.
   - `sync-references.sh --check` stays green.

## Acceptance
- Editing the human page or a sidecar changes the for-agents output on the next build. No hand edits exist under the generated route.
- Each `.md` is self-contained and covers `rules`.
- zenwave-sdd has no hand-maintained copy of the language docs.
