import worker from '../../worker.mjs';
import {fundsRequest} from '../../funds-api.mjs';
export async function onRequest({request,env}){
  if(/^\/api\/stocks(?:\/|$)/.test(new URL(request.url).pathname))return new Response(JSON.stringify({enabled:false,error:'Stock Screener temporarily unavailable',code:'STOCK_PAUSED'}),{status:503,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
  if(new URL(request.url).pathname.startsWith('/api/funds/'))return fundsRequest(request);
  // Fail closed until a D1 binding is configured. Store only aggregate request counts.
  const limiter=env.BETA_DB?{async limit(){
    const day=new Date().toISOString().slice(0,10);
    await env.BETA_DB.prepare('CREATE TABLE IF NOT EXISTS beta_quota (day TEXT PRIMARY KEY, used INTEGER NOT NULL)').run();
    const row=await env.BETA_DB.prepare('INSERT INTO beta_quota(day,used) VALUES (?,1) ON CONFLICT(day) DO UPDATE SET used=used+1 WHERE used<20 RETURNING used').bind(day).first();
    return {success:!!row};
  }}:null;
  return worker.fetch(request,{...env,REVIEW_LIMITER:limiter});
}
