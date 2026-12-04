import assert from 'node:assert/strict';
import {screen,sources} from '../public/engine.js';
import {verdict} from '../public/verdict.js';
import {validateEvidence} from '../public/evidence.js';
const valid={amc:'Synthetic AMC',scheme:'Example scheme',plan:'Regular',option:'Growth',document:'Example factsheet p. 1',date:'2026-11-01',url:'https://example.com/factsheet.pdf',facts:'Example objective'};
const cases=[
['service no advertising false positive',()=>!screen('Please check your SIP instruction.',{channel:'service',scheme:'no',medium:'whatsapp'}).findings.some(f=>['identity','disclaimer'].includes(f.id))],
['individual context',()=>!screen('Schedule your annual review.',{channel:'individual',scheme:'no'}).findings.some(f=>f.id==='identity')],
['credential flag',()=>screen('Please send your OTP.',{channel:'service',scheme:'no'}).findings.some(f=>f.id==='credential')],
['mixed purpose',()=>screen('Invest today',{channel:'service',scheme:'no'}).findings.some(f=>f.id==='mixed-purpose')],
['social education medium',()=>screen('Learn about SIP',{channel:'education',scheme:'no',medium:'social'}).findings.some(f=>f.id==='social')],
['all findings influence positive verdict',()=>verdict(screen('CAGR 20%',{channel:'advertisement',scheme:'no'}),{verdict:'compliant',reason:'ok'}).label==='Semi-compliant'],
['clear return claim',()=>verdict({...screen('15% fix return',{channel:'social',scheme:'yes'}),reviewText:'15% fix return'},{verdict:'non-compliant',reason:'Mock confirmed claim'}).label==='Non-compliant'],
['negation conservative',()=>verdict({...screen('Never promise guaranteed returns',{channel:'education',scheme:'no'}),reviewText:'Never promise guaranteed returns'}).label==='Review incomplete'],
['source reference integrity',()=>Object.keys(sources).length===19],
['missing evidence',()=>validateEvidence({}).length>0],
['future date rejected',()=>validateEvidence({...valid,date:'2099-01-01'},'2026-12-01').length>0],
['valid structural evidence',()=>validateEvidence(valid,'2026-12-01').length===0],
['performance basis required',()=>validateEvidence({...valid,facts:'CAGR 12%'},'2026-12-01').some(e=>e.includes('Performance'))]
];
for(const [name,fn] of cases)assert.ok(fn(),name);
console.log('13 communication and evidence regression checks passed (synthetic).');