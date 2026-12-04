import assert from 'node:assert/strict';
import worker from '../worker.mjs';
const originalFetch=globalThis.fetch;
const cases=[
 {name:'disabled',enabled:false,expected:503,calls:0},
 {name:'missing verification',token:'',expected:403,calls:0},
 {name:'quota exhausted',limit:false,expected:429,calls:0},
 {name:'text verdict and rewrite',expected:200,calls:1},
 {name:'invalid MIME',image:{mimeType:'application/pdf',data:'AAAA'},expected:400,calls:0},
 {name:'invalid signature',image:{mimeType:'image/png',data:'AAAA'},expected:400,calls:0},
 {name:'PNG signature and inline payload',image:{mimeType:'image/png',data:'iVBORw0KGgo='},expected:200,calls:1},
 {name:'provider 429',provider:429,expected:502,calls:1},
 {name:'invalid AI verdict',invalid:true,expected:502,calls:1},
 {name:'truncated text verdict',finishReason:'MAX_TOKENS',expected:502,calls:1},
 {name:'blocked creative verdict',finishReason:'SAFETY',image:{mimeType:'image/png',data:'iVBORw0KGgo='},expected:502,calls:1},
 {name:'missing finish reason',missingFinish:true,expected:502,calls:1}
];
try{
 for(const tc of cases){
  let calls=0,payload;
  globalThis.fetch=async(url,opts)=>{
   if(url.includes('siteverify'))return Response.json({success:true,action:'review',hostname:'regulance-ai.pages.dev'});
   calls++;payload=JSON.parse(opts.body);
   return Response.json({candidates:[{...(tc.missingFinish?{}:{finishReason:tc.finishReason||'STOP'}),content:{parts:[{text:JSON.stringify(tc.invalid?{verdict:'bad'}:{verdict:'non-compliant',reason:'Fixed return claim',rewrite:'Returns are market-linked.'})}]}}]},{status:tc.provider||200});
  };
  const input={mode:tc.image?'creative':'text',text:tc.image?'':'Get 15% fixed returns',context:{channel:'advertisement',scheme:'yes'},consent:true,turnstileToken:tc.token??'fake-proof',...(tc.image?{image:tc.image}:{})};
  const env={ALLOW_EXTERNAL_AI:tc.enabled===false?'no':'yes',GEMINI_API_KEY:'dummy',GEMINI_MODEL:'gemini-test',TURNSTILE_SITE_KEY:'dummy',TURNSTILE_SECRET_KEY:'dummy',REVIEW_LIMITER:{async limit(){return{success:tc.limit!==false}}}};
  const req=new Request('https://regulance-ai.pages.dev/api/review',{method:'POST',headers:{Origin:'https://regulance-ai.pages.dev','Content-Type':'application/json'},body:JSON.stringify(input)});
  const out=await worker.fetch(req,env);assert.equal(out.status,tc.expected,tc.name);assert.equal(calls,tc.calls,tc.name);
  if(out.ok){const data=await out.json();assert.equal(data.rewrite,'Returns are market-linked.');if(tc.image)assert.ok(payload.contents[0].parts.some(p=>p.inlineData));}
 }
 console.log('12 simulated API cases passed; no live requests made.');
}finally{globalThis.fetch=originalFetch;}
