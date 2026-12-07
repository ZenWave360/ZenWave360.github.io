/**
 * MDX -> plain Markdown renderer (framework-agnostic).
 *
 * Parses MDX into an mdast tree (remark-mdx + gfm + directives), replaces every
 * JSX component through a handler registry, and stringifies the result as
 * CommonMark/GFM. No Astro imports: usable from endpoints and Node scripts alike.
 *
 *   mdxToMarkdown(source, { site, remoteCodeCache, components, resolveLink, onWarning })
 *
 * Extend with `components: { MyComp: (node, ctx) => [...mdast nodes] }`.
 */
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import remarkStringify from 'remark-stringify';
import type { Root, RootContent, Code } from 'mdast';
// @ts-ignore: shared .mjs helper, same cache keys as RemoteCode.astro
import { remoteCodeCacheKey as sharedCacheKey, transformGitHubUrl } from './remote-code-url.mjs';

export interface RemoteCodeCacheEntry {
  content: string;
  language?: string | null;
  sourceUrl?: string;
  visibleRange?: string | null;
}
export type RemoteCodeCache = Record<string, RemoteCodeCacheEntry>;

/** Any mdast node. Kept loose so handlers can work with mdx/directive nodes too. */
export type MdNode = { type: string; children?: MdNode[]; [key: string]: any };

export interface RenderContext {
  /** Site origin used to absolutize root-relative URLs, e.g. https://www.zenwave360.io */
  site: string;
  remoteCodeCache: RemoteCodeCache;
  /** Was the JSX element used in phrasing (inline) position? */
  inline: boolean;
  /** Evaluated JSX attributes of the current element (strings, booleans, numbers). */
  props: Record<string, unknown>;
  /** Transforms (recursively) the children of the current element (phrasing if inline, blocks otherwise). */
  children: () => MdNode[];
  /** Like children(), but always block content (phrasing runs wrapped in paragraphs). */
  childBlocks: () => MdNode[];
  /** Parses a markdown string (e.g. a prop value) into block nodes. */
  parseMarkdown: (markdown: string) => MdNode[];
  absoluteUrl: (url: string) => string;
  warn: (message: string) => void;
}

/** Returns replacement nodes. Return block nodes for flow elements, phrasing nodes for inline ones. */
export type ComponentHandler = (ctx: RenderContext) => MdNode[];

export interface MdxToMarkdownOptions {
  site: string;
  remoteCodeCache?: RemoteCodeCache;
  /** Extra / overriding component handlers, keyed by JSX element name. */
  components?: Record<string, ComponentHandler>;
  /** Rewrites link URLs after they are absolutized (e.g. point docs links to their .md twin). */
  resolveLink?: (absoluteUrl: string) => string;
  /** Called for unknown components, dropped expressions, missing cache entries. Defaults to console.warn. */
  onWarning?: (message: string) => void;
}

// ---------------------------------------------------------------------------
// Remote code helpers (mirror src/components/RemoteCode.astro)

const LANG_ALIAS: Record<string, string> = {
  plaintext: 'text',
  txt: 'text',
  yml: 'yaml',
  zw: 'zdl',
  hbs: 'handlebars',
};

export function githubRawUrl(url: string): string {
  return transformGitHubUrl(url);
}

export function remoteCodeCacheKey(url: string, visibleRange?: string): string {
  return sharedCacheKey(url, visibleRange);
}

function parseRange(visibleRange?: string): [number, number] | undefined {
  if (!visibleRange) return undefined;
  const [start, end] = visibleRange.split(',').map((part) => Number(part.trim()));
  return Number.isFinite(start) && Number.isFinite(end) ? [start, end] : undefined;
}

function sourceHref(url: string, visibleRange?: string): string {
  const range = parseRange(visibleRange);
  return range ? `${url}#L${range[0]}-L${range[1]}` : url;
}

/** Repo-relative file path for GitHub blob URLs, otherwise the URL pathname. */
function displayPath(url: string): string {
  const gh = url.match(/^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[^/]+\/(.+)$/);
  if (gh) return gh[1];
  try {
    return new URL(url).pathname.replace(/^\//, '');
  } catch {
    return url;
  }
}

function fenceLang(language?: string | null): string {
  const lang = (language ?? '').trim() || 'text';
  return LANG_ALIAS[lang] ?? lang;
}

function trimBlankEdgeLines(value: string): string {
  return value.replace(/^(?:[ \t]*\r?\n)+/, '').replace(/(?:\r?\n[ \t]*)+$/, '');
}

const text = (value: string): MdNode => ({ type: 'text', value });
const strong = (children: MdNode[]): MdNode => ({ type: 'strong', children });
const inlineCode = (value: string): MdNode => ({ type: 'inlineCode', value });
const link = (url: string, children: MdNode[]): MdNode => ({ type: 'link', url, children });
const paragraph = (children: MdNode[]): MdNode => ({ type: 'paragraph', children });

export interface RemoteCodeSpec {
  url?: string;
  content?: string;
  language?: string;
  visibleRange?: string;
  label?: string;
}

/** Renders one RemoteCode snippet: a caption paragraph (label, file, lines, source link) + fenced block. */
export function renderRemoteCode(spec: RemoteCodeSpec, ctx: Pick<RenderContext, 'remoteCodeCache' | 'warn'>): MdNode[] {
  const { url, visibleRange, label } = spec;
  let content = spec.content;
  let language = spec.language;
  if (!content && url) {
    const key = remoteCodeCacheKey(url, visibleRange);
    const entry = ctx.remoteCodeCache[key];
    if (entry) {
      content = entry.content;
      language = language || entry.language || undefined;
    } else {
      ctx.warn(`RemoteCode cache miss: ${key}`);
    }
  }

  const caption: MdNode[] = [];
  const path = url ? displayPath(url) : undefined;
  // Skip the label when it is just the file path (common in CodeGeneration outputTitle).
  if (label && !(path && path.endsWith(label.trim()))) caption.push(strong([text(label.trim())]));
  if (url) {
    const range = parseRange(visibleRange);
    if (caption.length) caption.push(text(' - '));
    caption.push(inlineCode(path!));
    if (range) caption.push(text(` (lines ${range[0]}-${range[1]})`));
    caption.push(text(', '), link(sourceHref(url, visibleRange), [text('source')]));
  }

  const nodes: MdNode[] = [];
  if (caption.length) nodes.push(paragraph(caption));
  if (content) {
    nodes.push({ type: 'code', lang: fenceLang(language), meta: null, value: trimBlankEdgeLines(content) } as Code);
  } else if (!url) {
    ctx.warn('RemoteCode without url or content');
  } else {
    nodes.push(paragraph([text('(Code not cached. Follow the source link.)')]));
  }
  return nodes;
}

// ---------------------------------------------------------------------------
// Default component handlers

const str = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() ? value : undefined;

const ASIDE_LABELS: Record<string, string> = { note: 'Note', tip: 'Tip', caution: 'Caution', danger: 'Danger' };

function asideNodes(type: string, title: string | undefined, body: MdNode[]): MdNode[] {
  const label = `${title || ASIDE_LABELS[type] || 'Note'}:`;
  const blocks = body.length ? [...body] : [paragraph([])];
  const first = blocks[0];
  if (first.type === 'paragraph') {
    blocks[0] = { ...first, children: [strong([text(label)]), text(' '), ...(first.children ?? [])] };
  } else {
    blocks.unshift(paragraph([strong([text(label)])]));
  }
  return [{ type: 'blockquote', children: blocks }];
}

/** Wraps phrasing children in a phrasing container, or passes block children through. */
const inlineWrapper =
  (type: 'strong' | 'emphasis' | 'delete') =>
  (ctx: RenderContext): MdNode[] =>
    ctx.inline ? [{ type, children: ctx.children() }] : ctx.children();

export const defaultComponentHandlers: Record<string, ComponentHandler> = {
  RemoteCode: (ctx) => {
    const p = ctx.props;
    return renderRemoteCode(
      {
        url: str(p.url),
        content: str(p.content),
        language: str(p.language),
        visibleRange: str(p.visibleRange),
        label: str(p.title) ?? str(p.summary),
      },
      ctx,
    );
  },

  CodeGeneration: (ctx) => {
    const p = ctx.props;
    const out: MdNode[] = [];
    const prose = (value: unknown) => {
      if (str(value)) out.push(...ctx.parseMarkdown(value as string));
    };
    const snippet = (prefix: 'source' | 'output') => {
      const url = str(p[`${prefix}Url`]);
      const content = str(p[`${prefix}Content`]);
      if (!url && !content) return;
      out.push(
        ...renderRemoteCode(
          {
            url,
            content,
            language: str(p[`${prefix}Language`]),
            visibleRange: str(p[`${prefix}VisibleRange`]),
            label: str(p[`${prefix}Title`]),
          },
          ctx,
        ),
      );
    };
    prose(p.text1);
    snippet('source');
    prose(p.text2);
    snippet('output');
    prose(p.text3);
    return out;
  },

  Image: (ctx) => {
    const p = ctx.props;
    const src = str(p.light) ?? str(p.src) ?? str(p.dark);
    if (!src) return [];
    const alt = str(p.alt) ?? str(p.title) ?? '';
    let node: MdNode = { type: 'image', url: ctx.absoluteUrl(src), alt, title: str(p.title) ?? null };
    if (str(p.href)) node = link(ctx.absoluteUrl(p.href as string), [node]);
    return ctx.inline ? [node] : [paragraph([node])];
  },

  // slides is a JS array literal; read src/caption pairs from its source text
  ImageCarousel: (ctx) => {
    const source = String(ctx.props.slides ?? '');
    const out: MdNode[] = [];
    for (const block of source.split(/\}\s*,?\s*(?=\{|\]|$)/)) {
      const src = block.match(/\b(?:lightSrc|src|darkSrc)\s*:\s*(['"`])([^'"`]+)\1/)?.[2];
      if (!src) continue;
      const caption = block.match(/\bcaption\s*:\s*(['"`])((?:(?!\1).)*)\1/)?.[2] ?? '';
      const alt = block.match(/\balt\s*:\s*(['"`])((?:(?!\1).)*)\1/)?.[2] ?? caption;
      out.push(paragraph([{ type: 'image', url: ctx.absoluteUrl(src), alt, title: caption || null }]));
    }
    return out;
  },

  // Starlight cards: one "[title](href): description" paragraph per card.
  CardGrid: (ctx) => ctx.children(),
  LinkCard: (ctx) => {
    const title = str(ctx.props.title);
    const href = str(ctx.props.href);
    if (!title || !href) return [];
    const description = str(ctx.props.description);
    return [paragraph([link(ctx.absoluteUrl(href), [text(title)]), ...(description ? [text(`: ${description}`)] : [])])];
  },

  Tabs: (ctx) => ctx.children(),
  TabItem: (ctx) => {
    const label = str(ctx.props.label) ?? 'Tab';
    return [{ type: 'heading', depth: 3, children: [text(label)] }, ...ctx.childBlocks()];
  },

  AgentPromptActions: (ctx) => {
    const prompt = str(ctx.props.prompt);
    const download = str(ctx.props.download);
    const filename = str(ctx.props.filename) ?? 'the guide';
    const out: MdNode[] = [];
    if (prompt) out.push(paragraph([strong([text('Prompt:')])]), { type: 'code', lang: 'text', value: prompt });
    if (download) out.push(paragraph([text('Download: '), link(ctx.absoluteUrl(download), [text(filename)])]));
    return out;
  },

  Aside: (ctx) => asideNodes(str(ctx.props.type) ?? 'note', str(ctx.props.title), ctx.childBlocks()),

  Quote: (ctx) => [{ type: 'blockquote', children: ctx.childBlocks() }],
  QuoteAuthor: (ctx) => (ctx.inline ? [{ type: 'emphasis', children: ctx.children() }] : ctx.children()),
  Orange: inlineWrapper('strong'),
  // Language-page markers (see src/utils/for-agents.ts): transparent in regular twins.
  HumanOnly: (ctx) => ctx.children(),
  AgentSection: (ctx) => ctx.children(),

  // Lowercase HTML-ish JSX
  strong: inlineWrapper('strong'),
  b: inlineWrapper('strong'),
  em: inlineWrapper('emphasis'),
  i: inlineWrapper('emphasis'),
  del: inlineWrapper('delete'),
  br: (ctx) => (ctx.inline ? [{ type: 'break' }] : []),
  hr: () => [{ type: 'thematicBreak' }],
  code: (ctx) => [inlineCode(toPlainText(ctx.children()))],
  a: (ctx) => {
    const href = str(ctx.props.href);
    const children = ctx.children();
    if (!href) return children;
    return ctx.inline ? [link(ctx.absoluteUrl(href), children)] : children;
  },
  img: (ctx) => defaultComponentHandlers.Image(ctx),
  iframe: (ctx) => {
    const src = str(ctx.props.src);
    if (!src) return [];
    const youtube = src.match(/^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/);
    const url = youtube ? `https://www.youtube.com/watch?v=${youtube[1]}` : ctx.absoluteUrl(src);
    const label = str(ctx.props.title) ?? url;
    const nodes = [text(youtube ? 'Video: ' : 'Embedded: '), link(url, [text(label)])];
    return ctx.inline ? nodes : [paragraph(nodes)];
  },
  script: () => [],
  style: () => [],
};

/** HTML containers whose children are kept silently (no warning). */
const TRANSPARENT_HTML = new Set([
  'div', 'span', 'p', 'section', 'article', 'figure', 'figcaption', 'details', 'summary', 'small', 'sup', 'sub', 'u', 'mark', 'center', 'font',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th',
]);

// ---------------------------------------------------------------------------
// Transform

function toPlainText(nodes: MdNode[]): string {
  return nodes
    .map((n) => (typeof n.value === 'string' ? n.value : n.children ? toPlainText(n.children) : ''))
    .join('');
}

function evalAttributeValue(value: unknown): unknown {
  if (value === null || value === undefined) return true; // <X flag />
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && (value as any).type === 'mdxJsxAttributeValueExpression') {
    const expr = String((value as any).value).trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null' || expr === 'undefined') return undefined;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return Number(expr);
    const quoted = expr.match(/^(['"`])([\s\S]*)\1$/);
    if (quoted) return quoted[2];
    return expr; // non-literal: keep source text
  }
  return value;
}

function jsxProps(node: MdNode): Record<string, unknown> {
  const props: Record<string, unknown> = {};
  for (const attr of node.attributes ?? []) {
    if (attr.type === 'mdxJsxAttribute') props[attr.name] = evalAttributeValue(attr.value);
  }
  return props;
}

const PHRASING_TYPES = new Set([
  'text', 'emphasis', 'strong', 'delete', 'inlineCode', 'break', 'link', 'image', 'linkReference', 'imageReference', 'footnoteReference', 'html',
]);

/** Ensures nodes placed in flow (block) position are block content. */
function asBlocks(nodes: MdNode[]): MdNode[] {
  const out: MdNode[] = [];
  let run: MdNode[] = [];
  const flush = () => {
    // Trim whitespace at the edges of a run (JSX indentation) and drop empty runs.
    while (run.length && run[0].type === 'text' && !String(run[0].value).trim()) run.shift();
    while (run.length && run.at(-1)!.type === 'text' && !String(run.at(-1)!.value).trim()) run.pop();
    if (run[0]?.type === 'text') run[0] = text(String(run[0].value).replace(/^s+/, ''));
    if (run.at(-1)?.type === 'text') run[run.length - 1] = text(String(run.at(-1)!.value).replace(/s+$/, ''));
    if (run.length) out.push(paragraph(run));
    run = [];
  };
  for (const n of nodes) {
    if (PHRASING_TYPES.has(n.type)) run.push(n);
    else {
      flush();
      out.push(n);
    }
  }
  flush();
  return out;
}

/** Ensures nodes placed in phrasing (inline) position are phrasing content. */
function asPhrasing(nodes: MdNode[]): MdNode[] {
  return nodes.flatMap((n) => (PHRASING_TYPES.has(n.type) ? [n] : n.children ? asPhrasing(n.children) : n.value ? [text(String(n.value))] : []));
}

const DIRECTIVE_TYPES = new Set(['containerDirective', 'leafDirective', 'textDirective']);

class Transformer {
  private handlers: Record<string, ComponentHandler>;
  private warned = new Set<string>();

  private options: Required<Pick<MdxToMarkdownOptions, 'site' | 'remoteCodeCache' | 'onWarning'>> & MdxToMarkdownOptions;

  constructor(options: Required<Pick<MdxToMarkdownOptions, 'site' | 'remoteCodeCache' | 'onWarning'>> & MdxToMarkdownOptions) {
    this.options = options;
    this.handlers = { ...defaultComponentHandlers, ...(options.components ?? {}) };
  }

  warn = (message: string) => {
    if (this.warned.has(message)) return;
    this.warned.add(message);
    this.options.onWarning(message);
  };

  absoluteUrl = (url: string): string => {
    if (url.startsWith('/') && !url.startsWith('//')) return this.options.site.replace(/\/+$/, '') + url;
    return url;
  };

  parseMarkdown = (markdown: string): MdNode[] => {
    const tree = parseMdx(markdown);
    return this.transformChildren(tree.children as MdNode[], false);
  };

  transformChildren(children: MdNode[], inline: boolean): MdNode[] {
    return children.flatMap((child) => this.transformNode(child, inline));
  }

  transformNode(node: MdNode, inline: boolean): MdNode[] {
    switch (node.type) {
      case 'mdxjsEsm':
        return [];
      case 'mdxFlowExpression':
      case 'mdxTextExpression': {
        const expr = String(node.value ?? '').trim();
        if (expr && !/^\/\*[\s\S]*\*\/$/.test(expr)) this.warn(`Dropped MDX expression {${expr.slice(0, 60)}}`);
        return [];
      }
      case 'mdxJsxFlowElement':
      case 'mdxJsxTextElement':
        return this.transformJsx(node, node.type === 'mdxJsxTextElement');
      case 'link':
        return [{ ...node, url: this.resolveLink(node.url), children: this.transformChildren(node.children ?? [], true) }];
      case 'image':
        return [{ ...node, url: this.absoluteUrl(node.url) }];
      case 'definition':
        return [{ ...node, url: this.resolveLink(node.url) }];
      default:
        if (DIRECTIVE_TYPES.has(node.type)) return this.transformDirective(node, inline);
        if (node.children) {
          if (node.type === 'paragraph') {
            // Inline JSX may expand to blocks (e.g. a one-line <TabItem>): split the paragraph if so.
            const kids = this.transformChildren(node.children, true);
            return kids.every((k) => PHRASING_TYPES.has(k.type)) ? [{ ...node, children: kids }] : asBlocks(kids);
          }
          if (inline || isPhrasingParent(node.type)) {
            return [{ ...node, children: asPhrasing(this.transformChildren(node.children, true)) }];
          }
          return [{ ...node, children: this.transformChildren(node.children, false) }];
        }
        return [node];
    }
  }

  private resolveLink(url: string): string {
    const abs = this.absoluteUrl(url);
    return this.options.resolveLink ? this.options.resolveLink(abs) : abs;
  }

  private transformJsx(node: MdNode, inline: boolean): MdNode[] {
    const name: string = node.name ?? '';
    const ctx: RenderContext = {
      site: this.options.site,
      remoteCodeCache: this.options.remoteCodeCache,
      inline,
      props: jsxProps(node),
      // Children of an inline element are phrasing; a flow element's children may be either: normalize to blocks.
      children: () =>
        inline ? this.transformChildren(node.children ?? [], true) : asBlocks(this.transformChildren(node.children ?? [], false)),
      childBlocks: () => asBlocks(this.transformChildren(node.children ?? [], inline)),
      parseMarkdown: this.parseMarkdown,
      absoluteUrl: this.absoluteUrl,
      warn: this.warn,
    };
    let handler = this.handlers[name];
    if (!handler) {
      if (!name) handler = (c) => c.children(); // fragment <>...</>
      else {
        if (!TRANSPARENT_HTML.has(name)) this.warn(`Unknown component <${name}>: rendering children only`);
        handler = (c) => c.children();
      }
    }
    const result = handler(ctx);
    // Inline results may contain blocks; the enclosing paragraph splits around them (see transformNode).
    return inline ? result : asBlocks(result);
  }

  /** Starlight `:::note` asides; other directives are restored to their source text. */
  private transformDirective(node: MdNode, inline: boolean): MdNode[] {
    if (node.type === 'containerDirective' && ASIDE_LABELS[node.name]) {
      const children = node.children ?? [];
      const labelPara = children.find((c: MdNode) => c.data?.directiveLabel);
      const title = labelPara ? toPlainText(labelPara.children ?? []) : undefined;
      const body = this.transformChildren(children.filter((c: MdNode) => c !== labelPara), false);
      return asideNodes(node.name, title, body);
    }
    const marker = node.type === 'textDirective' ? ':' : node.type === 'leafDirective' ? '::' : ':::';
    const children = this.transformChildren(node.children ?? [], node.type !== 'containerDirective');
    if (node.type === 'textDirective') {
      return [text(`${marker}${node.name}`), ...(children.length ? [text('['), ...children, text(']')] : [])];
    }
    const blocks = asBlocks(children);
    return inline ? asPhrasing(blocks) : [paragraph([text(`${marker}${node.name}`)]), ...blocks];
  }
}

function isPhrasingParent(type: string): boolean {
  return ['paragraph', 'heading', 'emphasis', 'strong', 'delete', 'link', 'tableCell', 'linkReference'].includes(type);
}

function parseMdx(source: string): Root {
  return unified().use(remarkParse).use(remarkMdx).use(remarkGfm).use(remarkDirective).parse(source) as Root;
}

export function stringifyMarkdown(tree: Root): string {
  return unified()
    .use(remarkStringify, {
      bullet: '-',
      fences: true,
      rule: '-',
      emphasis: '_',
      strong: '*',
      listItemIndent: 'one',
      resourceLink: true,
    })
    .use(remarkGfm)
    .stringify(tree);
}

/** Strips a leading YAML frontmatter block, if any. */
export function stripFrontmatter(source: string): string {
  return source.replace(/^﻿?---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
}

/** Converts MDX (or plain Markdown) source into JSX-free Markdown. */
export function mdxToMarkdown(source: string, options: MdxToMarkdownOptions): string {
  const transformer = new Transformer({
    remoteCodeCache: {},
    onWarning: (message) => console.warn(`[plain-markdown] ${message}`),
    ...options,
  });
  const tree = parseMdx(stripFrontmatter(source));
  const children = asBlocks(transformer.transformChildren(tree.children as MdNode[], false));
  return stringifyMarkdown({ type: 'root', children: children as RootContent[] }).replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

export interface MarkdownPageMeta {
  title: string;
  description?: string;
  /** Canonical HTML URL of the page. */
  url?: string;
}

/**
 * Wraps rendered body markdown into a standalone page: a short YAML header
 * (title, description, source URL) and an H1 if the body has none.
 */
export function markdownPage(meta: MarkdownPageMeta, body: string): string {
  const yamlString = (value: string) => JSON.stringify(value);
  const header = ['---', `title: ${yamlString(meta.title)}`];
  if (meta.description) header.push(`description: ${yamlString(meta.description)}`);
  if (meta.url) header.push(`url: ${meta.url}`);
  header.push('---', '');
  const hasH1 = /^# \S/m.test(body.replace(/^(```|~~~)[\s\S]*?^\1/gm, ''));
  const title = hasH1 ? [] : [`# ${meta.title}`, ''];
  return [...header, ...title, body].join('\n');
}
