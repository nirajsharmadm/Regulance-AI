import {limitNotice,showLimitNotice} from './limit-notice.js?v=20261204-limit-v1';
import {processingView} from './processing-view.js?v=aegis3';
import {AI_ENDPOINT} from './ai-config.js';
import {normalizeContext} from './context.js';
import {screen,sources} from './engine.js?v=20261204-source-review';
import {verdict} from './verdict.js?v=20261204-review-v3';
import {stopTracks,frameToFile} from './camera.js';
const $=id=>document.getElementById(id);
const remote=AI_ENDPOINT.replace(/\/$/,'');
const node=(tag,t,cls)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e;};
let mode=null,busy=false,widget=null,previewUrl=null,scriptPromise=null;
const fileLimit=2097152;
let reviewReason='',revisionText='';
let selectedImage=null,cameraStream=null,cameraRevision=0,capturing=false,cameraPending=false;
function hideRewrite(){clearFindings(); reviewReason='';revisionText='';$('full-revision-area').hidden=true;$('revision-output').hidden=true;$('revised-text').textContent='';$('revision-note').textContent='';$('revision-status').textContent='';$('make-compliant').textContent='Revise for review →'; $('rewrite-area').hidden=true;$('rewrite-panel').hidden=true;$('rewrite-toggle').setAttribute('aria-expanded','false');$('rewrite-text').textContent=''; }
function reset(){hideRewrite();$('review-output').hidden=true;$('result').replaceChildren(node('p','Ready to review','empty'));$('note').textContent='';$('count').textContent=$('content').value.length+' / 12,000';}
function render(v,rewrite=''){hideRewrite();$('result').replaceChildren(node('p',v.label,'verdict '+v.label.toLowerCase().replace(/\s+/g,'-')),node('h3','Why'),node('p',v.reason,'reason'),node('p',v.mode+' · Indicative only; not compliance certification.','small'));showFindings(v);if(mode==='text'&&['Semi-compliant','Non-compliant'].includes(v.label)){reviewReason=v.reason.slice(0,600);$('full-revision-area').hidden=false;}if(mode==='creative'&&v.label!=='Compliant'&&typeof rewrite==='string'&&rewrite.trim()){$('rewrite-text').textContent=rewrite.slice(0,1000);$('rewrite-area').hidden=false;}}

function clearFindings(){for(const id of ['findings-area','publication-area']){$(id).hidden=true;$(id).open=false;}for(const id of ['highlighted-text','finding-cards','publication-checks'])$(id).replaceChildren();$('finding-count').textContent='';}
function findingCard(f){const card=node('article',undefined,'source-entry');card.append(node('h3',f.issue),node('p',f.action));if(f.sentence)card.append(node('p',f.sentence,'evidence-quote'));if(f.source&&Object.hasOwn(sources,f.source)){const s=sources[f.source];const link=node('a',s.authority+' · '+s.clause+' ↗');link.href=s.url;link.target='_blank';link.rel='noopener noreferrer';card.append(link,node('p',s.status,'small'),node('p',s.reviewLabel,'small'));if(s.reviewUrl){const newer=node('a','Newer official version — review pending ↗');newer.href=s.reviewUrl;newer.target='_blank';newer.rel='noopener noreferrer';card.append(newer);}}return card;}
function showFindings(v){
 if(mode!=='text')return;
 const findings=Array.isArray(v.findings)?v.findings:[],publication=Array.isArray(v.publication)?v.publication:[];
 const original=$('content').value;
 if(findings.length){$('findings-area').hidden=false;$('finding-count').textContent='('+findings.length+')';
 const spans=findings.filter(f=>Number.isInteger(f.start)&&Number.isInteger(f.end)&&f.start>=0&&f.end<=original.length&&original.slice(f.start,f.end)===f.evidence).sort((x,y)=>x.start-y.start||y.end-x.end);
 if(spans.length){let pos=0;for(const f of spans){if(f.start<pos)continue;$('highlighted-text').append(document.createTextNode(original.slice(pos,f.start)));const mark=node('mark',original.slice(f.start,f.end),f.severity==='claim'?'claim-mark':'review-mark');mark.title=f.sentence||f.evidence;$('highlighted-text').append(mark);pos=f.end;}$('highlighted-text').append(document.createTextNode(original.slice(pos)));}else $('highlighted-text').textContent='No exact local text span identified for these checks.';
 $('finding-cards').append(...findings.slice(0,25).map(findingCard));if(findings.length>25)$('finding-cards').append(node('p','Showing first 25 local findings.','small'));
 }
 if(publication.length){$('publication-area').hidden=false;$('publication-checks').append(...publication.map(findingCard));}
}

function fileError(file){return !file?'Select an image first.':!['image/png','image/jpeg','image/webp'].includes(file.type)?'Use a PNG, JPEG or WebP image.':!file.size||file.size>fileLimit?'Image must be non-empty and no larger than 2 MB.':'';}
function clearPreview(){selectedImage=null;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=null;$('preview').removeAttribute('src');$('preview').hidden=true;$('image-info').textContent='';}
function setMode(next,focus=false){if(busy)return;const previous=mode;mode=next;$('review-workspace').hidden=false;$('open-review').setAttribute('aria-expanded','true');$('review-heading').textContent='Check Compliance';if(previous&&previous!==next){stopCamera();$('form').reset();clearPreview();}const isImage=mode==='creative';$('text-mode').classList.toggle('active',!isImage);$('creative-mode').classList.toggle('active',isImage);$('text-mode').setAttribute('aria-pressed',String(!isImage));$('creative-mode').setAttribute('aria-pressed',String(isImage));$('image-area').hidden=!isImage;$('creative').required=false;$('content').required=!isImage;$('content-label').textContent=isImage?'Optional caption / context':'Content';$('form-title').textContent=isImage?'Creative review':'Content review';$('example').hidden=isImage;$('content').placeholder=isImage?'Add an optional caption or relevant context…':'Paste public or synthetic content for screening…';if(previous!==next)reset();if(focus){$('review-heading').focus({preventScroll:true});$('review-workspace').scrollIntoView({block:'start',behavior:'instant'});}}
$('open-review').onclick=()=>setMode(mode||'text',true);$('text-mode').onclick=()=>setMode('text',true);$('creative-mode').onclick=()=>setMode('creative',true);
$('close-review').onclick=()=>{if(busy)return;const previous=mode;mode=null;stopCamera();$('form').reset();clearPreview();reset();$('review-workspace').hidden=true;$('open-review').setAttribute('aria-expanded','false');for(const id of ['text-mode','creative-mode']){$(id).classList.remove('active');$(id).setAttribute('aria-pressed','false');}$('open-review').focus();};
for(const id of ['content','channel','scheme','medium','audience','stage','ack'])$(id).addEventListener(id==='content'?'input':'change',reset);
function stopCamera(){
 cameraRevision++;cameraPending=false;capturing=false;stopTracks(cameraStream);cameraStream=null;
 const video=$('camera-view');video.pause();video.srcObject=null;$('camera-panel').hidden=true;$('capture-photo').disabled=true;$('open-camera').disabled=busy;$('camera-note').textContent='';
}
function selectImage(file){
 clearPreview();reset();if(!file)return;
 const error=fileError(file);if(error){$('image-info').textContent=error;return;}
 selectedImage=file;previewUrl=URL.createObjectURL(file);$('preview').src=previewUrl;$('preview').hidden=false;$('image-info').textContent=file.name+' · '+Math.ceil(file.size/1024)+' KB';
}
$('creative').onchange=()=>{if(busy||mode!=='creative')return;stopCamera();const file=$('creative').files[0];$('camera-file').value='';selectImage(file);};
$('native-camera').onclick=()=>{if(busy||mode!=='creative')return;stopCamera();$('camera-file').value='';$('camera-file').click();};
$('camera-file').onchange=()=>{if(busy||mode!=='creative')return;const file=$('camera-file').files[0];if(!file)return;stopCamera();$('creative').value='';selectImage(file);};
$('open-camera').onclick=async()=>{
 if(busy||mode!=='creative'||cameraPending)return;
 stopCamera();const rev=++cameraRevision;cameraPending=true;$('open-camera').disabled=true;$('camera-panel').hidden=false;$('camera-note').textContent='Allow camera access to take a photo.';
 if(!navigator.mediaDevices?.getUserMedia){stopCamera();$('camera-note').textContent='Live camera is unavailable. Use device camera or upload a photo.';return;}
 let stream;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});
  if(rev!==cameraRevision||mode!=='creative'||busy){stopTracks(stream);return;}
  cameraStream=stream;cameraPending=false;const video=$('camera-view');video.srcObject=stream;await video.play();
  if(rev!==cameraRevision)return;
  $('capture-photo').disabled=false;$('camera-note').textContent='Position the content in the frame, then capture.';
  for(const track of stream.getVideoTracks())track.addEventListener('ended',()=>{if(cameraStream===stream){stopCamera();$('camera-note').textContent='Camera disconnected. Reopen it or upload a photo.';}},{once:true});
 }catch{
  if(rev!==cameraRevision){if(stream)stopTracks(stream);return;}
  stopCamera();$('camera-note').textContent='Camera access unavailable or denied. Use device camera or upload a photo.';
 }
};
$('stop-camera').onclick=()=>stopCamera();
$('capture-photo').onclick=async()=>{
 if(busy||capturing||mode!=='creative'||!cameraStream)return;capturing=true;const rev=cameraRevision;$('capture-photo').disabled=true;
 try{
  const file=await frameToFile($('camera-view'),fileLimit);
  if(rev!==cameraRevision||mode!=='creative'||busy)return;
  stopCamera();$('creative').value='';$('camera-file').value='';selectImage(file);$('camera-note').textContent='Photo captured. Review the preview before submitting.';
 }catch(err){
  if(rev!==cameraRevision)return;capturing=false;$('capture-photo').disabled=false;$('camera-note').textContent=err.message||'Photo capture failed.';
 }
};
window.addEventListener('pagehide',stopCamera);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(cameraStream||cameraPending))stopCamera();});
$('example').onclick=()=>{$('content').value='Invest today for guaranteed 15% annual returns with zero risk!';$('channel').value='social';$('scheme').value='yes';reset();};
$('clear').onclick=()=>{stopCamera();$('form').reset();clearPreview();reset();};
$('rewrite-toggle').onclick=()=>{const open=$('rewrite-panel').hidden;$('rewrite-panel').hidden=!open;$('rewrite-toggle').setAttribute('aria-expanded',String(open));};
$('copy-rewrite').onclick=async()=>{try{await navigator.clipboard.writeText($('rewrite-text').textContent);$('copy-rewrite').textContent='Copied';}catch{$('copy-rewrite').textContent='Select and copy the wording manually';}};
function lock(on){busy=on;for(const id of ['text-mode','creative-mode','content','creative','channel','scheme','medium','audience','stage','ack','example','clear','submit','close-review','open-review','open-camera','native-camera','camera-file','stop-camera','make-compliant','copy-revision','use-revision'])$(id).disabled=on;$('capture-photo').disabled=true;}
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

$('make-compliant').onclick=async()=>{
 if(busy||mode!=='text'||!reviewReason||!$('ack').checked)return;
 const text=$('content').value,reason=reviewReason;
 const context=normalizeContext({channel:$('channel').value,scheme:$('scheme').value,medium:$('medium').value,audience:$('audience').value,stage:$('stage').value});
 revisionText='';$('revision-output').hidden=true;$('revision-status').textContent='Revising your original content…';lock(true);
 try{
  const config=await status();if(!config?.fullRevision)throw Error('Full-script revision is temporarily unavailable.');
  const proof=await token(config);
  const res=await fetch(remote+'/api/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'revise',text,context,reviewReason:reason,consent:true,turnstileToken:proof}),signal:AbortSignal.timeout(65000)});
  const data=await res.json();
  const notice=limitNotice(res.status,data);if(notice){$('revision-status').textContent='';$('revision-output').hidden=true;showLimitNotice(notice,$('make-compliant'));return;}
  if(!res.ok||typeof data.revised!=='string'||!data.revised.trim()||data.revised.length>12000||data.reviewRequired!==true)throw Error(data.error||'Revision unavailable');
  revisionText=data.revised;$('revised-text').textContent=revisionText;$('revision-note').textContent=data.note||'Verify all facts and applicable publication requirements.';$('revision-output').hidden=false;$('revision-status').textContent='Revised draft — not certified compliant.';$('make-compliant').textContent='Regenerate revision ↗';
 }catch(err){$('revision-status').textContent=String(err.message||'Revision unavailable').slice(0,160);}
 finally{lock(false);if(widget!==null&&window.turnstile){try{window.turnstile.remove(widget);}catch{}widget=null;}}
};
$('copy-revision').onclick=async()=>{if(busy||!revisionText)return;try{await navigator.clipboard.writeText(revisionText);$('revision-status').textContent='Revised content copied.';}catch{$('revision-status').textContent='Select and copy the revised text manually.';}};
$('use-revision').onclick=()=>{if(busy||!revisionText)return;$('content').value=revisionText;reset();$('note').textContent='Revised text loaded. Select Check compliance to review it again.';$('content').focus();};

function encodeFile(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{const str=String(reader.result);resolve({mimeType:file.type,data:str.slice(str.indexOf(',')+1)});};reader.onerror=()=>reject(Error('Image could not be read'));reader.readAsDataURL(file);});}
function unavailable(local,message){if(local)render(verdict(local));else{$('result').replaceChildren(node('p','Review incomplete','verdict review-incomplete'),node('h3','Why'),node('p','The image has not been analysed. No compliance verdict can be issued without contextual AI.','reason'));}$('note').textContent=message;}
$('form').onsubmit=async e=>{e.preventDefault();if(busy||!mode||!$('ack').checked)return;const text=$('content').value;const context=normalizeContext({channel:$('channel').value,scheme:$('scheme').value,medium:$('medium').value,audience:$('audience').value,stage:$('stage').value});const selectedMode=mode;let local=null,file=null;
 try{if(selectedMode==='text')local={...screen(text,context),reviewText:text};else{file=selectedImage;const error=fileError(file);if(error)throw Error(error);}}catch(err){$('note').textContent=err.message;return;}
 stopCamera();lock(true);hideRewrite();$('review-output').hidden=false;$('result').replaceChildren(processingView('Scanning your content…','Checking wording and applicable context.'));$('note').textContent='';
 try{const config=await status();if(!config?.publicAIEnabled||(selectedMode==='creative'&&!config.creativeScanner)){unavailable(local,'Contextual AI is temporarily unavailable.');return;}
 const image=file?await encodeFile(file):undefined;const proof=await token(config);
 const response=await fetch(remote+'/api/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:selectedMode,text,context,image,consent:true,turnstileToken:proof}),signal:AbortSignal.timeout(40000)});const data=await response.json();
 const notice=limitNotice(response.status,data);if(notice){reset();showLimitNotice(notice,$('submit'));return;}
 if(!response.ok||!['compliant','semi-compliant','non-compliant'].includes(data.verdict)||typeof data.reason!=='string'||!data.reason.trim())throw Error(data.error||'AI unavailable');
 const v=local?verdict(local,data):{label:({'compliant':'Compliant','semi-compliant':'Semi-compliant','non-compliant':'Non-compliant'})[data.verdict],reason:data.reason.slice(0,600),mode:'AI-assisted creative screening'};
 render(v,data.rewrite);
 }catch(err){unavailable(local,'AI review unavailable: '+String(err.message||'Request failed').slice(0,160));}finally{lock(false);if(widget!==null&&window.turnstile){try{window.turnstile.remove(widget);}catch{}widget=null;}}
};

try{const raw=sessionStorage.getItem('regulance-draft-handoff');if(raw){sessionStorage.removeItem('regulance-draft-handoff');const draft=JSON.parse(raw);if(typeof draft.text==='string'&&draft.text.trim()){setMode('text',true); $('content').value=draft.text.slice(0,12000);const ctx=normalizeContext(draft.context);for(const key of ['channel','scheme','medium','audience','stage'])$(key).value=ctx[key];reset();}}}catch{}
