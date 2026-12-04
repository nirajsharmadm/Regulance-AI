import assert from 'node:assert/strict';
import {sources} from '../public/engine.js';
import {sourceReview,sourceReviewNotice,octoberRegulations} from '../public/source-review.js';
import {validateAnswer} from '../public/ask-answer.js';
assert.equal(Object.keys(sources).length,19);
assert.equal(Object.values(sources).filter(s=>s.reviewState==='newer-version-pending').length,3);
for(const [id,s] of Object.entries(sources)){
 assert.equal(s.reviewDate,'2026-12-04',id);
 assert.ok(s.reviewLabel.includes('pending')||s.reviewLabel.includes('not independently verified'),id);
 assert.equal(s.reviewState,sourceReview(id).reviewState,id);
 assert.equal(new URL(s.url).protocol,'https:',id);
}
const result=validateAnswer({kind:'registry',answer:'Synthetic example',sourceIds:['SEBI-AD-TRUTH']},sources);
assert.equal(result.sources[0].reviewUrl,octoberRegulations);
assert.match(result.note,/October 10, 2026/);
assert.match(sourceReviewNotice(['AMFI-ID']),/independent review/);
assert.equal(validateAnswer({kind:'registry',answer:'Example',sourceIds:['AMFI-ID']},sources).sources[0].reviewState,'currency-unverified');
console.log('Source-review metadata and answer warning assertions passed; synthetic only.');
