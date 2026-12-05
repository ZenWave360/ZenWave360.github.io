# C · Arcadia Editions EDA examples (replace OFD)

Depends on **0** (rules committed and a common tag in every arcadia repo).

## Goal
The EDA examples are Arcadia Editions: one overview page plus four code walkthrough pages. EDA-Playground-Online-Food-Delivery (OFD) disappears from the site.

## Decisions
- Arcadia tag: **`website-docs/2026-12`**. It exists in every arcadia repo, points at `origin/main` as of 2026-12-05, and includes modulith-api `release/service-all/v0.11.0`. All `RemoteCode` URLs are pinned to it, e.g. `https://github.com/arcadia-editions/<repo>/blob/website-docs/2026-12/<path>`. If the code changes, move the tag (`git tag -f` + `push -f`); do not create another one.
- Pages, in the style of `src/content/docs/Examples/examples/modulith-clinical-tool-jpa.mdx`, using `RemoteCode`, `CodeGeneration` and `Image`:
  1. **Overview**: replaces the OFD content in `src/content/docs/Examples/eda-examples.mdx` and keeps the slug `/docs/examples/eda-examples/`. It covers the domain, the bounded contexts, the place-order flow (ZFL) and the repo map.
  2. **Modulith – Spring Boot Java**: `arcadia-editions-modulith-service-java` (+ models in `arcadia-editions-modulith-api`).
  3. **Modulith – Spring Boot Kotlin**: `arcadia-editions-modulith-service-kotlin`.
  4. **Modulith – Quarkus (beta)**: `arcadia-editions-modulith-service-quarkus`.
  5. **Microservices**: the five `*-service-java` (catalog-inventory, orders-checkout, payments-processing, fulfillment-shipping, notifications-consumer) + their `*-api` repos + `arcadia-editions-microservices-compose`, which starts them all.
- Each page shows:
  - the models, with `rules`/`@invariant` highlighted as the last-mile spec for LLMs
  - the `.zw` scripts
  - selected generated code
  - how to run it
- Keep the existing DDD examples and `asyncapi-shopping-cart` as they are. Arcadia becomes the EDA group in the sidebar.

## Sources
- `C:\Users\ivangsa\workspace\arcadia-editions\` (AGENTS.md, each repo's README, the `arcadia-editions-architecture` business-flows, `zenwave-architecture.yml`).
- GitHub org: `https://github.com/arcadia-editions/`.
- Articles: `C:\Users\ivangsa\workspace\ivangsa\ivangsa.com\src\content\articles\arcadia\*`. Use them for facts only and link to them; do not copy their prose.

## Tasks
1. Write the five pages and add a sidebar group "EDA Examples – Arcadia Editions" in `astro.config.mjs`.
2. Add the new `RemoteCode` URLs to the cache (check how `remote-code-cache.json` is populated).
3. Remove OFD:
   - the sections in `eda-examples.mdx`
   - the link in `src/content/posts/posts-From-OpenAPI-to-KarateDSL-Tests.mdx:61`: replace it with the equivalent Arcadia openapi URL at the tag
   - `grep -ri "Online-Food-Delivery\|OnlineFood" src public` must return nothing.
4. Report for Iván: archive the OFD repo on GitHub first and delete it later (not done by the agent).

## Acceptance
- Five pages build. Every `RemoteCode` URL contains the tag and none contains `/main/`.
- There are no OFD references.
- The Quarkus page is clearly marked beta.
