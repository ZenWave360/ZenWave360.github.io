# F · Home: bring SDD and the deterministic generator forward

Depends on **P**, **S** and **G**: their URLs and copy must exist. This is the least AFK spec.

## Goal
`src/pages/index.astro` tells the broader story:
- H1 stays: "Model your domain. / Generate the boring parts."
- Highlighted subtitle: "Use your domain models as SDD specs."
- Eyebrow above the H1: "DDD as code + SDD" (Iván decides at the checkpoint).
- **A new section right after the hero: deterministic generation as the answer to AI slop.**
  - "The way to avoid AI slop code is to generate less code with AI."
  - Models + the deterministic generator give the boring ~80%. `rules`/`@invariant` give LLMs the spec for the last mile.
  - Link to `/docs/spec-driven-development/`.
- **Build your own generator teaser:** Spring Boot Java and Kotlin, Quarkus (beta), and anything else via the guide → `/docs/build-your-own-customization/`.
- Align the Platform section with P's reframe: world model navigator + model editor; agents via API/CLI/MCP.
- Update `<meta description>` to match.

## Phases
- **F1 (agent):** write copy drafts for every changed section into `specs/09-home-sdd/draft.md`, with 2 variants for the hero and the anti-slop section. → **Checkpoint: Iván chooses and edits.**
- **F2 (agent):** implement the approved copy. Keep the existing visual style (`src/styles/zenwave.css`).

## Sources
- The current `index.astro` (hero ~L254-280, platform ~L323+, Arcadia ~L484, closing band).
- The approved drafts from P1 and S.
- The articles listed in `C:\Users\ivangsa\workspace\ivangsa\ivangsa.com\src\pages\agentic-engineering.astro`, for tone and claims.

## Acceptance
- The hero, the new section and the teaser render in light and dark, and are responsive.
- All links resolve: SDD page, guide, platform, Arcadia examples.
- Only copy approved at the F1 checkpoint is shipped.
