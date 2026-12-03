import assert from 'node:assert/strict';
import {screen,sources} from '../public/engine.js';
import {verdict} from '../public/verdict.js';
const mockAI={verdict:'compliant',reason:'Mock contextual review; not a live AI test.'};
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
 assert.equal(verdict(local,mockAI).label,expected,name);
 for(const f of local.findings){assert.ok(!f.source||Object.hasOwn(sources,f.source),name+' source');if(f.start!==undefined)assert.equal(text.slice(f.start,f.end),f.evidence,name+' evidence');}
}
assert.equal(verdict(screen('SIP allows periodic investing.',{})).label,'Semi-compliant','no local green without AI');
assert.equal(verdict(screen('Ready to invest? Get guaranteed 15% returns.',{})).label,'Non-compliant');
const draft=verdict(screen('Learn about SIP',{channel:'social',scheme:'no',stage:'draft'}),mockAI);
assert.ok(draft.publication.length>0);
assert.ok(sources['SEBI-SIF-WARNING']&&sources['SEBI-SIF-THRESHOLD']&&sources['SEBI-SIF-RISK']);
console.log('21 targeted context, source and verdict test groups passed (mock AI).');
