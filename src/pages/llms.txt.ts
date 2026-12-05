import type { APIRoute } from 'astro';
import { docsSidebarGroups, SITE } from '../utils/plain-docs';
import { AGENT_LANGUAGES, forAgentsMdPath } from '../utils/agent-languages';

const oneLine = (value?: string) => (value ?? '').replace(/\s+/g, ' ').trim();

export const GET: APIRoute = async () => {
  const groups = await docsSidebarGroups();
  const lines = [
    '# ZenWave 360',
    '',
    '> DDD and API-First modeling tools for modern distributed applications. Model your domain, generate the boring parts, and use your domain models as specs.',
    '',
    `Every docs page has a Markdown twin rendered from the same MDX source: drop the trailing slash of the page URL and append \`.md\` (e.g. \`${SITE}/docs/spec-driven-development.md\`). Links below point to those twins.`,
    '',
  ];
  lines.push(
    '## For agents',
    '',
    ...AGENT_LANGUAGES.map(
      (language) =>
        `- [${language.label} for agents](${SITE}${forAgentsMdPath(language)}): self-contained ${language.label} reference generated from the docs page and its sources: syntax, annotations, rules, modeling and lint rules, a full example`,
    ),
    '',
  );
  for (const group of groups) {
    lines.push(`## ${group.label || 'Getting Started'}`, '');
    for (const doc of group.docs) {
      const description = oneLine(doc.description);
      lines.push(`- [${oneLine(doc.title)}](${SITE}${doc.mdPath})${description ? `: ${description}` : ''}`);
    }
    lines.push('');
  }
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
