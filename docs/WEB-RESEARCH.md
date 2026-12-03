# Web research for content creation

The Create Content composer supports Auto (detects time-sensitive keywords), Research before drafting, and No web research. Auto is a heuristic; force research for historical dates or topics it misses.

Activation (Cloudflare Pages, Production environment):
1. Create a Tavily Researcher/free account at https://app.tavily.com/; keep PAYG disabled and do not add billing.
2. Create an API key. Set a Secret named TAVILY_API_KEY in the existing regulance-ai Pages project's Variables and Secrets. Do not put the key in GitHub or chat.
3. Add text ALLOW_WEB_RESEARCH=yes and redeploy. Existing Gemini configuration, Turnstile and D1 remain unchanged.
4. GET /api/status must show webResearch:true. Then submit a public test topic with Research before drafting and consent.

One basic Tavily search (1 credit per request at documented pricing), at most six excerpts, before the existing single Gemini generation request. Existing shared D1 limit of 20 AI submissions per UTC day also bounds research requests, at most 620 in a 31-day month if this is the only consumer of the Tavily key. No automatic retries or paid fallback. Free tier is 1,000 credits/month; confirm plan limits independently. Research consent, verification and quota are checked before provider access. No new key was configured in this implementation. No external calls were made in synthetic testing.

Sources are snippets from live web search, which can be cached, stale, incomplete or inaccurate. Not an exchange-grade feed, not a fact-check certification. Model must give claim substrings and exact quotes from retrieved excerpts. Server verifies membership, exact substrings and source IDs, not semantic entailment or completeness. Unsupported/invalid research returns an error instead of a current-data draft. Source publication date may be unavailable; do not substitute retrieval date for market observation date. Official source links should be opened and checked before publication. Existing scheme-specific evidence requirement remains. Search query is derived from public request (first 360 characters); never enter client or confidential data. No persistent content storage added. User consent is required for both providers.

Docs: https://docs.tavily.com/documentation/api-reference/endpoint/search and https://www.tavily.com/pricing
