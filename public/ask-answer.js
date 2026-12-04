import {sourceReview,sourceReviewNotice} from './source-review.js';
export function validateAnswer(parsed,registry){
 if(!parsed||!['registry','education','insufficient'].includes(parsed.kind)||typeof parsed.answer!=='string'||!parsed.answer.trim()||parsed.answer.trim().length>3600||!Array.isArray(parsed.sourceIds))throw Error('Invalid answer response');
 if(parsed.kind==='registry'){
  if(!parsed.sourceIds.length||parsed.sourceIds.length>6||parsed.sourceIds.some(id=>typeof id!=='string'||!Object.hasOwn(registry,id)))throw Error('Unrecognized source references');
  return {kind:'registry',answer:parsed.answer.trim(),sources:[...new Set(parsed.sourceIds)].map(id=>{const s=registry[id];return {id,authority:s.authority,clause:s.clause,scope:s.scope||'Check applicability',summary:s.summary,url:s.url,status:s.status,...sourceReview(id)};}),note:'Based on preliminary curated mappings, not the full official text. '+sourceReviewNotice(parsed.sourceIds)};
 }
 if(parsed.sourceIds.length)throw Error('Unexpected source references');
 if(parsed.kind==='insufficient')return {kind:'insufficient',answer:'The current knowledge base does not establish an answer to this question. Consult the official documents in the Knowledge Centre or a qualified compliance reviewer.',sources:[],note:'No unsupported regulatory conclusion issued.'};
 return {kind:'education',answer:parsed.answer.trim(),sources:[],note:'General educational explanation, not a verified regulatory or scheme-specific answer. Check official sources before relying on it.'};
}