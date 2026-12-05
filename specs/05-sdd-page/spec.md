# S · SDD page: light, technical rewrite

## Goal
Turn the "Two Loops" page into the **technical** reference for ZenWave's spec-driven development: "DDD as code + SDD". The human-voice version lives in Iván's articles and upcoming book. This page links to them instead of repeating them.

- New slug: `/docs/spec-driven-development/`. Title: "Spec-Driven Development with Domain Models" (provisional).
- Redirect `/docs/ai-assisted-model-driven-development/` → the new slug.
- Sidebar label "Model-Driven Workflow" → "Spec-Driven Development".

## Current page
`src/content/docs/ZenWave360/Iterative-Model-Driven-Development-With-ZenWave-SDK.mdx`. It was written by AI and needs a review. Current headings:
- Principles
- The cycle at a glance
- Discover
- Shape (HITL): Task splitting, The gate
- Implement & Verify (AFK): When the model is wrong, Exit criteria
- Where the loops meet
- Navigate
- Without a generator
- Hard rules and optional practices
- Further reading

## Required content
- The spec is the model (ZFL, ZDL, OpenAPI, AsyncAPI): human-readable, machine-checkable, and approved at a gate.
- The models fit **any** AFK agentic loop. zenwave-sdd (`C:\Users\ivangsa\workspace\zenwave\zenwave-sdd`) is one way to use them, with utilities mostly for the **HITL** loop. It is **not** a software factory.
- The deterministic generator produces the boring ~80%. Generating less code with AI is how you avoid AI slop.
- `rules` / `@invariant` in natural language are the spec for the last mile LLMs complete. Show a short real example from Arcadia (`orders-checkout-domain-model.zdl`, `rules (Order) { @invariant ... }`) and from a ZFL flow.
- Each section links to the matching article from `C:\Users\ivangsa\workspace\ivangsa\ivangsa.com\src\pages\agentic-engineering.astro`. Read those articles before writing; they are the source of truth for ideas.

## Style
- Light rewrite: keep the structure where it works, cut filler, and stay technical and precise.
- Then run the `humanizer:humanizer` skill lightly to strip AI tells, not to impose a personal voice.
- **Checkpoint:** Iván reviews before merge.

## Acceptance
- The new slug, redirect and sidebar label all work.
- Every major section links to at least one article. No content contradicts the articles.
- The page mentions zenwave-sdd as optional and HITL-focused.
