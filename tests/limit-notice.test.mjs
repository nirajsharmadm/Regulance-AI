import assert from 'node:assert/strict';
import {limitNotice} from '../public/limit-notice.js';
assert.match(limitNotice(429,{code:'BETA_DAILY_LIMIT'}).detail,/5:30 AM IST/);
assert.match(limitNotice(429,{error:'Rate limit reached'}).detail,/5:30 AM IST/);
for(const [status,data] of [[502,{code:'GEMINI_429'}],[429,{code:'TAVILY_429'}],[429,{}]]){assert.equal(limitNotice(status,data).title,'AI limit reached');assert.match(limitNotice(status,data).message,/No result was generated/);}
for(const [status,data] of [[502,{code:'GEMINI_500'}],[400,{}],[200,{verdict:'compliant'}],[502,null]])assert.equal(limitNotice(status,data),null);
console.log('12 quota notice assertions passed');
