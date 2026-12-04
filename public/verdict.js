// Local rules identify candidates. A completed contextual review is required for a verdict.
export function verdict(local,ai=null){
 const findings=Array.isArray(local.findings)?local.findings:[];
 const substantive=findings.filter(f=>!['education','context','publication'].includes(f.severity));
 const strong=substantive.find(f=>f.severity==='claim');
 const top=strong||substantive[0];
 const publication=findings.filter(f=>f.severity==='publication');
 const valid=ai&&['compliant','semi-compliant','non-compliant'].includes(ai.verdict)&&typeof ai.reason==='string'&&ai.reason.trim();
 const result=(label,reason,mode,list=substantive)=>({label,reason,mode,findings:list,publication});
 if(!valid)return result('Review incomplete',top?'Local screening identified wording that needs contextual confirmation. No compliance verdict can be issued until AI review is available.':'No apparent concern detected by local screening. Contextual AI review is unavailable, so compliance has not been determined.','Local preliminary screening only',substantive.map(f=>({...f,severity:'review'})));
 if(ai.verdict==='compliant'&&top)return result('Semi-compliant',strong?'Local screening and contextual AI disagree on a potential claim. Review the complete sentence before deciding.':top.issue+' Review the complete sentence and surrounding context before use.','Contextual review — unresolved local signal',substantive.map(f=>({...f,severity:'review'})));
 return result(({'compliant':'Compliant','semi-compliant':'Semi-compliant','non-compliant':'Non-compliant'})[ai.verdict],ai.reason.slice(0,600),'AI-assisted preliminary screening',ai.verdict==='non-compliant'?substantive:substantive.map(f=>({...f,severity:'review'})));
}