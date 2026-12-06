# Research: reverse engineering existing codebases into SDD specs

Date: 2026-12-06. Scope: how tools and research recover specs (contracts, domain models, rules, flows) from brownfield code, and what that means for our 8-step reverse-engineering skill plan.

Method: web research on official docs, repos, papers and engineering blogs. Vendor benchmarks are marked as such. Where a page could not be read in full (several AWS blog posts truncated on fetch), only the parts that were read are used here.

---

## Summary

1. **Mainstream SDD tools do not reverse engineer whole systems.** Spec Kit, OpenSpec and BMAD all say not to document the whole app first. Specs grow one change at a time, and the code stays the context. Only community add-ons (Spec Kit brownfield extension, Claude/Tessl skills) produce "migrated" specs from code. Our "whole-system model first" plan is the outlier. That is fine for us: we generate code from the model, so we need the model. But we should also offer a slice-at-a-time path.
2. **The most mature reverse-engineering pipeline is AWS Transform for mainframe.** Its pipeline is: deterministic analysis, then business functions (data paths grouped by the fields they affect), then extracted rules, then EARS requirements, then a **line-level coverage report**. Every line of code gets a disposition: Traced, Open question, Technical, or Unresolved. A `traceability.yaml` links each rule to its requirement. Architects approve before forward engineering. This is the best template for our "evidence + questions + check" design.
3. **Deterministic structure first, LLM for meaning.** AWS, Swimm, the ACL 2026 industry paper (93% agreement with experts on 3.4M LOC COBOL) and CodeConcise (an AST knowledge graph) all build the structure deterministically and use the LLM to name and explain it. LLM-only extraction misses code and varies between runs: Swimm measured 24–35% paragraph coverage and 42% run-to-run variance for Claude Code on an 18k-LOC program. That is a vendor test, but AWS reports the same kind of variance in its own tool. So our skills should first harvest facts with tools: springdoc, Springwolf, JPA metadata, Spring Modulith, DB schema.
4. **Aggregates are where LLMs fail.** An LLM DDD pipeline worked for ubiquitous language, event storming and bounded contexts, but errors compounded at aggregate design (arXiv 2603.26244, 2026). An ICSA 2026 study found LLM decompositions more domain-coherent, while algorithms matched the real boundaries far better (MoJoFM +62%). This supports our plan to ask the human about aggregate roots, relationship direction and entity vs value object.
5. **Use several kinds of evidence, and trace every fact to its source.** Thoughtworks ("Black Box to Blueprint", 2025) used UI, DB schema, CDC/data lineage and binaries. Every hypothesis was checked against at least two independent sources, and lineage was kept for every inferred fact. They also hit "context poisoning": the LLM drifted toward the analyst's hypothesis. Lesson: cite evidence (file:line), and do not lead the model with the answer.
6. **The running system and its data are strong evidence.** CDC/DB triggers recorded which writes each user action caused. Runtime traces (IBM Mono2Micro), SMF activity logs (AWS) and git change coupling (CodeScene) show boundaries and dead code that static code hides. Our plan has no runtime or data inputs before step 8.
7. **Contracts and state machines can be partly harvested with existing tools.** springdoc/Springwolf produce OpenAPI/AsyncAPI from Spring code. Spring Modulith Documenter lists aggregates and published/listened events per module. jMolecules annotations make these explicit. Invariant and state-machine mining (Daikon-style, ClassInvGen 2025) works best when the LLM proposes and tests or traces filter the candidates.
8. **Human-in-the-loop patterns that recur:** a scope/grouping confirmation gate before drafting (shinpr recipe-reverse-engineer: "errors here carry into every later document"); explicit labels for assumptions and unknowns; "do not specify bugs as intent, record the divergence as a finding" (griddynamics rosetta); open-question dispositions (AWS); SME walkthroughs (Thoughtworks). Generated ADRs miss rationale (arXiv 2609.03721). So ADRs should record the human's answer, not LLM guesses at the "why".
9. **Verification closes the loop:** coverage reports (AWS), code-verifier agents that count what is covered (shinpr), model-vs-code ArchUnit checks (Context Mapper ArchUnit extension + jMolecules), contract tests against the running service (Specmatic), rebuild-and-compare or parity tests (Böckeler's Odoo experiment, Anthropic COBOL guidance), and property tests from EARS (Kiro). For us, the deterministic SDK makes **regenerate-and-diff** a check few others can run.
10. **Missing from our plan:** a step 0 (inventory/facts harvest + scope), a "glossary/ubiquitous language" pass, an explicit evidence/confidence format, "bug vs intent" handling, and a slice-wise mode. Rules (step 6) should be extracted together with their aggregates and commands. A separate later pass loses context.

---

## 1. SDD tools and their brownfield story

| Tool | Brownfield stance | Artifacts | Reverse-engineers specs from code? |
|---|---|---|---|
| GitHub Spec Kit | Init in place; "You do not need to recreate an existing system from specifications"; constitution holds only rules "already true or explicitly agreed"; first spec = a bounded change, not "document the entire existing system". [docs](https://github.github.com/spec-kit/how-to/existing-projects.html) | `.specify/`, constitution, per-feature `spec.md`/plan/tasks; loop specify→clarify→plan→tasks→analyze→implement→converge | Core: no. Community **Brownfield Bootstrap** extension: `scan` (project profile), `bootstrap` (constitution, AGENTS.md), `validate` (drift check), `migrate` (infers spec.md from code + tests, marks `status: migrated`, reports gaps; approval before writing). Individual maintainer, v1.0.0. [ext](https://speckit-community.github.io/extensions/brownfield). Official walkthroughs: Piranha (~420k LOC Java) and CarrotCakeCMS (~307k LOC) extended without prior specs. [walkthroughs](https://raw.githubusercontent.com/github/spec-kit/main/docs/community/walkthroughs.md) |
| OpenSpec (Fission-AI) | "brownfield-first: you do not document your whole app up front"; specs only for what a change touches; delta specs (ADDED/MODIFIED/REMOVED) merged into `openspec/specs/` on archive. Advises against back-filling specs for untouched code (they go stale). [FAQ](https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/docs/faq.md), [existing projects](https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/docs/existing-projects.md) | `openspec/specs/`, `openspec/changes/<name>/` (proposal, tasks, delta specs) | No baseline generation. `/opsx:explore` maps the area to be touched before proposing; `/opsx:onboard` walks through a small real change. Maintainers: full baseline "not the recommended starting point" ([discussion #199](https://github.com/Fission-AI/OpenSpec/discussions/199)). |
| BMAD Method | Current docs: `bmad-project-context` writes "a small, verified block of agent instructions" into `AGENTS.md`; argues "prose descriptions of code they can already inspect create contradictions"; Build "stops to ask when intent is unclear". [docs](https://docs.bmad-method.org/existing-codebases/start-in-an-existing-codebase/) | AGENTS.md block, epic PRD, stories, build specs | Older v4 had a `document-project` task (brownfield architecture doc reflecting actual state incl. tech debt) feeding a brownfield PRD template ([v4 mirror](https://cdn.jsdelivr.net/npm/@ptnglobal/bmad-method@4.43.1/bmad-core/tasks/document-project.md)). The current docs page did not mention it; status unverified. |
| AWS Kiro | Steering docs (`product.md`, `tech.md`, `structure.md`) generated in the IDE via "Generate Steering Docs"; always included. [docs](https://kiro.dev/docs/steering/) | `.kiro/steering/*.md`; specs = requirements (EARS) / design / tasks | Not from code per official docs read. Design-first and bugfix spec types (Feb 2026) target existing apps; bugfix specs state "Unchanged Behavior" and generate property tests for it. [blog](https://kiro.dev/blog/specs-bugfix-and-design-first/). Property-based tests derived from EARS requirements. [docs](https://kiro.dev/docs/specs/correctness/) |
| Tessl | Spec-as-source vision ([Böckeler, Oct 2025](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)). Earlier docs described `tessl document --code` and `@describe` (spec documents existing code). That docs page now 404s ([old URL](https://docs.tessl.io/common-workflows/existing-code-to-spec)); current docs focus on skills/registry. **Status unverified.** | Registry of skills/specs | Registry hosts third-party reverse-engineering skills (below). |
| AWS Transform (mainframe) | Most complete code→spec pipeline found. See §2. | business functions, rules JSON, `requirements.md` (EARS), coverage report, `traceability.yaml` | Yes; requirements flow into Kiro/other IDEs via MCP ([What's New, Jun 2026](https://aws.amazon.com/about-aws/whats-new/2026/06/aws-transform-mainframe-traceable-reimagine-workflow/)). |
| Claude Code | `/init` explores the repo and writes a starter CLAUDE.md, suggests improvements if one exists ([Anthropic](https://claude.com/resources/articles/using-claude-md-files)). Anthropic COBOL guidance (Feb 2026): explore → dependency mapping incl. implicit coupling via files/DB/global state → documentation → risk → characterization tests; humans own priorities, target architecture, test sufficiency ([article](https://claude.com/resources/articles/how-ai-helps-break-cost-barrier-cobol-modernization)). | CLAUDE.md, skills | Via community skills only. |
| Devin DeepWiki | Auto wiki with diagrams and links to source; steerable via `.devin/wiki.json` (`repo_notes`, `pages`); 30-page cap ([docs](https://docs.devin.ai/work-with-devin/deepwiki)). | wiki pages | Documentation, not formal spec. |
| Codex / Cursor | AGENTS.md is read at startup; a Codex `/init` is reported only by third parties ([CodeSignal](https://codesignal.com/learn/courses/codex-agent-setup-session-operations/lessons/authoring-agent-system-prompts)). Cursor: no brownfield spec feature found (not researched in depth). | AGENTS.md / rules | No. |

**Community reverse-engineering skills (Claude Code / Tessl registry):**
- **shinpr `recipe-reverse-engineer`**: produces a PRD plus Design Docs from code. A scope-discoverer agent groups the code into units, and the user confirms, regroups or excludes them ("most important review point"). Then, per unit: draft, then a code-verifier agent (checks coverage counts that must balance), then a reviewer, then revision. Every finding is either applied or declined with a reason. The final report lists unverified items. [registry](https://tessl.io/registry/skills/github/shinpr/claude-code-workflows/recipe-reverse-engineer)
- **griddynamics rosetta `reverse-engineering`**: captures "WHAT and WHY, not HOW"; labels assumptions and unknowns; checks dead code for reachability and reads git history; **does not specify current bugs as intent, but records the divergence as a finding**; treats the spec as a hypothesis that developers confirm ("does code do this?") and stakeholders confirm ("should it?"). [registry](https://tessl.io/registry/skills/github/griddynamics/rosetta/reverse-engineering)
- `spec-miner` (Jeffallan) was flagged by Tessl for possibly copying hard-coded secrets into its outputs. Its page is now gone (HTTP 410). [search result](https://tessl.io/registry/skills/github/Jeffallan/claude-skills/spec-miner/security). Lesson: redact secrets during reverse engineering.

**Maturity:** core SDD tools are deliberately change-scoped. Whole-system reverse engineering lives in modernization products (AWS Transform, Swimm) and in community skills with little published evaluation.

---

## 2. LLM-assisted reverse engineering of legacy systems

**AWS Transform for mainframe** ([user guide](https://docs.aws.amazon.com/transform/latest/userguide/transform-app-mainframe-workflow.html)):
- Inputs: source, data files (VSAM), config, **SMF activity records (13 months recommended)**, and an optional **glossary CSV** of abbreviations that "will help improve the generated documentation quality".
- Assessment builds **business functions** from deterministic **data paths**, each running from a business trigger to the final write. Data paths are grouped into one function "only when they affect the same data fields." This is a data-centric boundary heuristic.
- Decomposition into domains uses **human-chosen seed files** and propagation over the dependency graph. Unreached nodes go to "Unassigned/disconnected". You re-seed if you don't like the result.
- Reimagine: business logic extraction (JSON), then requirements: one `requirements.md` per business function, with user stories and **EARS** requirements carrying IDs (e.g. `REQ-F-012`). "After your architects approve the requirements…"
- **Coverage report**: every line gets one disposition: *Traced* (with citations to the exact lines), *Cited as open question*, *Technical*, *Unresolved*, or *Unsupported*. Reviewers start from the open questions. `traceability.yaml` maps rules to requirements.
- Hierarchy: Estate → Domain → Business function → Requirement.

**Thoughtworks CodeConcise** ([Fowler, Sep 2024](https://martinfowler.com/articles/legacy-modernization-gen-ai.html)): parses ASTs into Neo4j, then runs a comprehension pipeline that adds LLM summaries at method, class and package level, then GraphRAG chat. Estimated module analysis falling from 6 to 2 weeks (a PoC estimate). Capability maps were clustered from the summaries. Weak spots: "little or no use" for finding unused code (static/dynamic tools do that better); business-rule extraction was still prompt-only. Event Storming workshops stayed central; SMEs validate.

**Black-box reverse engineering** ([Fowler "From Black Box to Blueprint", Aug 2025](https://martinfowler.com/articles/black-box-to-blueprint.html); [Böckeler, Jun 2025](https://www.thoughtworks.com/insights/blog/generative-ai/blackbox-reverse-engineering-ai-rebuild-application-without-accessing-code)):
- Multi-lens: UI, schema and stored procedures, CDC, and decompiled DLLs. "Reconstruct the functional intent", don't recover the code.
- What failed: loading everything at once (context exhaustion); batch analysis gave generic, look-alike descriptions; analysing one function at a time lost the links between functions; and **context poisoning**.
- Böckeler's Odoo experiment: a Playwright-MCP agent browsed the app. **DB triggers logged every write** and an MCP server let the agent query that log after each click. The output was a Markdown functional spec, which was checked by rebuilding from it and by running natural-language Playwright parity tests against old and new apps.

**Research:**
- Kalohia, ACL 2026 industry ([paper](https://aclanthology.org/2026.acl-industry.4/)): grammar parsing + control/data flow, enriched IR, then schema-constrained LLM generation with **bidirectional traceability**. Outputs: rule catalogs, CRUD matrices, lineage. 93% agreement with expert-written rules on 3.4M LOC.
- COBRAIN, EASE 2025 ([page](https://conf.researchr.org/details/ease-2025/ease-2025-research-papers/57/LLM-Vs-Rule-Based-The-COBRAIN-Tool-and-An-Empirical-Study-on-Extracting-Business-Ru)): few-shot LLM vs a rule-based extractor (COBREX). Numbers not read.
- AgentModernize, arXiv May 2026 ([abs](https://arxiv.org/abs/2605.17535)): a Behavioral Specification Graph captured 92.3% of gold rules at 90.2% precision. The bottleneck was code generation, not extraction. The pipeline's advantage shrank as models got stronger.
- Google migrations ([arXiv 2504.09691](https://arxiv.org/abs/2504.09691)): ~74% of changes LLM-generated over 39 migrations. Deterministic change-location discovery comes first, then the LLM. Developers estimated time savings at ~50%.
- Microsoft [Legacy-Modernization-Agents](https://github.com/Azure-Samples/Legacy-Modernization-Agents): analyzer, dependency-mapper and converter agents, plus dependency graphs and Q&A.

**What fails** (Swimm vendor test, [Feb 2026](https://swimm.io/blog/can-claude-understand-cobol)): Claude Code (Opus 4.6), 3 runs. Paragraph coverage was 69–86% on a 4.7k-LOC program and 24–35% on an 18.8k-LOC one. Rule count varied 42% between runs; 27.5% of rules were missed; some regulatory constants were wrong; a 70-line core paragraph produced no rules in any run. This is a **vendor benchmark**, not independently verified. AWS also reports ~17% run-to-run rule-count variance for its own tool ([blog title only read](https://aws.amazon.com/blogs/migration-and-modernization/getting-mainframe-reverse-engineering-right-at-scale/), figure from search snippet, **unverified**). The takeaway holds either way: **an agent exploring on its own cannot show it covered everything**, so coverage needs an inventory built deterministically.

---

## 3. Domain-model recovery (DDD)

- **Context Mapper Discovery Library** ([docs](https://contextmapper.org/docs/reverse-engineering/), [repo](https://github.com/ContextMapper/context-map-discovery)): reflection-based and prototype-level. Bounded contexts come from `@SpringBootApplication`, aggregates from REST controllers, entities from endpoint methods, and relationships from docker-compose. It cannot scan Spring Boot fat JARs (BOOT-INF). The 2024 paper below calls it "the only tool" that reverse-engineers DDD concepts. It maps APIs, not the domain: aggregates guessed from controllers are often wrong.
- **Mono2Micro + Context Mapper** ([Levezinho, Silva, Kapferer, Zimmermann, arXiv 2407.02512, 2024](https://arxiv.org/html/2407.02512v1)): clusters from entity read/write accesses. Each cluster becomes a bounded context with **one aggregate holding all its entities**, which architects are expected to refine. Cross-cluster references become context-map relationships plus placeholder "reference entities". Multi-context functionalities become Sagas, which became a new CML `Coordination` construct (comparable to our ZFL flows). Case study: 46 entities, 107 functionalities.
- **IBM Mono2Micro** ([arXiv 2107.09698](https://arxiv.org/abs/2107.09698)): runtime traces collected per business use case, then temporal-spatial clustering into "explainable partitions".
- **LLM decomposition:** ICSA 2026 ([abstract](https://conf.researchr.org/details/icsa-2026/icsa-2026-papers/27/LLMs-for-Architectural-Refactoring-An-Exploratory-study-on-Monoliths-to-Microservice)): LLMs scored higher on Business Context Purity (+7.3%), but algorithms recovered the true structure much better (MoJoFM +62%). MonoEmbed ([arXiv 2502.04604](https://arxiv.org/abs/2502.04604)) uses contrastive-learning embeddings for decomposition.
- **Aggregates:** Eisenreich et al. ([arXiv 2603.26244, Mar 2026](https://arxiv.org/abs/2603.26244)): from requirements, the steps ubiquitous language → simulated event storming → bounded contexts worked. Aggregate design and the architecture mapping were "impractical" because errors compounded. The LLM works best as a "sparring partner". Mancas et al., MODELS 2026 ([arXiv 2608.12228](https://arxiv.org/abs/2608.12228)): domain models from code with heuristics plus small local LLMs, analysing ranked code subsets step by step. "High F1" on 10 projects (numbers not read).
- **Events and aggregates via existing annotations:** Spring Modulith Documenter canvases list aggregate roots (entities that have repositories, or jMolecules-declared ones), published events (jMolecules `@DomainEvent`), and listened events (`@EventListener`, `@TransactionalEventListener`, `@DomainEventHandler`) per module ([docs](https://docs.spring.io/spring-modulith/reference/documentation.html)). jMolecules makes DDD roles explicit and verifiable ([repo](https://github.com/xmolecules/jmolecules)).
- **Event Storming from code:** no rigorous source found. Only a short reference describing "reverse event storming" (state transitions → events → aggregates → contexts) ([page](https://llm-coding.github.io/Semantic-Anchors/anchor/event-storming)). Weak evidence.
- **State machines / invariants:** classic FSM spec mining combines execution traces with invariants ([Krka FSE 2014](https://people.cs.umass.edu/~brun/pubs/pubs/Krka14fse.pdf)). ClassInvGen ([arXiv 2502.18917](https://arxiv.org/abs/2502.18917)) has the LLM propose class invariants and filters wrong ones with tests, beating both LLM-only and Daikon. For distributed traces, LLM-as-predicate-suggester beat direct LLM invariant generation ([Xia 2025](https://repositum.tuwien.at/bitstream/20.500.12708/219559/1/Xia-2025-Guiding%20Likely%20Invariant%20Synthesis%20on%20Distributed%20Systems%20with%20L...-vor.pdf)).

**Maturity:** bounded-context candidates are well researched (clustering from static, dynamic or data analysis). Aggregate, event and rule recovery into DDD constructs has thin evidence, and humans are still needed.

---

## 4. Human-in-the-loop patterns

| Pattern | Where | Source |
|---|---|---|
| Confirm scope/grouping before drafting (errors propagate) | shinpr recipe | [link](https://tessl.io/registry/skills/github/shinpr/claude-code-workflows/recipe-reverse-engineer) |
| Human-chosen **seeds** for domain decomposition; re-seed and rerun | AWS Transform | [guide](https://docs.aws.amazon.com/transform/latest/userguide/transform-app-mainframe-workflow.html) |
| "Open question" disposition; review starts from open questions; architects approve | AWS Transform | same |
| Citations to exact source lines for each rule | AWS, ACL 2026, DeepWiki | above |
| Label assumptions/unknowns; dev confirms "does", stakeholder confirms "should"; bugs ≠ intent | rosetta | [link](https://tessl.io/registry/skills/github/griddynamics/rosetta/reverse-engineering) |
| Two independent sources per hypothesis; lineage per fact; fresh context to avoid poisoning | Thoughtworks | [link](https://martinfowler.com/articles/black-box-to-blueprint.html) |
| SME walkthroughs, Event Storming workshops | Thoughtworks | [link](https://martinfowler.com/articles/legacy-modernization-gen-ai.html) |
| Constitution only with true/agreed rules | Spec Kit | [link](https://github.github.com/spec-kit/how-to/existing-projects.html) |
| Agent stops and asks when intent is unclear | BMAD | [link](https://docs.bmad-method.org/existing-codebases/start-in-an-existing-codebase/) |
| Clarify step before plan | Spec Kit `/speckit-clarify` | [link](https://github.github.com/spec-kit/how-to/existing-projects.html) |
| Interview-based init (reported, unverified flag) | Claude Code | [third-party](https://medium.com/@AdithyaGiridharan/claude-codes-init-command-is-getting-a-brain-transplant-e0c389ec0c6b) |

**ADRs:** LLMs can draft decisions from given context ([arXiv 2403.01709](https://arxiv.org/abs/2403.01709)). From commits, the drafts are "too long and implementation-focused" and "miss the rationale" ([arXiv 2609.03721, Sep 2026](https://arxiv.org/abs/2609.03721)). So ADRs should record the human's answer. The agent supplies the options and the evidence. Numeric confidence scores appear in research (AgentModernize mentions per-rule confidence in its text), but no production tool exposes calibrated confidence. AWS uses categorical dispositions instead.

---

## 5. Inputs beyond code

| Input | Use | Source |
|---|---|---|
| DB schema, stored procs, triggers | entities, constraints, hidden logic | [Black Box to Blueprint](https://martinfowler.com/articles/black-box-to-blueprint.html) |
| DB writes per user action (CDC/triggers) | which data each command changes | [Böckeler](https://www.thoughtworks.com/insights/blog/generative-ai/blackbox-reverse-engineering-ai-rebuild-application-without-accessing-code) |
| Runtime traces per use case | partitions/boundaries | [Mono2Micro](https://arxiv.org/abs/2107.09698) |
| Production activity logs (SMF) | dead code, real usage | [AWS guide](https://docs.aws.amazon.com/transform/latest/userguide/transform-app-mainframe-workflow.html) |
| Glossary of abbreviations | better naming/descriptions | AWS guide |
| Git change coupling | hidden dependencies; compare to intended boundaries | [CodeScene docs](https://codescene.io/docs/guides/technical/change-coupling.html) |
| Git history | why code is odd; dead code; ADR mining (weak) | rosetta; [2609.03721](https://arxiv.org/abs/2609.03721) |
| Tests | infer spec from tests; filter invariants | [Spec Kit brownfield ext](https://speckit-community.github.io/extensions/brownfield); [ClassInvGen](https://arxiv.org/abs/2502.18917) |
| Existing docs/PRDs/ADRs/README/CI | constitution evidence; delta source | [Spec Kit](https://github.github.com/spec-kit/how-to/existing-projects.html); [OpenSpec](https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/docs/existing-projects.md) |
| UI (agent browsing) and network traffic | flows; OpenAPI from traffic (little added for internal APIs) | Böckeler; [RESTSpecIT](https://arxiv.org/html/2402.05102v2) |
| Runtime framework metadata | OpenAPI (springdoc), AsyncAPI ([Springwolf](https://github.com/springwolf/springwolf-core)), module/event canvases ([Spring Modulith](https://docs.spring.io/spring-modulith/reference/documentation.html)) | |

Tickets: no primary source found showing tools use issue trackers for intent recovery. This is a gap, and an opportunity.

---

## 6. Verification

- **Coverage accounting**: every line, rule or element is traced, an open question, technical, or unresolved (AWS). Code-verifier counts that must balance (shinpr).
- **Model-vs-code checks**: the Context Mapper ArchUnit extension fails the build if an `@AggregateRoot`, Entity, Value Object or Domain Event in code is missing from the CML model. It can also compare aggregate contents and fields. It works one way: code must be in the model ([docs](https://contextmapper.org/docs/architecture-validation-with-archunit/)). `JMoleculesDddRules.all()` checks DDD rules ([jMolecules](https://github.com/xmolecules/jmolecules)); Spring Modulith runs them automatically ([docs](https://docs.spring.io/spring-modulith/reference/2.1/verification.html)).
- **Contract tests against the running service**: Specmatic generates tests from OpenAPI/AsyncAPI and also checks backward compatibility between spec versions ([docs](https://docs.specmatic.io/contract_driven_development/backward_compatibility)).
- **Rebuild from spec and compare**: rebuilding exposed spec ambiguities "more readily than reading it", and parity tests ran against old and new apps (Böckeler). Anthropic recommends characterization tests first, then running old and new side by side.
- **Property tests from EARS** and "Unchanged Behavior" clauses (Kiro).
- **Drift checks**: Spec Kit brownfield `validate`; Tessl docs-audit automation ([docs](https://docs.tessl.io/automations/overview/example-schedules/use-case-docs-audit)).
- **Expert agreement** as the eval metric: 93% (ACL 2026), 92.3%/90.2% (AgentModernize).

No source found that verifies a recovered *domain model* by **regenerating code and diffing it against the original**. ZenWave's deterministic SDK could make that a distinctive check.

---

## Implications for our skills (8-step plan)

**Adopt**
- **Evidence-first format.** Every model element (aggregate, relationship, command, event, transition, rule) cites `file:line` and carries a disposition: `traced | inferred | open-question | divergence(bug?)`. This follows AWS dispositions plus rosetta.
- **Deterministic harvest before LLM reasoning.** Run or parse springdoc/OpenAPI, Springwolf/AsyncAPI, JPA/Hibernate metamodel or DDL, Spring Modulith/jMolecules, repositories, `@Transactional` service methods, listeners and publishers. The LLM interprets these facts; it does not discover them by wandering. This is also the coverage baseline. Keep the old Java→JDL generator's *parsing* idea as a fact source, even as we deprecate its output.
- **Gates with propagation logic.** Bounded contexts and aggregate roots are the gates where most errors arise. Grill hard at those two. Rubber-stamp the low-risk stuff.
- **ADRs record human answers.** The agent writes options and evidence; the human picks; the ADR keeps the rationale the human gave.
- **Coverage report at the end** (AWS-style). Every controller, listener, entity, service method and table maps to a model element, is marked technical, or is listed as unresolved.

**Change**
- **Step order.** Proposed: 0 → 1 → 2 → 3+4+5 per bounded context → 6 rules inline → 7 flows → 8 check.
  - Merge 3 (domain model), 4 (commands/events) and 5 (state machines) into one per-bounded-context pass, or at least interleave them. Commands and state transitions are strong evidence for which entity is the aggregate root (the one whose methods and repo are the transaction boundary).
  - Extract rules (step 6) **during** that pass, attached to the command or aggregate whose code holds them. The "@invariant vs accident" question is easier in context. Keep a final rules-review sweep.
- **Step 1 (bounded contexts).** Use several signals: package/module structure, Spring Modulith modules, DB schema/table ownership, data paths "grouped by fields written" (AWS heuristic), git change coupling, optional runtime traces. Let the human seed contexts (AWS seeds). Algorithms recover true boundaries better and LLMs give more domain-coherent ones, so show both views.
- **Step 2 (contracts).** Prefer tool-generated OpenAPI/AsyncAPI, with the LLM adding naming, descriptions and grouping. Don't hand-write specs that tools can extract. Diff against traffic or Specmatic runs if available.
- **Step 8 (check).** Make it concrete:
  - (a) ArchUnit-style model-vs-code check, Context Mapper style, adapted to ZDL;
  - (b) Specmatic/contract tests of the reversed OpenAPI/AsyncAPI against the running service;
  - (c) **regenerate with the ZenWave SDK and diff** the structure (entities, fields, endpoints, events) against the original;
  - (d) coverage report.

**Add**
- **Step 0: inventory and scope.** Harvest facts, build the glossary/ubiquitous language (AWS accepts a glossary input; Eisenreich shows the LLM does well at glossaries), choose whole-system or slice mode, and redact secrets.
- **Slice mode.** OpenSpec/Spec Kit show most teams adopt change-by-change. Offer "reverse engineer only the bounded context or flow I'm about to change", feeding `zenwave-extend-models`.
- **Divergence log.** Code behaviour that looks like a bug or accident goes to a findings list, not into `rules`.
- **Runtime/data evidence (optional).** DB write capture per endpoint call (CDC/trigger trick) shows command → aggregate → event mapping cheaply. It also helps step 5: observed status values in DB data give real lifecycle states.
- **Context hygiene.** One fresh subagent per bounded context; don't seed the model with the expected answer (context poisoning).

**Drop or de-emphasize**
- Numeric confidence scores (no evidence they're calibrated). Use categorical dispositions.
- Whole-repo single-pass prompts (context exhaustion, generic output, non-reproducible).
- Event Storming "from code" as a separate step. Flows (step 7) can be assembled from recovered commands, events and listeners, then grilled.

---

## Open questions

1. Whole-system first, slice-first, or both? Slice-first matches the SDD mainstream, but our SDK value comes from a full model per bounded context.
2. Which deterministic extractors do we ship or depend on (springdoc, Springwolf, Hibernate metamodel, Spring Modulith, an Open Rewrite/Spoon-based parser)? Do we revive the Java→JDL parser as a *fact* source?
3. What is the disposition vocabulary and evidence syntax in ZDL? Comments, an annotation like `@source("File.java:42")`, or a sidecar traceability file like AWS `traceability.yaml`?
4. How do we measure skill quality? Candidate: reverse-engineer ZenWave-generated sample apps and diff against the original ZDL (ground truth available), plus run-to-run variance.
5. Is regenerate-and-diff practical when the brownfield code doesn't follow ZenWave's layout? Which structural diff matters (entities/fields/endpoints/events, not code text)?
6. Should runtime inputs (DB-write capture, traces, git coupling) be core or optional?
7. How does `zenwave-grill-domain` change for brownfield: does it ask "does / should" separately (rosetta)?
8. Unverified items to recheck: Tessl's current code-to-spec feature; BMAD `document-project` status in current versions; AWS ~17% variance figure; Codex `/init`; Claude Code interview-style `/init`.
