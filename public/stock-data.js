import {dateISO} from './fund-data.js';
export const metricFields=[['market_cap','Market cap (₹ cr)'],['pe_ratio','P/E (×)'],['pb_ratio','P/B (×)'],['roe','ROE (%)'],['roce','ROCE (%)'],['debt_to_equity','Debt/equity (×)'],['revenue_growth_yoy','Revenue growth YoY (%)'],['profit_growth_yoy','Profit growth YoY (%)'],['promoter_holding','Promoter holding (%)'],['fii_holding','FII holding (%)'],['dii_holding','DII holding (%)'],['dividend_yield','Dividend yield (%)']];
export const number=v=>typeof v==='number'&&Number.isFinite(v)?v:typeof v==='string'&&v.trim()&&/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim())&&Number.isFinite(Number(v))?Number(v):null;
export function normalizeCompany(row,metrics=row){
 if(!row||!['NSE','BSE'].includes(row.exchange)||typeof row.symbol!=='string'||!/^[A-Z0-9&_.-]{1,40}$/i.test(row.symbol)||typeof row.company_name!=='string'||!row.company_name.trim())return null;
 const result={symbol:row.symbol,exchange:row.exchange,name:row.company_name.slice(0,200),sector:typeof row.sector==='string'?row.sector.slice(0,100):'Unspecified',computedAt:dateISO(String(metrics?.computed_at||'').slice(0,10)),tradeDate:dateISO(metrics?.last_trade_date),stale:metrics?.price_stale===true};
 for(const [key] of metricFields)result[key]=number(metrics?.[key]);
 if(result.stale)for(const key of ['pe_ratio','pb_ratio','market_cap','dividend_yield'])result[key]=null;
 return result;
}
export function stockKey(row){return row.exchange+':'+row.symbol;}
export function csvRows(text){
 const rows=[];let row=[],field='',quoted=false;const s=String(text).replace(/^\uFEFF/,'');
 for(let i=0;i<s.length;i++){const c=s[i];if(quoted){if(c==='"'){if(s[i+1]==='"'){field+='"';i++;}else quoted=false;}else field+=c;}else if(c==='"'&&field==='')quoted=true;else if(c===','){row.push(field.trim());field='';}else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;row.push(field.trim());if(row.some(Boolean))rows.push(row);row=[];field='';}else field+=c;}
 if(quoted)throw Error('Unclosed CSV quote');row.push(field.trim());if(row.some(Boolean))rows.push(row);return rows;
}
// Supports NSE UDiFF equity bhavcopy and explicit date/symbol/close CSV.
export function parsePrices(text,today=new Date().toISOString().slice(0,10)){
 const rows=csvRows(text),header=rows.shift()?.map(x=>x.toLowerCase().replace(/[\s_]/g,''))||[];
 const idx=(...names)=>names.map(n=>header.indexOf(n)).find(i=>i>=0)??-1;
 const cols={symbol:idx('symbol','tckrsymb'),date:idx('date','traddt','tradedate'),close:idx('close','cls pric'.replace(/ /g,''),'clspric'),volume:idx('volume','ttltradgvol','tottrdqty'),prev:idx('prevclose','prvsclsgpric'),series:idx('series','sctysrs'),exchange:idx('exchange'),name:idx('name','companyname','fininstrmnm'),isin:idx('isin')};
 if(['symbol','date','close'].some(k=>cols[k]<0))throw Error('CSV requires symbol, date and close (or NSE UDiFF fields).');
 const out=[];
 for(const row of rows){const get=k=>row[cols[k]]||'',symbol=get('symbol').toUpperCase(),date=dateISO(get('date')),close=number(get('close')),exchange=(get('exchange')||'NSE').toUpperCase(),series=get('series').toUpperCase();if(!/^[A-Z0-9&_.-]{1,40}$/.test(symbol)||!date||date>today||close===null||close<=0||!['NSE','BSE'].includes(exchange)||series&&series!=='EQ')continue;
 const prev=number(get('prev')),vol=number(get('volume'));out.push({symbol,date,close,exchange,name:get('name').slice(0,200)||symbol,isin:get('isin').slice(0,20),volume:vol!==null&&vol>=0?vol:null,prev:prev!==null&&prev>0?prev:null});
 }
 if(!out.length)throw Error('No valid equity price observations in CSV');return out;
}
export function groupPrices(rows){
 const groups=new Map(),conflicts=new Set();
 for(const r of rows){const k=stockKey(r);if(!groups.has(k))groups.set(k,new Map());const dates=groups.get(k),prior=dates.get(r.date),id=k+'|'+r.date;if(prior&&(prior.close!==r.close||prior.isin&&r.isin&&prior.isin!==r.isin))conflicts.add(id);dates.set(r.date,r);}
 return [...groups].map(([key,dates])=>({key,history:[...dates.values()].filter(r=>!conflicts.has(key+'|'+r.date)).sort((a,b)=>a.date.localeCompare(b.date))})).filter(x=>x.history.length).map(x=>({...x,latest:x.history.at(-1)}));
}
export function priceStats(history){
 if(!history.length)return null;const last=history.at(-1),prev=last.prev;const sma=n=>history.length>=n?history.slice(-n).reduce((a,r)=>a+r.close,0)/n:null;
 const isins=new Set(history.map(r=>r.isin).filter(Boolean));return {date:last.date,close:last.close,volume:last.volume,change:prev===null?null:(last.close/prev-1)*100,sma20:isins.size>1?null:sma(20),sma50:isins.size>1?null:sma(50),sma200:isins.size>1?null:sma(200),observations:history.length,identityConflict:isins.size>1};
}
