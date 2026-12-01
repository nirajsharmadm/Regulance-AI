export function validateRevision(parsed,original){
 if(!parsed||typeof parsed.revised!=='string'||!parsed.revised.trim()||parsed.revised.length>12000||typeof parsed.note!=='string')throw Error('Invalid or oversized revision');
 if(parsed.revised.trim()===original.trim())return {revised:parsed.revised.trim(),note:'No wording change proposed. Verify unresolved facts and publication requirements before use.'+(parsed.note.trim()?' '+parsed.note.trim().slice(0,700):'')};
 return {revised:parsed.revised.trim(),note:parsed.note.trim().slice(0,1000)||'Verify factual claims and applicable publication requirements before use.'};
}
