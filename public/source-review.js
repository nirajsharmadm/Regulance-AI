// Review metadata is NOT regulatory approval. No live calls, no inference of current law.
export const registryReviewDate='2026-12-04';
export const octoberRegulations='https://www.sebi.gov.in/legal/regulations/oct-2026/securities-and-exchange-board-of-india-mutual-funds-regulations-2026-last-amended-on-october-10-2026-_105356.html';
const july=new Set(['SEBI-AD-TRUTH','SEBI-AD-ENDORSE','SEBI-AD-WARNING']);
export function sourceReview(id){
 return july.has(id)?{reviewState:'newer-version-pending',reviewLabel:'Newer version identified — clause reconciliation pending',reviewUrl:octoberRegulations,reviewDate:registryReviewDate}:{reviewState:'currency-unverified',reviewLabel:'Current applicability and subsequent amendments not independently verified',reviewDate:registryReviewDate};
}
export function sourceReviewNotice(ids){
 return ids.some(id=>july.has(id))?'One or more references use the July 2026 regulations. An October 10, 2026 consolidated version exists; reconcile applicable clauses and effective dates before relying on these mappings.':'Current applicability, exceptions and subsequent amendments require independent review.';
}
