// Legacy /plain/<slug>.txt twin (already public): same content as /<slug>.md, kept for existing links.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getPlainDocs, renderDocMarkdown, type DocEntry } from '../../utils/plain-docs';

export const getStaticPaths: GetStaticPaths = async () =>
  (await getPlainDocs()).map((doc) => ({ params: { slug: doc.id }, props: { entry: doc.entry } }));

export const GET: APIRoute = async ({ props }) =>
  new Response(await renderDocMarkdown((props as { entry: DocEntry }).entry), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
