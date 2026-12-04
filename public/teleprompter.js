// Formatting is local and deterministic; no additional AI request.
// Keep factual wording, figures, disclosures and language intact.
export function teleprompterRequested(format,detail,topic,preference='auto'){
 if(preference==='teleprompter')return true;
 if(preference==='standard')return false;
 if(format==='reel'||format==='calling')return true;
 if(format==='scheme'&&/\b(?:video|script)\b/i.test(detail||''))return true;
 if(format!=='auto')return false;
 const t=String(topic||'');
 if(/\b(?:reel|video|shorts?)\s+(?:caption|description|thumbnail|title|poster)\b/i.test(t)&&!/\b(?:script|voiceover|voice-over|teleprompter)\b/i.test(t))return false;
 return /\b(?:reels?|video\s+script|script|voice[\s-]?over|youtube\s+shorts?|teleprompter|spoken\s+copy|speech)\b|रील|स्क्रिप्ट|वीडियो\s*स्क्रिप्ट|टेलीप्रॉम्प्टर/iu.test(t);
}
export function formatTeleprompter(text){
 const paragraphs=String(text||'').replace(/\r\n?/g,'\n').trim().split(/\n[ \t]*\n+/u);
 return paragraphs.map(p=>{
  // Add pauses at sentence boundaries, never split decimals, abbreviations or words.
  const lines=p.split('\n').flatMap(line=>{
   const s=line.trim();if(!s)return [];
   const out=[];let start=0;
   for(const m of s.matchAll(/(?:[!?।॥]+|[.]+)[”"’']?\s+(?=\S)/gu)){
    const before=s.slice(start,m.index+1);
    if(m[0][0]==='.'&&(/(?:\b(?:Mr|Mrs|Ms|Dr|Prof|Rs|No|vs|etc|e\.g|i\.e|p\.a|a\.m|p\.m|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.|\b[A-Za-z]\.)$/iu.test(before)||/\d\.$/u.test(before)))continue;
    const end=m.index+m[0].length;
    out.push(s.slice(start,end).trim());start=end;
   }
   if(start<s.length)out.push(s.slice(start).trim());return out;
  });
  return lines.join('\n\n');
 }).filter(Boolean).join('\n\n');
}
