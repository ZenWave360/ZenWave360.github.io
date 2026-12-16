/**
 * Generated "for agents" pages of the ZenWave languages (ZDL, ZFL). Never edited by hand.
 *
 * Built on every build from editable sources only:
 *   1. the human page (src/content/docs/ZenWave360/*.mdx), rendered with the plain-markdown pipeline:
 *      <HumanOnly> parts are dropped, <AgentSection name="..."> parts move to their fixed section;
 *   2. the sidecars in src/content/languages/<key>/ (grammar, modeling rules, lint, full example),
 *      see sources.json and agent-languages.ts.
 *
 * Output order: purpose -> syntax summary -> annotations -> rules -> modeling rules -> lint rules
 * -> full example -> grammar -> link to the human page.
 *
 *   renderForAgentsMarkdown(language, { target: 'md' | 'html' })
 */
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import type { Root, RootContent } from 'mdast';
import remoteCodeCache from '../remote-code-cache.json';
import sources from '../content/languages/sources.json';
import { docsLinkResolver, getPlainDocs, SITE } from './plain-docs';
import {
  markdownPage,
  mdxToMarkdown,
  stringifyMarkdown,
  type ComponentHandler,
  type MdNode,
  type RemoteCodeCache,
} from './plain-markdown';
import {
  AGENT_LANGUAGES,
  forAgentsHtmlPath,
  forAgentsMdPath,
  sidecarPath,
  type AgentLanguage,
} from './agent-languages';

// ---------------------------------------------------------------------------
// Sidecars (Vite tracks them: editing one rebuilds the pages)

const rawSidecars = import.meta.glob('../content/languages/*/*', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export interface Sidecar {
  language: AgentLanguage;
  file: string;
  content: string;
}

export const SIDECARS: Sidecar[] = Object.entries(rawSidecars).flatMap(([path, content]) => {
  const [, key, file] = path.match(/\/languages\/([^/]+)\/([^/]+)$/) ?? [];
  const language = AGENT_LANGUAGES.find((l) => l.key === key);
  return language && file ? [{ language, file, content: content.replace(/\r\n?/g, '\n') }] : [];
});

function sidecar(language: AgentLanguage, file: string): string {
  const found = SIDECARS.find((s) => s.language === language && s.file === file);
  if (!found) throw new Error(`[for-agents] missing sidecar src/content/languages/${language.key}/${file}`);
  return found.content;
}

interface UpstreamSource {
  repo: string;
  ref: string;
  path: string;
}

function upstream(language: AgentLanguage, file: string): UpstreamSource | undefined {
  return (sources as unknown as Record<string, Record<string, UpstreamSource>>)[language.key]?.[file];
}

const upstreamUrl = (source: UpstreamSource) => `${source.repo}/blob/${source.ref}/${source.path}`;

// ---------------------------------------------------------------------------
// mdast helpers

const parse = (markdown: string): Root =>
  unified().use(remarkParse).use(remarkGfm).parse(markdown) as Root;

const toMarkdown = (nodes: MdNode[]): string =>
  nodes.length ? stringifyMarkdown({ type: 'root', children: nodes as RootContent[] }).trim() : '';

function headingText(node: MdNode): string {
  return (node.children ?? []).map((c) => (typeof c.value === 'string' ? c.value : headingText(c))).join('');
}

/**
 * Shifts every heading so the shallowest one lands on `top`, then closes gaps left by dropped
 * parents (an H4 right under the H2 section becomes an H3). Max depth 6.
 */
function shiftHeadings(nodes: MdNode[], top: number): MdNode[] {
  const depths = nodes.filter((n) => n.type === 'heading').map((n) => n.depth as number);
  if (!depths.length) return nodes;
  const offset = top - Math.min(...depths);
  let previous = top - 1;
  return nodes.map((n) => {
    if (n.type !== 'heading') return n;
    const depth = Math.min(6, n.depth + offset, previous + 1);
    previous = depth;
    return { ...n, depth };
  });
}

/** Removes headings whose section is empty (their content was dropped or moved). */
function dropEmptySections(nodes: MdNode[]): MdNode[] {
  const out: MdNode[] = [];
  nodes.forEach((node, i) => {
    if (node.type !== 'heading') return out.push(node);
    const next = nodes.slice(i + 1).find((n) => n.type !== 'html');
    const empty = !next || (next.type === 'heading' && next.depth <= node.depth);
    if (!empty) out.push(node);
  });
  // A parent may become empty once its children are gone: repeat until stable.
  return out.length === nodes.length ? out : dropEmptySections(out);
}

function walk(nodes: MdNode[], visit: (node: MdNode) => void) {
  for (const node of nodes) {
    visit(node);
    if (node.children) walk(node.children, visit);
  }
}

// ---------------------------------------------------------------------------
// Rendering

export type ForAgentsTarget = 'md' | 'html';

export interface ForAgentsPage {
  language: AgentLanguage;
  title: string;
  description?: string;
  /** Full page: YAML header + Markdown (target 'md'), or Markdown body only (target 'html'). */
  markdown: string;
}

const AGENT_SECTION_NAMES = ['annotations', 'rules', 'modeling', 'lint', 'experimental'] as const;
type AgentSectionName = (typeof AGENT_SECTION_NAMES)[number];

/** Renders a sidecar Markdown file as a sub-section: its H1 becomes an H3, relative links to other sidecars become site URLs. */
function renderSidecarMarkdown(language: AgentLanguage, file: string): string {
  const tree = parse(sidecar(language, file));
  const known = new Set(SIDECARS.filter((s) => s.language === language).map((s) => s.file));
  walk(tree.children as MdNode[], (node) => {
    if ((node.type === 'link' || node.type === 'definition') && typeof node.url === 'string') {
      const [path, hash] = node.url.split('#');
      if (path && !/^[a-z][a-z0-9+.-]*:|^\//i.test(path) && known.has(path)) {
        node.url = `${SITE}${sidecarPath(language, path)}${hash ? `#${hash}` : ''}`;
      }
    }
  });
  return toMarkdown(shiftHeadings(tree.children as MdNode[], 3));
}

export async function renderForAgentsMarkdown(
  language: AgentLanguage,
  { target = 'md' }: { target?: ForAgentsTarget } = {},
): Promise<ForAgentsPage> {
  const doc = (await getPlainDocs()).find((d) => d.id === language.docId);
  if (!doc) throw new Error(`[for-agents] human page not found: ${language.docId}`);

  const buckets: Record<AgentSectionName, MdNode[]> = { annotations: [], rules: [], modeling: [], lint: [], experimental: [] };
  const components: Record<string, ComponentHandler> = {
    HumanOnly: () => [],
    AgentSection: (ctx) => {
      const name = ctx.props.name as AgentSectionName;
      if (!AGENT_SECTION_NAMES.includes(name)) {
        ctx.warn(`AgentSection with unknown name "${String(name)}": kept in place`);
        return ctx.childBlocks();
      }
      buckets[name].push(...ctx.childBlocks());
      return [];
    },
    // Decorative for humans, noise for agents.
    Image: () => [],
    img: () => [],
    Quote: () => [],
  };

  const humanUrl = `${SITE}${doc.htmlPath}`;
  const humanMdUrl = `${SITE}${doc.mdPath}`;
  const body = mdxToMarkdown(doc.entry.body ?? '', {
    site: SITE,
    remoteCodeCache: remoteCodeCache as RemoteCodeCache,
    components,
    resolveLink: target === 'md' ? await docsLinkResolver() : undefined,
    onWarning: (message) => console.warn(`[for-agents] ${language.docId}: ${message}`),
  });

  // Syntax summary: the human page without its H1, empty sections dropped, nested under an H2.
  const bodyNodes = (parse(body).children as MdNode[]).filter((n) => !(n.type === 'heading' && n.depth === 1));
  const summary = toMarkdown(shiftHeadings(dropEmptySections(bodyNodes), 3));
  const bucket = (name: AgentSectionName) => toMarkdown(shiftHeadings(buckets[name], 3));

  const h1 = (parse(body).children as MdNode[]).find((n) => n.type === 'heading' && n.depth === 1);
  const name = h1 ? headingText(h1) : doc.title;
  const title = `${doc.title} for agents`;
  const pageUrl = `${SITE}${forAgentsHtmlPath(language)}`;
  const mdUrl = `${SITE}${forAgentsMdPath(language)}`;
  const link = (md: string, html: string) => (target === 'md' ? md : html);

  const sections: string[] = [];
  const section = (heading: string, ...parts: string[]) => {
    const content = parts.map((p) => p.trim()).filter(Boolean);
    if (content.length) sections.push(`## ${heading}`, ...content);
  };

  sections.push(
    `# ${name} for agents`,
    `> Generated on every build from the [human page](${link(humanMdUrl, humanUrl)}) and its sidecar sources. Do not edit it: edit the sources. Markdown: ${mdUrl}`,
  );
  if (doc.description) sections.push(doc.description);

  section('Syntax summary', summary);
  section('Annotations', bucket('annotations'));
  section('Rules', bucket('rules'));

  const zdl = AGENT_LANGUAGES.find((l) => l.key === 'zdl')!;
  section(
    'Modeling rules',
    bucket('modeling'),
    ...language.modeling.map((file) => renderSidecarMarkdown(language, file)),
    language.key === 'zfl'
      ? `For how a flow becomes ZDL models (one model per system, commands, events, direct calls, responses, lifecycles), see the [ZDL modeling rules](${link(`${SITE}${forAgentsMdPath(zdl)}`, `${SITE}${forAgentsHtmlPath(zdl)}`)}#modeling-rules).`
      : '',
  );
  section('Lint rules', bucket('lint'), ...language.lint.map((file) => renderSidecarMarkdown(language, file)));

  // Experimental parts of other pages (e.g. full-stack UIs): only their <AgentSection name="experimental"> parts.
  const experimental: string[] = [];
  for (const extra of language.experimental ?? []) {
    const extraDoc = (await getPlainDocs()).find((d) => d.id === extra.docId);
    if (!extraDoc) throw new Error(`[for-agents] experimental page not found: ${extra.docId}`);
    const parts: MdNode[] = [];
    mdxToMarkdown(extraDoc.entry.body ?? '', {
      site: SITE,
      remoteCodeCache: remoteCodeCache as RemoteCodeCache,
      components: {
        HumanOnly: () => [],
        AgentSection: (ctx) => {
          if (ctx.props.name === 'experimental') parts.push(...ctx.childBlocks());
          return [];
        },
      },
      resolveLink: target === 'md' ? await docsLinkResolver() : undefined,
      onWarning: (message) => console.warn(`[for-agents] ${extra.docId}: ${message}`),
    });
    const extraUrl = `${SITE}${extraDoc.htmlPath}`;
    experimental.push(
      `From [${extra.title}](${link(`${SITE}${extraDoc.mdPath}`, extraUrl)}):`,
      toMarkdown(shiftHeadings(parts, 3)),
    );
  }
  section(
    'Experimental: full-stack and self-contained systems',
    experimental.length
      ? '> Not part of the language. `@ui` and `@widget` are annotations that the example template sets read, to show how a generator can build full-stack DDD as Code from the current ZDL. They are not the canonical way to define UIs: use them only when the project generates its UI with those template sets, or with a fork of them.'
      : '',
    ...experimental,
    experimental.length ? 'Example models: [zenwave-sdk-template-examples/models](https://github.com/ZenWave360/zenwave-sdk-template-examples/tree/main/models): `subscriptions` (lifecycle and transitions), `ui-controls` (every kind of control, `@widget`), `payments-command-outcomes` (`@ui(onSuccess, onFailure)`).' : '',
  );

  const exampleSource = upstream(language, language.example);
  section(
    'Full example',
    exampleSource
      ? `\`${exampleSource.path}\` from [${exampleSource.repo.replace('https://github.com/', '')}](${upstreamUrl(exampleSource)}) at \`${exampleSource.ref}\`.`
      : '',
    toMarkdown([{ type: 'code', lang: language.exampleLanguage, meta: null, value: sidecar(language, language.example).trimEnd() }]),
  );

  const grammarSource = upstream(language, language.grammar);
  section(
    'Grammar',
    `The ANTLR grammar of the parser that the ZenWave tools use: [${language.grammar}](${SITE}${sidecarPath(language, language.grammar)})` +
      (grammarSource ? `, from [dsl-kotlin](${upstreamUrl(grammarSource)}) at \`${grammarSource.ref}\`.` : '.') +
      ' Read it for a syntax question that this page does not answer.',
  );

  section(
    'Human page',
    `[${doc.title}](${humanUrl}) (Markdown: ${humanMdUrl}): the source of truth of this page, with the tutorial parts.`,
  );

  const markdown = sections.join('\n\n') + '\n';
  return {
    language,
    title,
    description: doc.description,
    markdown: target === 'md' ? markdownPage({ title, description: doc.description, url: pageUrl }, markdown) : markdown,
  };
}

export { AGENT_LANGUAGES };
