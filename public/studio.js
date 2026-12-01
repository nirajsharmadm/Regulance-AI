import {AI_ENDPOINT} from './ai-config.js';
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

const fields=['format','language','purpose','audience','scheme','topic','evidence','ack','submit'];
function reset(){currentDraft='';$('actions').hidden=true;$('result').replaceChildren(node('p','Ready to create','empty'));$('note').textContent='';}
for(const id of fields.filter(id=>id!=='submit'))$(id).addEventListener(['topic','evidence'].includes(id)?'input':'change',reset);
function context(){const format=$('format').value,purpose=$('purpose').value;const social=['caption','reel','carousel','poster'].includes(format);return {channel:social?'social':purpose==='promotion'?'advertisement':purpose==='education'?'education':purpose==='service'?'service':purpose==='individual'?'individual':'unknown',scheme:format==='scheme'?'yes':$('scheme').value,medium:format==='whatsapp'?'whatsapp':format==='email'||format==='newsletter'?'email':format==='reel'?'video':social?'social':format==='website'?'website':format==='calling'?'call':'unknown',audience:$('audience').value};}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(currentDraft);$('note').textContent='Draft copied.';}catch{$('note').textContent='Select and copy the draft manually.';}};
$('review').onclick=()=>{try{sessionStorage.setItem('regulance-draft-handoff',JSON.stringify({text:currentDraft,context:context()}));location.href='./index.html#workspace';}catch{$('note').textContent='Copy the draft and paste it into the scanner manually.';}};
$('draft-form').onsubmit=async e=>{e.preventDefault();if(busy||!$('ack').checked)return;const ctx=context(),evidence=$('evidence').value;if(ctx.scheme==='yes'&&!evidence.trim()){$('note').textContent='Add dated official source notes before drafting scheme-specific content.';return;}
 reset();busy=true;for(const id of fields)$(id).disabled=true;$('result').replaceChildren(node('p','Creating draft…','empty'));
 try{const config=await status();if(!config?.contentStudio)throw Error('Content Studio AI is currently unavailable.');const proof=await token(config);const response=await fetch(remote+'/api/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'draft',text:$('topic').value,context:ctx,brief:{format:$('format').value,language:$('language').value,purpose:$('purpose').value,audience:$('audience').value,evidence},consent:true,turnstileToken:proof}),signal:AbortSignal.timeout(40000)});const data=await response.json();if(!response.ok||typeof data.draft!=='string'||!data.draft.trim())throw Error(data.error||'Draft unavailable');currentDraft=data.draft;$('result').replaceChildren(node('p','Draft — human review required','verdict semi-compliant'),node('p',currentDraft,'draft-copy'),node('h3','Before publishing'),node('p',data.checks||'Verify facts, disclosures and applicability.','reason'));if(Array.isArray(data.findings)&&data.findings.length){const details=document.createElement('details');details.append(node('summary','Local screening flags ('+data.findings.length+')'));for(const f of data.findings)details.append(node('p',f.issue+(f.source?' ['+f.source+']':''),'small'));$('result').append(details);}$('actions').hidden=false;
 }catch(err){$('result').replaceChildren(node('p','Draft unavailable','empty'));$('note').textContent=String(err.message||'Request failed').slice(0,160);}finally{busy=false;for(const id of fields)$(id).disabled=false;if(widget!==null&&window.turnstile){try{window.turnstile.remove(widget);}catch{}widget=null;}}
};

try{const raw=sessionStorage.getItem('regulance-scheme-handoff');if(raw){sessionStorage.removeItem('regulance-scheme-handoff');const v=JSON.parse(raw);if(typeof v.evidence==='string'){ $('format').value='scheme';$('scheme').value='yes';$('topic').value='Draft a neutral scheme explainer from the supplied source notes. Omit unverified facts.';$('evidence').value=v.evidence.slice(0,6000);reset();}}}catch{}
