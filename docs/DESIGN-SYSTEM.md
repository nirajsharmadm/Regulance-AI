# Regulance AI — Aegis UI Design System v1.0

## Design intent
A serious, premium robotic intelligence console for financial communication. Machine-precision details (HUD rings, circuit grid, technical corner accents) frame the actual task, not a gaming dashboard. Three primary actions remain Create Content, Check Compliance, Ask Regulance; Knowledge Centre is secondary. The robot illustration is decorative, not an indicator that AI, research or compliance checks are active.

## Implementation
- Shared style tokens and component overrides are in `public/style.css`, section REGULANCE / AEGIS. All six existing product pages already load this file.
- Homepage uses `command-intro`, `command-copy`, `command-core`, and the existing three `core-action` elements. Inline SVG robot and icons are decorative/aria-hidden, local and dependency-free.
- Open `public/ui-kit.html` in the deployed site or locally to inspect components. Specimens never call AI.
- Existing form IDs, request handling, consent, quotas, hidden review state, API and compliance logic are unchanged. Legacy CSS is retained to avoid breaking existing selectors; the Aegis section overrides visual properties. Future refactoring can consolidate old rules after browser testing.

## Foundations
| Semantic token | Value | Usage |
|---|---|---|
| --bg | #071226 | page canvas |
| --panel | #10213A | dark panel base |
| --surface | #0D1B31 | evidence cards |
| --surface-raised | #142840 | secondary actions |
| --input | #09172C | input/preview backgrounds |
| --line | #314A6B | separators |
| --white | #F4F8FF | primary text |
| --muted | #A7B9D1 | secondary text |
| --orange | #FF9B48 | primary action and selected state |
| --orange-light | #FFC07B | secondary text/action |
| --hud | #69D6FF | technical instrumentation and focus |
| --electric | #3576FF | decorative glow |
| --success | #8DEBB7 | preliminary compliant |
| --warning | #FFD17C | semi-compliant / uncertainty |
| --danger | #FF9EAB | non-compliant |
| --success-bg | #12312C | green verdict surface |
| --warning-bg | #33291D | amber verdict surface |
| --danger-bg | #35212E | red verdict surface |

Keep the legacy --cyan alias pointing to orange for compatibility; use --hud for actual cyan in new components. Use system UI typography (Segoe UI / platform equivalent and Devanagari fallback), no external font requests. Display headings 30–56 px responsive; panel title 22 px; subheading 16 px; body/input 15 px with ~1.65–1.8 line-height; labels/notes 12 px; technical metadata 10 px monospace. Mobile form controls 16 px. Do not use monospace for long scripts or Hindi paragraphs.

Spacing scale 4/8/12/16/20/24/32/40 px. Panel radius 14 px, control 8 px, small 6 px. Primary touch action minimum 50 px; secondary mobile minimum 44 px. Main max-width 1320 px; home max 1120 px. Form/output grids use minmax(0,...) and stack on narrow viewports. Prompt-only workspace stays single-column until output is revealed.

## Component contract
| Component | Selector | Behavior |
|---|---|---|
| App shell | .top, .top-inner, main, footer | common header, navigation, disclaimer; no fake service telemetry |
| Home action | .core-action | real link/button, focus, hover, selected expanded state |
| Primary action | .primary | orange gradient, one dominant action per task, disabled during request |
| Secondary action | .secondary-action | outlined warm accent, use for copy, correction, links |
| Text link | .subtle | low emphasis; visible focus |
| Panel | .panel, .sectionhead, .panel-kicker | technical corner accents, clear heading and optional metadata |
| Forms | label, textarea, select, .check | visible label, dark input, cyan focus ring, explicit consent |
| Progressive disclosure | .studio-options, .review-context, .copilot-details | collapsed optional preferences/evidence; native details |
| Empty/loading | .empty | static target in idle/error state; rotating ring during actual form submission only |
| Verdict | .verdict + .compliant/.semi-compliant/.non-compliant | status text + distinct color + left border; always show reason and preliminary-review disclaimer |
| Evidence | .source-entry, .source-links | legible headings, dated metadata, links; distinguish source from inference |
| Highlight | .claim-mark/.review-mark | exact original wording; textual explanation beside color |
| Rewrite | #revision-output, .revision-actions | original stays unchanged until user chooses replacement; separate publication checks |
| Camera | #image-area, #camera-panel | clear capture preview and actual controls; camera logic unchanged |

## Page-specific layout
1. Home: small robotic core alongside headline, three action tiles, secondary Knowledge Centre; scanner remains hidden until selected.
2. Content Studio: direct prompt, research mode, format, optional context, consent, action; researched output and evidence to right after generation.
3. Check Compliance: text/image tabs, prompt-first inputs, clear verdict and reason; optional highlighted evidence, publication checks, full rewrite.
4. Ask Regulance: question panel and separate response/source cards; do not imply persistent chat history.
5. Knowledge Centre: library/search cards and official source links; source dates and caveats remain visible.
6. Scheme Intelligence and Communication Hub: same panel/field/action vocabulary, no new workflows.

## Motion and accessibility
180 ms hover/focus transitions; orbit 28 s, visor 4 s, busy spinner 2.4 s. No decorative flashing; reduced-motion query disables animations/transitions and smooth scrolling. Maintain visible 2 px cyan keyboard focus; forced-colors preserves visible control borders and focus. Do not use color alone for verdicts; include explicit labels and reasons. Preserve native controls and existing aria-live regions. No new third-party requests or paid dependencies. Eight selected foreground/background contrast pairs calculated: 17.55, 7.46, 8.85, 6.85, 9.29, 9.79, 9.94, 7.62 (all >=4.5:1). This is not a complete accessibility audit; actual gradients, borders, controls and states require browser inspection.

## QA / release
Test at 320/375/768/1024/1440 px, desktop and mobile browsers, 200% zoom, keyboard-only navigation and reduced motion. Validate no horizontal overflow, all consent/camera/submit/copy flows, hidden review and output panels, source link and error states, long Hindi/Hinglish text, and no extra API traffic. No actual browser/device or Cloudflare release validation was completed in the implementation turn. No backend logic was changed. Roll back the theme commits if any functional regression is observed.

### Processing console update
Shared `processingView(title, detail)` in `public/processing-view.js` renders the animated AI core for draft, scan and Ask requests. Orbital rings, circuit nodes, scanner beam and indeterminate stream are decorative; no fake stage completion, timers or extra network requests. Existing completion and error rendering removes the view. Reduced motion is supported. Initial static and mock-DOM checks passed; visual browser testing pending. Full-script revision keeps its existing inline status.

## V2.0 — BazaarVistaar endorsed product theme (4 December 2026)
Supersedes the original navy palette above. Parent website tokens: #0d5b35 forest green, #064528 dark green, #f26a21 orange, #fbf7ef cream. Workspace surfaces: #ffffff and #f7faf7; foreground #202622 (legacy --white variable represents foreground); muted #53645a; border #d8e4d9; dark orange #b94b0c for readable text. DM Sans and Noto Sans Devanagari loaded from the same Google Fonts provider used by the parent website, with system fallback. Dashboard retains four primary modules, shield, HUD orbit and robot. Loading console retains its dark forest-green instrument aesthetic; status colours green/amber/red remain semantic, incomplete review neutral. Charts use green/orange plus distinct blue and purple for comparison series, dark chart labels, and pale grid lines. Existing page IDs and all nonvisual logic preserved. No change to APIs, quotas, compliance rules, scheme calculations or paused stock feature. Browser rendering and live deployment pending.

## V3.0 — Executive Intelligence (4 December 2026)
Current design overrides: ivory #FAF8F2, emerald #082D20, parent forest green #0D5B35 and orange #F26A21, champagne #E7C98B and mint #8FD9B6 for restrained instrumentation on dark surfaces, graphite #1E2421 and soft steel #DCE5DE. Manrope display, DM Sans body, Noto Sans Devanagari and system fallbacks. Four primary cards; dark premium hero, light task surfaces, 20px panels, responsive navigation, reduced-motion and print rules retained. Processing console indeterminate and used only for existing actual pending requests, with no simulated milestones. Single scheme summary shows AMFI NAV/date, history NAV/date and existing 3Y CAGR or N/A with dates/option limitation; comparison tables and calculation methods unchanged. No added confidence scores, API changes, paid dependencies or quota changes. Parent homepage/product card recoloured. CSS and JS cache version bumped. UI kit updated. Four mocked summary states tested (Growth, IDCW, missing history, multi-scheme); live rendering, mobile, provider and deployment verification pending.
