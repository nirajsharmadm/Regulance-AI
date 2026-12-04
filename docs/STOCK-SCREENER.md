# Stock Screener V1
Two modes: online fundamentals (NSE/BSE) through BharatStock, and local CSV price analysis. No live prices or price history redistributed through the provider API. The provider terms distinguish company filings/derived analytics from exchange price display; confirm that your intended use and filters are permitted before activation. See https://bharatstockapi.com/reference and https://bharatstockapi.com/ (usage FAQ); provider terms govern. Do not enable paid billing automatically. No key is included.

## Activate online fundamentals
1. Register for a free key at https://bharatstockapi.com/ and confirm your use/plan permissions with the provider.
2. Cloudflare Pages regulance-ai Production: set secret BHARATSTOCK_API_KEY, text ALLOW_STOCK_FUNDAMENTALS=yes; keep existing BETA_DB binding. Redeploy.
3. /api/stocks/status returns enabled:true only when configuration is present. Verify real search/screener/detail responses.
4. No AI quota is used; separate aggregate D1 stock_quota table caps 40 requests/day UTC (5:30 AM IST). Free provider documented 60/day; other consumers may exhaust the key sooner. Same-origin POST is a basic browser guard, not authentication; public beta callers share quota. No user accounts or paid activation.

Online returns only whitelisted identifiers, sector, dated metrics and stale flags; no raw/adjusted price, chart, volume or index data. Search returns identities; select a company to load details. Screen via provider filters; compare up to four listings, cached in current page memory. Data dates and ratios may differ across reporting periods; verify official filings. No investment recommendations, scores or trading functions. No automatic price feed.

Local CSV: import authorized files only, up to 30 and 20 MiB total / 150,000 records. NSE UDiFF EQ rows or generic symbol,date,close[,volume,prev_close,exchange,name,isin]. Generic missing exchange defaults to NSE, stated in the UI. Chart and moving averages use available observations (not necessarily consecutive trading days); no automatic corporate-action or dividend adjustment. Data remains in browser memory, no server upload. Conflicting closes excluded; mixed ISINs suppress chart and moving averages. No sample data inserted.

Verification: 40 synthetic assertions passed in JS harness. Real API, full Node tests, browser rendering and deployment not yet verified. Provider rights, public abuse resistance and data reliability need review before commercial launch.


## Temporarily paused — 4 December 2026
Removed homepage card, restored four-module layout, redirected the public stock page and disabled all stock API routes before provider or quota access. Implementation and tests are retained in the repository and the original page is recoverable from Git history (commit f27d5d22cbf02942383fe1dc40fa0ba8aa99084a). To restore, review provider integration and permissions, restore the page, route and dashboard card, then test before deployment. Cloudflare credentials are not modified by these changes; optionally set ALLOW_STOCK_FUNDAMENTALS=no in Production. Live deployment not verified.
