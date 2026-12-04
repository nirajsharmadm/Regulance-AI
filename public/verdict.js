export function verdict(local,ai=null){
 const findings=Array.isArray(local.findings)?local.findings:[];
 const substantive=findings.filter(f=>!['education','context','publication'].includes(f.severity));
 const strong=substantive.find(f=>f.severity==='claim');
 const top=strong||substantive[0];
 const publication=findings.filter(f=>f.severity==='publication');
 const valid=ai&&['compliant','semi-compliant','non-compliant'].includes(ai.verdict)&&typeof ai.reason==='string'&&ai.reason.trim();
 const result=(label,reason,mode)=>({label,reason,mode,findings:substantive,publication});
 // Only affirmative local claim signals override AI; ambiguous keyword matches remain review findings.
 if(strong)return result('Non-compliant',strong.id==='credential'?'The highlighted wording appears to request secret credentials.':strong.id==='returns'?'The highlighted wording appears to promise investment returns.':'The highlighted wording appears to misrepresent investment risk.',valid?'AI-assisted preliminary screening + local claim signal':'Local screening only');
 if(valid){
  if(ai.verdict==='compliant'&&top)return result('Semi-compliant',top.issue+' Review the complete sentence and surrounding context before use.','AI-assisted preliminary screening');
  return result(({'compliant':'Compliant','semi-compliant':'Semi-compliant','non-compliant':'Non-compliant'})[ai.verdict],ai.reason.slice(0,600),'AI-assisted preliminary screening');
 }
 return result('Semi-compliant',top?top.issue+' Contextual confirmation is needed.':'No clear local claim detected; contextual AI review is unavailable.','Local screening only');
}