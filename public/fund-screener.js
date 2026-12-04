import {HANDOFF_KEY,createHandoff} from './scheme-handoff.js';
import {processingView} from './processing-view.js?v=aegis3';
import {riskStats,rollingStats,sipSimulation,customBounds,toCsv} from './fund-analytics.js';
import {filterCatalog,compareHistories,navReturn,periodBounds,DAY,HISTORY_BASE,matchingGrowth} from './fund-data.js?v=2.4';
const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const api='./api/funds/', selected=new Map(), cache=new Map(), PAGE=25;
let catalog=[],matches=[],page=0,busy=false,analysis=null;
async function load(path){const res=await fetch(api+path,{signal:AbortSignal.timeout(30000)});const data=await res.json();if(!res.ok)throw Error(data.error||'Data request failed');return data;}
function options(id,values,label){const select=$(id);select.replaceChildren();const first=el('option',label);first.value='';select.append(first);for(const v of values){const o=el('option',v);o.value=v;select.append(o);}}
function invalidate(){analysis=null;$('fund-summary').replaceChildren();$('fund-summary').hidden=true;$('fund-option-notice').hidden=true;$('fund-option-notice').replaceChildren();$('fund-export-actions').hidden=true;$('fund-advanced').hidden=true;$('fund-advanced-metrics').replaceChildren();$('fund-analysis').hidden=true;$('fund-metrics').replaceChildren();$('fund-chart').replaceChildren();$('fund-chart-controls').hidden=true;}
function lock(on){busy=on;for(const id of ['fund-load','fund-query','fund-amc','fund-category','fund-plan','fund-option','fund-recent','fund-period'])$(id).disabled=on;render();}
function filters(){return {query:$('fund-query').value,amc:$('fund-amc').value,category:$('fund-category').value,plan:$('fund-plan').value,option:$('fund-option').value,recent:$('fund-recent').checked};}
function refresh(){matches=filterCatalog(catalog,filters());page=0;render();}
function toggle(row,on){if(busy)return;if(on&&selected.size>=4)return;if(on)selected.set(row.code,row);else selected.delete(row.code);invalidate();render();}
function render(){
 const body=$('fund-rows');body.replaceChildren();
 page=Math.max(0,Math.min(page,Math.ceil(matches.length/PAGE)-1));
 for(const row of matches.slice(page*PAGE,(page+1)*PAGE)){
  const tr=el('tr'),check=el('input');check.type='checkbox';check.checked=selected.has(row.code);check.disabled=busy||!check.checked&&selected.size>=4;check.setAttribute('aria-label','Select '+row.name+' '+row.plan+' '+row.option+' '+row.code);check.onchange=()=>toggle(row,check.checked);
  const a=el('td');a.append(check);const name=el('td'),link=el('button',row.name+' ↗','fund-name-link');link.type='button';link.disabled=busy;link.setAttribute('aria-label','Open analysis for '+row.name+' '+row.plan+' '+row.option+' '+row.code);link.onclick=()=>analyse([row]);name.append(link,el('small',row.amc+' · '+row.code));
  tr.append(a,name,el('td',row.category),el('td',row.plan+' / '+(row.optionRaw||row.option)),el('td',row.nav.toLocaleString('en-IN',{maximumFractionDigits:6})),el('td',row.date));body.append(tr);
 }
 if(!matches.length){const tr=el('tr'),td=el('td','No matching schemes. Adjust your filters.');td.colSpan=6;tr.append(td);body.append(tr);}
 $('fund-page').textContent=matches.length?((page*PAGE+1)+'–'+Math.min(matches.length,(page+1)*PAGE)+' of '+matches.length.toLocaleString('en-IN')):'0 schemes';
 $('fund-prev').disabled=busy||page===0;$('fund-next').disabled=busy||(page+1)*PAGE>=matches.length;
 $('fund-count').textContent=selected.size+' / 4 selected';$('fund-selected').replaceChildren();
 for(const row of selected.values()){const b=el('button',row.name+' · '+row.plan+' · '+row.code+' ×','secondary-action');b.type='button';b.disabled=busy;b.onclick=()=>toggle(row,false);$('fund-selected').append(b);}
 $('fund-analyse').disabled=busy||selected.size===0;
}
async function loadCatalog(){
 if(busy)return;lock(true);$('fund-status').textContent='Retrieving AMFI NAV catalog…';
 const initial=!catalog.length;$('fund-load').hidden=initial;
 if(initial){const view=processingView('Loading scheme data…','Retrieving the published AMFI NAV catalog.');view.querySelector('.processing-kicker').textContent='REGULANCE / MARKET DATA';$('fund-loading').replaceChildren(view);$('fund-loading').hidden=false;}
 try{const result=await load('catalog');if(!Array.isArray(result.rows)||!result.rows.length)throw Error('Empty catalog');catalog=result.rows;selected.clear();cache.clear();invalidate();
 options('fund-amc',[...new Set(catalog.map(r=>r.amc))].sort(),'All AMCs');
 options('fund-category',[...new Set(catalog.map(r=>r.category))].sort(),'All categories');
 $('fund-controls').hidden=false;$('fund-load').textContent='Refresh catalog';
 const latest=catalog.reduce((a,b)=>b.date>a?b.date:a,'');const stale=(Date.now()-Date.parse(latest))/DAY>7;
 $('fund-status').textContent=catalog.length.toLocaleString('en-IN')+' NAV records · newest published date '+latest+' · retrieved '+new Date(result.retrievedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST'+(stale?' · Warning: catalog may be stale.':'');
 refresh();
 }catch(err){$('fund-status').textContent='Catalog unavailable: '+err.message+(catalog.length?' · Previously loaded records remain visible.':'');$('fund-load').textContent=catalog.length?'Refresh catalog':'Retry loading';}finally{$('fund-loading').hidden=true;$('fund-loading').replaceChildren();$('fund-load').hidden=false;lock(false);}
}
$('fund-load').onclick=loadCatalog;
for(const id of ['fund-query','fund-amc','fund-category','fund-plan','fund-option','fund-recent'])$(id).addEventListener(id==='fund-query'?'input':'change',()=>{if(!busy)refresh();});
$('fund-prev').onclick=()=>{page--;render();};$('fund-next').onclick=()=>{page++;render();};
function cell(tr,text,head=false){tr.append(el(head?'th':'td',text));}

function renderSummary(rows,hist,comparison){
 const target=$('fund-summary');target.replaceChildren();target.hidden=rows.length!==1;
 if(rows.length!==1)return;
 const row=rows[0],history=hist[0],latest=history.data.at(-1),period=comparison.periods.find(p=>p.label==='3Y'),value=row.option==='Growth'&&period?.bounds?navReturn(history.data,period.bounds,true):null;
 const cards=[['AMFI published NAV','₹'+row.nav,row.date],['Historical NAV','₹'+latest.nav,latest.date],['3-year historical CAGR',value===null?'N/A':value.toFixed(2)+'%',row.option!=='Growth'?'Growth option required':period?.bounds?period.bounds.start+' to '+period.bounds.end:'Insufficient historical observations']];
 for(const [label,value,date] of cards){const item=el('div',undefined,'fund-summary-item');item.append(el('span',label),el('strong',value),el('small',date));target.append(item);}
}
function metricTable(rows,hist,comparison){
 const box=el('div',undefined,'fund-scroll'),table=el('table',undefined,'fund-table'),thead=el('thead'),head=el('tr');
 for(const label of ['Metric / actual period',...rows.map(r=>r.name+' · '+r.plan+' · '+r.option+' · '+r.code)])cell(head,label,true);thead.append(head);table.append(thead);
 const body=el('tbody');function add(label,values){const tr=el('tr');cell(tr,label,true);for(const value of values)cell(tr,value);body.append(tr);}
 add('Category',rows.map(r=>r.category));add('AMFI published NAV',rows.map(r=>'₹'+r.nav+' · '+r.date));add('History latest NAV',hist.map(h=>'₹'+h.data.at(-1).nav+' · '+h.data.at(-1).date));
 add('First history observation',hist.map(h=>h.data[0].date));add('Available NAV observations',hist.map(h=>String(h.data.length)));
 if(rows.some(r=>r.option==='Growth'))for(const period of comparison.periods){const bounds=period.bounds;add(period.label+(period.annualized?' CAGR':' absolute')+(bounds?' · '+bounds.start+' to '+bounds.end:' · history unavailable'),rows.map((r,i)=>{if(r.option!=='Growth')return 'Unavailable — option not Growth';const value=navReturn(hist[i].data,bounds,period.annualized);return value===null?'N/A':value.toFixed(2)+'%';}));}
 table.append(body);box.append(table);return box;
}
const NS='http://www.w3.org/2000/svg';
function svg(tag,attrs={},text){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;}
const colors=['#0d5b35','#b94b0c','#3c65a3','#8255a0'];
function chart(){
 $('fund-chart').replaceChildren();if(!analysis)return;
 const {rows,hist,comparison}=analysis;
 const raw=rows.some(r=>r.option!=='Growth');
 const bounds=periodBounds(comparison.dates,comparison.end,Number($('fund-period').value));
 if(!bounds){$('fund-chart').append(el('p','Insufficient common history for this window. Choose a shorter period.','small'));return;}
 const dates=comparison.dates.filter(d=>d>=bounds.start&&d<=bounds.end),series=hist.map(h=>{const map=new Map(h.data.map(d=>[d.date,d.nav])),base=map.get(bounds.start);return dates.map(d=>({date:d,v:raw?map.get(d):100*map.get(d)/base}));});
 const all=series.flatMap(s=>s.map(x=>x.v));let min=Math.min(...all),max=Math.max(...all);if(max===min){min-=1;max+=1;}const pad=(max-min)*.06;min-=pad;max+=pad;
 const W=760,H=300,L=56,R=16,T=18,B=40;const x=d=>L+(Date.parse(d)-Date.parse(bounds.start))/(bounds.days*DAY)*(W-L-R),y=v=>T+(max-v)/(max-min)*(H-T-B);
 const root=svg('svg',{viewBox:'0 0 760 300',class:'fund-chart-svg',role:'img','aria-label':(raw?'Raw NAV in rupees, distributions excluded, ':'Growth option normalized NAV, base 100, ')+bounds.start+' to '+bounds.end});
 for(let i=0;i<=4;i++){const value=min+(max-min)*i/4,yy=y(value);root.append(svg('line',{x1:L,x2:W-R,y1:yy,y2:yy,stroke:'#d8e4d9','stroke-width':1}),svg('text',{x:L-8,y:yy+4,'text-anchor':'end',fill:'#53645a','font-size':11},value.toFixed(1)));}
 for(const [idx,s] of series.entries()){const step=Math.max(1,Math.ceil(s.length/1500)),points=s.filter((_,i)=>i%step===0||i===s.length-1).map(p=>x(p.date).toFixed(2)+','+y(p.v).toFixed(2)).join(' ');root.append(svg('polyline',{points,fill:'none',stroke:colors[idx],'stroke-width':2,'stroke-linejoin':'round'}));}
 root.append(svg('text',{x:L,y:H-12,fill:'#53645a','font-size':12},bounds.start),svg('text',{x:W-R,y:H-12,fill:'#53645a','font-size':12,'text-anchor':'end'},bounds.end));
 $('fund-chart').append(el('p',(raw?'Raw NAV (₹ per unit) · distributions excluded · not a total-return comparison · ':'Normalized NAV · 100 at '+bounds.start+' · ')+'common observations only','small'),root);
 const legend=el('div',undefined,'fund-legend');rows.forEach((r,i)=>{const label=el('span','● '+r.name+' · '+r.plan+' · '+r.code);label.style.color=colors[i];legend.append(label);});$('fund-chart').append(legend);
}
$('fund-period').onchange=chart;
async function analyse(rows){
 if(busy||!Array.isArray(rows)||!rows.length||rows.length>4)return;invalidate();lock(true);$('fund-analysis').hidden=false;$('fund-analysis-title').textContent=rows.length===1?rows[0].name+' — '+rows[0].plan+' / '+rows[0].option:'Compare '+rows.length+' selected schemes';$('fund-analysis-status').textContent='Loading scheme histories…';$('fund-method').textContent='';$('fund-analysis-title').focus({preventScroll:true});$('fund-analysis').scrollIntoView({block:'start',behavior:'instant'});
 try{
  const hist=[];for(const row of rows){if(!cache.has(row.code))cache.set(row.code,await load('history/'+row.code));const h=cache.get(row.code);if(h.code!==row.code||!Array.isArray(h.data)||!h.data.length)throw Error('Invalid scheme history');hist.push(h);}
  const comparison=compareHistories(hist);analysis={rows,hist,comparison};
  $('fund-analysis-status').textContent=comparison.end?'Shared comparison end date: '+comparison.end:'No common historical NAV date; returns unavailable.';
  renderSummary(rows,hist,comparison);$('fund-metrics').append(metricTable(rows,hist,comparison));
  const links=el('div',undefined,'fund-legend');for(const row of rows){const link=el('a','History source '+row.code+' ↗');link.href=HISTORY_BASE+row.code;link.target='_blank';link.rel='noopener noreferrer';links.append(link);}$('fund-metrics').append(links);
  const warnings=[];if(rows.some(r=>r.category!==rows[0].category))warnings.push('Different categories: risk profiles may not be comparable.');if(rows.some((r,i)=>r.date!==hist[i].data.at(-1).date))warnings.push('AMFI and history dates differ; metrics use historical data only.');if(rows.some((r,i)=>r.date===hist[i].data.at(-1).date&&Math.abs(r.nav-hist[i].data.at(-1).nav)>Math.max(.0001,r.nav*.00001)))warnings.push('Same-date NAV discrepancy: verify source values before relying on results.');if(comparison.end&&(Date.now()-Date.parse(comparison.end))/DAY>7)warnings.push('Historical comparison end date may be stale.');
  $('fund-method').textContent=warnings.join(' ')+' Returns up to one year are absolute NAV changes; longer periods are annualized using actual elapsed days / 365.25. Start uses a shared observation on or within seven days before the target date; missing periods remain N/A. Growth-option NAV only. No benchmark, tax or transaction-cost adjustment.';
  $('fund-chart-controls').hidden=false;chart();showOptionNotice(rows);if(rows.some(r=>r.option==='Growth'))initAdvanced();$('fund-export-actions').hidden=false;$('fund-create-content').hidden=rows.length!==1;$('fund-handoff-status').textContent=rows.length!==1?'Open a single scheme to create source notes.':'';
 }catch(err){$('fund-summary').hidden=true;$('fund-summary').replaceChildren();$('fund-analysis-status').textContent='Analysis unavailable: '+err.message;$('fund-metrics').replaceChildren();$('fund-chart-controls').hidden=true;$('fund-advanced').hidden=true;$('fund-option-notice').hidden=true;$('fund-export-actions').hidden=true;analysis=null;}finally{lock(false);}
}
$('fund-analyse').onclick=()=>analyse([...selected.values()]);
$('fund-back').onclick=()=>{$('fund-query').focus({preventScroll:true});$('fund-controls').scrollIntoView({block:'start',behavior:'instant'});};

function showOptionNotice(rows){
 const box=$('fund-option-notice');box.replaceChildren();const unsupported=rows.filter(r=>r.option!=='Growth');box.hidden=!unsupported.length;if(!unsupported.length)return;
 box.append(el('h3','NAV data available — return analytics limited'),el('p','IDCW distributions are not included in the current history feed. Raw NAV is shown separately; total returns, risk and SIP XIRR are withheld for non-Growth options.','small'));
 for(const row of unsupported){const match=matchingGrowth(row,catalog);if(match){const b=el('button','Open '+match.name+' · '+match.plan+' Growth ('+match.code+') →','secondary-action');b.type='button';b.onclick=()=>analyse([match]);box.append(b);}else box.append(el('p','No unique matching Growth option found for '+row.name+' · '+row.plan+'. Choose Growth in the option filter to browse available schemes.','small'));}
}
function percent(value){return typeof value==='number'&&Number.isFinite(value)?value.toFixed(2)+'%':'N/A';}
function money(value){return typeof value==='number'&&Number.isFinite(value)?'₹'+value.toLocaleString('en-IN',{maximumFractionDigits:2,minimumFractionDigits:2}):'N/A';}
function advanced(){
 const target=$('fund-advanced-metrics');target.replaceChildren();if(!analysis)return;
 const {rows,hist,comparison}=analysis,dates=comparison.dates,end=comparison.end;
 const riskMonths=Number($('fund-risk-window').value),hold=Number($('fund-rolling-window').value),sipMonths=Number($('fund-sip-window').value),amount=Number($('fund-sip-amount').value);
 const start=$('fund-custom-start').value,finish=$('fund-custom-end').value;
 const custom=customBounds(dates,start,finish),riskWindow=periodBounds(dates,end,riskMonths);
 const risk=hist.map((h,i)=>rows[i].option==='Growth'?riskStats(h.data,dates,riskWindow):null);
 const rolling=hist.map((h,i)=>rows[i].option==='Growth'?rollingStats(h.data,dates,end,hold):null);
 const sip=hist.map((h,i)=>rows[i].option==='Growth'?sipSimulation(h.data,dates,end,sipMonths,amount):null);
 const box=el('div',undefined,'fund-scroll'),table=el('table',undefined,'fund-table'),head=el('tr'),thead=el('thead'),body=el('tbody');
 for(const label of ['Metric / historical method',...rows.map(r=>r.name+' · '+r.plan+' · '+r.option+' · '+r.code)])cell(head,label,true);thead.append(head);table.append(thead);
 function group(label){const tr=el('tr'),td=el('th',label);td.colSpan=rows.length+1;td.className='fund-metric-group';tr.append(td);body.append(tr);}
 function add(label,values){const tr=el('tr');cell(tr,label,true);values.forEach((v,i)=>cell(tr,rows[i].option!=='Growth'?'Unavailable — option not Growth':v));body.append(tr);}
 group('Risk · '+(riskWindow?riskWindow.start+' to '+riskWindow.end:'insufficient shared history'));
 add('Maximum observed drawdown',risk.map(r=>percent(r?.drawdown)));
 add('Annualized monthly volatility',risk.map(r=>percent(r?.volatility)));
 add('Monthly return observations',risk.map(r=>r?String(r.monthlyCount):'N/A'));
 add('NAV observations',risk.map(r=>r?String(r.observations):'N/A'));
 group('Rolling CAGR · '+hold/12+'Y holding period · monthly sampled endings');
 add('Sample count (maximum 60)',rolling.map(r=>r?String(r.count):'N/A'));
 add('First / last sampled end',rolling.map(r=>r?r.first+' to '+r.last:'N/A'));
 add('Average CAGR',rolling.map(r=>percent(r?.average)));
 add('Median CAGR',rolling.map(r=>percent(r?.median)));
 add('Minimum CAGR',rolling.map(r=>percent(r?.min)));
 add('Maximum CAGR',rolling.map(r=>percent(r?.max)));
 add('Positive observations (%)',rolling.map(r=>percent(r?.positive)));
 group('Historical monthly SIP · '+sipMonths/12+'Y · '+money(amount));
 add('First payment / valuation date',sip.map(r=>r?r.first+' to '+r.end:'N/A'));
 add('Number of instalments',sip.map(r=>r?String(r.count):'N/A'));
 add('Total invested',sip.map(r=>money(r?.invested)));
 add('Historical terminal value',sip.map(r=>money(r?.final)));
 add('Historical gain / loss',sip.map(r=>money(r?.gain)));
 add('SIP XIRR',sip.map(r=>percent(r?.xirr)));
 group('Custom period · '+(custom?custom.start+' to '+custom.end:'no valid shared period'));
 add('Absolute NAV change',hist.map(h=>percent(navReturn(h.data,custom,false))));
 add('CAGR (at least 365 days)',hist.map(h=>percent(custom&&custom.days>=365?navReturn(h.data,custom,true):null)));
 table.append(body);box.append(table);target.append(box);
 $('fund-advanced-status').textContent=(!end?'No common NAV date. ': '')+(!Number.isFinite(amount)||amount<1||amount>10000000?'Enter a monthly SIP between ₹1 and ₹1 crore. ':'')+(!custom?'Custom period unavailable; choose dates within the shared history. ':'')+'N/A means missing history or an unsupported option; never a zero return.';
}
function initAdvanced(){
 const {comparison}=analysis;const end=comparison.end;
 $('fund-advanced').hidden=false;
 $('fund-custom-start').value=end?(periodBounds(comparison.dates,end,12)?.start||comparison.dates[0]):'';
 $('fund-custom-end').value=end||'';
 for(const id of ['fund-custom-start','fund-custom-end']){const n=$(id);n.min=comparison.dates[0]||'';n.max=end||'';}
 advanced();
}
for(const id of ['fund-risk-window','fund-rolling-window','fund-sip-window','fund-sip-amount','fund-custom-start','fund-custom-end'])$(id).addEventListener('change',advanced);
function reportRows(){
 const {rows}=analysis;
 const result=[['Regulance AI - historical NAV research (not recommendations)'],['Generated (UTC)',new Date().toISOString()],['Catalog source','https://portal.amfiindia.com/spages/NAVAll.txt'],...rows.map(r=>['Historical source',r.code,HISTORY_BASE+r.code]),['Shared comparison date',analysis.comparison.end||'N/A']];
 if(rows.some(r=>r.option==='Growth'))result.push(['Risk window months',$('fund-risk-window').value],['Rolling holding months',$('fund-rolling-window').value],['SIP period months',$('fund-sip-window').value],['Monthly SIP INR',$('fund-sip-amount').value],['Custom requested dates',$('fund-custom-start').value,$('fund-custom-end').value]);
 for(const id of ['fund-metrics','fund-advanced-metrics'])for(const tr of $(id).querySelectorAll('tr'))result.push([...tr.cells].map(c=>c.textContent));
 result.push(['Methodology',$('fund-method').textContent]);if(rows.some(r=>r.option==='Growth'))result.push(['Advanced methodology',document.querySelector('.fund-methodology p').textContent]);if(rows.some(r=>r.option!=='Growth'))result.push(['Option limitation','Non-Growth raw NAV excludes distributions; total return, risk and SIP XIRR not calculated.']);
 return result;
}
$('fund-export-csv').onclick=()=>{if(!analysis)return;const url=URL.createObjectURL(new Blob([toCsv(reportRows())],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=url;a.download='regulance-nav-research-'+(analysis.comparison.end||'undated')+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('fund-print').onclick=()=>{if(analysis)window.print();};
$('fund-create-content').onclick=()=>{
 if(busy||!analysis||analysis.rows.length!==1)return;
 try{
  const value=createHandoff(analysis.rows[0],analysis.hist[0]);
  sessionStorage.setItem(HANDOFF_KEY,JSON.stringify(value));
  location.assign('./content-studio.html#scheme-notes');
 }catch(err){$('fund-handoff-status').textContent='Unable to transfer scheme notes. '+String(err.message||'Browser storage unavailable').slice(0,180)+'. Use the CSV export or add source notes manually.';}
};

// Open directly into the catalog; no initial confirmation click.
loadCatalog();
