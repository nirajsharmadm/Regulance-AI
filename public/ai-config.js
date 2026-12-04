// Cloudflare Pages Functions. Only the explicitly supported branded hostname uses same-origin requests.
export const AI_ENDPOINT = typeof location !== 'undefined' && location.origin === 'https://regulance.bazaarvistaar.in' ? location.origin : 'https://regulance-ai.pages.dev';
