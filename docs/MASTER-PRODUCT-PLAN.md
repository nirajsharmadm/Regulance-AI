# Regulance AI — Product master plan
Updated 2026-12-01. MFD-first financial communication and compliance workspace. Working name; no regulator affiliation, legal certification or automatic publication approval.

## Product objective
Create, screen, correct, substantiate and prepare investor-facing communications for human approval. Cover social posts, WhatsApp, email, sales scripts, videos, carousels, banners, websites, investor service communications, fund explanations and documents. Keep scanner output to one preliminary verdict and reason; source evidence, suggested edits and review checklist optional. Distinguish educational, promotional, operational and individual client contexts. Never treat lack of detection as proof of compliance. PMS, SIF and other regulated roles require separately verified scope modules before support.

## Current state
Text scanner (local rules + AI), image review (one PNG/JPEG/WebP up to 2 MiB), optional rewrite, dedicated source library (16 curated mappings, 5 links), new standalone Content Studio for eleven formats and session-only handoff to scanner. Draft mode requires source notes for declared scheme-specific content; notes are user supplied, not authenticated. Local checks on drafts are preliminary. Gemini and Cloudflare live integration remain unverified. No actual image generation, PDF review, formal approvals, scheme database or automated circular monitoring yet.

## Priority 0: reliability and regulatory foundation
- Verify live deployment, Turnstile and model access, image capability, rate limit, failure behavior. Never classify unread input as compliant.
- Source register: authority, publication date, effective date, version, clause, regulated role, applicability, supersession, verification status, official URL, last reviewed, reviewer. Keep historic versions for date-specific reviews.
- Official SEBI listing reports Mutual Funds Regulations last amended October 10 2026, newer than July version in current registry. Reconcile October amendment and intervening circulars before marking any clause current. March 20 master circular and AMFI January circular require later-update check.
- Official sources: https://sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=2&smid=0&ssid=3 ; https://www.sebi.gov.in/legal/master-circulars/mar-2026/master-circular-for-mutual-funds_100491.html ; https://www.amfiindia.com/distributor/amfi-circulars ; https://www.amfiindia.com/online-center/download-factsheets
- Build labeled evaluation set of at least 200 examples across English, Hindi, Hinglish, negations, quoted myths, disclaimers, genuine promises, public vs client vs service contexts, noisy/illegible images, conflicting evidence. Independent MFD compliance reviewer labels; target >=95% recall on reviewed material high-risk examples and >=90% precision for clear breach class as pilot gates, not current claims.

## Module 1: Content Studio (initial beta committed)
Structured brief: role (MFD initially), purpose, audience, platform, format, language, tone, scheme presence and source notes. Generate draft + checks, never approve automatically. Add platform-specific length and tone, reusable approved templates, variants, saved identity profile only with privacy review. In beta use placeholders for registered name, ARN, service dates and client details. Keep draft and review requests under shared quota; each separate review consumes another request.
Acceptance: no fabricated facts or registration details; no unsupported financial claims; missing scheme facts flagged; generic service messages not treated as advertisements; no actual investor data in free tier.

## Module 2: Communication Hub
Separate message workflows: welcome, SIP reminders, KYC/service follow-up, renewal, annual review, transaction acknowledgement, newsletter, promotional campaigns, grievance escalation. Use placeholders and avoid account-specific instruction or credential collection. No automatic delivery or contact integration until consent, approval, security and opt-out rules validated. Include role, medium, recipient relationship and purpose in rule applicability.

## Module 3: Scheme Intelligence
Official AMC SID/KIM/SAI, addenda, dated factsheets and AMFI links; exact AMC, scheme, plan, option, as-of date, benchmark, riskometer, returns, expense ratio, exit load, objectives, suitability context and source location. Normalize identifiers and version dates; do not fill unknown values or rank funds. Evidence-first claim table; validate figures against official source with calculation method and date. Performance comparisons only when comparable and supported; no blanket buy/sell recommendations or predictions. Human AMC approvals when applicable; retain proof outside public beta. Phase 1 manually supplied facts and documents; ingestion later only if terms permit. No unverified claims from model memory.

## Module 4: Creative Studio / document review
Current image scanner reviews visible text; new creation should start with structured layouts and editable SVG/HTML templates plus draft copy and placeholders. Actual image generation separate optional provider with cost and data review; validate final render, visual legibility, disclosure size, placement and context. Carousel review as ordered multi-page sequence. PDF/document parsing bounded by size/page limits; extracted text and per-page image checks; flag scanned or unreadable pages. Video review later: transcript, visual frames, audio/disclaimer timing; no claim that text-only review establishes audiovisual compliance.

## Module 5: Regulatory Radar and evidence engine
Track official source feeds/listings, compare versions, log amendment diffs, queue expert approval, publish rule updates after tests. Monitoring is not automatic legal interpretation. Source-aware retrieval of applicable rules based on role, medium, purpose and date; validate cited rule IDs and source status; show uncertainty and avoid outdated advice. Document links remain on dedicated library.

## Module 6: Review workflow (production gated)
Draft -> screen -> correct -> evidence check -> designated human approver -> approved-for-use version -> export. Re-review any edits, maintain audit trail, date/source version, access roles, retention/deletion and export. No real investor data until privacy, security, contractual terms and access controls independently reviewed. No automatic publishing.

## Architecture
Shared versioned rule registry, context routing, claim/evidence validator, deterministic checks and AI assist. Separate pages (index, content-studio, regulatory-library; later scheme-intelligence, communication-hub, creative-studio, documents, radar). Cloudflare Pages Functions and D1 aggregate counter; Turnstile + server-only Gemini secret; one provider call per submission. Draft generation and separate re-screen consume separate calls. Existing shared cap 20 per UTC day; provider quotas may be lower. No paid tier, billing or new service without explicit approval. Free tier only public/synthetic data; no persistence of submissions by application, provider terms apply. Session storage handoff is temporary and removed on scanner load. Production multi-user accounts and storage need new risk and cost decisions.

## Next 30 days (target, not a delivery promise)
Days 1–5: live verification, source amendment review, independent rule review, fix fallback verdict coverage, add structured communication contexts to scanner.
Days 6–10: Content Studio evaluation and templates, WhatsApp/email/service workflows; improve context routing and source citations.
Days 11–15: manual scheme evidence workspace, validation of date/plan/option/benchmark; scheme-specific draft quality and comparison tests.
Days 16–20: creative templates, multi-page and bounded PDF proof of concept, visual layout checks.
Days 21–25: regulatory radar source inventory and review queue, regression evaluation; privacy and brand clearance.
Days 26–30: synthetic pilot, reviewer feedback, failure metrics, release decision. Production release gated by review and live tests, not calendar date.

## Success measures
Labeled high-risk recall, clear-breach precision, false positives by communication purpose, source accuracy, unsubstantiated claim rate, handling of unread inputs, reviewer correction effort, latency, quota use and pilot feedback. Track separately for each module. Target zero fabricated scheme numbers in reviewed samples; no guarantee of zero errors. No commercial launch until regulatory, privacy, security and trademark reviews complete.
