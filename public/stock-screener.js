import {metricFields,stockKey,parsePrices,groupPrices,priceStats,number} from './stock-data.js';
const $=id=>document.getElementById(id),el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const selected=new Map(),profiles=new Map();let requestFailed=false;let online=false,busy=false,rows=[],request=null,pagination=null,groups=[],localPage=0;
const fmt=v=>typeof v==='number'&&Number.isFinite(v)?v.toLocaleString('en-IN',{maximumFractionDigits:2}):'N/A';
function button(text,handler,disabled=false,cls='secondary-action'){const b=el('button',text,cls);b.type='button';b.disabled=disabled;b.onclick=handler;return b;}
async function fetchResearch(input){
 const res=await fetch('./api/stocks/research',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input),signal:AbortSignal.timeout(25000)});
 const data=await res.json();if(!res.ok)throw Error(data.error||'Stock data unavailable');if(!Array.isArray(data.rows))throw Error('Invalid stock response');return data;
}
function lock(value){busy=value;document.querySelectorAll('[data-online]').forEach(n=>n.disabled=!online||busy);render();}
function hideProfile(){$('stock-profile').hidden=true;$('stock-profile-data').replaceChildren();}
function render(){
 const body=$('stock-rows');body.replaceChildren();
 for(const row of rows){const key=stockKey(row),tr=el('tr'),a=el('td'),check=el('input');check.type='checkbox';check.checked=selected.has(key);check.disabled=busy||!check.checked&&selected.size>=4;check.setAttribute('aria-label','Select '+row.symbol+' '+row.exchange);check.onchange=()=>{if(check.checked&&selected.size<4)selected.set(key,row);else selected.delete(key);hideProfile();render();};a.append(check);
 const name=el('td');name.append(button(row.name+' ↗',()=>openProfile([row]),busy,'fund-name-link'),el('small',row.symbol+' · '+row.exchange));
 tr.append(a,name,el('td',row.sector),...['market_cap','pe_ratio','roe','roce','debt_to_equity'].map(k=>el('td',fmt(row[k]))),el('td',row.computedAt||'N/A'));body.append(tr);}
 if(!rows.length){const tr=el('tr'),td=el('td',requestFailed?'Lookup failed — no stock data received.':busy?'Retrieving company data…':'No matching companies.');td.colSpan=9;tr.append(td);body.append(tr);}
 $('stock-count').textContent=selected.size+' / 4 selected';$('stock-selected').replaceChildren();
 for(const [key,row] of selected)$('stock-selected').append(button(key+' ×',()=>{selected.delete(key);hideProfile();render();},busy));
 $('stock-compare').disabled=busy||!online||!selected.size;
 $('stock-page').textContent=request?.mode==='search'?'Search results (up to 50)':pagination?'Page '+pagination.page+(pagination.totalPages!==null?' / '+pagination.totalPages:''):'';
 $('stock-prev').disabled=busy||request?.mode!=='screen'||!pagination||pagination.page<=1;
 $('stock-next').disabled=busy||request?.mode!=='screen'||!pagination||pagination.totalPages===null||pagination.page>=pagination.totalPages;
}
async function run(input){
 if(busy||!online)return;hideProfile();requestFailed=false;rows=[];pagination=null;request=input;lock(true);$('stock-results').hidden=false;$('stock-result-note').textContent='Retrieving company research…';$('stock-rows').replaceChildren();
 try{const result=await fetchResearch(input);rows=result.rows;pagination=result.pagination;for(const row of rows)if(input.mode==='screen')profiles.set(stockKey(row),row);
 $('stock-result-note').textContent=(input.mode==='search'?'Company discovery — click a name for available ratios.':'Fundamental screening — '+(pagination?.totalItems??rows.length)+' matches reported by provider.')+' · Retrieved '+new Date(result.retrievedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST. N/A means data unavailable.';
 }catch(err){requestFailed=true;$('stock-result-note').textContent=err.message;rows=[];}finally{lock(false);}
}
$('stock-search-form').onsubmit=e=>{e.preventDefault();run({mode:'search',query:$('stock-search').value.trim().toUpperCase()});};
$('stock-filter-form').onsubmit=e=>{e.preventDefault();const filters=[];for(const [id,field,op] of [['stock-cap','market_cap','gte'],['stock-pe','pe_ratio','lte'],['stock-roe','roe','gte'],['stock-roce','roce','gte'],['stock-debt','debt_to_equity','lte'],['stock-growth','revenue_growth_yoy','gte']]){const v=$(id).value;if(v!=='')filters.push({field,op,value:Number(v)});}if($('stock-pe').value!=='')filters.push({field:'pe_ratio',op:'gt',value:0});run({mode:'screen',page:1,exchange:$('stock-exchange').value,sector:$('stock-sector').value.trim(),sort:$('stock-sort').value,order:$('stock-order').value,filters});};
$('stock-prev').onclick=()=>{if(pagination)run({...request,page:pagination.page-1});};$('stock-next').onclick=()=>{if(pagination)run({...request,page:pagination.page+1});};
async function openProfile(items){
 if(busy||!online||!items.length||items.length>4)return;lock(true);$('stock-profile').hidden=false;$('stock-profile-title').textContent=items.length===1?items[0].name+' · '+stockKey(items[0]):'Compare '+items.length+' companies';$('stock-profile-status').textContent='Retrieving fundamentals…';$('stock-profile-data').replaceChildren();$('stock-profile-title').focus({preventScroll:true});$('stock-profile').scrollIntoView({block:'start',behavior:'instant'});
 try{const companies=[];for(const item of items){const key=stockKey(item);if(!profiles.has(key)){const result=await fetchResearch({mode:'detail',symbol:item.symbol,exchange:item.exchange});if(!result.rows.length)throw Error('No matching company profile');profiles.set(key,result.rows[0]);}companies.push(profiles.get(key));}
 const table=el('table',undefined,'fund-table'),head=el('thead'),tr=el('tr'),body=el('tbody');for(const value of ['Metric',...companies.map(c=>c.name+' · '+stockKey(c))])tr.append(el('th',value));head.append(tr);table.append(head);
 const add=(label,values)=>{const row=el('tr');row.append(el('th',label),...values.map(v=>el('td',v)));body.append(row);};
 add('Sector',companies.map(c=>c.sector));add('Metrics computed date',companies.map(c=>c.computedAt||'N/A'));add('Last trade date',companies.map(c=>c.tradeDate||'N/A'));add('Provider stale-price flag',companies.map(c=>c.stale===true?'Stale':c.tradeDate?'Not flagged':'Unknown'));
 for(const [key,label] of metricFields)add(label,companies.map(c=>fmt(c[key])));
 table.append(body);const box=el('div',undefined,'fund-scroll');box.append(table);$('stock-profile-data').append(box);$('stock-profile-status').textContent='Source: BharatStock · Provider-calculated ratios, not independent validation. Different sectors and reporting periods may not be comparable.';
 }catch(err){$('stock-profile-status').textContent=err.message;}finally{lock(false);}
}
$('stock-compare').onclick=()=>openProfile([...selected.values()]);$('stock-back').onclick=()=>{$('stock-search').focus({preventScroll:true});$('stock-search-form').scrollIntoView({block:'start',behavior:'instant'});};
let checking=false;
async function checkConnection(){
 if(checking||busy)return;
 checking=true;online=false;$('stock-recheck').disabled=true;$('stock-status').textContent='Checking stock data configuration…';lock(false);
 try{
  const res=await fetch('./api/stocks/status',{cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw Error('Status endpoint returned HTTP '+res.status);
  const d=await res.json();if(typeof d.enabled!=='boolean')throw Error('Unexpected status response');
  online=d.enabled===true;
  if(online)$('stock-status').textContent='Fundamental data connection configured. Search or run a screen to retrieve data.';
  else if(d.checks){const missing=[];if(d.checks.activation!==true)missing.push('ALLOW_STOCK_FUNDAMENTALS must be yes');if(d.checks.apiKeyConfigured!==true)missing.push('BHARATSTOCK_API_KEY secret missing');if(d.checks.usageLimiterConfigured!==true)missing.push('BETA_DB binding missing');$('stock-status').textContent='Online search unavailable: '+(missing.join('; ')||'configuration incomplete')+'. Check Production settings and redeploy.';}
  else $('stock-status').textContent='Online search unavailable. This API version does not expose configuration details. Redeploy the latest version.';
 }catch(err){$('stock-status').textContent='Stock API connection check failed: '+err.message+'. Retry or check the Production deployment.';}
 finally{checking=false;$('stock-recheck').disabled=false;lock(false);}
}
$('stock-recheck').onclick=checkConnection;checkConnection();
let importBusy=false;
$('stock-import').onclick=async()=>{
 if(importBusy)return;const files=[...$('stock-files').files];if(!files.length||files.length>30||files.reduce((s,f)=>s+f.size,0)>20*1024*1024){$('stock-local-status').textContent='Select 1–30 CSV files, up to 20 MB total.';return;}
 importBusy=true;$('stock-import').disabled=true;$('stock-clear').disabled=true;$('stock-local-status').textContent='Reading CSV files locally…';
 try{const all=[];for(const f of files){const records=parsePrices(await f.text());if(all.length+records.length>150000)throw Error('Limit: 150,000 valid observations per import');all.push(...records);}
 const next=groupPrices(all);if(!next.length)throw Error('No non-conflicting observations');groups=next;
 const dates=[...new Set(groups.flatMap(g=>g.history.map(r=>r.date)))].sort().reverse();$('stock-local-date').replaceChildren();for(const date of dates){const o=el('option',date);o.value=date;$('stock-local-date').append(o);}
 $('stock-local-results').hidden=false;$('stock-local-detail').hidden=true;localPage=0;$('stock-local-status').textContent=groups.length+' symbol/exchange series · '+dates.length+' imported dates · '+groups.reduce((s,g)=>s+g.history.length,0)+' observations. Conflicting same-day closes are excluded.';renderLocal();
 }catch(err){$('stock-local-status').textContent=err.message+(groups.length?' · Previous import preserved.':'');}finally{importBusy=false;$('stock-import').disabled=false;$('stock-clear').disabled=false;}
};
$('stock-clear').onclick=()=>{groups=[];localPage=0;$('stock-files').value='';$('stock-local-results').hidden=true;$('stock-local-detail').hidden=true;$('stock-local-rows').replaceChildren();$('stock-local-chart').replaceChildren();$('stock-local-metrics').textContent='';$('stock-local-status').textContent='Imported data cleared.';};
function renderLocal(){
 const date=$('stock-local-date').value,q=$('stock-local-search').value.trim().toLowerCase(),min=number($('stock-local-min').value),vol=number($('stock-local-volume').value);
 const matches=groups.map(g=>({g,row:g.history.find(r=>r.date===date)})).filter(({row})=>row&&(row.symbol+' '+row.name+' '+row.exchange).toLowerCase().includes(q)&&(min===null||row.close>=min)&&(vol===null||row.volume!==null&&row.volume>=vol)).sort((a,b)=>a.g.key.localeCompare(b.g.key));
 localPage=Math.max(0,Math.min(localPage,Math.ceil(matches.length/25)-1));const body=$('stock-local-rows');body.replaceChildren();
 for(const {g,row} of matches.slice(localPage*25,(localPage+1)*25)){const tr=el('tr'),name=el('td');name.append(button(row.symbol+' · '+row.exchange+' ↗',()=>localProfile(g,date),false,'fund-name-link'),el('small',row.name));tr.append(name,el('td',fmt(row.close)),el('td',fmt(row.volume)),el('td',fmt(row.prev===null?null:(row.close/row.prev-1)*100)),el('td',row.date));body.append(tr);}
 if(!matches.length){const tr=el('tr'),td=el('td','No observations match this date and filters.');td.colSpan=5;tr.append(td);body.append(tr);}
 $('stock-local-page').textContent=matches.length?localPage*25+1+'–'+Math.min(matches.length,(localPage+1)*25)+' of '+matches.length:'0 observations';$('stock-local-prev').disabled=localPage===0;$('stock-local-next').disabled=(localPage+1)*25>=matches.length;
}
for(const id of ['stock-local-search','stock-local-date','stock-local-min','stock-local-volume'])$(id).addEventListener(id==='stock-local-search'?'input':'change',()=>{localPage=0;$('stock-local-detail').hidden=true;renderLocal();});
$('stock-local-prev').onclick=()=>{localPage--;renderLocal();};$('stock-local-next').onclick=()=>{localPage++;renderLocal();};
const NS='http://www.w3.org/2000/svg';function svg(tag,attrs,text){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;}
function localProfile(g,date){
 const hist=g.history.filter(r=>r.date<=date),s=priceStats(hist);if(!s)return;
 $('stock-local-detail').hidden=false;$('stock-local-title').textContent=g.key+' — imported price history';$('stock-local-metrics').textContent='As of '+s.date+' · Close ₹'+fmt(s.close)+' · Observations '+s.observations+' · SMA20 ₹'+fmt(s.sma20)+' · SMA50 ₹'+fmt(s.sma50)+' · SMA200 ₹'+fmt(s.sma200)+(s.identityConflict?' · Multiple ISINs: chart and moving averages withheld.':'');
 const box=$('stock-local-chart');box.replaceChildren();if(hist.length<2||s.identityConflict)box.append(el('p','Chart unavailable: insufficient or inconsistent instrument history.','small'));
 else{let min=Infinity,max=-Infinity;for(const r of hist){min=Math.min(min,r.close);max=Math.max(max,r.close);}if(min===max){min-=1;max+=1;}const pad=(max-min)*.06;min-=pad;max+=pad;const first=Date.parse(hist[0].date),last=Date.parse(hist.at(-1).date),x=d=>60+(Date.parse(d)-first)/(last-first)*680,y=v=>15+(max-v)/(max-min)*240;
 const root=svg('svg',{viewBox:'0 0 760 290',class:'fund-chart-svg',role:'img','aria-label':'Imported unadjusted close observations for '+g.key});for(let i=0;i<=4;i++){const v=min+(max-min)*i/4,yy=y(v);root.append(svg('line',{x1:60,x2:740,y1:yy,y2:yy,stroke:'#314a6b'}),svg('text',{x:54,y:yy+4,'text-anchor':'end',fill:'#a7b9d1','font-size':11},v.toFixed(2)));}
 const step=Math.max(1,Math.ceil(hist.length/1500));root.append(svg('polyline',{points:hist.filter((_,i)=>i%step===0||i===hist.length-1).map(r=>x(r.date).toFixed(2)+','+y(r.close).toFixed(2)).join(' '),fill:'none',stroke:'#69d6ff','stroke-width':2}),svg('text',{x:60,y:279,fill:'#a7b9d1','font-size':11},hist[0].date),svg('text',{x:740,y:279,fill:'#a7b9d1','font-size':11,'text-anchor':'end'},hist.at(-1).date));box.append(root);}
 $('stock-local-title').focus({preventScroll:true});$('stock-local-detail').scrollIntoView({block:'start',behavior:'instant'});
}
