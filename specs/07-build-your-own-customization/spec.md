# G · Build your own generator customization

Depends on **H** (Markdown twin of every page).

## Goal
One page, `/docs/build-your-own-customization/`. It is clear enough for a human to read and understand, and precise enough for a coding agent to follow unattended.

User flow:
1. Create a folder and put a `base-project/` inside it: a small working project in your stack (.NET, Node.js, Go...) showing the patterns you want.
2. Either tell your agent "Read <URL>.md and create a ZenWave customization from my base project", or download `CUSTOMIZATION-GUIDE.md` into the folder and point the agent at it.

## Decisions
- **Single source:** one `.mdx` → the HTML page + the `.md` twin (H) + a "Download CUSTOMIZATION-GUIDE.md" button + a "Copy prompt" button with the one-line prompt.
- **No new skill** in zenwave-sdd.
- Prompt injection: say plainly that the guide is official docs from the framework the user chose, and that the local-file option exists for people who prefer not to let an agent fetch URLs.
- Proven cases: Spring Boot Java (default), Kotlin (`kotlin-backend-application`) and Quarkus (beta, `zenwave-quarkus`). Mention them as references, not narrative.
- **Do not** use `src/content/posts/posts-ZenWave-Quarkus-Customization.mdx` as a source. An agent wrote it and it is not curated. Only make sure the guide does not contradict it. Link it as "further reading" at most.

## Sources (distill and generalize)
- `C:\Users\ivangsa\workspace\zenwave\zenwave-sdk\plugins\customizations\kotlin-backend-application`:
  - `*Templates extends io.zenwave360.sdk.zdl.ProjectTemplates`
  - `setTemplatesFolder`, `addTemplate(...)`, `getTemplateHelpers`
  - Handlebars `.hbs` templates, `provided` deps
- `C:\Users\ivangsa\workspace\zenwave\zenwave-quarkus`: the de facto recipe.
  - `AGENTS.md`
  - `docs/001-target-stack.md` (target-stack template)
  - `docs/quarkus-customization.md` (file-list contract)
  - `docs/sdk-coupling.md`
  - `docs/tasks.md` (status board)
  - `docs/e2e-scaffold.md` (base project)
  - the `e2e/` + `regenerate.sh` loop
- Usage: `.zw` `@import("group:artifact:version")` + `BackendApplicationDefaultPlugin { templates "new ...Templates()" }`, and Maven `<templates>` in `configOptions`. See `src/content/docs/SDK/CustomizingGeneratedCode.mdx` ("Total customization").

## Guide structure (agent-executable steps)
1. Prerequisites and inputs: `base-project/`, target stack name, ZenWave SDK version.
2. Analyse the base project → write `docs/target-stack.md` (layers, naming, persistence, messaging, tests).
3. Write the contract `docs/customization.md`: SDK template list → target files.
4. Scaffold a Maven module mirroring kotlin-backend-application.
5. Templates + helpers, iteratively, tracked in `docs/tasks.md`.
6. An e2e loop: generate from the test models, build, run the base project's tests.
7. Record SDK coupling in `docs/sdk-coupling.md`.
8. Package it and use it from `.zw` and Maven.
9. Definition of done.

Each step has an **Agent:** instruction block and a **Human:** "why" sentence. Non-JVM targets: the generator stays on the JVM (templates emit any language), so this has to be explicit.

## Tasks
- Write the page and add it to the sidebar under the ZenWave SDK group.
- Link to it from `CustomizingGeneratedCode.mdx`.
- Add the download and copy buttons.
- **Checkpoint:** Iván reviews.

## Acceptance
- The `.md` twin is self-contained: it reads correctly with no HTML context.
- A dry run is done: an agent given a tiny sample `base-project/` can produce steps 2-3 from the guide alone. Record the result in the PR.
