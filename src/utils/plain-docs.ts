/**
 * Astro glue for the plain Markdown twins of docs pages.
 *
 *   getPlainDocs()            -> every docs page with its html/md URLs
 *   renderDocMarkdown(entry)  -> full .md page for a docs entry
 *   plainMarkdownPath(id)     -> /<id>.md
 *   docsSidebarGroups()       -> docs grouped by Starlight sidebar section (for llms.txt)
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import starlightConfig from 'virtual:starlight/user-config';
import remoteCodeCache from '../remote-code-cache.json';
import { markdownPage, mdxToMarkdown, type ComponentHandler, type RemoteCodeCache } from './plain-markdown';
import { AGENT_LANGUAGES, forAgentsHtmlPath, forAgentsId, forAgentsMdPath } from './agent-languages';

export const SITE = (import.meta.env.SITE as string | undefined)?.replace(/\/+$/, '') ?? 'https://www.zenwave360.io';

export type DocEntry = CollectionEntry<'docs'>;

export interface PlainDoc {
  id: string;
  entry: DocEntry;
  title: string;
  description?: string;
  /** Root-relative HTML path, e.g. /docs/zenwave-sdk/ */
  htmlPath: string;
  /** Root-relative markdown path, e.g. /docs/zenwave-sdk.md */
  mdPath: string;
}

const cleanId = (id: string) => id.replace(/^\/+|\/+$/g, '');

export const plainMarkdownPath = (id: string) => `/${cleanId(id)}.md`;
export const htmlPath = (id: string) => `/${cleanId(id)}/`;

let plainDocsPromise: Promise<PlainDoc[]> | undefined;

/** All docs pages that get a Markdown twin (everything in the docs collection except 404). */
export function getPlainDocs(): Promise<PlainDoc[]> {
  plainDocsPromise ??= getCollection('docs').then((entries) =>
    entries
      .filter((entry) => cleanId(entry.id) && cleanId(entry.id) !== '404')
      .map((entry) => ({
        id: cleanId(entry.id),
        entry,
        title: entry.data.title,
        description: entry.data.description,
        htmlPath: htmlPath(entry.id),
        mdPath: plainMarkdownPath(entry.id),
      })),
  );
  return plainDocsPromise;
}

export async function hasPlainTwin(id: string): Promise<boolean> {
  const docs = await getPlainDocs();
  const clean = cleanId(id);
  return docs.some((doc) => doc.id === clean) || AGENT_LANGUAGES.some((language) => forAgentsId(language) === clean);
}

/** Rewrites absolute links to known docs pages (and generated for-agents pages) so they point to their .md twin (keeps #hash). */
export async function docsLinkResolver(): Promise<(url: string) => string> {
  const docs = await getPlainDocs();
  const byHtml = new Map(docs.map((doc) => [`${SITE}${doc.htmlPath}`.toLowerCase(), doc.mdPath]));
  for (const language of AGENT_LANGUAGES) {
    byHtml.set(`${SITE}${forAgentsHtmlPath(language)}`.toLowerCase(), forAgentsMdPath(language));
  }
  return (url) => {
    const [base, hash] = url.split('#');
    const normalized = (base.endsWith('/') ? base : `${base}/`).toLowerCase();
    const mdPath = byHtml.get(normalized);
    return mdPath ? `${SITE}${mdPath}${hash ? `#${hash}` : ''}` : url;
  };
}

export interface RenderDocOptions {
  /** Extra component handlers (see plain-markdown.ts). */
  components?: Record<string, ComponentHandler>;
  /** Point links to other docs pages at their .md twins. Default true. */
  linkToMarkdownTwins?: boolean;
}

/** Renders a docs entry as a standalone Markdown page. */
export async function renderDocMarkdown(entry: DocEntry, options: RenderDocOptions = {}): Promise<string> {
  const resolveLink = options.linkToMarkdownTwins === false ? undefined : await docsLinkResolver();
  const body = mdxToMarkdown(entry.body ?? '', {
    site: SITE,
    remoteCodeCache: remoteCodeCache as RemoteCodeCache,
    components: options.components,
    resolveLink,
    onWarning: (message) => console.warn(`[plain-markdown] ${entry.id}: ${message}`),
  });
  return markdownPage(
    { title: entry.data.title, description: entry.data.description, url: `${SITE}${htmlPath(entry.id)}` },
    body,
  );
}

// ---------------------------------------------------------------------------
// Sidebar grouping

export interface DocsGroup {
  /** Group path, e.g. "Examples / DDD Examples". Empty string for unlabeled top-level groups. */
  label: string;
  docs: PlainDoc[];
}

type SidebarItem = {
  label?: string;
  link?: string;
  slug?: string;
  items?: SidebarItem[];
  autogenerate?: { directory: string };
};

/**
 * Docs grouped by Starlight sidebar sections, in sidebar order. Each page appears once
 * (first occurrence). Pages not in the sidebar end up in a final "Other pages" group.
 */
export async function docsSidebarGroups(): Promise<DocsGroup[]> {
  const docs = await getPlainDocs();
  const byPath = new Map(docs.map((doc) => [doc.htmlPath.toLowerCase(), doc]));
  const seen = new Set<string>();
  const groups: DocsGroup[] = [];

  const take = (doc: PlainDoc | undefined, into: PlainDoc[]) => {
    if (doc && !seen.has(doc.id)) {
      seen.add(doc.id);
      into.push(doc);
    }
  };
  const docForLink = (link: string) => {
    const path = link.split('#')[0];
    return byPath.get((path.endsWith('/') ? path : `${path}/`).toLowerCase());
  };

  const walk = (items: SidebarItem[], label: string) => {
    const group: DocsGroup = { label, docs: [] };
    groups.push(group);
    for (const item of items) {
      if (item.items) walk(item.items, [label, item.label].filter(Boolean).join(' / '));
      else if (item.link) take(docForLink(item.link), group.docs);
      else if (item.slug) take(docForLink(`/${cleanId(item.slug)}/`), group.docs);
      else if (item.autogenerate) {
        const dir = cleanId(item.autogenerate.directory);
        docs.filter((doc) => doc.id.startsWith(`${dir}/`) || doc.id === dir).forEach((doc) => take(doc, group.docs));
      }
    }
  };

  const sidebar = ((starlightConfig as { sidebar?: SidebarItem[] }).sidebar ?? []) as SidebarItem[];
  const topLevelLinks: SidebarItem[] = [];
  for (const item of sidebar) {
    if (item.items) walk(item.items, item.label ?? '');
    else topLevelLinks.push(item);
  }
  if (topLevelLinks.length) walk(topLevelLinks, '');

  const rest = docs.filter((doc) => !seen.has(doc.id)).sort((a, b) => a.id.localeCompare(b.id));
  groups.push({ label: 'Other pages', docs: rest });
  return groups.filter((group) => group.docs.length);
}
