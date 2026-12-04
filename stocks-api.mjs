import {metricFields,normalizeCompany} from './public/stock-data.js';
const allowed=new Set(metricFields.map(r=>r[0]));
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export function stockQuery(input){
 if(!input||!['screen','search','detail'].includes(input.mode))throw Error('Invalid operation');
 const p=new URLSearchParams();
 if(input.mode==='search'){const q=String(input.query||'').trim();if(q.length<2||q.length>100)throw Error('Enter 2–100 characters');p.set('q',q);p.set('page','1');p.set('page_size','50');p.set('active_only','true');return 'stocks?'+p;}
 if(input.mode==='detail'){if(!/^[A-Z0-9&_.-]{1,40}$/i.test(input.symbol||'')||!['NSE','BSE'].includes(input.exchange))throw Error('Invalid stock identity');p.set('exchange',input.exchange);return 'stocks/'+encodeURIComponent(input.symbol)+'?'+p;}
 const page=Number(input.page??1);if(!Number.isInteger(page)||page<1||page>1000)throw Error('Invalid page');p.set('page',String(page));p.set('page_size','25');
 if(input.exchange){if(!['NSE','BSE'].includes(input.exchange))throw Error('Invalid exchange');p.set('exchange',input.exchange);}
 if(input.sector){const s=String(input.sector).trim();if(s.length>80||!/^[\p{L}\p{N} &()/.,-]+$/u.test(s))throw Error('Invalid sector');p.set('sector',s);}
 const sort=input.sort||'market_cap';if(!allowed.has(sort))throw Error('Invalid sort');p.set('sort_by',sort);p.set('sort_order',input.order==='asc'?'asc':'desc');
 const filters=input.filters||[];if(!Array.isArray(filters)||filters.length>12)throw Error('Invalid filters');
 for(const f of filters){if(!allowed.has(f?.field)||!['gte','lte','gt','lt'].includes(f.op)||typeof f.value!=='number'||!Number.isFinite(f.value)||Math.abs(f.value)>1e9)throw Error('Invalid filter');p.append('filter',f.field+'.'+f.op+'.'+f.value);}
 return 'screener?'+p;
}
export async function stockRequest(request,env,fetcher=fetch){
 const url=new URL(request.url),checks={activation:env.ALLOW_STOCK_FUNDAMENTALS==='yes',apiKeyConfigured:typeof env.BHARATSTOCK_API_KEY==='string'&&!!env.BHARATSTOCK_API_KEY.trim(),usageLimiterConfigured:!!env.BETA_DB};
 const enabled=Object.values(checks).every(Boolean);
 if(url.pathname==='/api/stocks/status'&&request.method==='GET')return json({enabled,checks,build:'stock-v1.1'});
 if(url.pathname!=='/api/stocks/research'||request.method!=='POST')return json({error:'Unknown stock endpoint'},404);
 if(!enabled)return json({error:'Fundamental data provider not activated. Local CSV mode remains available.'},503);
 if(request.headers.get('Origin')!==url.origin)return json({error:'Same-origin request required'},403);
 let input,path;try{const reader=request.body?.getReader();if(!reader)throw Error('Missing body');let n=0,s='';const decoder=new TextDecoder();try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>4096)throw Error('Request too large');s+=decoder.decode(value,{stream:true});}s+=decoder.decode();}finally{await reader.cancel().catch(()=>{});}input=JSON.parse(s);path=stockQuery(input);}catch{return json({error:'Invalid screening request'},400);}
 let stage='quota';
 try{
 const day=new Date().toISOString().slice(0,10);
 await env.BETA_DB.prepare('CREATE TABLE IF NOT EXISTS stock_quota (day TEXT PRIMARY KEY, used INTEGER NOT NULL)').run();
 const row=await env.BETA_DB.prepare('INSERT INTO stock_quota(day,used) VALUES (?,1) ON CONFLICT(day) DO UPDATE SET used=used+1 WHERE used<40 RETURNING used').bind(day).first();
 if(!row)return json({error:'Daily stock research limit reached. Resets at 5:30 AM IST.',code:'STOCK_DAILY_LIMIT'},429);
 stage='connection';
 const res=await fetcher('https://bharatstockapi.com/v1/'+path,{headers:{'X-API-Key':env.BHARATSTOCK_API_KEY.trim(),'Accept':'application/json'},signal:AbortSignal.timeout(15000),redirect:'error'});
 if(!res.ok){const messages={401:'Provider rejected the API key (HTTP 401). Verify the BharatStock secret.',403:'Provider denied access (HTTP 403). Check key permissions.',404:'Provider endpoint or company not found (HTTP 404).',422:'Provider rejected query parameters (HTTP 422).',429:'Stock data provider limit reached (HTTP 429).'};return json({error:messages[res.status]||'Provider returned HTTP '+res.status+'.',code:res.status===429?'STOCK_PROVIDER_LIMIT':'STOCK_PROVIDER_HTTP',providerStatus:res.status},res.status===429?429:502);}
 stage='decode';
 const raw=await res.json();stage='schema';
 let rows,pagination=null;
 if(input.mode==='detail'){const item=normalizeCompany(raw,raw.metrics);rows=item?[item]:[];}
 else{if(!Array.isArray(raw.data))throw Error('Unexpected provider schema');rows=raw.data.slice(0,50).map(r=>normalizeCompany(r,input.mode==='search'?{}:r)).filter(Boolean);const p=raw.pagination||{};pagination={page:Number.isInteger(p.page)?p.page:1,totalPages:Number.isInteger(p.total_pages)?Math.min(1000,p.total_pages):null,totalItems:Number.isInteger(p.total_items)?p.total_items:null};}
 if(input.mode==='detail'&&(!rows.length||rows[0].symbol.toUpperCase()!==input.symbol.toUpperCase()||rows[0].exchange!==input.exchange))throw Error('Stock identity mismatch');
 // Deliberate allowlist: no raw/adjusted price, OHLCV, index values or price history returned.
 return json({rows,pagination,source:'BharatStock',retrievedAt:new Date().toISOString()});
 }catch(err){const messages={quota:'Stock usage counter failed. Check the BETA_DB database permissions or limits.',connection:'Could not connect to BharatStock. Provider connection, redirect or timeout failure.',decode:'Provider response was not valid JSON.',schema:'Provider returned an unexpected stock data format.'};return json({error:messages[stage]||'Stock research failed.',code:'STOCK_'+stage.toUpperCase()+'_ERROR'},502);}
}
