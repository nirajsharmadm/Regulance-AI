// Bounded, opt-in web research. Search snippets are untrusted, not authenticated facts.
export function needsResearch(text){
 return /\b(?:latest|today(?:'s)?|yesterday|recent(?:ly)?|current(?:ly)?|this week|this month|breaking|trending|news|live data|real[\s-]?time|web search|search the web|market update|price(?:s)? today|as of today|aaj|kal ki|abhi|taaza|taza|haal hi)\b|आज|कल की|ताज़ा|ताजा|हाल ही|वर्तमान|नवीनतम|इस सप्ताह|इस महीने/iu.test(text);
}
export function researchRequested(mode,text){return mode==='always'||mode==='auto'&&needsResearch(text);}
const official=['sebi.gov.in','amfiindia.com','rbi.org.in','mospi.gov.in','pib.gov.in','nseindia.com','bseindia.com','mcxindia.com','indiabudget.gov.in','federalreserve.gov','bls.gov','bea.gov','sec.gov','finra.org','fca.org.uk','mas.gov.sg'];
export function normalizeSearch(raw){
 const rows=Array.isArray(raw?.results)?raw.results:[],seen=new Set(),out=[];
 for(const row of rows){
  if(!row||typeof row.url!=='string'||typeof row.content!=='string'||!row.content.trim())continue;
  let u;try{u=new URL(row.url);}catch{continue;}
  if(u.protocol!=='https:'||u.username||u.password||u.href.length>1800||seen.has(u.href))continue;
  seen.add(u.href);
  const date=typeof row.published_date==='string'&&Number.isFinite(Date.parse(row.published_date))?new Date(row.published_date).toISOString().slice(0,10):null;
  out.push({title:String(row.title||u.hostname).slice(0,200),url:u.href,domain:u.hostname,official:official.some(d=>u.hostname===d||u.hostname.endsWith('.'+d)),publishedDate:date,excerpt:row.content.trim().slice(0,1600)});
  if(out.length>=6)break;
 }
 return out.sort((a,b)=>Number(b.official)-Number(a.official)).map((x,i)=>({id:'W'+(i+1),...x}));
}
export async function searchWeb(text,apiKey,fetcher=fetch){
 const query=text.trim().replace(/\s+/g,' ').slice(0,360);
 if(!query)throw Error('A public research topic is required.');
 const recent=needsResearch(text);
 const response=await fetcher('https://api.tavily.com/search',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},body:JSON.stringify({query,search_depth:'basic',max_results:6,topic:'general',include_published_date:true,include_answer:false,include_raw_content:false,include_images:false,auto_parameters:false,...(recent?{time_range:'month'}:{})}),signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('Web search HTTP '+response.status);
 const sources=normalizeSearch(await response.json());
 if(!sources.length)throw Error('No usable source excerpts were returned.');
 return {searchedAt:new Date().toISOString(),query,sources};
}
export function validateResearchDraft(parsed,research){
 if(!parsed||parsed.researchStatus!=='supported'||!Array.isArray(parsed.claims)||!parsed.claims.length||parsed.claims.length>12)throw Error('Insufficient research evidence for a sourced draft');
 if(typeof parsed.draft!=='string'||!parsed.draft.trim()||parsed.draft.length>4000)throw Error('Invalid researched draft');
 const byId=new Map(research.sources.map(s=>[s.id,s]));
 const claims=parsed.claims.map(c=>{
  if(!c||typeof c.claim!=='string'||!c.claim.trim()||c.claim.length>400||!parsed.draft.includes(c.claim)||!Array.isArray(c.evidence)||!c.evidence.length||c.evidence.length>3)throw Error('Invalid claim mapping');
  const evidence=c.evidence.map(e=>{
   const s=byId.get(e?.sourceId);
   if(!s||typeof e.quote!=='string'||e.quote.trim().length<12||e.quote.length>400||!s.excerpt.includes(e.quote))throw Error('Unsupported source reference');
   return {sourceId:s.id,quote:e.quote};
  });
  return {claim:c.claim,evidence};
 });
 const used=new Set(claims.flatMap(c=>c.evidence.map(e=>e.sourceId)));
 return {searchedAt:research.searchedAt,claims,sources:research.sources.filter(s=>used.has(s.id)).map(({excerpt,...s})=>s),note:'Search excerpts and exact source references are available; independent fact, date and regulatory verification is still required. Not a live market data feed.'};
}
