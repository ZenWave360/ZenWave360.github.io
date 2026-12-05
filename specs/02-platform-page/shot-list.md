# Shot list · `/zenwave-platform/` carousel

One row per feature × theme. Status: **exists** (usable as is or with a crop), **placeholder** (usable for now, should be re-shot to the capture spec), **needed** (no image).

Source folders:
- **L** = `arcadia-editions-slides/talks/when-code-is-cheap/public/` (light)
- **D** = `ivangsa.com/public/assets/articles/sdd/` (dark)

Target folder for P2: `public/page-assets/zenwave-platform/`, webp, max 1600 px wide. Suggested name: `<feature>-<light|dark>.webp`.

## Capture spec

- Fixed window 1600x1000.
- Panels fitted to the content; no half-empty editor groups.
- Status bar, activity-bar icons of other extensions, Copilot/Claude/GitLens decorations and blame annotations hidden.
- Same workspace for every shot: `arcadia-editions` (manifest `arcadia-editions-architecture`), service Orders Checkout, flow `place-order-flow.zfl`.
- Light: VS Code "Light Modern". Dark: "Dark Modern".

## Shots

Order is the proposed carousel order. Hero = first slide.

| # | Feature (caption) | Theme | Status | File | Notes |
|---|---|---|---|---|---|
| 1 | Architecture navigator: browse the manifest, open remote artifacts | light | placeholder | L `zenwave-platform-vscode.png` (1920 wide) | Hero. Crop to navigator + editor; drop the AsyncAPI preview pane or keep it narrow. Status bar shows other extensions (Claude Code, Prettier, Karate): crop it out. |
| 1 | Architecture navigator | dark | **needed** | – | Known gap. |
| 2 | Navigator actions: open remote artifact, docs, consumers | light | **needed** | – | Known gap. Context menu or opened remote doc with the read-only marker. |
| 2 | Navigator actions | dark | **needed** | – | |
| 3 | ZDL editing: aggregate and state machine | light | placeholder | L `zdl-data.png` | Editor only, no preview; git blame inline annotation visible. Re-shoot with the preview to pair with dark. |
| 3 | ZDL editing + preview: aggregate and state machine | dark | exists | D `event-storming-zdl-aggregate-and-state-machine.png` (3068x2067) | Downscale. Blame annotations visible; acceptable. |
| 4 | ZDL preview: document and diagrams | light | **needed** | – | Known gap. |
| 4 | ZDL preview | dark | exists | same as #3 dark | Covered by #3 dark; re-shoot only if #3/#4 are split. |
| 5 | ZDL APIs and events | light | placeholder | L `zdl-apis.png`, `zdl-events.png` | Editor-only crops; candidates for one slide or drop. |
| 5 | ZDL APIs and events | dark | **needed** | – | Optional: drop the slide if no pair. |
| 6 | ZDL intellisense: completion, hover, diagnostics | light | **needed** | – | Known gap. Depends on completion shipping (see draft TODO). |
| 6 | ZDL intellisense | dark | **needed** | – | |
| 7 | ZFL flow with EventFlow diagram to the side | light | exists | L `zfl-eventflow-to-the-side.png` | Shows variant, lanes, flow/systems toggle, Save positions. |
| 7 | ZFL flow with EventFlow diagram | dark | placeholder | D `event-storming-zfl-eventflow-and-systems.png` / `.webp` | Editor is dark, EventFlow canvas stays light (see question below). Busy: two diagrams stacked. |
| 8 | EventFlow lanes | light | exists | L `eventflow-lanes.png` | |
| 8 | EventFlow lanes | dark | **needed** | – | Blocked by the canvas dark-theme question. |
| 9 | EventFlow systems view | light | exists | L `zfl-systems.png` | |
| 9 | EventFlow systems view | dark | exists | D `event-storming-zfl-systems.png` | Same light-canvas caveat. |
| 10 | ZFL preview: sequence diagram per outcome | light | exists | L `zfl-sequence-diagrams-to-the-side.png` | |
| 10 | ZFL preview: sequence diagrams | dark | exists | D `event-storming-zfl-sequence-diagrams.png` | |
| 11 | ZFL code | light | placeholder | L `zfl-eventflow-code.png` | Editor-only; probably redundant with #7. |
| 11 | ZFL code | dark | – | – | Drop the slide unless #7 is split. |
| 12 | SDK generation: Run button and terminal output | light | **needed** | – | Known gap. `public/page-assets/plugin-run-screenshot.png` is IntelliJ, not usable. |
| 12 | SDK generation run | dark | **needed** | – | |
| 13 | OpenAPI preview | light | **needed** | – | Known gap. |
| 13 | OpenAPI preview | dark | **needed** | – | |

Carousel fallback (from the spec): a slide with only one theme shows that theme's image in both.

## Questions for Iván

- **EventFlow in dark.** In the dark shots (`event-storming-zfl-eventflow-and-systems.png`, `event-storming-zfl-systems.png`) the VS Code chrome is dark but the EventFlow canvas stays light. Does the canvas support a dark theme? No spec rule covers a dark canvas; `work/backlog.md` only has manual checks of the selector (EF-R3/6) and lane bands (PX/10.4) "in light and dark themes". If the canvas has no dark theme, either accept a light canvas in dark shots or add it to the EventFlow backlog.
- **ZDL preview class/state diagrams in dark.** Light boxes on a dark page are deliberate (`model-preview.md`, Mermaid themed for both, class and state diagrams keep their own light look). OK for the carousel?
- **Hero.** Light navigator shot (#1) as the hero in both themes until a dark one exists?
- **Drop slides 5 and 11?** They are editor-only crops and add little next to #3 and #7.

## P2 result

Converted with sharp (webp q82, max 1600 wide) into `public/page-assets/zenwave-platform/`. Only the hero was cropped (status bar removed); the rest are uncropped.

| Slide | Light | Dark |
|---|---|---|
| Hero (outside carousel, both themes) | `architecture-navigator-light.webp` | – (light used) |
| ZDL aggregate + state machine | `zdl-aggregate-light.webp` (editor only) | `zdl-aggregate-dark.webp` |
| ZFL + EventFlow | `zfl-eventflow-light.webp` | `zfl-eventflow-dark.webp` (light canvas) |
| EventFlow lanes | `eventflow-lanes-light.webp` | – (light used) |
| EventFlow systems view | `eventflow-systems-light.webp` | `eventflow-systems-dark.webp` |
| ZFL sequence diagrams | `zfl-sequence-diagrams-light.webp` | `zfl-sequence-diagrams-dark.webp` |

Dropped: #5 (ZDL APIs/events), #11 (ZFL code). All **needed** rows remain needed.
