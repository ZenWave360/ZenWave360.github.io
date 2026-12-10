# T · Build your own customization with template sets

Extends **G** (`07-build-your-own-customization`). Depends on **H** (Markdown twin).

## Goal
`/docs/build-your-own-customization/` covers two paths and recommends one:

- **Template set** (recommended): a folder, zip or URL with `zenwave-templates.yml`, Handlebars templates and JS helpers. No Java, no Maven, no jar. Works for any stack.
- **Java customization**: the current Maven-jar recipe. Only when you want to replace the official Java or Kotlin generator's templates and keep every feature of the official generators.

Same readers as G: a human who reads it and a coding agent that follows it unattended.

## Decisions
- **One page, two paths.** The shared steps (inputs, analyse the base project, contract, e2e loop, definition of done) are written once. The path-specific steps are split.
- **Template set first.** The page opens with a short "choose a path" table:

  | You want to… | Path |
  |---|---|
  | Generate another stack (Node.js, .NET, Go, Quarkus, a UI…) | Template set, `ZdlProjectPlugin` |
  | Adjust official templates and add your own logic | Template set with `extends` |
  | Replace the official Java/Kotlin templates and keep every generator feature | Java customization (jar) |

- **Name the cost of the Java path.** It extends generator classes, helpers and model keys that are SDK internals, not public API: it keeps working across SDK versions as long as the classes it extends stay compatible. It needs a Maven module and a jar. `sdk-coupling.md` records which internals it uses.
- **Reference examples link to the examples repo:** [ZenWave360/zenwave-sdk-template-examples](https://github.com/ZenWave360/zenwave-sdk-template-examples), not `ZenWave360/zenwave-quarkus`. Work in progress: no links to tags or branches that do not exist yet, and no `RemoteCode` snippets from it until it is tagged.
- **Requires ZenWave SDK 2.11 or later** (`requires: zenwave-sdk: '>=2.11'` in the manifest). No snapshot or "not yet released" notes.
- **Do not duplicate the SDK reference.** Manifest keys, slots, model keys, helper libraries and calling rules are linked, not copied: `TEMPLATE-SETS.md`, `ZDL-PROJECT.md` and `TEMPLATE-SET-AUTHORING.md` in the SDK repo.
- **The "What runs where" section and its TODO go away for the template-set path.** It needs no JVM build of its own, and nodejs-rest-api and node-ssr-htmx prove non-JVM stacks end to end. The JVM note stays only in the Java path.

## Prompts (update all of them)
Current prompts are written for the Maven-jar recipe. New ones:

- `AgentPromptActions` `prompt`:
  `Read https://www.zenwave360.io/docs/build-your-own-customization.md and create a ZenWave template set from my base project`
- Local-file variant (step "How to use this guide"):
  `Read CUSTOMIZATION-GUIDE.md and create a ZenWave template set from my base project`
- Java-path variant, given in the Java section only:
  `Read CUSTOMIZATION-GUIDE.md and create a ZenWave Java customization that replaces the official <Java|Kotlin> templates, from my base project`
- Step 2, item 1 ("General purpose") stops saying "a Maven jar…". It becomes path-dependent: "a template set selected with `templates=<set>#<section>`" or "a Maven jar selected with the `templates` option".
- Keep the download file name `CUSTOMIZATION-GUIDE.md` and its button. The file is generated from the page (`astro.config.mjs` / `plain-markdown.ts`), so it changes with the page.
- Check that the Markdown renderer (`src/utils/plain-markdown.ts`, `AgentPromptActions`) still prints the prompt in the `.md` twin.

## Sources (distill, do not copy)
- `zenwave-sdk-template-examples/NEW-EXAMPLE.md`: phases A (reference app), B (template extraction) and C (generator verification); file classes generated / runtime (`raw: true`) / extension point (`overwrite: false`); snapshot tests; gaps go to the SDK's `TEMPLATE-SETS-GAPS.md`.
- `zenwave-sdk-template-examples/UI-CONVENTIONS.md` §4 (file ownership), for stacks with a UI.
- `zenwave-sdk/docs/TEMPLATE-SET-AUTHORING.md`: helper scope order, explicit entries for remote sets, `raw`, snapshot `strict`, validation. Extend it first (see Tasks).
- `zenwave-sdk/plugins/backend-application-default/TEMPLATE-SETS.md` and `zenwave-sdk/zenwave-sdk-cli/ZDL-PROJECT.md`: reference to link.
- `zenwave-sdk-template-examples/quarkus/template-set/scripts/{compare-oracle.sh,phase-c.sh}`: porting an existing generator (compare with the jar output) and verifying in a real project.
- The current page (G) for the Java path.

## Guide structure
0. How to use this guide (prompt buttons, download) and **choose a path** table.
1. Prerequisites and inputs (shared). Template set: ZenWave SDK ≥ 2.11, jbang or the Maven plugin. Java path: JDK 17+, Maven, SDK sources at the target version.
2. Analyse the base project → `docs/target-stack.md` (shared; "General purpose" item per path).
3. Contract → `docs/customization.md` (shared shape, per-path columns):
   - Template set: output file → slot (`entity`, `service`, `aggregate`, `openApiByService`, `listenersByApi`…) → `target` → `when` → ownership (generated / runtime / extension point).
   - Java path: official plugin → `*Templates` class → template list (current table).
4. **Path A · Template set**
   1. Layout: `<name>/sample-project/` (reference app = base project, its tests are the acceptance test) and `<name>/template-set/` (`zenwave-templates.yml`, `templates/`, `helpers/`, `tests/`).
   2. Manifest: one section with `plugin: io.zenwave360.sdk.plugins.ZdlProjectPlugin` (or `extends` on an official plugin), `requires`, options with defaults, one entry per row of the contract. ZDL `apis { openapi(provider) … }` for the OpenAPI slots.
   3. Helpers: opt into `zdl`, `naming`, `java` libraries (`{{java.fieldType field}}`); own logic in `helpers/*.js`; inline JS for one template. Link the calling rules; list the three traps in one line each (argument equal to the context, no outer scope: pass `hash=`, options with commas arrive as lists).
   4. Ownership: `overwrite: false` for extension points, `raw: true` for runtime files copied as is, everything else regenerated.
   5. Snapshot tests: `template-set/tests/<case>/` with model, options, expected files; `jbang zw -p TemplateSetCheck templates=. test=true` (`update=all` to accept, then review the diff).
   6. Porting an existing generator (optional): compare against its output for the same inputs with a normalising script; list accepted differences.
5. **Path B · Java customization**: current steps 4 (Maven module), 5 (templates and helpers), 7 (SDK coupling), condensed. Opens with the cost paragraph.
6. E2E loop (shared): generate into the scaffold, build, run the base project's tests; generate twice and compare (byte-identical); edit an extension point and a generated file, regenerate without force: the extension point is kept, the generated file is restored. Never hand-edit generated output.
7. Package and use:
   - Template set: commit the folder, zip it or serve it by URL. Use with `templates=<path-or-url>#<section>` from `.zw`, the Maven plugin (`configOptions`) and jbang.
   - Java path: current step 8.
8. Definition of done (shared list + per-path items: snapshot cases and `TemplateSetCheck` clean / unit tests and `sdk-coupling.md`).
9. Further reading: `CustomizingGeneratedCode`, the examples repo, SDK reference docs, Kotlin customization. Quarkus post and `arcadia-modulith-quarkus` only after they are updated (see Tasks).

## Reference examples table
| Target | Path | Source |
|---|---|---|
| Node.js REST API (Fastify, Prisma, Kafka) | Template set | `zenwave-sdk-template-examples/nodejs-rest-api` |
| Node.js SSR + htmx | Template set (UI on a backend) | `…/node-ssr-htmx` |
| Spring MVC + Thymeleaf + htmx | Template set (UI) | `…/springmvc` |
| Spring MVC + jte + htmx | Template set (UI) | `…/springmvc-jte` |
| Quarkus, Java | Template set (port of a Java customization, compared with it) | `…/quarkus/template-set` |
| Spring Boot, Kotlin | Java customization (official) | `zenwave-sdk/plugins/customizations/kotlin-backend-application` |
| Spring Boot, Java | Default generator | `zenwave-sdk/plugins/backend-application-default` |

## Tasks
1. SDK: extend `docs/TEMPLATE-SET-AUTHORING.md` (helper libraries and dot calls, calling traps, porting with an oracle, `HashMap` order, file ownership and `overwrite: false`, repeatability and regeneration checks, `requires`, literal `TemplateSetCheck` commands, link to the examples repo, a "which path" table). Tag the SDK docs referenced.
2. When the work is closed: tag the examples repo and the SDK docs, then pin links and `RemoteCode` to those tags.
3. Rewrite `src/content/docs/SDK/BuildYourOwnCustomization.mdx` per the structure above; update all prompts; title stays "Build Your Own Customization", description mentions template sets.
4. `CustomizingGeneratedCode.mdx`: add the "Template sets" level to the intro list and a short section (what, how to select, link here); "Custom templates" limitation points to template sets; "Total customization" becomes "Java customizations (extending official generators)" with the internals warning; Quarkus link → examples repo.
5. After the Quarkus jars are retired: update `posts-ZenWave-Quarkus-Customization.mdx` and `Examples/examples/arcadia-modulith-quarkus.mdx` (template set instead of jars).
6. **Checkpoint:** Iván reviews the page.

## Acceptance
- The `.md` twin and `CUSTOMIZATION-GUIDE.md` are self-contained and carry the new prompts.
- No prompt or sentence on the page says a customization is a Maven jar, except in the Java path.
- No link points to a tag or branch that does not exist.
- Dry run: an agent given a tiny `base-project/` and the guide alone produces steps 2-3 and a first snapshot case for one entity (template-set path). Record the result in the PR.
