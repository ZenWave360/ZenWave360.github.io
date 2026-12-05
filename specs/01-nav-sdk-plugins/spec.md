# A · Nav "SDK Plugins" + plugins index at `/zenwave-sdk/plugins/`

## Goal
The header nav entry reads "SDK Plugins". The plugins index lives at `/zenwave-sdk/plugins/`, and `/zenwave-sdk/` redirects there.

## Context
- `src/components/ZenHeader.astro:22` currently has `<a href="/zenwave-sdk/">SDK</a>`.
- `src/content/docs/Plugins/00-index.mdx` has slug `/zenwave-sdk/` and title "SDK Plugins".
- Plugin pages: `/zenwave-sdk/plugins/<name>/`. **These do not move.**
- Plugin docs are synced by `scripts/sync-plugin-docs.mjs`. Check whether it writes the index slug.
- Redirects: `src/redirects.json` (loaded by `astro.config.mjs`).
- The sidebar group "SDK Plugins" is in `astro.config.mjs`. `/docs/zenwave-sdk/` (ZenWaveSDK.mdx) is a different page and stays as it is.

## Tasks
1. Change the index slug to `/zenwave-sdk/plugins/`.
2. Add a redirect `/zenwave-sdk/` → `/zenwave-sdk/plugins/`.
3. Nav: label "SDK Plugins", href `/zenwave-sdk/plugins/`.
4. Add an "Overview" entry pointing to `/zenwave-sdk/plugins/` as the first item of the sidebar "SDK Plugins" group.
5. Grep `src/` and `public/` for `href="/zenwave-sdk/"` and `](/zenwave-sdk/)` and update internal links.
6. If the sync script generates the index slug, update it there too.

## Out of scope
- Moving individual plugin pages.

## Acceptance
- `/zenwave-sdk/` redirects to `/zenwave-sdk/plugins/`. `/zenwave-sdk/plugins/asyncapi-generator/` still works.
- The nav shows "SDK Plugins".
- Running the sync script does not revert the slug.
