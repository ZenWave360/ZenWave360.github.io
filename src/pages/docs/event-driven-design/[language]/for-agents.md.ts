// Generated "for agents" Markdown of each ZenWave language: /docs/event-driven-design/<language page>/for-agents.md
// Built from the human page and the sidecars in src/content/languages/ (src/utils/for-agents.ts). Never edited by hand.
import type { APIRoute, GetStaticPaths } from 'astro';
import { AGENT_LANGUAGES, type AgentLanguage } from '../../../../utils/agent-languages';
import { renderForAgentsMarkdown } from '../../../../utils/for-agents';

export const getStaticPaths: GetStaticPaths = () =>
  AGENT_LANGUAGES.map((language) => ({
    params: { language: language.docId.split('/').pop() },
    props: { language },
  }));

export const GET: APIRoute = async ({ props }) => {
  const page = await renderForAgentsMarkdown((props as { language: AgentLanguage }).language, { target: 'md' });
  return new Response(page.markdown, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
