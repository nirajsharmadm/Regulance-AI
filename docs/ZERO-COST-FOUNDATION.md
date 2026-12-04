# Zero-cost foundation
Updated: 2026-12-04

## Budget and deployment rules
- Additional approved spend: INR 0. Do not enable billing, add paid services, upgrade accounts, or start paid trials without explicit owner approval.
- Use existing infrastructure only within verified free allowances; stop at quota limits rather than silently upgrading.
- Keep changes on development branches. Verify existing hosting preview/CI usage and billing settings before enabling automatic jobs. Do not deploy or merge until checks and approval.
- No new dependencies or provider calls are needed for offline checks.

## Shared operating design
- Google Forms -> private Google Sheets is the first lead intake/CRM path. Use minimal contact fields, explicit notice and consent, and restricted staff access.
- Suggested CRM fields: lead ID, submitted at, name, business, service interest, contact channel, contact detail, consent, status, owner, next follow-up, source. Keep notes minimal.
- Prefer Google Forms response integration instead of an anonymous Apps Script write endpoint. Apps Script, if needed, must validate input, prevent duplicates and avoid exposing sheet contents. Verify quotas before enabling.
- No investor account information, identity documents, secrets, credentials, or confidential compliance content in pilot sheets or free-tier AI.
- Avoid billing, shared authentication, automated publication, automatic GBP updates and external integrations until validated. Manual process first.

## Application quality gate
Run `node scripts/check-foundation.mjs` with Node 20+. It syntax-checks JavaScript, checks HTML local resource references and runs existing regression test files with no provider credentials. No npm install. Review test failures before merge. Live AI, live NAV, and browser checks remain separate.

## Next sprint
Verify the current source registry with an independent reviewer and document unresolved amendments. Keep the existing beta quota and public/synthetic-only restriction. Use a private Google Sheet for evaluation IDs, expected/observed verdicts, version, and reviewer decisions; never include confidential client content. Do not treat a citation ID or a passing synthetic test as regulatory approval.
