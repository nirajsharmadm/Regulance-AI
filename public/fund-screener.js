import {filterCatalog,compareHistories,navReturn,periodBounds,DAY,HISTORY_BASE} from './fund-data.js';
const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const api='./api/funds/', selected=new Map(), cache=new Map(), PAGE=25;
let catalog=[],matches=[],page=0,busy=false,analysis=null;
async function load(path){const res=await fetch(api+path,{signal:AbortSignal.timeout(30000)});const data=await res.json();if(!res.ok)throw Error(data.error||'Data request failed');return data;}
function options(id,values,label){const select=$(id);select.replaceChildren();const first=el('option',label);first.value='';select.append(first);for(const v of values){const o=el('option',v);o.value=v;select.append(o);}}
function invalidate(){analysis=null;$('fund-analysis').hidden=true;$('fund-metrics').replaceChildren();$('fund-chart').replaceChildren();$('fund-chart-controls').hidden=true;}
function lock(on){busy=on;for(const id of ['fund-load','fund-query','fund-amc','fund-category','fund-plan','fund-option','fund-recent','fund-period'])$(id).disabled=on;render();}
function filters(){return {query:$('fund-query').value,amc:$('fund-amc').value,category:$('fund-category').value,plan:$('fund-plan').value,option:$('fund-option').value,recent:$('fund-recent').checked};}
function refresh(){matches=filterCatalog(catalog,filters());page=0;render();}
function toggle(row,on){if(busy)return;if(on&&selected.size>=4)return;if(on)selected.set(row.code,row);else selected.delete(row.code);invalidate();render();}
function render(){
 const body=$('fund-rows');body.replaceChildren();
 page=Math.max(0,Math.min(page,Math.ceil(matches.length/PAGE)-1));
 for(const row of matches.slice(page*PAGE,(page+1)*PAGE)){
  const tr=el('tr'),check=el('input');check.type='checkbox';check.checked=selected.has(row.code);check.disabled=busy||!check.checked&&selected.size>=4;check.setAttribute('aria-label','Select '+row.name+' '+row.plan+' '+row.option+' '+row.code);check.onchange=()=>toggle(row,check.checked);
  const a=el('td');a.append(check);const name=el('td');name.append(el('strong',row.name),el('small',row.amc+' · '+row.code));
  tr.append(a,name,el('td',row.category),el('td',row.plan+' / '+(row.optionRaw||row.option)),el('td',row.nav.toLocaleString('en-IN',{maximumFractionDigits:6})),el('td',row.date));body.append(tr);
 }
 if(!matches.length){const tr=el('tr'),td=el('td','No matching schemes. Adjust your filters.');td.colSpan=6;tr.append(td);body.append(tr);}
 $('fund-page').textContent=matches.length?((page*PAGE+1)+'–'+Math.min(matches.length,(page+1)*PAGE)+' of '+matches.length.toLocaleString('en-IN')):'0 schemes';
 $('fund-prev').disabled=busy||page===0;$('fund-next').disabled=busy||(page+1)*PAGE>=matches.length;
 $('fund-count').textContent=selected.size+' / 4 selected';$('fund-selected').replaceChildren();
 for(const row of selected.values()){const b=el('button',row.name+' · '+row.plan+' · '+row.code+' ×','secondary-action');b.type='button';b.disabled=busy;b.onclick=()=>toggle(row,false);$('fund-selected').append(b);}
 $('fund-analyse').disabled=busy||selected.size===0;
}
$('fund-load').onclick=async()=>{
 if(busy)return;lock(true);$('fund-status').textContent='Retrieving AMFI NAV catalog…';
 try{const result=await load('catalog');if(!Array.isArray(result.rows)||!result.rows.length)throw Error('Empty catalog');catalog=result.rows;selected.clear();cache.clear();invalidate();
 options('fund-amc',[...new Set(catalog.map(r=>r.amc))].sort(),'All AMCs');
 options('fund-category',[...new Set(catalog.map(r=>r.category))].sort(),'All categories');
 $('fund-controls').hidden=false;$('fund-load').textContent='Refresh catalog';
 const latest=catalog.reduce((a,b)=>b.date>a?b.date:a,'');const stale=(Date.now()-Date.parse(latest))/DAY>7;
 $('fund-status').textContent=catalog.length.toLocaleString('en-IN')+' NAV records · newest published date '+latest+' · retrieved '+new Date(result.retrievedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST'+(stale?' · Warning: catalog may be stale.':'');
 refresh();
 }catch(err){$('fund-status').textContent='Catalog unavailable: '+err.message+(catalog.length?' · Previously loaded records remain visible.':'');}finally{lock(false);}
};
for(const id of ['fund-query','fund-amc','fund-category','fund-plan','fund-option','fund-recent'])$(id).addEventListener(id==='fund-query'?'input':'change',()=>{if(!busy)refresh();});
$('fund-prev').onclick=()=>{page--;render();};$('fund-next').onclick=()=>{page++;render();};
function cell(tr,text,head=false){tr.append(el(head?'th':'td',text));}
function metricTable(rows,hist,comparison){
 const box=el('div',undefined,'fund-scroll'),table=el('table',undefined,'fund-table'),thead=el('thead'),head=el('tr');
 for(const label of ['Metric / actual period',...rows.map(r=>r.name+' · '+r.plan+' · '+r.option+' · '+r.code)])cell(head,label,true);thead.append(head);table.append(thead);
 const body=el('tbody');function add(label,values){const tr=el('tr');cell(tr,label,true);for(const value of values)cell(tr,value);body.append(tr);}
 add('Category',rows.map(r=>r.category));add('AMFI published NAV',rows.map(r=>'₹'+r.nav+' · '+r.date));add('History latest NAV',hist.map(h=>'₹'+h.data.at(-1).nav+' · '+h.data.at(-1).date));
 add('First history observation',hist.map(h=>h.data[0].date));
 for(const period of comparison.periods){const bounds=period.bounds;add(period.label+(period.annualized?' CAGR':' absolute')+(bounds?' · '+bounds.start+' to '+bounds.end:' · history unavailable'),rows.map((r,i)=>{if(r.option!=='Growth')return 'N/A — non-Growth';const value=navReturn(hist[i].data,bounds,period.annualized);return value===null?'N/A':value.toFixed(2)+'%';}));}
 table.append(body);box.append(table);return box;
}
const NS='http://www.w3.org/2000/svg';
function svg(tag,attrs={},text){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;}
const colors=['#69d6ff','#ff9b48','#a3e6ad','#c2a4ff'];
function chart(){
 $('fund-chart').replaceChildren();if(!analysis)return;
 const {rows,hist,comparison}=analysis;
 if(rows.some(r=>r.option!=='Growth')){$('fund-chart').append(el('p','Normalized chart available only when all selected options are Growth. IDCW NAV movements exclude cash distributions.','small'));return;}
 const bounds=periodBounds(comparison.dates,comparison.end,Number($('fund-period').value));
 if(!bounds){$('fund-chart').append(el('p','Insufficient common history for this window. Choose a shorter period.','small'));return;}
 const dates=comparison.dates.filter(d=>d>=bounds.start&&d<=bounds.end),series=hist.map(h=>{const map=new Map(h.data.map(d=>[d.date,d.nav])),base=map.get(bounds.start);return dates.map(d=>({date:d,v:100*map.get(d)/base}));});
 const all=series.flatMap(s=>s.map(x=>x.v));let min=Math.min(...all),max=Math.max(...all);if(max===min){min-=1;max+=1;}const pad=(max-min)*.06;min-=pad;max+=pad;
 const W=760,H=300,L=56,R=16,T=18,B=40;const x=d=>L+(Date.parse(d)-Date.parse(bounds.start))/(bounds.days*DAY)*(W-L-R),y=v=>T+(max-v)/(max-min)*(H-T-B);
 const root=svg('svg',{viewBox:'0 0 760 300',class:'fund-chart-svg',role:'img','aria-label':'Growth option normalized NAV chart, base 100, '+bounds.start+' to '+bounds.end});
 for(let i=0;i<=4;i++){const value=min+(max-min)*i/4,yy=y(value);root.append(svg('line',{x1:L,x2:W-R,y1:yy,y2:yy,stroke:'#314a6b','stroke-width':1}),svg('text',{x:L-8,y:yy+4,'text-anchor':'end',fill:'#a7b9d1','font-size':11},value.toFixed(1)));}
 for(const [idx,s] of series.entries()){const step=Math.max(1,Math.ceil(s.length/1500)),points=s.filter((_,i)=>i%step===0||i===s.length-1).map(p=>x(p.date).toFixed(2)+','+y(p.v).toFixed(2)).join(' ');root.append(svg('polyline',{points,fill:'none',stroke:colors[idx],'stroke-width':2,'stroke-linejoin':'round'}));}
 root.append(svg('text',{x:L,y:H-12,fill:'#a7b9d1','font-size':12},bounds.start),svg('text',{x:W-R,y:H-12,fill:'#a7b9d1','font-size':12,'text-anchor':'end'},bounds.end));
 $('fund-chart').append(el('p','Normalized NAV · 100 at '+bounds.start+' · common observations only','small'),root);
 const legend=el('div',undefined,'fund-legend');rows.forEach((r,i)=>{const label=el('span','● '+r.name+' · '+r.plan+' · '+r.code);label.style.color=colors[i];legend.append(label);});$('fund-chart').append(legend);
}
$('fund-period').onchange=chart;
$('fund-analyse').onclick=async()=>{
 if(busy||!selected.size)return;const rows=[...selected.values()];invalidate();lock(true);$('fund-analysis').hidden=false;$('fund-analysis-status').textContent='Loading selected scheme histories…';$('fund-method').textContent='';
 try{
  const hist=[];for(const row of rows){if(!cache.has(row.code))cache.set(row.code,await load('history/'+row.code));const h=cache.get(row.code);if(h.code!==row.code||!Array.isArray(h.data)||!h.data.length)throw Error('Invalid scheme history');hist.push(h);}
  const comparison=compareHistories(hist);analysis={rows,hist,comparison};
  $('fund-analysis-status').textContent=comparison.end?'Shared comparison end date: '+comparison.end:'No common historical NAV date; returns unavailable.';
  $('fund-metrics').append(metricTable(rows,hist,comparison));
  const links=el('div',undefined,'fund-legend');for(const row of rows){const link=el('a','History source '+row.code+' ↗');link.href=HISTORY_BASE+row.code;link.target='_blank';link.rel='noopener noreferrer';links.append(link);}$('fund-metrics').append(links);
  const warnings=[];if(rows.some(r=>r.category!==rows[0].category))warnings.push('Different categories: risk profiles may not be comparable.');if(rows.some((r,i)=>r.date!==hist[i].data.at(-1).date))warnings.push('AMFI and history dates differ; metrics use historical data only.');if(rows.some((r,i)=>r.date===hist[i].data.at(-1).date&&Math.abs(r.nav-hist[i].data.at(-1).nav)>Math.max(.0001,r.nav*.00001)))warnings.push('Same-date NAV discrepancy: verify source values before relying on results.');if(comparison.end&&(Date.now()-Date.parse(comparison.end))/DAY>7)warnings.push('Historical comparison end date may be stale.');
  $('fund-method').textContent=warnings.join(' ')+' Returns up to one year are absolute NAV changes; longer periods are annualized using actual elapsed days / 365.25. Start uses a shared observation on or within seven days before the target date; missing periods remain N/A. Growth-option NAV only. No benchmark, tax or transaction-cost adjustment.';
  $('fund-chart-controls').hidden=false;chart();
 }catch(err){$('fund-analysis-status').textContent='Analysis unavailable: '+err.message;$('fund-metrics').replaceChildren();$('fund-chart-controls').hidden=true;}finally{lock(false);}
};
