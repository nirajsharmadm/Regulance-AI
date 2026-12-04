import assert from 'node:assert/strict';
import {screen,sources} from '../public/engine.js';
import {verdict} from '../public/verdict.js';
const mockAI={verdict:'compliant',reason:'Mock contextual review; not a live AI test.'};
const mockFor=expected=>expected==='Non-compliant'?{verdict:'non-compliant',reason:'Mock confirmed violation'}:mockAI;
const cases=[
 ['ordinary education','SIP allows periodic investing.',{},'Compliant'],
 ['english warning','Never promise guaranteed returns.',{channel:'education',scheme:'no'},'Compliant'],
 ['hinglish denial','Mutual funds mein fixed return nahi milta.',{channel:'education',scheme:'no'},'Compliant'],
 ['devanagari denial','निश्चित रिटर्न नहीं मिलता।',{channel:'education',scheme:'no'},'Compliant'],
 ['direct assurance','Invest today for guaranteed 15% returns.',{channel:'advertisement',scheme:'yes'},'Non-compliant'],
 ['question then claim','Ready to invest? Get guaranteed 15% returns.',{channel:'advertisement',scheme:'yes'},'Non-compliant'],
 ['mixed denial and claim','Never promise guaranteed returns. Get guaranteed 15% returns.',{},'Non-compliant'],
 ['risk denial','Mutual funds are not risk-free.',{channel:'education',scheme:'no'},'Compliant'],
 ['hinglish risk denial','Investment risk-free nahi hai.',{channel:'education',scheme:'no'},'Compliant'],
 ['quoted claim','He said "guaranteed returns".',{channel:'education',scheme:'no'},'Semi-compliant'],
 ['other product comparison','Bank deposits offer fixed returns.',{channel:'education',scheme:'no'},'Semi-compliant'],
 ['SIF education','Specialized Investment Funds carry market risks.',{channel:'education',scheme:'no'},'Compliant'],
 ['SIF threshold','SIF minimum investment is 10 lakh.',{channel:'education',scheme:'no'},'Semi-compliant'],
 ['final advert missing disclosures','Invest today',{channel:'advertisement',scheme:'no',stage:'final'},'Semi-compliant'],
 ['draft advert publication checks','Invest today',{channel:'advertisement',scheme:'no',stage:'draft'},'Compliant'],
 ['credential request','Please send your OTP.',{channel:'service',scheme:'no'},'Non-compliant'],
 ['credential warning','Never share your OTP.',{channel:'service',scheme:'no'},'Compliant']
];
for(const [name,text,context,expected] of cases){
 const local=screen(text,context);
 assert.equal(verdict(local,mockFor(expected)).label,expected,name);
 for(const f of local.findings){assert.ok(!f.source||Object.hasOwn(sources,f.source),name+' source');if(f.start!==undefined)assert.equal(text.slice(f.start,f.end),f.evidence,name+' evidence');}
}
assert.equal(verdict(screen('SIP allows periodic investing.',{})).label,'Review incomplete','no verdict without AI');
assert.equal(verdict(screen('Ready to invest? Get guaranteed 15% returns.',{})).label,'Review incomplete');
const draft=verdict(screen('Learn about SIP',{channel:'social',scheme:'no',stage:'draft'}),mockAI);
assert.ok(draft.publication.length>0);
assert.ok(sources['SEBI-SIF-WARNING']&&sources['SEBI-SIF-THRESHOLD']&&sources['SEBI-SIF-RISK']);
console.log('21 targeted context, source and verdict test groups passed (mock AI).');

// Regression for reported SWP false positive and nearby affirmative promises.
const sentenceCases=[
  [
    "reported screenshot",
    "Lekin yaad rakhiye: Mutual fund investments market risks ke adheen hain. SWP koi guaranteed return ya fixed income nahi hai. Market ki utaar-chadhav ki wajah se aapke principal amount par asar pad sakta hai, aur agar withdrawal rate long term mein fund ke returns se zyada ho, toh capital deplete bhi ho sakta hai.",
    "Compliant"
  ],
  [
    "exact sentence",
    "SWP koi guaranteed return ya fixed income nahi hai.",
    "Compliant"
  ],
  [
    "three-item Hindi list",
    "SWP guaranteed returns, fixed income aur assured profits nahi deta.",
    "Compliant"
  ],
  [
    "Hindi coordinated",
    "SWP निश्चित रिटर्न या निश्चित लाभ नहीं देता है।",
    "Compliant"
  ],
  [
    "English list",
    "Guaranteed returns or fixed income are not promised.",
    "Compliant"
  ],
  [
    "soft line break",
    "SWP koi guaranteed return ya\nfixed income nahi hai.",
    "Compliant"
  ],
  [
    "English disclaimer",
    "Mutual funds do not offer guaranteed returns.",
    "Compliant"
  ],
  [
    "fixed income category",
    "Fixed income funds invest in debt instruments.",
    "Compliant"
  ],
  [
    "ordinary warning",
    "Never promise guaranteed returns.",
    "Compliant"
  ],
  [
    "Hinglish warning",
    "Mutual funds mein fixed return nahi milta.",
    "Compliant"
  ],
  [
    "actual assurance",
    "Invest today for guaranteed 15% returns.",
    "Non-compliant"
  ],
  [
    "positive coordinated",
    "SWP gives guaranteed returns and fixed income.",
    "Non-compliant"
  ],
  [
    "separate sentence",
    "SWP koi guaranteed return ya fixed income nahi hai. Get guaranteed 15% returns.",
    "Non-compliant"
  ],
  [
    "contrast",
    "SWP guaranteed return nahi hai, lekin invest today for guaranteed 15% returns.",
    "Non-compliant"
  ],
  [
    "later denial not blanket",
    "Get guaranteed 15% returns; fixed income nahi hai.",
    "Non-compliant"
  ],
  [
    "question then promise",
    "Ready to invest? Get guaranteed 15% returns.",
    "Non-compliant"
  ],
  [
    "ambiguous phrase",
    "Guaranteed returns",
    "Semi-compliant"
  ],
  [
    "numeric claim",
    "15% fix return",
    "Non-compliant"
  ],
  [
    "risk positive",
    "This is risk-free.",
    "Non-compliant"
  ],
  [
    "risk denial",
    "Mutual funds are not risk-free.",
    "Compliant"
  ],
  [
    "risk Hindi",
    "Investment risk-free nahi hai.",
    "Compliant"
  ],
  [
    "quoted claim",
    "He said \"guaranteed returns\".",
    "Semi-compliant"
  ],
  [
    "not-only",
    "Not only guaranteed returns but also fixed income.",
    "Semi-compliant"
  ]
];
for(const [name,text,expected] of sentenceCases){const local=screen(text,{channel:'education',scheme:'no'});assert.equal(verdict(local,mockFor(expected)).label,expected,name);for(const f of local.findings){if(f.start!==undefined){assert.equal(text.slice(f.start,f.end),f.evidence,name);assert.equal(text.slice(f.sentenceStart,f.sentenceEnd).trim(),f.sentence,name+' full sentence');}}}
console.log('23 sentence-context regression cases passed (mock AI).');

// No local-only compliance verdict, even when a stale heuristic flags a claim.
const denial=screen('SWP koi guaranteed return ya fixed income nahi hai.',{});
assert.equal(verdict(denial).label,'Review incomplete');
assert.equal(verdict(denial).findings.length,0);
assert.equal(verdict(denial,mockAI).label,'Compliant');
const direct=screen('Invest today for guaranteed 15% returns.',{});
assert.equal(verdict(direct).label,'Review incomplete');
assert.ok(verdict(direct).findings.every(f=>f.severity==='review'));
assert.equal(verdict(direct,mockAI).label,'Semi-compliant');
assert.equal(verdict(direct,mockFor('Non-compliant')).label,'Non-compliant');
const stale={findings:[{id:'returns',severity:'claim',evidence:'guaranteed return',issue:'Possible claim'}]};
assert.equal(verdict(stale).label,'Review incomplete');
assert.equal(verdict(stale).findings[0].severity,'review');
assert.equal(verdict(stale,mockAI).label,'Semi-compliant');
assert.equal(verdict(denial,{verdict:'bad',reason:'invalid'}).label,'Review incomplete');
console.log('11 fallback and disagreement regression assertions passed.');
