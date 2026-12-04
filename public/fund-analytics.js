import {DAY,dateISO,subtractMonths,periodBounds,navReturn} from './fund-data.js';
// All series contain sorted, validated NAV observations on common dates.
function lowerBound(dates,target){let l=0,r=dates.length;while(l<r){const m=(l+r)>>1;if(dates[m]<target)l=m+1;else r=m;}return l;}
function onOrBefore(dates,target){const i=lowerBound(dates,target);const d=dates[i]===target?dates[i]:dates[i-1];return d&&(Date.parse(target)-Date.parse(d))/DAY<=7?d:null;}
function onOrAfter(dates,target){const d=dates[lowerBound(dates,target)];return d&&(Date.parse(d)-Date.parse(target))/DAY<=7?d:null;}
function bounds(start,end){return start&&end&&start<end?{start,end,days:(Date.parse(end)-Date.parse(start))/DAY}:null;}
export function customBounds(dates,start,end){
 if(dateISO(start)!==start||dateISO(end)!==end||start>=end)return null;
 return bounds(onOrAfter(dates,start),onOrBefore(dates,end));
}
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
export function riskStats(data,dates,window){
 if(!window)return null;
 const map=new Map(data.map(x=>[x.date,x.nav]));
 const days=dates.filter(d=>d>=window.start&&d<=window.end);
 if(days.length<2||days.some(d=>!map.has(d)))return null;
 let peak=0,maxDrawdown=0;
 for(const d of days){const v=map.get(d);peak=Math.max(peak,v);maxDrawdown=Math.min(maxDrawdown,v/peak-1);}
 // Use a common monthly observation sequence rather than treating weekends as daily returns.
 const monthly=[];
 for(let i=0;i<=120;i++){const target=subtractMonths(window.end,i);if(target<window.start)break;const d=onOrBefore(days,target);if(!d||!map.has(d))break;monthly.unshift(map.get(d));}
 const returns=monthly.slice(1).map((v,i)=>v/monthly[i]-1);
 let volatility=null;
 if(returns.length>=12){const avg=mean(returns);volatility=Math.sqrt(returns.reduce((s,v)=>s+(v-avg)**2,0)/(returns.length-1))*Math.sqrt(12)*100;}
 return {drawdown:maxDrawdown*100,volatility,monthlyCount:returns.length,observations:days.length};
}
export function rollingStats(data,dates,end,holdingMonths,sampleMonths=60){
 if(!end||![12,36,60].includes(holdingMonths))return null;
 const values=[],map=new Map(data.map(x=>[x.date,x.nav]));
 const seen=new Set();
 for(let i=0;i<sampleMonths;i++){
  const target=subtractMonths(end,i),finish=onOrBefore(dates,target);if(!finish||seen.has(finish))continue;
  seen.add(finish);
  const start=onOrBefore(dates,subtractMonths(finish,holdingMonths)),b=bounds(start,finish);
  if(!b||!map.has(start)||!map.has(finish))continue;
  const value=(Math.pow(map.get(finish)/map.get(start),365.25/b.days)-1)*100;
  if(Number.isFinite(value))values.push({date:finish,value});
 }
 if(!values.length)return null;
 const nums=values.map(x=>x.value).sort((a,b)=>a-b),n=nums.length;
 return {count:n,first:values.at(-1).date,last:values[0].date,min:nums[0],max:nums[n-1],average:mean(nums),median:n%2?nums[(n-1)/2]:(nums[n/2-1]+nums[n/2])/2,positive:nums.filter(v=>v>0).length/n*100};
}
// One terminal inflow and dated negative contributions: unique IRR if total value > 0.
export function xirr(flows){
 if(!Array.isArray(flows)||flows.length<2||flows.some(f=>!Number.isFinite(f.amount)||dateISO(f.date)!==f.date)||flows.slice(0,-1).some(f=>f.amount>=0)||flows.at(-1).amount<=0||flows.some((f,i)=>i&&f.date<=flows[i-1].date))return null;
 const t0=Date.parse(flows[0].date),ts=flows.map(f=>(Date.parse(f.date)-t0)/DAY/365);
 const npv=logRate=>flows.reduce((s,f,i)=>s+f.amount*Math.exp(-logRate*ts[i]),0);
 let lo=-10,hi=10;if(!(npv(lo)>0&&npv(hi)<0))return null;
 for(let i=0;i<100;i++){const mid=(lo+hi)/2;if(npv(mid)>0)lo=mid;else hi=mid;}
 const result=Math.expm1((lo+hi)/2)*100;return Number.isFinite(result)?result:null;
}
export function sipSimulation(data,dates,end,months,amount){
 if(!end||![12,36,60,120].includes(months)||!Number.isFinite(amount)||amount<1||amount>10000000)return null;
 const map=new Map(data.map(x=>[x.date,x.nav])),flows=[];let units=0;
 if(!map.has(end))return null;
 for(let i=months;i>=1;i--){const date=onOrAfter(dates,subtractMonths(end,i));if(!date||date>=end||!map.has(date)||flows.length&&date<=flows.at(-1).date)return null;units+=amount/map.get(date);flows.push({date,amount:-amount});}
 const final=units*map.get(end),invested=months*amount;flows.push({date:end,amount:final});
 return {first:flows[0].date,end,count:months,invested,final,gain:final-invested,xirr:xirr(flows)};
}
export function csvCell(value){
 let s=String(value??'');if(/^[\s]*[=+@\-\t\r]/u.test(s)&&!(typeof value==='number'&&Number.isFinite(value)))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"';
}
export function toCsv(rows){return '\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n');}
