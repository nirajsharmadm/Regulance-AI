// Shared indeterminate processing view. No timers, simulated milestones or API calls.
const coreMarkup=`<svg class="processing-core-svg" viewBox="0 0 320 200" fill="none" aria-hidden="true" focusable="false">
<g stroke="currentColor" opacity=".35" stroke-width="1.1"><path d="M12 34H65L92 61H110M12 100H67L90 77M12 166H65L92 139H110M308 34H255L228 61H210M308 100H253L230 77M308 166H255L228 139H210"/><path d="M34 12v12h42l26 26M286 12v12h-42l-26 26M34 188v-12h42l26-26M286 188v-12h-42l-26-26"/></g>
<g class="processing-nodes" fill="currentColor"><circle cx="12" cy="34" r="3"/><circle cx="12" cy="100" r="3"/><circle cx="12" cy="166" r="3"/><circle cx="308" cy="34" r="3"/><circle cx="308" cy="100" r="3"/><circle cx="308" cy="166" r="3"/><circle cx="34" cy="12" r="2"/><circle cx="286" cy="12" r="2"/><circle cx="34" cy="188" r="2"/><circle cx="286" cy="188" r="2"/></g>
<circle cx="160" cy="100" r="90" stroke="currentColor" stroke-opacity=".15"/><circle cx="160" cy="100" r="82" stroke="currentColor" stroke-opacity=".22" stroke-dasharray="1 5"/>
<g class="processing-orbit"><circle cx="160" cy="100" r="76" stroke="currentColor" stroke-opacity=".25"/><path d="M160 24A76 76 0 0 1 225 61M160 176A76 76 0 0 1 95 139" stroke="#e7c98b" stroke-width="2.5" stroke-linecap="round"/><circle cx="160" cy="24" r="3" fill="#e7c98b"/><circle cx="160" cy="176" r="3" fill="#e7c98b"/></g>
<g class="processing-orbit-inner"><circle cx="160" cy="100" r="65" stroke="currentColor" stroke-width="1.4" stroke-dasharray="42 9 4 9"/><path d="M160 35v8M225 100h-8M160 165v-8M95 100h8" stroke="currentColor" stroke-width="2"/></g>
<path d="M160 50L203 75V125L160 150L117 125V75Z" fill="#164e32" stroke="#78ad85" stroke-width="1.4"/><path d="M160 59L195 79V121L160 141L125 121V79Z" fill="#061d15" stroke="currentColor" stroke-opacity=".35"/>
<g stroke="#e7c98b" stroke-width="2" stroke-linejoin="round"><path d="M160 73l21 12v24l-21 12-21-12V85Z"/><path d="M139 85l21 12 21-12M160 97v24"/></g>
<g class="processing-heart" fill="#e7c98b"><circle cx="160" cy="73" r="3"/><circle cx="139" cy="85" r="3"/><circle cx="181" cy="85" r="3"/><circle cx="160" cy="97" r="4"/><circle cx="160" cy="121" r="3"/></g>
<path d="M109 100H211" class="processing-scan" stroke="#8fd9b6" stroke-width="1.5" stroke-linecap="round"/></svg>`;
export function processingView(title,detail=''){
 const root=document.createElement('div');root.className='processing-view';root.setAttribute('role','status');root.setAttribute('aria-live','polite');root.setAttribute('aria-atomic','true');
 const label=document.createElement('div');label.className='processing-kicker';label.textContent='AEGIS / INTELLIGENCE CORE';
 const visual=document.createElement('div');visual.className='processing-visual';visual.innerHTML=coreMarkup;
 const heading=document.createElement('p');heading.className='processing-title';heading.textContent=title;
 const message=document.createElement('p');message.className='processing-detail';message.textContent=detail||'Processing your request';
 const bar=document.createElement('div');bar.className='processing-stream';bar.setAttribute('aria-hidden','true');bar.append(document.createElement('span'));
 root.append(label,visual,heading,message,bar);return root;
}
