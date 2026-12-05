# P1 draft · `/zenwave-platform/` (sections 1-2)

Status: **draft for Iván's review** (P1→P2 checkpoint). Nothing here is on the public page yet.

Notes for the reviewer:

- Copy describes the **target state**. The only current-state wording is the single early-access note in section 1.
- Sections 3 (ZenWave for VS Code) and 4 (IntelliJ) are not drafted here. P2 reuses the current page text for them; their outline is at the end so the whole page order is visible.
- Facts come from: `zenwave-specs/architecture/{world-model,zenwave-platform,glossary,status}.md`, `zenwave-specs/roadmap/{web-explorer,resource-discovery}.md`, `zenwave-specs/zenwave-architecture/mcp-adapter.md`, `zenwave-specs/work/backlog.md` (architecture navigator), ivangsa.com Arcadia articles 011 and 012, the current `src/content/docs/zenwave-platform.mdx`, and the home section "What ZenWave Platform Is".
- `TODO(ivan):` marks a claim without a source, or a choice only you can make.

Proposed frontmatter:

```yaml
title: "ZenWave Platform: your architecture as a world model"
slug: "/zenwave-platform/"
```

`TODO(ivan):` the title. Alternatives: "ZenWave Platform: VS Code and IntelliJ" (current, keeps search ranking for "ZenWave VS Code"), "ZenWave Platform: the architecture world model for humans and agents".

---

## 1. Reframe

# ZenWave Platform

Your architecture is spread across dozens of repositories: domain models, business flows, OpenAPI and AsyncAPI contracts, schemas, documents. Each team knows its own piece. Nobody, person or agent, can see how the pieces fit together without opening file after file.

ZenWave Platform makes the big picture of your system **explicit, connected and navigable**, for people and for agents.

### The architecture manifest is the world model

It starts with one YAML file, `zenwave-architecture.yml`. It describes your architecture as a tree that follows the business: domain, subdomain, service. For each service it points at the artifacts that service already owns: its ZDL model, its OpenAPI and AsyncAPI contracts, and the documents that travel with them, like a summary and a changelog. Services also list their consumers, so the tree becomes a connected graph: you can start at any service and walk outward to see who reacts to it.

The manifest never copies a schema, a channel or a topic. It only says where each artifact lives and how it fits into the whole. The same file resolves against the repositories checked out in your workspace while you build, and against the published artifacts once they are released: Git, an HTTP server, a Maven repository, Artifactory or Apicurio Registry, in the order you configure.

```yaml
services:
  "orders-checkout":
    id: "orders.checkout.orders-checkout"
    repository: "orders-checkout-api"
    artifacts:
      - type: zdl
        path: "domain-model.zdl"
      - type: asyncapi
        path: "asyncapi.yml"
      - type: openapi
        path: "openapi.yml"
    consumers:
      - "payments/payment-processing/payments-processing"
      - "fulfillment/shipping/fulfillment-shipping"
```

<!-- Excerpt of the Arcadia Editions manifest (ivangsa.com article 011). P2: render through RemoteCode pinned to tag `website-docs/2026-12` of arcadia-editions-architecture, not inline. -->

From the manifest and the artifacts it points at, ZenWave builds one **architectural world model**: commands, events, state machines, APIs and the flows that connect them, as one graph. Each concept has one identity, however many times it is written down:

```
ZDL:       event OrderPlaced
AsyncAPI:  #/components/messages/OrderPlaced
Java:      com.example.orders.events.OrderPlaced
Kafka:     sales.orders.order-placed
```

Four representations, one concept. Move a file, rename a repository, or split a contract, and the concept keeps its identity. Your sources stay the source of truth: the graph is derived from them and can always be rebuilt.

You do not need ZenWave languages to start. A manifest that points at OpenAPI and AsyncAPI contracts is already a world model. ZDL domain models and ZFL business flows add aggregates, commands, events, policies and flows on top.

`TODO(ivan):` keep the "Four representations, one concept" block? It is the clearest statement of the world model in `world-model.md` §3, but it is the most abstract part of the page.

### Humans explore it in the IDE

The **architecture navigator** is a sidebar panel in ZenWave for VS Code. Point it at a manifest, a local file or a URL, and it shows your whole architecture as a tree: domains, subdomains and services, each with its artifacts, its documents and its consumers. Open any artifact from the tree, even one that lives in a repository you never cloned: remote files open read-only, next to your own code.

It works on the desktop and in the browser. Open the manifest repository in github.dev or vscode.dev and you can browse the architecture without installing anything.

`TODO(ivan):` confirm "without installing anything" for the navigator in web mode. The current page says it for editing and validation; for the navigator, `status.md` (ME-R2) says the browser needs the manifest opened once, and the end-to-end browser smoke (backlog AN/6.1) is still open.

### Agents get the same model

Coding agents read the same world model through an API, a CLI and an MCP server. Instead of reconstructing your architecture from raw files, an agent asks for it: an overview of the workspace, a concept by its ID, what produces or consumes an event, where a concept is declared, and what is wrong with the architecture. Each answer says how ZenWave knows it, declared by a contract or inferred, so an agent can tell a fact from a guess.

That puts structured specs and API contracts in the agent's context as one connected graph of actions, events and state machines. The agent works with the contracts that exist instead of inventing new ones.

ZenWave answers questions about the architecture: domains, services, APIs, events, flows and contracts. It does not index method bodies. When an agent needs the code, ZenWave tells it which repository and symbol to open, and a code tool takes it from there.

> **Early access.** The architecture navigator and the agent surfaces (API, CLI, MCP) are in early access. Feedback is welcome at [GitHub Discussions](https://github.com/ZenWave360/zenwave-platform-vscode/discussions).

`TODO(ivan):` the agent CLI. The only CLI command in the sources is `validate` (`workspace-cli`). Should the page name the CLI at all, or say "an API and an MCP server"?
`TODO(ivan):` MCP install/packaging. `mcp-adapter.md` MCP-Q1 is open (server location, stdio over JVM or Node). P2 needs either a link or no install instructions at all.
`TODO(ivan):` where the early-access note links. Discussions on `zenwave-platform-vscode` is the only link in the sources.

### One model, three kinds of consumer

| | Reads the world model through | To |
|---|---|---|
| **People** | the architecture navigator in VS Code, and documentation sites generated from the manifest | explore the system and see who consumes what |
| **Tools** | the manifest and its published schema | generate code and documentation, validate, provision infrastructure |
| **Agents** | the API, the CLI and the MCP server | work from the same architecture a person sees |

<!-- "documentation sites generated from the manifest": generic on purpose. Do not name the documentation product. P2 may link the generator plugin page under /zenwave-sdk/plugins/ only if its link text stays generic. -->

`TODO(ivan):` "provision infrastructure" comes from article 011 ("From that one file you can... provision infrastructure"). Is there a manifest-driven provisioning tool to link, or should it go? (asyncapi-ops provisions from AsyncAPI, not from the manifest.)

---

## 2. Domain model editor and visualizer

The world model is only as good as the models in it. ZenWave for VS Code is where you write them.

- **[ZDL](/docs/event-driven-design/zenwave-domain-language/)** models what is inside a bounded context: aggregates, entities, state machines, services, commands, events and APIs.
- **[ZFL](/docs/event-driven-design/zenwave-flow-language/)** models business flows across bounded contexts: policies connecting commands and events. It is the text version of an Event Storming board.

### Your domain models are your specs

ZDL and ZFL models are the specs for spec-driven development. The ZenWave SDK reads them and writes the reliable, deterministic part of the code: APIs, services, tests and infrastructure. Natural-language `rules` and `@invariant`s in the same models are the spec an LLM follows for the last mile, the part a generator cannot write. The spec is a model you can validate and visualize, not a pile of Markdown. Read more in [Spec-Driven Development with Domain Models](/docs/spec-driven-development/).

`TODO(ivan):` the `rules` / `@invariant` sentence comes from `specs/README.md` (cross-cutting message), not from a product doc. Spec L documents `rules`; link it here once it exists, or drop the sentence if L lands later than P2.
`TODO(ivan):` link `/docs/spec-driven-development/` only once spec S has moved the page; until then use `/docs/ai-assisted-model-driven-development/` (S adds the redirect).

### Edit

- **Validation while you type, across files.** A renamed command or a missing event is reported where it breaks the design, in every file that depends on it.
- **Navigation across the design.** A flow points to the bounded contexts that take part in it, and a bounded context points to its APIs. Go to Definition and Find References follow those links both ways, from a step in a flow to the command in its bounded context and back.
- **Completion and hover** for the languages and for SDK plugin options.
- **Keep flows and services in sync.** A ZFL `systems` block lists the services and commands its flows use. One command adds what is missing; another also removes what no flow uses.

`TODO(ivan):` completion for ZDL/ZFL. `status.md` says language-server completion is missing; only plugin options have completion today. Target state, so keep it? The shot list marks the intellisense screenshot as needed.

### Visualize

- **Preview as a document.** Each model renders as a Markdown document with Mermaid diagrams. A ZDL model shows the documentation page of its bounded context: services, aggregates, state machines, events and commands. A ZFL flow shows its flowchart and one sequence diagram per outcome. The preview follows your edits, copies as Markdown into a wiki or a pull request, and renders locally: nothing is sent over the network.
- **EventFlow diagram.** A ZFL flow opens as an interactive diagram of commands, events and policies across bounded contexts, laid out automatically. Switch between the flow view and the systems view, draw lanes per system or per service, pick one variant of the flow from its start to one outcome, and save your own layout next to the model.

### Generate

Each plugin declaration in a ZDL model or a `.zw` file has a **Run** button above it. It runs the [ZenWave SDK](/zenwave-sdk/) the same way the command line does, on the desktop.

`TODO(ivan):` should "Generate" live in section 2 or only in section 3 (VS Code features)? Draft keeps one line here because "generate the boring parts" is the page's link to the home message.

---

## 3 and 4 · outline only (P2, from the current page)

**3. ZenWave for VS Code.** Short intro, then the screenshot carousel (dark + light, see `shot-list.md`), then:
- Install: VS Code Marketplace and Open VSX links (current page), search "ZenWave Platform".
- Replaces the old ZDL VSCode extension (`ZenWave360.zdl-vscode`): keep the uninstall line.
- Desktop and browser table (current page), with a navigator row.
- Setup: `zenwave.workspace.manifest` and **Choose Architecture Manifest…** (local file or URL). Code generation needs the ZenWave CLI (`jbang zw`) and a trusted workspace.

`TODO(ivan):` the extension's public name. The spec says "ZenWave for VS Code"; the Marketplace name is "ZenWave Platform" (`ZenWave360.zenwave-platform`). Which one does the page use?

**4. IntelliJ (secondary).** One short box at the end: runs SDK plugins from a play button and edits ZDL with diagrams; will not get feature parity with VS Code; install widget; link to the `.zw` scripts and configuration precedence (keep or move to the SDK docs). Drop the two-column comparison table at the top of the current page.

`TODO(ivan):` the IntelliJ "will not get feature parity" wording. `work/backlog.md` says IntelliJ is "in maintenance" (2026-11-22). OK to say that publicly?
