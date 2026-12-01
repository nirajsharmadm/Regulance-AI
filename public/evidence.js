export function validateEvidence(v,today=new Date().toISOString().slice(0,10)){
 const errors=[];
 for(const k of ['amc','scheme','plan','option','document','date','url','facts'])if(typeof v[k]!=='string'||!v[k].trim())errors.push('Missing '+k);
 if(!['Regular','Direct','Not applicable'].includes(v.plan))errors.push('Select exact plan');
 if(!['Growth','IDCW','Not applicable'].includes(v.option))errors.push('Select exact option');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(v.date||'')||Number.isNaN(Date.parse(v.date))||new Date(v.date).toISOString().slice(0,10)!==v.date||v.date>today)errors.push('Use a valid non-future as-of date');
 if(!/^https:\/\/[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::\d{1,5})?(?:[/?#][^\s]*)?$/i.test(v.url||''))errors.push('Provide an HTTPS document link');
 if((v.facts||'').length>3500)errors.push('Facts must be at most 3500 characters');
 if(/\b(?:CAGR|returns?|performance)\b|रिटर्न|प्रतिफल/iu.test(v.facts||'')&&(!v.benchmark?.trim()||!v.period?.trim()||!v.method?.trim()))errors.push('Performance notes require benchmark, period and calculation method');
 return errors;
}
export function evidenceText(v){return ['USER-SUPPLIED SOURCE NOTES — not authenticated',...['amc','scheme','plan','option','document','date','url','benchmark','period','method','facts'].map(k=>k+': '+(v[k]?.trim()||'Not supplied'))].join('\n');}