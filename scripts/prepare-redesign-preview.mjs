import {cp,readFile,writeFile,mkdir,rm,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const root=process.cwd(),out=path.join(root,'dist');
if(process.env.CONTEXT==='production'||process.env.BRANCH==='main')throw Error('Preview build must not publish as production.');
const main=['index.html','services.html','systems.html','portfolio.html','process.html','about.html','resources.html','contact.html','privacy.html','contact-brief.html','industry-benchmarks.html','404.html'];
const support=['_headers','_redirects','robots.txt','sitemap.xml','llms.txt','site.webmanifest'];
const manifest=JSON.parse(await readFile('scripts/preview-media.json','utf8'));
if(manifest.sourceRepository!=='StefanSaladino/website-templates'||manifest.sourceCommit!=='094f2149410ea2b7f339d1e3a8d19ecb371653ee'||manifest.files.length!==19)throw Error('Unexpected pinned asset manifest');
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const name of [...main,...support,'assets','guides','concepts']){const target=path.join(out,name);await mkdir(path.dirname(target),{recursive:true});await cp(path.join(root,name),target,{recursive:true});}
const digest=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
async function fetchAsset(f){if(!/^templates\/oltre-dolomiti\/assets\/[a-z0-9./-]+$/i.test(f.source)||!/^concepts\/oltre-dolomiti\/assets\/[a-z0-9./-]+$/i.test(f.destination)||f.destination.includes('..')||f.source.includes('..'))throw Error('Invalid asset path');let error;for(let n=0;n<3;n++){try{const url='https://raw.githubusercontent.com/'+manifest.sourceRepository+'/'+manifest.sourceCommit+'/'+f.source;const res=await fetch(url,{signal:AbortSignal.timeout(90000)});if(!res.ok)throw Error('HTTP '+res.status);const bytes=Buffer.from(await res.arrayBuffer());if(bytes.length!==f.bytes||digest(bytes)!==f.sha)throw Error('Integrity mismatch '+f.destination);const dest=path.join(out,f.destination);await mkdir(path.dirname(dest),{recursive:true});await writeFile(dest,bytes);console.log('Verified film asset: '+f.destination+' ('+bytes.length+' bytes)');return}catch(e){error=e;await new Promise(r=>setTimeout(r,1000*(n+1)))}}throw Error('Unable to fetch '+f.source+': '+error)}
for(let i=0;i<manifest.files.length;i+=4)await Promise.all(manifest.files.slice(i,i+4).map(fetchAsset));
// Publish exact existing paths for older document URLs as well as canonical guides. Redirects also handle legacy requests.
await mkdir(path.join(out,'assets/docs'),{recursive:true});
for(const [old,newFile] of [['boomer-automation-website-strategy-pricing-guide.pdf','website-strategy-pricing.pdf'],['boomer-automation-website-strategy-pricing-guide-accessible.txt','website-strategy-pricing.txt'],['boomer-automation-paid-ads-strategy-comparison-guide.pdf','social-media-advertising-pricing.pdf'],['boomer-automation-paid-ads-strategy-comparison-guide-accessible.txt','social-media-advertising-pricing.txt']])await cp(path.join(out,'guides',newFile),path.join(out,'assets/docs',old));
async function walk(d){const items=await readdir(d,{withFileTypes:true});const groups=await Promise.all(items.map(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]));return groups.flat()}
const files=await walk(out);let references=0;let codeReferences=0;const htmls=files.filter(x=>x.endsWith('.html'));const stagedOrigin='https://preview.invalid';
for(const file of htmls){const html=await readFile(file,'utf8');if(!/name=["']robots["'][^>]*noindex/i.test(html))throw Error('Missing noindex: '+file);if(/(?:href|src|action)=["']https?:\/\/(?:www\.)?boomerautomation\.com/i.test(html))throw Error('Live site reference: '+file);if(/(?:data-netlify=["']true|<form[^>]*\bnetlify\b)/i.test(html))throw Error('Live form capture: '+file);const relative=path.relative(out,file).split(path.sep).join('/');for(const m of html.matchAll(/<(?:a|img|script|link|iframe|video|audio|source)\b[^>]*?\b(?:href|src|data-src)=["']([^"']+)["']/gi)){const raw=m[1].replaceAll('&amp;','&');if(raw.startsWith('#'))continue;const u=new URL(raw,stagedOrigin+'/'+relative);if(u.origin!==stagedOrigin)continue;let target=path.join(out,decodeURIComponent(u.pathname));let st=await stat(target).catch(()=>null);if(st?.isDirectory()){target=path.join(target,'index.html');st=await stat(target).catch(()=>null)}if(!st&&!path.extname(target)){target+='.html';st=await stat(target).catch(()=>null)}if(!st?.isFile())throw Error('Missing local reference: '+relative+' -> '+raw);references++;}}

 // Validate relative JavaScript imports and literal local asset paths in active code.
 for(const file of files.filter(f=>/\.(css|js|mjs)$/.test(f))){
   const source=await readFile(file,'utf8');
   const relative=path.relative(out,file).split(path.sep).join('/');
   const refs=[];
   if(/\.(js|mjs)$/.test(file)){
     for(const m of source.matchAll(/\b(?:from\s*|import\s*\(?\s*)['"]((?:\.{1,2}\/|\/)[^'"]+)['"]/g))refs.push([m[1],relative]);
     if(relative.startsWith('assets/js/'))for(const m of source.matchAll(/['"]((?:\/assets\/|\/concepts\/)[^'"\s]+)['"]/g))refs.push([m[1],relative]);
   }else{
     for(const m of source.matchAll(/url\(\s*['"]?([^)'"]+)['"]?\s*\)/g))refs.push([m[1].trim(),relative]);
   }
   for(const [raw,base] of refs){
     if(raw.startsWith('#')||raw.startsWith('data:'))continue;
     const u=new URL(raw,stagedOrigin+'/'+base);
     if(u.origin!==stagedOrigin)continue;
     let target=path.join(out,decodeURIComponent(u.pathname));
     let st=await stat(target).catch(()=>null);
     if(st?.isDirectory()){target=path.join(target,'index.html');st=await stat(target).catch(()=>null)}
     if(!st?.isFile())throw Error('Missing code reference: '+base+' -> '+raw);
     codeReferences++;
   }
 }

for(const file of files.filter(f=>/\.(js|mjs)$/.test(f)))execFileSync(process.execPath,['--check',file],{stdio:'inherit'});
console.log('PREVIEW BUILD PASSED: '+htmls.length+' HTML pages, '+references+' local HTML references, '+codeReferences+' local code references, '+manifest.files.length+' verified film assets. No live form or production links.');
