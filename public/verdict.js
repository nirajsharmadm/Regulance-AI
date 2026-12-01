export function verdict(local,ai=null){
 const findings=Array.isArray(local.findings)?local.findings:[];
 const risks=findings.filter(f=>['returns','risk','gift','nomenclature','credential'].includes(f.id));
 const top=risks[0]||findings[0];const raw=typeof local.reviewText==='string'?local.reviewText:'';
 const reasons={returns:'The wording suggests fixed or guaranteed returns, which mutual fund communications should not promise.',risk:'The wording may incorrectly imply that mutual fund investing has no risk.',credential:'The message appears to request secret credentials. Do not ask investors to share these.'};
 const reason=f=>reasons[f.id]||f.issue||'Further contextual review is needed.';
 const strong=risks.find(f=>['returns','risk','credential'].includes(f.id));
 const ambiguous=/\b(?:not|never|avoid|false|misleading|claim|claims|promise|promises|myth|question|warning|whether|cannot|can't|don't|doesn't|no guaranteed)\b|[?]|नहीं|मत|भ्रामक|झूठ|क्या/iu.test(raw);
 const valid=ai&&['compliant','semi-compliant','non-compliant'].includes(ai.verdict)&&typeof ai.reason==='string'&&ai.reason.trim();
 if(valid){
  if(ai.verdict==='compliant'&&top)return {label:'Semi-compliant',reason:reason(top)+' Verify context before use.',mode:'AI-assisted preliminary screening'};
  return {label:({'compliant':'Compliant','semi-compliant':'Semi-compliant','non-compliant':'Non-compliant'})[ai.verdict],reason:ai.reason.slice(0,600),mode:'AI-assisted preliminary screening'};
 }
 if(strong&&raw&&!ambiguous)return {label:'Non-compliant',reason:reason(strong),mode:'Local screening only'};
 return {label:'Semi-compliant',reason:top?reason(top)+' Contextual confirmation is needed.':'No obvious pattern detected; contextual compliance has not been verified.',mode:'Local screening only'};
}