import {CATALOG_URL,HISTORY_BASE,parseCatalog,normalizeHistory} from './public/fund-data.js';
const headers={'Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'};
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{...headers,...extra}});
async function boundedText(response,limit){
 if(!response.body)throw Error('Missing upstream body');const reader=response.body.getReader(),decoder=new TextDecoder();let size=0,text='';
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit)throw Error('Upstream payload exceeds limit');text+=decoder.decode(value,{stream:true});}return text+decoder.decode();}finally{try{await reader.cancel();}catch{}}
}
export async function fundsRequest(request,fetcher=fetch){
 const url=new URL(request.url),path=url.pathname;
 if(request.method!=='GET')return json({error:'GET only'},405,{Allow:'GET'});
 const catalog=path==='/api/funds/catalog',history=path.match(/^\/api\/funds\/history\/(\d{5,8})$/);
 if(!catalog&&!history)return json({error:'Unknown data endpoint'},404);
 try{
 const upstream=await fetcher(catalog?CATALOG_URL:HISTORY_BASE+history[1],{signal:AbortSignal.timeout(18000),redirect:'follow',cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':3600,'400-499':0,'500-599':0}}});
 if(!upstream.ok)return json({error:upstream.status===429?'Data provider limit reached. Try later.':'NAV provider unavailable.'},upstream.status===429?429:502);
 const body=await boundedText(upstream,8*1024*1024);
 const data=catalog?{rows:parseCatalog(body),source:CATALOG_URL}:{...normalizeHistory(JSON.parse(body),history[1]),source:HISTORY_BASE+history[1]};
 return json({...data,retrievedAt:new Date().toISOString()},200,{'Cache-Control':'public, max-age=900'});
 }catch{return json({error:'NAV data could not be retrieved or validated. Try again later.'},502);}
}
