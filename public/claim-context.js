// Narrow, clause-local heuristics; ambiguous language remains a review signal.
export function segments(text){
 return [...text.matchAll(/(?:[^.!?।\n]|\.(?=\d))+(?:[.!?।]+|$)?/gu)].map(m=>({text:m[0],start:m.index}));
}
export function claimKind(id,segment,match){
 const at=match.index,pre=segment.slice(0,at),post=segment.slice(at+match[0].length);
 // Explicitly attributed or quoted claims need contextual review, not a hard local verdict.
 if(/\b(?:bank deposits?|fixed deposits?|FDs?|government bonds?)\b/iu.test(pre)&&!/\b(?:mutual funds?|SIFs?)\b/iu.test(pre))return 'review';
 if(/["“']\s*$/u.test(pre)&&/^\s*["”']/u.test(post))return 'review';
 if(id==='returns'){
  if(/(?:\b(?:never|avoid|do not|don't|cannot|can't)\s+(?:(?:promise|offer|expect|chase|believe|claim)\s+)?(?:any\s+)?|\b(?:no|not)\s+)$/iu.test(pre)&&!/^\s*(?:but|however|lekin|magar|लेकिन|मगर)/iu.test(post))return 'education';
  if(/^\s*(?:(?:are|is)\s+not\b|(?:nahi|nahin|nhi)\s+(?:mil(?:ta|te|ti|ega|enge)|hot[aei]|hai|hote|hain|de)|नहीं\s*(?:मिल|हो|है))/iu.test(post))return 'education';
 }
 if(id==='credential'&&/(?:never|do not|don't)\s*$/iu.test(pre))return 'education';
 if(id==='risk'&&(/(?:never|not|isn't|aren't)\s*$/iu.test(pre)||/^\s*(?:nahi|nahin|nhi)\s+(?:hai|hote|hota|hain)\b|^\s*नहीं\s*(?:है|हो)/iu.test(post)))return 'education';
 if(/(?:\b(?:myth|false claim|misleading claim|scam claim)\s*[:–-]?\s*["“']?|\b(?:is it|are there|can you get|kya)\s*)$/iu.test(pre)||/[?]\s*$/.test(segment)||/^\s*(?:is a myth|is misleading|is false|का दावा गलत|गलत है)/iu.test(post))return 'review';
 if(id==='returns'||id==='risk'||id==='credential')return 'claim';
 return 'review';
}
export function isSif(text){return /\bSIFs?\b|speciali[sz]ed investment funds?|स्पेशलाइज्ड इन्वेस्टमेंट फंड/iu.test(text);}
