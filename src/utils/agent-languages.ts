/**
 * The ZenWave languages that get a generated "for agents" page (see for-agents.ts).
 * No Astro imports: shared by plain-docs.ts (twin links), llms.txt and the routes.
 */
export interface AgentLanguage {
  /** Sidecar folder under src/content/languages/ and URL segment of /languages/<key>/ */
  key: 'zdl' | 'zfl';
  label: string;
  /** Docs id of the human page (its source of truth). */
  docId: string;
  /** Sidecar Markdown files appended to "Modeling rules", in order. */
  modeling: string[];
  /** Sidecar Markdown files appended to "Lint rules", in order. */
  lint: string[];
  /** Docs ids of pages whose <AgentSection name="experimental"> parts form the "Experimental" section. */
  experimental?: { docId: string; title: string }[];
  /** Sidecar full example and its fence language. */
  example: string;
  exampleLanguage: string;
  /** Sidecar ANTLR grammar. */
  grammar: string;
}

export const AGENT_LANGUAGES: AgentLanguage[] = [
  {
    key: 'zdl',
    label: 'ZDL',
    docId: 'docs/event-driven-design/zenwave-domain-language',
    modeling: ['modeling-rules.md', 'asyncapi-naming-conventions.md'],
    lint: ['lint.md'],
    experimental: [{ docId: 'docs/zenwave-sdk/self-contained-systems', title: 'Full-Stack Self-Contained Systems' }],
    example: 'example.zdl',
    exampleLanguage: 'zdl',
    grammar: 'Zdl.g4',
  },
  {
    key: 'zfl',
    label: 'ZFL',
    docId: 'docs/event-driven-design/zenwave-flow-language',
    modeling: [],
    lint: [],
    example: 'example.zfl',
    exampleLanguage: 'zfl',
    grammar: 'Zfl.g4',
  },
];

/** Docs-style id of the generated page, e.g. docs/event-driven-design/zenwave-domain-language/for-agents */
export const forAgentsId = (language: AgentLanguage) => `${language.docId}/for-agents`;
export const forAgentsHtmlPath = (language: AgentLanguage) => `/${forAgentsId(language)}/`;
export const forAgentsMdPath = (language: AgentLanguage) => `/${forAgentsId(language)}.md`;
/** Root-relative URL of a raw sidecar file, e.g. /languages/zdl/lint.md */
export const sidecarPath = (language: AgentLanguage, file: string) => `/languages/${language.key}/${file}`;

export const agentLanguageByKey = (key: string) => AGENT_LANGUAGES.find((language) => language.key === key);
