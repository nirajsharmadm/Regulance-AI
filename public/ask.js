import {limitNotice,showLimitNotice} from './limit-notice.js?v=20261204-limit-v1';
import {processingView} from './processing-view.js?v=aegis3';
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




let answerText='';
const fields=['question','ack','submit'];
const examples=[...document.querySelectorAll('[data-question]')];
function clear(){answerText='';$('draft-output').hidden=true;$('copy').hidden=true;$('answer').replaceChildren();$('sources').replaceChildren();$('note').textContent='';}
$('question').addEventListener('input',clear);$('ack').addEventListener('change',clear);
for(const b of examples)b.onclick=()=>{if(!busy){$('question').value=b.dataset.question;clear();$('question').focus();}};
function lock(on){busy=on;for(const id of fields)$(id).disabled=on;for(const b of examples)b.disabled=on;}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(answerText);$('note').textContent='Answer copied.';}catch{$('note').textContent='Select and copy the answer manually.';}};
$('ask-form').onsubmit=async e=>{e.preventDefault();if(busy)return;const question=$('question').value.trim();if(!question||question.length>4000){$('note').textContent='Enter a question of 1–4,000 characters.';return;}if(!$('ack').checked){$('note').textContent='Confirm consent before asking.';return;}
 clear();lock(true);$('draft-output').hidden=false;$('answer').append(processingView('Preparing your answer…','Consulting the available regulatory knowledge.'));
 try{const config=await status();if(!config?.askRegulance)throw Error('Ask Regulance AI is currently unavailable.');const proof=await token(config);const res=await fetch(remote+'/api/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'ask',text:question,context:{channel:'unknown',scheme:'unknown'},consent:true,turnstileToken:proof}),signal:AbortSignal.timeout(40000)});const data=await res.json();
 const notice=limitNotice(res.status,data);if(notice){clear();showLimitNotice(notice,$('submit'));return;}
 if(!res.ok||!['registry','education','insufficient'].includes(data.kind)||typeof data.answer!=='string'||!Array.isArray(data.sources))throw Error(data.error||'Answer unavailable');
 const label={registry:'Based on available regulatory mappings',education:'General education',insufficient:'Insufficient source coverage'}[data.kind];$('answer').replaceChildren(node('p',label,'panel-kicker'),node('p',data.answer,'draft-copy'),node('p',data.note||'Independent verification required.','small'));
 if(data.sources.length){$('sources').append(node('h3','Source references'));for(const s of data.sources){const card=node('article','','source-entry');card.append(node('h3',s.authority+' · '+s.id),node('p',s.clause),node('p',s.scope),node('p',s.summary),node('p',s.status,'small'));const link=node('a','Open official source ↗');link.href=s.url;link.target='_blank';link.rel='noopener noreferrer';card.append(link);if(s.reviewLabel)card.append(node('p',s.reviewLabel,'small'));if(s.reviewUrl){const newer=node('a','Newer official version — review pending ↗');newer.href=s.reviewUrl;newer.target='_blank';newer.rel='noopener noreferrer';card.append(newer);}$('sources').append(card);}}
 answerText=[data.answer,data.note,...data.sources.map(s=>s.id+' — '+s.clause+' — '+s.url)].filter(Boolean).join('\n\n');$('copy').hidden=false;$('draft-output').scrollIntoView({block:'nearest'});
 }catch(err){$('answer').replaceChildren(node('p','Answer unavailable','empty'));$('note').textContent=String(err.message||'Request failed').slice(0,160);}finally{lock(false);if(widget!==null&&window.turnstile){try{window.turnstile.remove(widget);}catch{}widget=null;}}
};
