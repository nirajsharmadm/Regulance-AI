export function verdict(local, ai=null){
 const direct=new Set(['returns','risk','gift','nomenclature']);
 const contextual=new Set(['scheme','scheme-context','social','identity','disclaimer','context']);
 const risks=local.findings.filter(f=>direct.has(f.id));
 const checks=local.findings.filter(f=>contextual.has(f.id));
 const reasons={returns:'The wording suggests fixed or guaranteed returns, which mutual fund communications should not promise.',risk:'The wording may incorrectly imply that mutual fund investing has no risk.',gift:'The wording may offer an investment-linked inducement.',nomenclature:'The wording may use an advisory designation that requires separate registration.',scheme:'Scheme-specific promotional material requires additional review.', 'scheme-context':'Scheme-specific context is not established.',social:'Required social media disclosures and placement need checking.',identity:'Distributor identification is not apparent.',disclaimer:'Risk disclaimer wording is not apparent.',context:'Publication context is missing.'};
 const validAI=ai&&['compliant','semi-compliant','non-compliant'].includes(ai.verdict)&&typeof ai.reason==='string'&&ai.reason.trim();
 if(validAI){
  // Never let a positive AI verdict silently override a detected claim or unresolved disclosure.
  if(ai.verdict==='compliant'&&(risks.length||checks.length))return {label:'Semi-compliant',reason:'Further review is needed: '+reasons[(risks[0]||checks[0]).id],mode:'AI-assisted preliminary screening'};
  return {label:({'compliant':'Compliant','semi-compliant':'Semi-compliant','non-compliant':'Non-compliant'})[ai.verdict],reason:ai.reason.slice(0,600),mode:'AI-assisted preliminary screening'};
 }
 if(risks.length){
 const strong=risks.find(f=>['returns','risk'].includes(f.id));
 const raw=typeof local.reviewText==='string'?local.reviewText:'';
 const ambiguous=/\b(?:not|never|avoid|false|misleading|claim|claims|promise|promises|myth|question|warning|whether|cannot|can't|don't|doesn't|no guaranteed)\b|[?]|नहीं|मत|भ्रामक|झूठ|क्या/iu.test(raw);
 if(strong&&raw&&!ambiguous)return {label:'Non-compliant',reason:reasons[strong.id],mode:'Local screening only'};
 return {label:'Semi-compliant',reason:reasons[risks[0].id]+' Contextual confirmation is needed.',mode:'Local screening only'};
 }
 return {label:'Semi-compliant',reason:checks.length?reasons[checks[0].id]+' Full compliance cannot be established from this screening.':'No obvious pattern was detected, but contextual compliance has not been verified.',mode:'Local screening only'};
}
