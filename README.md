# Regulance AI

AI-assisted regulatory intelligence and compliance screening for Indian financial services professionals.

## Mission
Help mutual fund distributors identify potentially misleading claims, missing disclosures and other communication risks before publication. Regulance AI is not a regulator, legal adviser or certification service.

## MVP
Text screening for public-facing captions, reel scripts and advertisements in English and Hindi. Findings include quoted evidence, risk level, applicable verified regulatory reference (or explicit uncertainty), and suggested revisions. No automated approval.

## Development priorities
1. Curate and independently verify official SEBI and AMFI sources and applicability.
2. Create deterministic checks and a labeled evaluation set.
3. Build a minimal web interface and server-side AI integration.
4. Pilot with public or synthetic content before commercial launch.

## Cost and security
Prefer free-tier infrastructure for non-confidential prototypes; no secrets in Git, no investor data, no unapproved external data transfers. Production requires privacy, security and regulatory review.

See `AGENTS.md` and `docs/PRODUCT.md` for development constraints and requirements.

## Private prototype — runnable

Requires Node.js 20+ (no dependencies). Run `npm test` and `node server.mjs`, then open http://127.0.0.1:8080. Local rules run without an API key. Optional Gemini integration is disabled by default; see docs/PILOT.md. No public deployment or production approval. See docs/MARKET.md for competitor research and potential conflicts with existing Regulance brands; private working name only.
