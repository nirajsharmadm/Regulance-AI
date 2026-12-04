import {sourceReview} from './source-review.js';
import {normalizeContext,isPublicPromotion} from './context.js';
import {segments,claimKind,isSif} from './claim-context.js?v=20261204-review-v3';
export const sources = {
  "AMFI-RET": {
    "authority": "AMFI",
    "url": "https://www.amfiindia.com/uploads/AMFI_Master_Cicular_for_MF_Ds_3c7f5ee44f.pdf",
    "clause": "Ch 7 II.B.4(g)–(h)",
    "scope": "MFD scheme or transaction",
    "summary": "Do not offer indicative or assured scheme returns; distinguish historical data and warnings.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "AMFI-ID": {
    "authority": "AMFI",
    "url": "https://www.amfiindia.com/uploads/AMFI_Master_Cicular_for_MF_Ds_3c7f5ee44f.pdf",
    "clause": "Ch 7 II.B.5(g)",
    "scope": "MFD identity",
    "summary": "Check registered name, ARN and distributor tagline; printed tagline at least 12-point. Advisory-like names require appropriate registration.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "AMFI-ADS": {
    "authority": "AMFI",
    "url": "https://www.amfiindia.com/Themes/Theme1/downloads/FAQsonRoleofMFDsAdvts.pdf",
    "clause": "Q10, Q13",
    "scope": "Scheme-specific marketing",
    "summary": "Assess public scheme recommendations for suitability; verify prior written AMC approval for scheme material and branding.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "AMFI-GIFTS": {
    "authority": "AMFI",
    "url": "https://www.amfiindia.com/Themes/Theme1/downloads/FAQsonRoleofMFDsAdvts.pdf",
    "clause": "Q12(c)",
    "scope": "Client solicitation",
    "summary": "Review gifts, rebates or free review offers used to poach clients; investor-initiated reviews are distinct.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "SEBI-SOC": {
    "authority": "SEBI",
    "title": "EoDI social media disclosure circular, 26 February 2026",
    "clause": "4.1(i), (iv)–(vi); effective 1 May 2026",
    "url": "https://www.sebi.gov.in/legal/circulars/feb-2026/ease-of-doing-investment-eodi-disclosure-of-registered-name-and-registration-number-by-sebi-regulated-entities-and-their-agents-on-social-media-platforms-smps-_100005.html",
    "summary": "Check agent and relevant principal identification at content beginning and profile, subject to applicability.",
    "status": "source inspected; current applicability needs human sign-off"
  },
  "AMFI-RISK": {
    "authority": "AMFI",
    "url": "https://www.amfiindia.com/uploads/AMFI_Master_Cicular_for_MF_Ds_3c7f5ee44f.pdf",
    "clause": "Ch 7 II.B.4(b),(l)",
    "scope": "MFD communication",
    "summary": "Explain material investment risks; do not conceal loss potential.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "AMFI-CONFLICT": {
    "authority": "AMFI",
    "url": "https://www.amfiindia.com/uploads/AMFI_Master_Cicular_for_MF_Ds_3c7f5ee44f.pdf",
    "clause": "Ch 7 II.B.4(c)–(e)",
    "scope": "Client recommendation",
    "summary": "Disclose relevant commissions and affiliations; do not infer absence from incomplete excerpts.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "AMFI-PLAN": {
    "authority": "AMFI",
    "url": "https://www.amfiindia.com/uploads/AMFI_Master_Cicular_for_MF_Ds_3c7f5ee44f.pdf",
    "clause": "Ch 7 II.B.4(f); Ch 9",
    "scope": "MFD transaction platform",
    "summary": "Distributor execution is regular-plan business; check commission and scheme-document links on investment platforms.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "AMFI-COMPARE": {
    "authority": "AMFI",
    "url": "https://www.amfiindia.com/uploads/AMFI_Master_Cicular_for_MF_Ds_3c7f5ee44f.pdf",
    "clause": "Ch 7 II.B.4(m)",
    "scope": "Scheme comparisons",
    "summary": "Use comparable products and complete facts.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "SEBI-AD-TRUTH": {
    "authority": "SEBI",
    "url": "https://www.sebi.gov.in/sebi_data/attachdocs/jul-2026/1783933012694.pdf",
    "clause": "Reg 28; Fifth Schedule (a)–(d),(f)–(h)",
    "scope": "AMC advertisements or on-behalf communications",
    "summary": "Check unsupported forecasts, misleading omissions, exaggerated claims and unfair comparisons.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "SEBI-AD-ENDORSE": {
    "authority": "SEBI",
    "url": "https://www.sebi.gov.in/sebi_data/attachdocs/jul-2026/1783933012694.pdf",
    "clause": "Fifth Schedule (b),(e)",
    "scope": "AMC advertisements",
    "summary": "Testimonials, rankings and celebrity participation prohibited within this advertisement scope.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "SEBI-AD-WARNING": {
    "authority": "SEBI",
    "url": "https://www.sebi.gov.in/sebi_data/attachdocs/jul-2026/1783933012694.pdf",
    "clause": "Fifth Schedule (i)–(k)",
    "scope": "AMC advertisements",
    "summary": "Check prescribed market-risk warning, vernacular translation and clear audiovisual display/voice; text cannot establish placement or duration.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "SEBI-IDCW": {
    "authority": "SEBI",
    "url": "https://www.sebi.gov.in/sebi_data/attachdocs/mar-2026/1774024028162.pdf",
    "clause": "14.1.1–14.1.3",
    "scope": "AMC IDCW advertisements",
    "summary": "Check rupees per unit, face value, prevailing NAV and NAV reduction disclosure; special maturity provisions apply.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "SEBI-PERF": {
    "authority": "SEBI",
    "url": "https://www.sebi.gov.in/sebi_data/attachdocs/mar-2026/1774024028162.pdf",
    "clause": "14.2.1–14.2.4",
    "scope": "AMC scheme performance advertising",
    "summary": "Check applicable periods, standard investment illustration, month-end basis, plan, expense note, manager changes and benchmarks; scheme-age and short-duration exceptions apply.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "SEBI-MFD": {
    "authority": "SEBI",
    "url": "https://www.sebi.gov.in/sebi_data/attachdocs/mar-2026/1774024028162.pdf",
    "clause": "16.7.1–16.7.4",
    "scope": "MF intermediaries",
    "summary": "AMFI conduct code is mandatory; AMC oversight and reporting apply.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
  "AMFI-SUITABILITY": {
    "authority": "AMFI",
    "url": "https://www.amfiindia.com/Themes/Theme1/downloads/FAQsonRoleofMFDsAdvts.pdf",
    "clause": "Q10–Q11",
    "scope": "MFD social media and client communications",
    "summary": "Avoid blanket scheme recommendations to unknown audiences; client comparisons may be shared with reliable data and applicable approvals.",
    "status": "official source inspected 2026-11-29; expert review and later amendment check pending"
  },
"SEBI-SIF-THRESHOLD":{"authority":"SEBI","url":"https://www.sebi.gov.in/sebi_data/attachdocs/mar-2026/1774024028162.pdf#page=301","clause":"21.4.1–21.4.3","scope":"SIF minimum investment threshold; AMC obligation","summary":"March 2026 text: INR 10 lakh aggregate across strategies of the SIF at PAN level, excluding regular MF holdings; designated employee mandatory investment exception. Systematic options must respect threshold.","status":"Pages inspected 2026-12-03; later amendments and exceptions require independent review","publicationDate":"2026-03-20"},
"SEBI-SIF-RISK":{"authority":"SEBI","url":"https://www.sebi.gov.in/sebi_data/attachdocs/mar-2026/1774024028162.pdf#page=309","clause":"21.12.1–21.12.7","scope":"SIF investment strategy risk-band; AMC/SIF disclosure","summary":"Five risk-band levels; evaluated monthly and disclosed on SIF/AMC and AMFI websites. Verify dated band for the exact strategy.","status":"Pages inspected 2026-12-03; later amendments require independent review","publicationDate":"2026-03-20"},
"SEBI-SIF-WARNING":{"authority":"SEBI","url":"https://www.sebi.gov.in/sebi_data/attachdocs/mar-2026/1774024028162.pdf#page=310","clause":"21.13.5(a)–(b)","scope":"SIF advertisements and promotional materials","summary":"Use the prescribed legible SIF warning without word changes; it addresses higher risk, loss of capital, liquidity risk and volatility, and reading strategy documents. Consult exact wording on page 310; do not apply automatically to educational excerpts.","status":"Page inspected 2026-12-03; later amendments and applicability require independent review","publicationDate":"2026-03-20"}
};
for(const [id,s] of Object.entries(sources))Object.assign(s,sourceReview(id));
export function screen(text,context={}){
 if(typeof text!=="string"||!text.trim()||text.length>12000) throw Error("Enter 1–12,000 characters of public or synthetic content.");
 context=normalizeContext(context);const promotional=isPublicPromotion(context);
 const items=[]; const sif=isSif(text);
 const publicationIds=['social','identity','disclaimer','sif-warning'];
 const add=(id,severity,evidence,issue,action,source,extra={})=>items.push({id,severity:publicationIds.includes(id)?(context.stage==='final'?'review':'publication'):['scheme-context','context'].includes(id)?'context':severity,evidence,issue,action,source,...extra});
 const match=(id,rx,issue,action,source)=>{for(const part of segments(text)){for(const m of part.text.matchAll(new RegExp(rx.source,rx.flags.includes('g')?rx.flags:rx.flags+'g'))){const kind=claimKind(id,part.text,m);add(id,kind,m[0],issue,action,source,{start:part.start+m.index,end:part.start+m.index+m[0].length,sentence:part.text.trim(),sentenceStart:part.start,sentenceEnd:part.start+part.text.length});if(items.length>=100)return;}}};
 match("returns",/(?:\b\d+(?:\.\d+)?\s*%\s*(?:p\.?a\.?\s*)?(?:fix(?:ed)?|guaranteed|assured|pakka|certain)\s*(?:annual\s+)?(?:returns?|profits?|income)\b)|(?:\bfix(?:ed)?\s+(?:returns?|profits?|income)\b)|guaranteed\s+(?:\d+(?:\.\d+)?\s*%\s*(?:annual\s+)?)?(?:returns?|profits?)|assured\s+(?:returns?|profits?)|(?:guaranteed|assured|fixed|pakka)\s+\d+(?:\.\d+)?\s*%|(?:return|profit)s?\s+(?:ki\s+)?guarantee|guaranteed\s+income|(?:returns?|profits?)\s+(?:are\s+)?guaranteed|गारंटी(?:शुदा)?\s*(?:रिटर्न|मुनाफ[़ाे]*)|पक्क[ाे]\s*(?:रिटर्न|मुनाफ[़ाे]*)|निश्चित\s*(?:रिटर्न|लाभ)/iu,"Potential return assurance; quoted warnings and negation require context.","Remove any actual assurance; state that returns are market-linked.","AMFI-RET");
 match("risk",/zero[\s-]+risk|risk[\s-]+free|no\s+risk|100\s*%\s*safe|bina\s+(?:risk|jokhim)|risk\s+nahi|बिना\s*जोखिम|कोई\s*जोखिम\s*नहीं|शून्य\s*जोखिम/iu,"Potential misleading risk claim; verify context.","Describe applicable risks accurately; do not imply capital or returns are guaranteed.","AMFI-RISK");
 match("gift",/cashback|gift\s*vouchers?|commission\s*rebate|free\s*gift|कैशबैक|उपहार|गिफ्ट\s*वाउचर/iu,"Possible investor inducement; context may be benign.","Check whether the wording offers an investment-linked gift or rebate.","AMFI-GIFTS");
 match("nomenclature",/\b(?:independent financial adviser|independent financial advisor|wealth adviser|wealth advisor|investment adviser|investment advisor)\b/iu,"Potential restricted advisory nomenclature; verify actual registration and context.","Check whether the distributor is separately registered for investment advice and whether the designation is permitted.","AMFI-ID");
 if(context.scheme==="yes") add("scheme","review",null,"Scheme-specific facts and communication scope require review.",promotional?"Confirm applicable AMC approval, facts and disclosures.":"Verify dated official facts and suitability or service context as applicable.","AMFI-ADS");
 if(context.scheme!=="yes"&&context.scheme!=="no") add("scheme-context","review",null,"Scheme-specific status is unknown.","Confirm whether a scheme, AMC, logo or performance is mentioned.","AMFI-ADS");
 if(context.channel==="social"||context.medium==="social"||context.medium==="video") add("social","review",null,"Social-media identity and placement cannot be confirmed from pasted text alone.","Verify the profile and beginning of content, relevant principal and agent names/numbers, and any applicable exceptions.","SEBI-SOC");
 if(promotional&&!/AMFI[\s-]*registered\s+mutual\s+fund\s+distributor|AMFI[\s-]*पंजीकृत\s+म्यूचुअल\s+फंड\s+वितरक/iu.test(text)) add("identity","review",null,"Distributor role identification not detected in supplied text.","Check the complete communication for registered name and distributor role.","AMFI-ID");
 if(promotional&&!sif&&!/mutual fund investments are subject to market risks|म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन/iu.test(text)) add("disclaimer","review",null,"Standard risk wording not detected; applicability must be checked.","Check applicable advertisement code, medium, wording and placement.","SEBI-AD-WARNING");
 if(context.channel==="unknown") add("context","review",null,"Publication context missing.","Identify medium and complete communication before review.",null);

 if(sif){
 if(promotional)add("sif-warning","review",null,"SIF promotional warning and placement require verification against the exact prescribed wording.","Check the final material against SEBI clause 21.13.5; do not substitute the ordinary MF warning.","SEBI-SIF-WARNING");
 if(/(?:\d[\d,.]*\s*(?:lakh|lac|crore|लाख|करोड़)|minimum|threshold|न्यूनतम)/iu.test(text))add("sif-threshold","review",null,"Verify SIF threshold claims, aggregate PAN-level scope and applicable exceptions against the dated source.","Check the current rule and exact investment strategy documents.","SEBI-SIF-THRESHOLD");
 if(/risk.band|riskometer|risk meter/iu.test(text))add("sif-risk-band","review",null,"Verify the specific strategy's dated risk-band.","Check current official strategy documents.","SEBI-SIF-RISK");
 }
 if(promotional){
 match("ad-endorsement",/\b(?:testimonial|celebrity endorsement|ranked no\.?\s*1|number one fund|no\.?\s*1 fund)\b/iu,"Possible testimonial, ranking or endorsement in advertisement.","Confirm advertisement scope and applicable prohibition.","SEBI-AD-ENDORSE");
 match("ad-projection",/\b(?:projected returns?|expected assured|double your money|triple your money)\b/iu,"Potential unsupported projection or exaggerated advertisement claim.","Review assumptions and scope; educational illustrations require separate contextual assessment.","SEBI-AD-TRUTH");
 if(/\b(?:IDCW|dividend|income distribution)\b/iu.test(text))add("idcw","review",null,"IDCW disclosure review may apply.","Verify payout context, rupees per unit, face value and NAV implications where applicable.","SEBI-IDCW");
 if(/\b(?:CAGR|past returns?|historical returns?|annualised|annualized)\b/iu.test(text))add("performance","review",null,"Performance advertisement requires contextual review.","Verify periods, benchmark, plan, expenses and applicable exceptions.","SEBI-PERF");
 }
 if((context.scheme==="yes"||promotional)&&/\b(?:compare|better than|outperform)\b/iu.test(text))add("comparison","review",null,"Comparison may require substantiation.","Check comparable schemes and complete facts.","AMFI-COMPARE");
 if(context.channel==="service"||context.channel==="individual"){
 match("credential",/\b(?:share|send|provide|reply with|tell us)\s+(?:your\s+)?(?:otp|password|pin|cvv)\b/iu,"Possible request for secret credentials; review before sending.","Never ask investors to share OTPs, PINs, passwords or CVVs.",null);
 if(context.channel==="service"&&/\b(?:buy now|invest today|guaranteed returns|cashback)\b/iu.test(text))add("mixed-purpose","review",null,"Service message contains possible promotional content.","Review the communication under its actual marketing purpose.",null);
 }
 return {status:items.length?"Review required":"No pattern matched — human review required",findings:items,mode:"Local rule-based prototype",limitations:"Not a compliance decision. Pattern matching can miss issues or flag educational/negated wording. Source currency and applicability require independent human verification."};
}
