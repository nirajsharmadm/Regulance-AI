// NAV-only research. No AI, no recommendations.
export const DAY=86400000;
export const CATALOG_URL='https://portal.amfiindia.com/spages/NAVAll.txt';
export const HISTORY_BASE='https://api.mfapi.in/mf/';
const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
export function dateISO(value){
 const s=String(value||'').trim();let y,m,d;
 let x=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
 if(x){[,y,m,d]=x.map(Number);}else{
  x=s.match(/^(\d{1,2})-([A-Za-z]{3}|\d{2})-(\d{4})$/);if(!x)return null;
  d=+x[1];m=/^\d+$/.test(x[2])?+x[2]:months.indexOf(x[2].toLowerCase())+1;y=+x[3];
 }
 if(y<1990||y>2100||m<1||m>12||d<1||d>31)return null;
 const dt=new Date(Date.UTC(y,m-1,d));if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d)return null;
 return dt.toISOString().slice(0,10);
}
const positive=v=>String(v??'').trim()&&Number.isFinite(Number(v))&&Number(v)>0?Number(v):null;
export function parseCatalog(text,today=new Date().toISOString().slice(0,10)){
 const result=new Map();let header=null,category='',type='',amc='';
 for(const raw of String(text).split(/\r?\n/)){
  const line=raw.replace(/^\uFEFF/,'').trim();if(!line)continue;
  if(/^Scheme Code;/i.test(line)){header=line.split(';').map(x=>x.trim().toLowerCase());continue;}
  const heading=line.match(/^(.*?)\s*\((.+)\)\s*$/);
  if(!line.includes(';')&&heading&&/schemes?/i.test(heading[1])){type=heading[1].trim();category=heading[2].trim();amc='';continue;}
  if(!line.includes(';')){if(!/^\d/.test(line)&&line.length<180)amc=line;continue;}
  const p=line.split(';').map(x=>x.trim());if(!header||p.length!==header.length||!/^\d{5,8}$/.test(p[0]))continue;
  const read=name=>p[header.indexOf(name)]||'';
  const name=read('scheme name'),date=dateISO(read('date')),nav=positive(read('net asset value'));if(!name||!date||date>today||nav===null)continue;
  const planRaw=read('plan'),optionRaw=read('option'),planText=planRaw||(!header.includes('plan')?name:''),optionText=optionRaw||(!header.includes('option')?name:'');
  const plan=/\bdirect\b/i.test(planText)?'Direct':/\bregular\b/i.test(planText)?'Regular':'Unspecified';
  const option=/\bidcw\b|dividend|income distribution/i.test(optionText)?'IDCW':/\bgrowth\b/i.test(optionText)?'Growth':'Other / unspecified';
  const row={code:p[0],name,amc:amc||'Unspecified',category:category||'Unspecified',type:type||'Unspecified',plan,option,planRaw,optionRaw,nav,date};
  const old=result.get(row.code);if(!old||old.date<date)result.set(row.code,row);
 }
 if(!result.size)throw Error('AMFI catalog format or data unavailable');
 return [...result.values()];
}
export function normalizeHistory(raw,code,today=new Date().toISOString().slice(0,10)){
 if(String(raw?.meta?.scheme_code)!==String(code)||!Array.isArray(raw?.data))throw Error('History scheme identity mismatch');
 const rows=new Map(),conflicts=new Set();
 for(const row of raw.data){const date=dateISO(row.date),nav=positive(row.nav);if(!date||date>today||nav===null)continue;if(rows.has(date)&&rows.get(date)!==nav)conflicts.add(date);rows.set(date,nav);}
 for(const date of conflicts)rows.delete(date);
 const data=[...rows].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,nav])=>({date,nav}));
 if(!data.length)throw Error('No valid NAV history');
 return {code:String(code),data,name:String(raw.meta.scheme_name||'')};
}
export function subtractMonths(date,n){
 const d=new Date(date+'T00:00:00Z'),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-n);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return d.toISOString().slice(0,10);
}
export function commonDates(histories){
 if(!histories.length)return [];
 const sets=histories.slice(1).map(h=>new Set(h.data.map(x=>x.date)));
 return histories[0].data.map(x=>x.date).filter(d=>sets.every(s=>s.has(d)));
}
export const periods=[['1M',1],['3M',3],['6M',6],['1Y',12],['3Y',36],['5Y',60],['10Y',120]];
export function periodBounds(dates,end,monthsBack){
 if(!end)return null;
 const target=subtractMonths(end,monthsBack),start=dates.filter(d=>d<=target).at(-1);
 if(!start||(Date.parse(target)-Date.parse(start))/DAY>7||start>=end)return null;
 return {start,end,days:(Date.parse(end)-Date.parse(start))/DAY};
}
export function navReturn(data,bounds,annualized){
 if(!bounds)return null;
 const a=data.find(x=>x.date===bounds.start),b=data.find(x=>x.date===bounds.end);
 if(!a||!b||bounds.days<=0)return null;
 const factor=b.nav/a.nav,value=(annualized?Math.pow(factor,365.25/bounds.days)-1:factor-1)*100;
 return Number.isFinite(value)?value:null;
}
export function compareHistories(histories){
 const dates=commonDates(histories),end=dates.at(-1)||null;
 return {end,dates,periods:periods.map(([label,n])=>({label,bounds:periodBounds(dates,end,n),annualized:n>12}))};
}
export function filterCatalog(rows,{query='',amc='',category='',plan='',option='',recent=true}={}){
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const latest=rows.reduce((a,r)=>r.date>a?r.date:a,'');
 return rows.filter(r=>(!recent||(Date.parse(latest)-Date.parse(r.date))/DAY<=14)&&(!amc||r.amc===amc)&&(!category||r.category===category)&&(!plan||r.plan===plan)&&(!option||r.option===option)&&terms.every(t=>(r.name+' '+r.code+' '+r.amc+' '+r.plan+' '+r.option).toLowerCase().includes(t))).sort((a,b)=>a.name.localeCompare(b.name)||a.code.localeCompare(b.code));
}

// Conservative same-scheme, same-plan matching; never silently substitute a different code.
function baseSchemeName(name){
 return String(name||'').normalize('NFKC').toLowerCase().trim()
 .replace(/\s*[-–—/]\s*(?:income distribution cum capital withdrawal|idcw|dividend|growth)(?:\s+(?:option|payout|reinvestment|payout\/reinvestment))*\s*$/u,'')
 .replace(/\s*[-–—/]\s*(?:direct|regular)(?:\s+plan)?\s*$/u,'')
 .replace(/\s+/gu,' ').trim();
}
export function matchingGrowth(row,catalog){
 if(!row||row.option==='Growth'||!['Direct','Regular'].includes(row.plan))return null;
 const base=baseSchemeName(row.name);if(!base)return null;
 const matches=catalog.filter(r=>r.code!==row.code&&r.option==='Growth'&&r.plan===row.plan&&r.amc===row.amc&&r.category===row.category&&r.type===row.type&&baseSchemeName(r.name)===base&&Math.abs(Date.parse(r.date)-Date.parse(row.date))<=14*DAY);
 return matches.length===1?matches[0]:null;
}
