// Set only after the owner publishes and tests the Google respondent form.
// Never insert a form edit URL or private spreadsheet link.
export const FEEDBACK_FORM_URL='';
export function isFeedbackUrl(value){
 if(typeof value!=='string'||!value||value!==value.trim())return false;
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&((u.hostname==='forms.gle'&&/^\/[A-Za-z0-9_-]+$/.test(u.pathname))||(u.hostname==='docs.google.com'&&/^\/forms\/d\/e\/[A-Za-z0-9_-]+\/viewform\/?$/.test(u.pathname)));}catch{return false;}
}
