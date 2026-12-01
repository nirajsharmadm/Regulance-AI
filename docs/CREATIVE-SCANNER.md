# Creative scanner and smart rewrite beta

The existing Cloudflare Pages endpoint now accepts a public/synthetic PNG, JPEG or WebP up to 2 MiB, with optional text. The same Gemini request returns the verdict, reason and optional rewrite. A rewrite is a draft, not approved wording. The primary result remains concise. Images are transmitted to Gemini only after form consent and Turnstile verification; no upload is persisted by the application. Do not use confidential files or personal data. Provider free-tier data terms apply.

The existing D1 daily cap of 20 applies across text and image reviews. No new service or billing change is required. Model quotas may be lower; never enable billing. Images cannot be screened locally; if AI is unavailable, explicitly show review unavailable. Text retains local fallback. Regulatory library searches the existing curated 16-entry registry locally. No PDF scanning or automated regulatory radar yet.

Run `node tests/multimodal.test.mjs` (Node 20+) for mock tests. The equivalent simulated cases passed in development; actual browser, provider vision response, and Cloudflare deployment require verification. Use only synthetic posters in live tests. Do not infer legal compliance from successful software tests.
