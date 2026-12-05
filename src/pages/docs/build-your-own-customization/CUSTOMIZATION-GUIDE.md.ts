// Downloadable copy of /docs/build-your-own-customization/: same MDX source and renderer as its .md twin.
import type { APIRoute } from 'astro';
import { getPlainDocs, renderDocMarkdown } from '../../../utils/plain-docs';

const PAGE_ID = 'docs/build-your-own-customization';

export const GET: APIRoute = async () => {
  const doc = (await getPlainDocs()).find((d) => d.id === PAGE_ID);
  if (!doc) throw new Error(`CUSTOMIZATION-GUIDE.md: docs page ${PAGE_ID} not found`);
  return new Response(await renderDocMarkdown(doc.entry), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
