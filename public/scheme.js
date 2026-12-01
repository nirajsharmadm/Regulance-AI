import {validateEvidence,evidenceText} from './evidence.js';
const $=id=>document.getElementById(id);const keys=['amc','scheme','plan','option','document','date','url','facts','benchmark','period','method'];let current='';
for(const k of keys)$(k).addEventListener('input',()=>{current='';$('actions').hidden=true;$('result').textContent='Prepare an updated evidence record.';$('note').textContent='';});
$('evidence-form').onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(keys.map(k=>[k,$(k).value.trim()]));const errors=validateEvidence(v);if(errors.length){$('note').textContent=errors.join(' · ');return;}current=evidenceText(v);$('result').textContent=current;$('note').textContent='Required fields present; source authentication still pending.';$('actions').hidden=false;};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(current);$('note').textContent='Notes copied.';}catch{$('note').textContent='Select and copy manually.';}};
$('studio').onclick=()=>{try{sessionStorage.setItem('regulance-scheme-handoff',JSON.stringify({evidence:current}));location.href='./content-studio.html';}catch{$('note').textContent='Copy notes to Content Studio manually.';}};
