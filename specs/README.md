# Website relaunch specs (2026-12)

Outcome of grilling session 2026-12-05. Each folder has a `spec.md` that an agent can execute on its own.

## Cross-cutting decisions

- Message: "Model your domain. Generate the boring parts. Use your domain models as SDD specs."
  - The deterministic generator writes the reliable ~80% of boilerplate, so there is no AI slop: the way to avoid AI slop code is to generate less code with AI.
  - Natural-language `rules` and `@invariant`s in ZDL/ZFL are the spec LLMs use for the last mile, the part the generator cannot do.
- Canonical label: "DDD as code + SDD".
- ZenWave models fit **any** AFK agentic loop. zenwave-sdd is one way of using them, with utilities mostly for the HITL loop. It is not a software factory.
- Code in docs goes through `RemoteCode` pinned to a **git tag**, never `main`, so line ranges stay stable.
- Plugin pages stay at `/zenwave-sdk/plugins/*`. Only the plugins index moves.
- Arcadia Editions replaces EDA-Playground-Online-Food-Delivery (OFD) as the EDA example.
- Nav label for `/zenwave-platform/` stays "IDE".

## Specs

| # | Folder | Summary | Deps | Human checkpoint |
|---|---|---|---|---|
| 0 | [00-arcadia-rules-tag](00-arcadia-rules-tag/spec.md) | Done: tag `website-docs/2026-12` in all arcadia repos | – | all of it |
| A | [01-nav-sdk-plugins](01-nav-sdk-plugins/spec.md) | Nav "SDK Plugins", index at `/zenwave-sdk/plugins/` | – | – |
| P | [02-platform-page](02-platform-page/spec.md) | Reframe `/zenwave-platform/`: world model + VSCode carousel | – | P1→P2, screenshots |
| H | [03-plain-llm-renderer](03-plain-llm-renderer/spec.md) | Real MDX→Markdown renderer for `/plain/`, llms.txt | – | – |
| C | [04-arcadia-examples](04-arcadia-examples/spec.md) | Arcadia EDA examples (overview + 4), remove OFD | 0 | – |
| S | [05-sdd-page](05-sdd-page/spec.md) | Light technical rewrite of "Two Loops" → `/docs/spec-driven-development/` | – | review |
| D | [06-shopping-cart-backend-app](06-shopping-cart-backend-app/spec.md) | Enrich shopping-cart ZDL, rewrite BackendApplication, tutorial | – | after D1, D5 |
| G | [07-build-your-own-customization](07-build-your-own-customization/spec.md) | Human+agent guide to build a new generator customization | H | review |
| L | [08-zdl-zfl-llm-reference](08-zdl-zfl-llm-reference/spec.md) | ZDL/ZFL `rules` docs + auto-generated `/for-agents/` subpages; zenwave-sdd syncs from site | H | – |
| F | [09-home-sdd](09-home-sdd/spec.md) | Home hero + deterministic/anti-slop section | P, S, G | F1→F2 |
| T | [13-template-sets-customization](13-template-sets-customization/spec.md) | Build-your-own guide: template sets as the recommended path, Java jar only to replace the official Java/Kotlin templates; prompts updated; examples repo linked | G, H | review |

## Waves

```
Wave 1 (parallel): A, P1, H, S, D1        + C (0 done)
Wave 2 (parallel): P2, D2–D5, G, L
Wave 3:            F
```

```mermaid
graph LR
  0 --> C
  H --> G
  H --> L
  P --> F
  S --> F
  G --> F
```

## Conventions for every spec

- Site repo: `C:\Users\ivangsa\workspace\zenwave\ZenWave360.github.io` (Astro + Starlight). Dev server: `http://localhost:4322`.
- Acceptance always includes: `npm run build` passes, no broken internal links, and the redirects in `src/redirects.json` resolve.
- When a URL moves, add a redirect to `src/redirects.json`.
- Commit messages follow conventional commits and stay concise.
- Do not invent product facts. If a source is missing, leave a `TODO(ivan):` and list it in the final report.
