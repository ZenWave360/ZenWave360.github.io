// Raw sidecar sources of the "for agents" pages: /languages/<zdl|zfl>/<file> (grammar, modeling rules, lint, example).
// zenwave-sdd fetches them with scripts/update-references.sh.
import type { APIRoute, GetStaticPaths } from 'astro';
import { SIDECARS, type Sidecar } from '../../../utils/for-agents';

const CONTENT_TYPES: Record<string, string> = { md: 'text/markdown' };

export const getStaticPaths: GetStaticPaths = () =>
  SIDECARS.map((sidecar) => ({ params: { language: sidecar.language.key, file: sidecar.file }, props: { sidecar } }));

export const GET: APIRoute = ({ props }) => {
  const { file, content } = (props as { sidecar: Sidecar }).sidecar;
  const type = CONTENT_TYPES[file.split('.').pop() ?? ''] ?? 'text/plain';
  return new Response(content, { headers: { 'Content-Type': `${type}; charset=utf-8` } });
};
