# P · ZenWave Platform page (`/zenwave-platform/`)

## Goal
One page at `/zenwave-platform/` (nav label stays **"IDE"**). It reframes ZenWave Platform and gives the VSCode extension, which is released, the main weight.

Page order:
1. **Domain model editor & visualizer.** ZDL/ZFL editing, previews and diagrams. These models are the SDD specs; link to `/docs/spec-driven-development/`.
2. **Reframe (top).** The *architectural world model* is the main framing:
   - The architecture manifest **is** the world model.
   - The platform is how humans explore it: a remote architecture navigator, which is a sidebar panel in ZenWave for VSCode.
   - Agents get the same model through an API/CLI/MCP. It puts structured specs and API contracts in the context of coding agents as one connected graph of actions, events and state machines.
3. **ZenWave for VSCode.** Features, screenshot carousel (dark + light), install.
4. **IntelliJ** at the end, marked secondary: it will not get feature parity.

Describe the **target state**, not the current alpha/WIP, so the page does not need rewriting later. Use only one discreet "early access" note for the navigator and the agent surfaces. **Do not name EventCatalog**. It is only one example of a consumer.

## Phases
- **P1 (agent):** draft the reframe copy (sections 1-2) in `specs/02-platform-page/draft.md`. → **Checkpoint: Iván reviews.**
- **P2 (agent):** implement the page and carousel with the approved copy.

## Sources (P1)
- `C:\Users\ivangsa\workspace\ivangsa\ivangsa.com\src\content\articles\arcadia\011-master-yaml-architecture-manifest.md`
- `C:\Users\ivangsa\workspace\ivangsa\ivangsa.com\src\content\articles\arcadia\012-arcadia-architecture-manifest-meets-event-catalog.md`. Take the manifest idea from it; do not name EventCatalog.
- `C:\Users\ivangsa\workspace\zenwave\zenwave-specs\architecture\` (world-model, platform, glossary, status) and `roadmap/`
- Current page: `src/content/docs/zenwave-platform.mdx`
- Home section "What ZenWave Platform Is" in `src/pages/index.astro`, for consistency. F will align the home later.

## Screenshots (P2)
Existing images:
- Light, in `C:\Users\ivangsa\workspace\arcadia-editions\arcadia-editions-slides\talks\when-code-is-cheap\public\`:
  - `zenwave-platform-vscode.png`: the navigator, the hero shot; needs cropping
  - `zfl-eventflow-to-the-side.png`, `zfl-sequence-diagrams-to-the-side.png`, `eventflow-lanes.png`, `zfl-systems.png`
  - `zdl-data.png`, `zdl-apis.png`, `zdl-events.png`, `zfl-eventflow-code.png`
- Dark, in `C:\Users\ivangsa\workspace\ivangsa\ivangsa.com\public\assets\articles\sdd\`:
  - `event-storming-zdl-aggregate-and-state-machine.png`
  - `event-storming-zfl-sequence-diagrams.png`
  - `event-storming-zfl-eventflow-and-systems.png`
  - `event-storming-zfl-systems.png`

Tasks:
- Copy the images into `public/page-assets/zenwave-platform/`. Optimize to webp, max 1600 px wide.
- Build a carousel component:
  - No heavy JS dependency (CSS scroll-snap plus a little JS).
  - Swaps the image set for the current theme. Falls back to the other theme's image if one is missing.
  - Each slide has a caption naming its feature.
- Add `specs/02-platform-page/shot-list.md`: one row per feature × dark/light, with a status column (exists / placeholder / needed). Capture spec: fixed 1600x1000 window, panels fitted, status bar and other extensions hidden. Known gaps:
  - navigator in dark
  - ZDL preview in light
  - SDK generation run
  - ZDL intellisense (completion, hover, diagnostics)
  - navigator actions (open remote artifact, docs, consumers)
  - OpenAPI preview
  - EventFlow in dark: find out whether the canvas supports a dark theme; note it as a question for Iván if unclear

## Acceptance
- The page renders in both themes, the carousel works by keyboard and touch, and images have alt text.
- IntelliJ is visibly secondary.
- No mention of EventCatalog. No current-state "alpha/WIP" wording except the one early-access note.
- `shot-list.md` exists.
