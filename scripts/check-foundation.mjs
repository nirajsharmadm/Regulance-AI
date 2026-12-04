// Offline foundation gate: Node 20+, no npm install, no API credentials.
import {readdirSync, readFileSync, existsSync, statSync} from 'node:fs';
import {resolve, dirname, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const errors=[];
function walk(dir){
  return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(resolve(dir,e.name)):[resolve(dir,e.name)]);
}
const files=['public','functions','tests','scripts'].flatMap(d=>walk(resolve(root,d)));
files.push(...readdirSync(root).filter(f=>f.endsWith('.mjs')).map(f=>resolve(root,f)));
const js=[...new Set(files.filter(f=>/\.(?:mjs|js)$/.test(f)))];
function run(args,label){
 const result=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit',env:{PATH:process.env.PATH||'',NODE_ENV:'test'}});
 if(result.error||result.status!==0)errors.push(label+(result.error?': '+result.error.message:''));
}
for(const f of js)run(['--check',f],'Syntax: '+relative(root,f));
const pages=files.filter(f=>f.endsWith('.html')&&f.startsWith(resolve(root,'public')+'/'));
for(const page of pages){
 const html=readFileSync(page,'utf8');
 if(!/<title>[^<]+<\/title>/i.test(html))errors.push(relative(root,page)+': missing title');
 for(const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)){
   const value=match[1];
   if(/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(value))continue;
   const path=value.split(/[?#]/)[0];
   if(!path)continue;
   const target=resolve(path.startsWith('/')?resolve(root,'public'):dirname(page),path.replace(/^\//,''));
   if(!existsSync(target))errors.push(relative(root,page)+': missing local resource '+value);
 }
}
const tests=files.filter(f=>f.endsWith('.test.mjs')).sort();
if(!tests.length)errors.push('No regression tests found');
for(const test of tests)run([test],'Regression: '+relative(root,test));
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log('PASS: '+js.length+' JavaScript files, '+pages.length+' HTML pages, '+tests.length+' regression suites.');
