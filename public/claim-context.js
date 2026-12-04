// Sentence-scoped candidate detection; interpret negation within each claim's clause.
export function segments(text){
 const out=[];let start=0;
 for(const m of text.matchAll(/[.!?।॥]+(?:["”’])?(?=\s|$)/gu)){
  const before=text.slice(start,m.index+1);
  if(m[0]==='.'&&/(?:\b(?:Mr|Mrs|Ms|Dr|Prof|Rs|No|vs|etc|e\.g|i\.e|p\.a|a\.m|p\.m|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.|\b[A-Za-z]\.)$/iu.test(before))continue;
  const end=m.index+m[0].length;
  if(text.slice(start,end).trim())out.push({text:text.slice(start,end),start});
  start=end;
 }
 if(text.slice(start).trim())out.push({text:text.slice(start),start});
 return out;
}
const boundary=/[;]|\n\s*\n|\b(?:but|however|whereas|yet|although|lekin|magar|parantu|jabki|kintu)\b|लेकिन|मगर|परंतु|जबकि|किन्तु/giu;
function clauseAt(segment,at,end){
 let lo=0,hi=segment.length;
 for(const b of segment.matchAll(boundary)){if(b.index+b[0].length<=at)lo=b.index+b[0].length;else if(b.index>=end){hi=b.index;break;}}
 return {pre:segment.slice(lo,at),post:segment.slice(end,hi),clause:segment.slice(lo,hi)};
}
// A bounded list of assurance terms followed by a shared negative predicate.
// Example: "guaranteed return ya fixed income nahi hai".
const coordinatedDenial=/^(?:\s*(?:,|\b(?:or|and|nor|ya|aur|athwa|evam)\b|या|और|अथवा|एवं)\s*(?:(?:fixed|fix|guaranteed|assured|certain|pakka|regular|stable)\s+(?:returns?|profits?|income|payouts?)|(?:capital|principal|return|profit)s?\s+(?:ki\s+)?(?:guarantee|protection)|risk[\s-]*free|zero\s+risk|no\s+risk|(?:गारंटीशुदा|गारंटीड|पक्क[ाे]|निश्चित|फिक्स्ड|फिक्स)\s*(?:रिटर्न|आय|मुनाफ[़ाे]*|लाभ)|बिना\s*जोखिम|शून्य\s*जोखिम)){0,4}(?:\s+(?:(?:bilkul|kabhi|zaroori)\s+){0,2}(?:nahi|nahin|nhi)\s+(?:hai|hain|hota|hoti|hote|milta|milti|milte|milega|milegi|milenge|dega|deta|deti|dete|hoga|hogi|honge|diya\s+jata|di\s+jati|ho\s+sakta)\b|\s*(?:बिल्कुल\s*|कभी\s*)?नहीं\s*(?:है|हैं|होता|होती|होते|मिलता|मिलती|मिलते|मिलेगा|मिलेगी|मिलेंगे|देता|देती|देगा|होगा|होगी|दी\s*जाती|दिया\s*जाता|हो\s*सकता)|\s+(?:is|are|was|were|will be|can be)\s+not\s+(?!only\b|just\b)|\s+(?:isn't|aren't|cannot be|can't be)\b)/iu;
const negPrefix=/(?:\b(?:never|avoid|do not|don't|does not|doesn't|did not|cannot|can't|should not|must not|will not|won't)\s+(?:(?:promise|offer|expect|chase|believe|claim|provide|give|deliver|assure|guarantee|receive|get)\s+)?(?:any\s+)?|\b(?:no|not|neither)\s+)$/iu;
export function claimKind(id,segment,match){
 const at=match.index,end=at+match[0].length;
 const {pre,post,clause}=clauseAt(segment,at,end);
 const phrase=match[0];
 if(/\b(?:bank deposits?|fixed deposits?|FDs?|government bonds?)\b/iu.test(pre)&&!/\b(?:mutual funds?|SIFs?)\b/iu.test(pre))return 'review';
 if(/\bnot\s+only\s*$/iu.test(pre)||/^\s*(?:nahi|nahin|nhi|नहीं)\s*(?:toh|to\b|तो|balki|बल्कि)/iu.test(post))return 'review';
 if(/["“']\s*$/u.test(pre)&&/^\s*["”']/u.test(post))return 'review';
 if(id==='returns'||id==='risk'){
  if(coordinatedDenial.test(post))return 'education';
  if(id==='returns'&&negPrefix.test(pre))return 'education';
  if(id==='risk'&&/(?:never|not|isn't|aren't)\s*$/iu.test(pre))return 'education';
  if(id==='returns'&&/^fix(?:ed)?\s+income$/iu.test(phrase)&&/^\s+(?:funds?|securities|assets?|instruments?|markets?|portfolio|allocation|category|debt|bonds?)\b/iu.test(post))return 'education';
 }
 if(id==='credential'&&/(?:never|do not|don't)\s*$/iu.test(pre))return 'education';
 if(/(?:\b(?:myth|false claim|misleading claim|scam claim)\s*[:–-]?\s*["“']?|\b(?:is it|are there|can you get|kya)\s*)$/iu.test(pre)||/[?]\s*$/u.test(clause)||/^\s*(?:is a myth|is misleading|is false|का दावा गलत|गलत है)/iu.test(post))return 'review';
 if(id==='credential')return 'claim';
 if(id==='returns'||id==='risk'){
  // A bare keyword is not enough to issue a hard local verdict.
  if(/\b(?:get|earn|receive|enjoy|offer(?:s|ing)?|provide[sd]?|promise[sd]?|deliver[sd]?|ensure[sd]?|assure[sd]?|gives?|invest|will|guarantee[sd]?)\b[^;]{0,55}$/iu.test(pre)||/\b(?:is|are|has|have)\s*$/iu.test(pre)||/^\s*(?:mil(?:ta|te|ti|ega|enge)|hot[aei]|hai|hain|dega|deta|diya\s+jayega)\b|^\s*(?:मिलता|मिलती|मिलेगा|मिलेंगे|है|हैं|देगा|देती|होता)/iu.test(post)||/\d+(?:\.\d+)?\s*%/u.test(phrase)||/^\s*(?:invest|investment|निवेश)\b/iu.test(post))return 'claim';
  return 'review';
 }
 return 'review';
}
export function isSif(text){return /\bSIFs?\b|speciali[sz]ed investment funds?|स्पेशलाइज्ड इन्वेस्टमेंट फंड/iu.test(text);}
