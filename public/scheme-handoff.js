// Browser-local handoff of limited public research data. Never an authenticated factsheet.
import {dateISO,CATALOG_URL,HISTORY_BASE,DAY} from './fund-data.js';
export const HANDOFF_KEY='regulance-scheme-handoff';
export const HANDOFF_TTL=30*60*1000;
const clean=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[\u0000-\u001f\u007f]/.test(s)?s.trim():null;
export function validateHandoff(v,now=Date.now()){
 if(!v||v.version!==1||!Number.isFinite(now)||!Number.isFinite(v.createdAt)||v.createdAt>now||now-v.createdAt>HANDOFF_TTL)throw Error('Scheme notes expired or invalid. Reopen the screener.');
 const r=v.scheme,today=new Date(now).toISOString().slice(0,10);
 if(!r||typeof r.code!=='string'||!/^\d{5,8}$/.test(r.code)||!clean(r.name,300)||!clean(r.amc,180)||!clean(r.category,180)||!['Regular','Direct','Unspecified'].includes(r.plan)||!['Growth','IDCW','Other / unspecified'].includes(r.option))throw Error('Invalid scheme identity');
 for(const entry of [v.catalog,v.history]){
  if(!entry||typeof entry.date!=='string'||dateISO(entry.date)!==entry.date||entry.date>today||!Number.isFinite(entry.nav)||entry.nav<=0)throw Error('Invalid dated NAV observation');
 }
 return {version:1,createdAt:v.createdAt,scheme:{code:r.code,name:r.name.trim(),amc:r.amc.trim(),category:r.category.trim(),plan:r.plan,option:r.option},catalog:{date:v.catalog.date,nav:v.catalog.nav},history:{date:v.history.date,nav:v.history.nav}};
}
export function createHandoff(row,history,now=Date.now()){
 if(!row||!history||history.code!==row.code||!Array.isArray(history.data)||!history.data.length)throw Error('Scheme history unavailable or mismatched');
 const latest=history.data.at(-1);
 return validateHandoff({version:1,createdAt:now,scheme:{code:row.code,name:row.name,amc:row.amc,category:row.category,plan:row.plan,option:row.option},catalog:{date:row.date,nav:row.nav},history:{date:latest.date,nav:latest.nav}},now);
}
export function handoffNotes(value,now=Date.now()){
 const v=validateHandoff(value,now),r=v.scheme;
 const flags=[];
 if([v.catalog,v.history].some(e=>(now-Date.parse(e.date))/DAY>7))flags.push('NAV observations may be stale; verify current data.');
 if(v.catalog.date!==v.history.date)flags.push('AMFI and historical observation dates differ.');
 else if(Math.abs(v.catalog.nav-v.history.nav)>Math.max(.0001,v.catalog.nav*.00001))flags.push('Same-date NAV discrepancy; reconcile against the official source.');
 if(r.plan==='Unspecified'||r.option==='Other / unspecified')flags.push('Exact plan or option is unconfirmed.');
 if(r.option!=='Growth')flags.push('Non-Growth NAV excludes distributions; do not infer total returns.');
 return ['SCREENER RESEARCH NOTES — not an authenticated factsheet or publication approval.',
 'Scheme: '+r.name,'AMC: '+r.amc,'AMFI code: '+r.code,'Category: '+r.category,'Plan: '+r.plan,'Option: '+r.option,
 'AMFI catalog NAV: INR '+v.catalog.nav+' as of '+v.catalog.date,'Catalog source: '+CATALOG_URL,
 'Historical NAV: INR '+v.history.nav+' as of '+v.history.date,'Third-party history source: '+HISTORY_BASE+r.code,
 'Handoff prepared (UTC): '+new Date(v.createdAt).toISOString(),...flags,
 'For internal research only until checked against dated official AMC documents. Do not quote NAV or other scheme-specific figures in public drafts without independent official verification. No performance, benchmark, AUM, TER, riskometer, suitability or approval evidence is included. Historical NAV is not a live quote or future return.'].join('\n');
}
