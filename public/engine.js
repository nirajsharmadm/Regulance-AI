export const sources = {
  "AMFI-RET": {
    "authority": "AMFI",
    "title": "Code of Conduct for Mutual Fund Distributors (April 2022)",
    "clause": "3(g)–(h), p. 5",
    "url": "https://www.amfiindia.com/Themes/Theme1/downloads/RevisedCodeofConductforMutualFundDistributors-April2022.pdf",
    "summary": "Avoid indicative or assured returns for a particular scheme or transaction.",
    "status": "source inspected; current applicability needs human sign-off"
  },
  "AMFI-ID": {
    "authority": "AMFI",
    "title": "Code of Conduct for Mutual Fund Distributors (April 2022)",
    "clause": "5(g), p. 7",
    "url": "https://www.amfiindia.com/Themes/Theme1/downloads/RevisedCodeofConductforMutualFundDistributors-April2022.pdf",
    "summary": "Distributor name and role identification; restricted advisory nomenclature.",
    "status": "source inspected; current applicability needs human sign-off"
  },
  "AMFI-ADS": {
    "authority": "AMFI",
    "title": "FAQs on role of MFDs and advertisements",
    "clause": "Q10 and Q13, pp. 4–5",
    "url": "https://www.amfiindia.com/Themes/Theme1/downloads/FAQsonRoleofMFDsAdvts.pdf",
    "summary": "Review scheme recommendations, performance commentary and prior AMC approval for scheme-specific material.",
    "status": "source inspected; current applicability needs human sign-off"
  },
  "AMFI-GIFTS": {
    "authority": "AMFI",
    "title": "Code of Conduct for Mutual Fund Distributors (April 2022)",
    "clause": "1(d), p. 1",
    "url": "https://www.amfiindia.com/Themes/Theme1/downloads/RevisedCodeofConductforMutualFundDistributors-April2022.pdf",
    "summary": "Avoid investor inducements through gifts or commission rebates.",
    "status": "source inspected; current applicability needs human sign-off"
  },
  "SEBI-SOC": {
    "authority": "SEBI",
    "title": "EoDI social media disclosure circular, 26 February 2026",
    "clause": "4.1(i), (iv)–(vi); effective 1 May 2026",
    "url": "https://www.sebi.gov.in/legal/circulars/feb-2026/ease-of-doing-investment-eodi-disclosure-of-registered-name-and-registration-number-by-sebi-regulated-entities-and-their-agents-on-social-media-platforms-smps-_100005.html",
    "summary": "Check agent and relevant principal identification at content beginning and profile, subject to applicability.",
    "status": "source inspected; current applicability needs human sign-off"
  }
};
export function screen(text,context={}){
 if(typeof text!=="string"||!text.trim()||text.length>12000) throw Error("Enter 1–12,000 characters of public or synthetic content.");
 if(!["social","advertisement","education","unknown"].includes(context.channel)) context={...context,channel:"unknown"};
 const items=[]; const add=(id,severity,evidence,issue,action,source)=>items.push({id,severity,evidence,issue,action,source});
 const match=(id,rx,issue,action,source)=>{const m=text.match(rx);if(m)add(id,"review",m[0],issue,action,source)};
 match("returns",/(?:\b\d+(?:\.\d+)?\s*%\s*(?:p\.?a\.?\s*)?(?:fix(?:ed)?|guaranteed|assured|pakka|certain)\s*(?:annual\s+)?(?:returns?|profits?|income)\b)|(?:\bfix(?:ed)?\s+(?:returns?|profits?|income)\b)|guaranteed\s+(?:\d+(?:\.\d+)?\s*%\s*(?:annual\s+)?)?(?:returns?|profits?)|assured\s+(?:returns?|profits?)|(?:guaranteed|assured|fixed|pakka)\s+\d+(?:\.\d+)?\s*%|(?:return|profit)s?\s+(?:ki\s+)?guarantee|guaranteed\s+income|(?:returns?|profits?)\s+(?:are\s+)?guaranteed|गारंटी(?:शुदा)?\s*(?:रिटर्न|मुनाफ[़ाे]*)|पक्क[ाे]\s*(?:रिटर्न|मुनाफ[़ाे]*)|निश्चित\s*(?:रिटर्न|लाभ)/iu,"Potential return assurance; quoted warnings and negation require context.","Remove any actual assurance; state that returns are market-linked.","AMFI-RET");
 match("risk",/zero[\s-]+risk|risk[\s-]+free|no\s+risk|100\s*%\s*safe|bina\s+(?:risk|jokhim)|risk\s+nahi|बिना\s*जोखिम|कोई\s*जोखिम\s*नहीं|शून्य\s*जोखिम/iu,"Potential misleading risk claim; verify context.","Describe applicable risks accurately; do not imply capital or returns are guaranteed.","AMFI-RET");
 match("gift",/cashback|gift\s*vouchers?|commission\s*rebate|free\s*gift|कैशबैक|उपहार|गिफ्ट\s*वाउचर/iu,"Possible investor inducement; context may be benign.","Check whether the wording offers an investment-linked gift or rebate.","AMFI-GIFTS");
 match("nomenclature",/\b(?:independent financial adviser|independent financial advisor|wealth adviser|wealth advisor|investment adviser|investment advisor)\b/iu,"Potential restricted advisory nomenclature; verify actual registration and context.","Check whether the distributor is separately registered for investment advice and whether the designation is permitted.","AMFI-ID");
 if(context.scheme==="yes") add("scheme","review",null,"Scheme-specific material needs approval and recommendation/performance review.","Confirm AMC approval and applicable disclosures; do not issue public suitability recommendations.","AMFI-ADS");
 if(context.scheme!=="yes"&&context.scheme!=="no") add("scheme-context","review",null,"Scheme-specific status is unknown.","Confirm whether a scheme, AMC, logo or performance is mentioned.","AMFI-ADS");
 if(context.channel==="social") add("social","review",null,"Social-media identity and placement cannot be confirmed from pasted text alone.","Verify the profile and beginning of content, relevant principal and agent names/numbers, and any applicable exceptions.","SEBI-SOC");
 if(context.channel!=="education"&&!/AMFI[\s-]*registered\s+mutual\s+fund\s+distributor|AMFI[\s-]*पंजीकृत\s+म्यूचुअल\s+फंड\s+वितरक/iu.test(text)) add("identity","review",null,"Distributor role identification not detected in supplied text.","Check the complete communication for registered name and distributor role.","AMFI-ID");
 if(context.channel==="advertisement"&&!/mutual fund investments are subject to market risks|म्यूचुअल फंड निवेश बाजार जोखिमों के अधीन/iu.test(text)) add("disclaimer","review",null,"Standard risk wording not detected; applicability must be checked.","Check applicable advertisement code, medium, wording and placement.",null);
 if(context.channel==="unknown") add("context","review",null,"Publication context missing.","Identify medium and complete communication before review.",null);
 return {status:items.length?"Review required":"No pattern matched — human review required",findings:items,mode:"Local rule-based prototype",limitations:"Not a compliance decision. Pattern matching can miss issues or flag educational/negated wording. Source currency and applicability require independent human verification."};
}
