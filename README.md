# Regulance AI — Product architecture 2.0

MFD-first AI content and preliminary compliance assistant. Three primary actions:
- **Create Content** — natural-language drafting, optional platform controls, message templates, and scheme-source notes.
- **Check Compliance** — text, image upload, or camera photo; preliminary verdict, reason, optional source-linked local highlights, publication checks and full-script rewrite. Optional context. Review form only opens when selected.
- **Ask Regulance** — regulatory Q&A from the existing preliminary registry with server-validated source IDs, or clearly labeled general mutual fund education. Insufficient coverage returns a safe fallback. Citation existence does not establish answer accuracy or legal applicability.
- **Knowledge Centre** — 19 curated mappings, official document links, and manual scheme evidence workspace.

No proprietary scheme database, full regulatory document ingestion, current-law verification, PDF screening, actual image generation, chat history or formal approval system. AI answers and drafts require independent verification. Source currency and October 2026 amendment reconciliation remain pending. All AI modes share the existing free-tier quota of 20 requests per UTC day, subject to provider quotas; no billing change. Public/synthetic data only. No automated sending.

Development: `npm test` runs synthetic regression suites. The v2 architecture passed 18 targeted in-memory integration/static checks, plus 6 answer validation checks; full Node suite, mobile browser, Cloudflare deployment and real Gemini responses were not verified in this execution.

Roadmap: [Master plan](docs/MASTER-PRODUCT-PLAN.md); prioritize independent source verification, accuracy evaluation and live integration before adding more tools.

## Intelligence upgrade (2026-12-03)
Added claim-local context heuristics, explicit draft/final scope, and three SIF mappings from the March 20, 2026 master circular (pages 301, 309–310). Subsequent amendments and expert sign-off pending. 21 targeted mock-AI test groups passed in an in-memory harness; browser, full Node suite and live model accuracy not verified. No new paid services. Local heuristics are not comprehensive; user confirmation and expert review remain necessary.

## Web research for Create Content
Optional research-before-draft integration using Tavily basic search. Requires free provider key and explicit enable flag; not activated or live-tested. See [setup and limitations](docs/WEB-RESEARCH.md).

## Aegis design system
Shared robotic visual interface across existing product pages. See [design-system guide](docs/DESIGN-SYSTEM.md) and [UI kit](public/ui-kit.html). Design-only change; no new dependencies or API calls. Browser and deployment verification pending.

## Scheme Screener v1
AMFI published NAV catalog, MFapi historical NAV, filters and comparison of up to four selected scheme codes. No AI quota used. See [methodology and limitations](docs/SCHEME-SCREENER.md). Live integration and commercial data permissions pending.

## Stock Screener V1 (temporarily paused)
Fundamental research with opt-in BharatStock API and local authorized CSV price workspace. See [activation and restrictions](docs/STOCK-SCREENER.md). No paid services activated; real provider and deployment verification pending.
The stock page and API routes are disabled; source code retained for future restoration.
