// Markdown twin of every docs page: /<page path>.md (e.g. /docs/spec-driven-development.md).
// Emitted as real dist/<slug>.md files; no clash with Starlight's /<slug>/ HTML routes.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getPlainDocs, renderDocMarkdown, type DocEntry } from '../utils/plain-docs';

export const getStaticPaths: GetStaticPaths = async () =>
  (await getPlainDocs()).map((doc) => ({ params: { slug: doc.id }, props: { entry: doc.entry } }));

export const GET: APIRoute = async ({ props }) =>
  new Response(await renderDocMarkdown((props as { entry: DocEntry }).entry), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
