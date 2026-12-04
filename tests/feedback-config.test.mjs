import assert from 'node:assert/strict';
import {isFeedbackUrl,FEEDBACK_FORM_URL} from '../public/feedback-config.js';
assert.ok(FEEDBACK_FORM_URL===''||isFeedbackUrl(FEEDBACK_FORM_URL));
for(const url of ['https://forms.gle/Example123','https://docs.google.com/forms/d/e/example/viewform'])assert.ok(isFeedbackUrl(url),url);
for(const url of ['', 'javascript:alert(1)','http://forms.gle/example','https://forms.gle.evil.com/example','https://forms.gle@evil.com/example','https://docs.google.com/spreadsheets/d/secret/edit','https://docs.google.com/forms/d/example/edit','https://docs.google.com/forms/d/e/example/edit','https://forms.gle/a/b','https://forms.gle/example#test'])assert.equal(isFeedbackUrl(url),false,url);
console.log('Feedback URL validation checks passed (synthetic).');
