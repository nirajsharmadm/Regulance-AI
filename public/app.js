import {AI_ENDPOINT} from './ai-config.js';
import {screen} from './engine.js';
import {verdict} from './verdict.js';
const $=id=>document.getElementById(id);
let revision=0, busy=false, config=null, widget=null, pending=null;
const remote=AI_ENDPOINT.replace(/\/$/,'');
const node=(tag,t,cls)=>{const e=document.createElement(tag);e.textContent=t;if(cls)e.className=cls;return e;};
function render(v){const out=$('result');out.replaceChildren(node('p',v.label,'verdict '+v.label.toLowerCase()),node('h3','Why'),node('p',v.reason,'reason'),node('p',v.mode+' · Indicative only; not compliance certification.','small'));}
function reset(){revision++;if(pending){pending.reject(Error('Content changed'));pending=null;}busy=false;$('submit').disabled=false;$('result').replaceChildren(node('p','Ready to review','empty'));$('note').textContent='';$('count').textContent=$('content').value.length+' / 12,000';}
for(const id of ['content','channel','scheme','ack'])$(id).addEventListener(id==='content'?'input':'change',reset);
$('example').onclick=()=>{$('content').value='Invest today for guaranteed 15% annual returns with zero risk!';$('channel').value='social';$('scheme').value='yes';reset();};
$('clear').onclick=()=>{$('form').reset();reset();};
async function status(){try{const r=await fetch(remote+'/api/status',{cache:'no-store'});return r.ok?await r.json():null;}catch{return null;}}
async function token(){
 if(!config?.publicAIEnabled||!config?.turnstileSiteKey)throw Error('AI access is not configured');
 if(!window.turnstile){await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=resolve;script.onerror=reject;document.head.append(script);});}
 return new Promise((resolve,reject)=>{let timeout;const finish=(value,error)=>{clearTimeout(timeout);pending=null;error?reject(error):resolve(value);};pending={reject:e=>finish(null,e)};timeout=setTimeout(()=>finish(null,Error('Verification timed out')),90000);
 if(widget!==null){window.turnstile.remove(widget);widget=null;}
 widget=window.turnstile.render('#verification',{sitekey:config.turnstileSiteKey,action:'review',appearance:'interaction-only',callback:t=>finish(t), 'error-callback':()=>finish(null,Error('Verification unavailable')), 'expired-callback':()=>finish(null,Error('Verification expired'))});
 });
}
$('form').onsubmit=async e=>{e.preventDefault();if(busy||!$('ack').checked)return;const rev=++revision;const text=$('content').value;const context={channel:$('channel').value,scheme:$('scheme').value};let local;try{local={...screen(text,context),reviewText:text};}catch(err){$('note').textContent=err.message;return;}
 busy=true;$('submit').disabled=true;$('result').replaceChildren(node('p','Reviewing content…','empty'));$('note').textContent='';
 try{config=await status();if(rev!==revision)return;if(!config?.publicAIEnabled){render(verdict(local));$('note').textContent='Contextual AI is temporarily unavailable.';return;}const proof=await token();if(rev!==revision)return;const response=await fetch(remote+'/api/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,context,consent:true,turnstileToken:proof})});const data=await response.json();if(!response.ok||!data.verdict||!data.reason)throw Error(data.error||'AI unavailable');if(rev===revision)render(verdict(local,data));}
 catch(err){if(rev===revision){render(verdict(local));$('note').textContent='AI review unavailable: '+String(err.message||'Request failed').slice(0,160);}}finally{if(rev===revision){busy=false;$('submit').disabled=false;}}
};
