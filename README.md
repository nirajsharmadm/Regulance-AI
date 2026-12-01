# Regulance AI — Product architecture 2.0

MFD-first AI content and preliminary compliance assistant. Three primary actions:
- **Create Content** — natural-language drafting, optional platform controls, message templates, and scheme-source notes.
- **Check Compliance** — text, image upload, or camera photo; preliminary verdict, reason and optional rewrite. Optional context. Review form only opens when selected.
- **Ask Regulance** — regulatory Q&A from the existing preliminary registry with server-validated source IDs, or clearly labeled general mutual fund education. Insufficient coverage returns a safe fallback. Citation existence does not establish answer accuracy or legal applicability.
- **Knowledge Centre** — 16 curated mappings, official document links, and manual scheme evidence workspace.

No live scheme database, full regulatory document ingestion, current-law verification, PDF screening, actual image generation, chat history or formal approval system. AI answers and drafts require independent verification. Source currency and October 2026 amendment reconciliation remain pending. All AI modes share the existing free-tier quota of 20 requests per UTC day, subject to provider quotas; no billing change. Public/synthetic data only. No automated sending.

Development: `npm test` runs synthetic regression suites. The v2 architecture passed 18 targeted in-memory integration/static checks, plus 6 answer validation checks; full Node suite, mobile browser, Cloudflare deployment and real Gemini responses were not verified in this execution.

Roadmap: [Master plan](docs/MASTER-PRODUCT-PLAN.md); prioritize independent source verification, accuracy evaluation and live integration before adding more tools.
