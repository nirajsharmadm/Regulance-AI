// Fail closed when the provider did not finish normally. Do not treat partial JSON as a successful review.
export function parseCompletedResponse(data){
 const candidate=data?.candidates?.[0];
 if(!candidate||candidate.finishReason!=='STOP'){
   const err=new Error(candidate?.finishReason==='MAX_TOKENS'?'AI response incomplete; try a shorter request.':'AI response did not complete; no result was issued.');
   err.code=candidate?.finishReason==='MAX_TOKENS'?'AI_OUTPUT_TRUNCATED':'AI_OUTPUT_INCOMPLETE';
   throw err;
 }
 const parts=candidate.content?.parts;
 if(!Array.isArray(parts))throw Error('Missing AI response content');
 const text=parts.filter(p=>p&&p.thought!==true&&typeof p.text==='string').map(p=>p.text).join('').trim();
 if(!text||text.length>100000)throw Error('Invalid AI response content');
 const parsed=JSON.parse(text);
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Invalid AI response object');
 return parsed;
}
