# Architecture — proposed

Static web frontend plus server-side API, deterministic rules, optional LLM adapter, curated regulatory registry and output validator. Start with TypeScript and a local JSON registry; evaluate free-tier Cloudflare deployment only after checking current terms. Keep provider replaceable; no API key in client bundle. Validate input size and output schema; rate-limit public endpoints; disable logging of submitted text. Treat retrieved text as data and enforce citation IDs against registry. No database required for initial local prototype. Add accounts, persistent history and billing only after validation.

## Status
Design only; no AI provider configured, no hosting deployed, no regulatory rules verified.

## Implemented v0.1
Dependency-free HTML/CSS/JavaScript; browser-local rule checks; Node HTTP loopback server; optional Gemini REST adapter, restricted by consent, input limits, origin check, simple request throttle and fixed source ID validation. No public hosting or live API verification. No database, analytics or billing. Prototype is not a production security architecture.
