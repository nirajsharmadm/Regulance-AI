import {AI_ENDPOINT} from './ai-config.js';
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


const fields=['format','platform','detail','language','purpose','audience','scheme','topic','evidence','ack'];
const panels=[...document.querySelectorAll('.wizard-step')];
let stepIndex=0;
function optionList(id,options,placeholder){const select=$(id);select.replaceChildren();const empty=node('option',placeholder);empty.value='';select.append(empty);for(const [value,label] of options){const o=node('option',label);o.value=value;select.append(o);}}
optionList('format',Object.entries(formats).map(([id,f])=>[id,f.label]),'Select content format…');
function updatePlatform(){optionList('platform',platformOptions($('format').value),'Select platform…');updateDetail();}
function updateDetail(){optionList('detail',detailOptions($('format').value,$('platform').value).map(d=>[d,d]),'Select content type…');}
function context(){return studioContext(Object.fromEntries(['format','platform','purpose','scheme','audience'].map(id=>[id,$(id).value])));}
function reset(){currentDraft='';$('actions').hidden=true;$('draft-output').hidden=true;$('result').replaceChildren(node('p','Ready to create','empty'));$('note').textContent='';}
function summary(){const f=$('format').value,p=$('platform').value;const values=[formats[f]?.label,platforms[p]?.label,$('detail').value,...['language','purpose','audience','scheme'].map(id=>$(id).value?$(id).selectedOptions[0]?.textContent:'')].filter(Boolean);$('brief-summary').textContent=values.join(' · ');$('brief-summary').hidden=values.length===0;}
function showStep(index,focus=false){stepIndex=Math.max(0,Math.min(panels.length-1,index));panels.forEach((p,i)=>{p.hidden=i!==stepIndex;});$('step-count').textContent='Step '+(stepIndex+1)+' of '+panels.length;$('step-progress').value=stepIndex+1;$('back-step').hidden=stepIndex===0;$('next-step').hidden=stepIndex===panels.length-1;$('submit').hidden=stepIndex!==panels.length-1;$('note').textContent='';summary();if(focus){const el=$(fields[stepIndex]);if(el&&!el.disabled)el.focus({preventScroll:true});}}
function errorAt(i){const value=$(fields[i]).value.trim();if(i===0&&!Object.hasOwn(formats,value))return 'Choose a content format.';if(i===1&&!platformOptions($('format').value).some(([id])=>id===value))return 'Choose a platform.';if(i===2&&!validSelection($('format').value,$('platform').value,value))return 'Choose a platform-specific content type.';if(i>=3&&i<=7&&!value)return 'Complete this step before continuing.';if(i===8&&context().scheme==='yes'&&!value)return 'Add dated official source notes for this scheme.';if(i===9&&!$('ack').checked)return 'Confirm consent before generating.';return '';}
function advance(){if(busy)return;const error=errorAt(stepIndex);if(error){$('note').textContent=error;return;}showStep(stepIndex+1,true);}
$('format').onchange=()=>{updatePlatform();$('scheme').value=$('format').value==='scheme'?'yes':'';$('scheme').disabled=$('format').value==='scheme';reset();summary();};
$('platform').onchange=()=>{updateDetail();reset();summary();};
for(const id of fields.filter(id=>!['format','platform'].includes(id)))$(id).addEventListener(['topic','evidence'].includes(id)?'input':'change',()=>{reset();summary();});
$('next-step').onclick=advance;
$('back-step').onclick=()=>{if(!busy)showStep(stepIndex-1,true);};
function lock(on){busy=on;for(const id of [...fields,'submit','next-step','back-step'])$(id).disabled=on||id==='scheme'&&$('format').value==='scheme';}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(currentDraft);$('note').textContent='Draft copied.';}catch{$('note').textContent='Select and copy the draft manually.';}};
$('review').onclick=()=>{try{sessionStorage.setItem('regulance-draft-handoff',JSON.stringify({text:currentDraft,context:context()}));location.href='./index.html#workspace';}catch{$('note').textContent='Copy the draft and paste it into the scanner manually.';}};
$('draft-form').onsubmit=async e=>{e.preventDefault();if(busy)return;if(stepIndex!==panels.length-1){advance();return;}for(let i=0;i<panels.length;i++){const error=errorAt(i);if(error){showStep(i,true);$('note').textContent=error;return;}}
 const ctx=context(),evidence=$('evidence').value;
 const brief={format:$('format').value,platform:$('platform').value,detail:$('detail').value,language:$('language').value,purpose:$('purpose').value,audience:$('audience').value,evidence};
 reset();lock(true);$('draft-output').hidden=false;$('result').replaceChildren(node('p','Creating draft…','empty'));
 try{const config=await status();if(!config?.contentStudio)throw Error('Content Studio AI is currently unavailable.');const proof=await token(config);const response=await fetch(remote+'/api/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'draft',text:$('topic').value,context:ctx,brief,consent:true,turnstileToken:proof}),signal:AbortSignal.timeout(40000)});const data=await response.json();if(!response.ok||typeof data.draft!=='string'||!data.draft.trim())throw Error(data.error||'Draft unavailable');currentDraft=data.draft;$('result').replaceChildren(node('p','Draft — human review required','verdict semi-compliant'),node('p',currentDraft,'draft-copy'),node('h3','Before publishing'),node('p',data.checks||'Verify facts, disclosures and applicability.','reason'));if(Array.isArray(data.findings)&&data.findings.length){const details=document.createElement('details');details.append(node('summary','Local screening flags ('+data.findings.length+')'));for(const f of data.findings)details.append(node('p',f.issue+(f.source?' ['+f.source+']':''),'small'));$('result').append(details);}$('actions').hidden=false;$('draft-output').scrollIntoView({block:'nearest'});
 }catch(err){$('result').replaceChildren(node('p','Draft unavailable','empty'));$('note').textContent=String(err.message||'Request failed').slice(0,160);}finally{lock(false);if(widget!==null&&window.turnstile){try{window.turnstile.remove(widget);}catch{}widget=null;}}
};
updatePlatform();showStep(0);
try{const raw=sessionStorage.getItem('regulance-scheme-handoff');if(raw){sessionStorage.removeItem('regulance-scheme-handoff');const v=JSON.parse(raw);if(typeof v.evidence==='string'&&v.evidence.trim()){ $('format').value='scheme';updatePlatform();$('scheme').value='yes';$('scheme').disabled=true;$('topic').value='Draft a neutral scheme explainer from the supplied source notes. Omit unverified facts.';$('evidence').value=v.evidence.slice(0,6000);reset();showStep(1);}}}catch{}
