// Only actual quota/rate-limit responses trigger this modal. Never manufacture a result.
export function limitNotice(status,data={}){
 const code=data?.code;
 if(code==='BETA_DAILY_LIMIT'||(status===429&&data?.error==='Rate limit reached')){
  return {title:'AI limit reached',message:'The daily AI request limit has been reached. No result was generated.',detail:'The shared beta quota resets at 5:30 AM IST. Please try again after the reset.'};
 }
 if(code==='GEMINI_429'||code==='TAVILY_429'||status===429){
  return {title:'AI limit reached',message:'The service request limit has been reached. No result was generated.',detail:'Please try again when the service quota is available. Your input has been preserved.'};
 }
 return null;
}
export function showLimitNotice(notice,returnFocus){
 const existing=document.getElementById('ai-limit-dialog');
 if(existing){if(existing.open)return;existing.remove();}
 const dialog=document.createElement('dialog');
 if(typeof dialog.showModal!=='function'){window.alert([notice.title,notice.message,notice.detail].join('\n\n'));return;}
 dialog.id='ai-limit-dialog';dialog.className='ai-limit-dialog';
 dialog.setAttribute('aria-labelledby','ai-limit-title');dialog.setAttribute('aria-describedby','ai-limit-message ai-limit-detail');
 const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
 const icon=el('div','!','ai-limit-icon');icon.setAttribute('aria-hidden','true');
 const title=el('h2',notice.title);title.id='ai-limit-title';
 const message=el('p',notice.message);message.id='ai-limit-message';
 const detail=el('p',notice.detail,'ai-limit-detail');detail.id='ai-limit-detail';
 const close=el('button','Understood','primary');close.type='button';close.onclick=()=>dialog.close();close.autofocus=true;
 dialog.append(el('div','REGULANCE / SYSTEM NOTICE','ai-limit-kicker'),icon,title,message,detail,close);
 dialog.addEventListener('close',()=>{dialog.remove();if(returnFocus?.isConnected&&!returnFocus.disabled)returnFocus.focus();},{once:true});
 document.body.append(dialog);
 try{dialog.showModal();}catch{dialog.remove();window.alert([notice.title,notice.message,notice.detail].join('\n\n'));}
}
