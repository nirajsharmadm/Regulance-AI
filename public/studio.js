import {HANDOFF_KEY,handoffNotes} from './scheme-handoff.js';
import {limitNotice,showLimitNotice} from './limit-notice.js?v=20261204-limit-v1';
import {processingView} from './processing-view.js?v=aegis3';
import {AI_ENDPOINT} from './ai-config.js';
import {researchRequested} from './research.js';
import {formats,platforms,platformOptions,detailOptions,validSelection,studioContext} from './studio-options.js';
const $=id=>document.getElementById(id);
const remote=AI_ENDPOINT.replace(/\/$/,'');
let widget=null,scriptPromise=null,busy=false,currentDraft='';
const node=(tag,t,cls)=>{const e=document.createElement(tag);e.textContent=t;if(cls)e.className=cls;return e;};
async function status(){try{const r=await fetch(remote+'/api/status',{cache:'no-store',signal:AbortSignal.timeout(10000)});return r.ok?await r.json():null;}catch{return null;}}
async function token(config){
 if(!config?.publicAIEnabled||!config?.turnstileSiteKey)throw Error('AI access is not configured');
 if(!window.turnstile){
  if(!scriptPromise)scriptPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;const timer=setTimeout(()=>{script.remove();reject(Error('Verification script timed out'));},15000);script.onload=()=>{clearTimeout(timer);resolve();};script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('Verification unavailable'));};document.head.append(script);}).catch(e=>{scriptPromise=null;throw e;});
  await scriptPromise;
 }
 return new Promise((resolve,reject)=>{let settled=false;const finish=(value,error)=>{if(settled)return;settled=true;clearTimeout(timeout);error?reject(error):resolve(value);};const timeout=setTimeout(()=>finish(null,Error('Verification timed out')),60000);
 try{if(widget!==null){window.turnstile.remove(widget);widget=null;}widget=window.turnstile.render('#verification',{sitekey:config.turnstileSiteKey,action:'review',appearance:'interaction-only',callback:t=>finish(t),'error-callback':()=>finish(null,Error('Verification unavailable')),'expired-callback':()=>finish(null,Error('Verification expired'))});}catch(e){finish(null,e);}
 });
}



const fields=['format','platform','detail','language','purpose','audience','scheme','topic','evidence','research-mode','output-style','ack'];
function optionList(id,options,placeholder=''){const select=$(id);select.replaceChildren();if(placeholder){const o=node('option',placeholder);o.value='';select.append(o);}for(const [value,label] of options){const o=node('option',label);o.value=value;select.append(o);}select.value=placeholder?'':options[0]?.[0]||'';}
function updateDetail(){const f=$('format').value,p=$('platform').value,choices=detailOptions(f,p);optionList('detail',choices.map(d=>[d,d]),choices.length>1?'':undefined);$('detail-field').hidden=f==='auto'||!p||choices.length<2;}
function updatePlatform(){const f=$('format').value,choices=platformOptions(f);optionList('platform',choices,choices.length>1?'Choose platform…':'');$('platform-field').hidden=f==='auto'||choices.length<2;updateDetail();}
function context(){return studioContext(Object.fromEntries(['format','platform','purpose','scheme','audience'].map(id=>[id,$(id).value])));}
function reset(){currentDraft='';$('copy').textContent='Copy draft';updateResearchHint();$('actions').hidden=true;$('draft-output').hidden=true;$('result').replaceChildren(node('p','Ready to create','empty'));$('note').textContent='';}
function updateResearchHint(){const on=researchRequested($('research-mode').value,$('topic').value);$('research-hint').textContent=on?'Web research will run before drafting. Source links and evidence will appear below the script.':$('research-mode').value==='off'?'Web research disabled. Do not rely on this mode for current facts.':'Automatic research for time-sensitive requests. You can select Research before drafting to force a search.';}
function showResearch(research){if(!research||!Array.isArray(research.sources)||!Array.isArray(research.claims))return;
 const details=document.createElement('details');details.open=true;details.append(node('summary','Web research & source references ('+research.sources.length+')'),node('p','Retrieved: '+new Date(research.searchedAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST · Not a live price feed','small'));
 for(const source of research.sources){let u;try{u=new URL(source.url);}catch{continue;}if(u.protocol!=='https:'||u.username||u.password)continue;
 const card=node('article','','source-entry');card.append(node('h3',source.id+' · '+source.title),node('p',source.domain+(source.official?' · Official domain':'')+' · Published: '+(source.publishedDate||'date not supplied'),'small'));
 const link=node('a','Open source ↗');link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';card.append(link);details.append(card);}
 const evidence=document.createElement('details');evidence.append(node('summary','Claim-by-claim evidence'));
 for(const claim of research.claims){const card=node('article','','source-entry');card.append(node('p',claim.claim));for(const item of claim.evidence)card.append(node('p',item.sourceId+' — '+item.quote,'small'));evidence.append(card);}details.append(evidence,node('p',research.note,'small'));$('result').append(details);
}
function showResearchPreview(preview){
 if(!preview||!Array.isArray(preview.sources))return;
 const box=document.createElement('section');box.append(node('h3','Research results — draft not generated'),node('p','Search: '+(preview.query||'Public topic'),'small'));
 if(preview.reason)box.append(node('p',preview.reason,'reason'));
 for(const source of preview.sources){let url;try{url=new URL(source.url);}catch{continue;}if(url.protocol!=='https:'||url.username||url.password)continue;
  const card=node('article','','source-entry');card.append(node('h3',source.title),node('p',source.domain+' · '+(source.publishedDate||'Publication date not supplied'),'small'),node('p',source.snippet||'','small'));
  const link=node('a','Open source ↗');link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';card.append(link);box.append(card);
 }
 box.append(node('p',preview.note||'These search results require independent verification.','small'));$('result').append(box);
}
function applyFormat(){const scheme=$('format').value==='scheme';updatePlatform();if(scheme){$('scheme').value='yes';$('source-options').open=true;}$('scheme').disabled=scheme||busy;}
optionList('format',Object.entries(formats).map(([id,f])=>[id,f.label]));$('format').value='auto';applyFormat();updateResearchHint();
$('format').onchange=()=>{if(busy)return;const wasScheme=$('scheme').disabled;if(wasScheme&&$('format').value!=='scheme')$('scheme').value='unknown';applyFormat();reset();};
$('platform').onchange=()=>{if(busy)return;updateDetail();reset();};
for(const id of fields.filter(id=>!['format','platform'].includes(id)))$(id).addEventListener(['topic','evidence'].includes(id)?'input':'change',()=>{if(!busy)reset();});
$('scheme').addEventListener('change',()=>{if($('scheme').value==='yes')$('source-options').open=true;});
function lock(on){busy=on;for(const id of [...fields,'submit'])$(id).disabled=on||id==='scheme'&&$('format').value==='scheme';}
function validate(){if(!$('topic').value.trim())return ['topic','Describe the content you want to create.'];if(!validSelection($('format').value,$('platform').value,$('detail').value))return ['platform','Choose the relevant platform and content type.'];if(context().scheme==='yes'&&!$('evidence').value.trim())return ['evidence','Add dated official source notes for this scheme.'];if(!$('ack').checked)return ['ack','Confirm consent before generating.'];return null;}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(currentDraft);$('note').textContent='Content copied — ready to paste.';}catch{$('note').textContent='Select and copy the draft manually.';}};
$('review').onclick=()=>{try{sessionStorage.setItem('regulance-draft-handoff',JSON.stringify({text:currentDraft,context:context()}));location.href='./index.html#workspace';}catch{$('note').textContent='Copy the draft and paste it into the scanner manually.';}};
$('draft-form').onsubmit=async e=>{e.preventDefault();if(busy)return;const error=validate();if(error){const [id,message]=error;if(id==='evidence')$('source-options').open=true;$('note').textContent=message;$(id).focus();return;}
 const ctx=context(),evidence=$('evidence').value;
 const researching=researchRequested($('research-mode').value,$('topic').value);
 const brief={outputStyle:$('output-style').value,researchMode:$('research-mode').value,format:$('format').value,platform:$('platform').value,detail:$('detail').value,language:$('language').value,purpose:$('purpose').value,audience:$('audience').value,evidence};
 let preview=null;reset();lock(true);$('draft-output').hidden=false;$('result').replaceChildren(processingView(researching?'Researching & drafting…':'Creating your draft…',researching?'Retrieving public sources and preparing content.':'Preparing content from your request.'));
 try{const config=await status();if(!config?.contentStudio)throw Error('Content Studio AI is currently unavailable.');if(researching&&!config.webResearch)throw Error('Web research needs activation. No current-data draft generated.');const proof=await token(config);const response=await fetch(remote+'/api/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'draft',text:$('topic').value,context:ctx,brief,consent:true,researchConsent:researching,turnstileToken:proof}),signal:AbortSignal.timeout(researching?65000:40000)});const data=await response.json();const notice=limitNotice(response.status,data);if(notice){reset();showLimitNotice(notice,$('submit'));return;}preview=data.researchPreview||null;if(!response.ok||typeof data.draft!=='string'||!data.draft.trim())throw Error(data.error||'Draft unavailable');currentDraft=data.draft;const isTeleprompter=data.outputStyle==='teleprompter';const draftBox=node('p',currentDraft,isTeleprompter?'draft-copy teleprompter-copy':'draft-copy');$('copy').textContent=isTeleprompter?'Copy teleprompter script':'Copy draft';$('result').replaceChildren(node('p',isTeleprompter?'TELEPROMPTER / SPOKEN SCRIPT · Human review required':'Draft — human review required','small'),draftBox,node('h3','Before publishing'),node('p',data.checks||'Verify facts, disclosures and applicability.','reason'));if(researching&&!data.research)throw Error('Research evidence missing. Draft not available.');showResearch(data.research);if(Array.isArray(data.findings)&&data.findings.length){const details=document.createElement('details');details.append(node('summary','Local screening flags ('+data.findings.length+')'));for(const f of data.findings)details.append(node('p',f.issue+(f.source?' ['+f.source+']':''),'small'));$('result').append(details);}$('actions').hidden=false;$('draft-output').scrollIntoView({block:'nearest'});
 }catch(err){currentDraft='';$('actions').hidden=true;$('result').replaceChildren(node('p','Draft unavailable','empty'));showResearchPreview(preview);$('note').textContent=String(err.message||'Request failed').slice(0,240);}finally{lock(false);if(widget!==null&&window.turnstile){try{window.turnstile.remove(widget);}catch{}widget=null;}}
};
if(location.hash==='#scheme-notes'){
 try{
  const raw=sessionStorage.getItem(HANDOFF_KEY);sessionStorage.removeItem(HANDOFF_KEY);
  if(!raw)throw Error('No current scheme notes. Reopen the screener.');
  const evidence=handoffNotes(JSON.parse(raw));
  $('format').value='scheme';applyFormat();$('purpose').value='education';$('audience').value='internal';$('research-mode').value='off';
  $('topic').value='Prepare a neutral internal scheme research explainer. Omit unverified figures and investment recommendations; identify official documents needed before any public communication.';
  $('evidence').value=evidence;$('source-options').open=true;reset();
  $('scheme-handoff-notice').hidden=false;$('scheme-handoff-notice').textContent='Screener notes imported for internal research. Review the notes and add verified official AMC evidence before public use. Select your platform and content type, then explicitly consent before generating.';
 }catch(err){$('scheme-handoff-notice').hidden=false;$('scheme-handoff-notice').textContent=String(err.message||'Scheme notes unavailable').slice(0,200);}
 history.replaceState(null,'',location.pathname+location.search);
}
