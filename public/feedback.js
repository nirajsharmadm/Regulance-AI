import {FEEDBACK_FORM_URL,isFeedbackUrl} from './feedback-config.js';
if(isFeedbackUrl(FEEDBACK_FORM_URL)){const link=document.getElementById('feedback-link');link.href=FEEDBACK_FORM_URL;link.hidden=false;document.getElementById('feedback-status').textContent='Opens Google Forms. No required contact details.';}
