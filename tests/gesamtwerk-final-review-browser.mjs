import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root=fileURLToPath(new URL('../',import.meta.url)).replace(/\/$/,'');
const fixture='<!doctype html><meta charset=utf-8><style>[hidden],.readingOff{display:none!important}</style><div id="dialoguePanel" hidden><div id="dialogueFeed"></div><div id="dialogueChoices"></div></div><div id="storyPanel"><p id="storyPrompt"></p><div id="storyChoices"></div></div>';
const server=createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');if(url.pathname==='/fixture'){res.setHeader('Content-Type','text/html');return res.end(fixture)}
 const path=resolve(root,'.'+decodeURIComponent(url.pathname));if(!path.startsWith(root+sep))throw Error();
 res.setHeader('Content-Type',{'.html':'text/html','.mjs':'text/javascript','.css':'text/css'}[extname(path)]??'application/octet-stream');res.end(await readFile(path));
}catch{res.writeHead(404).end()}});
server.listen(0,'127.0.0.1');await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:693,height:320}}),page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/fixture');
 await page.evaluate(async()=>{
  const {installReadingPages}=await import('/gesamtwerk/sightline-01.mjs');const pages=installReadingPages(document);let round=0;window.answers=[];
  function draw(){pages.reset('story');document.getElementById('storyPrompt').textContent='Runde '+(round+1);const choices=document.getElementById('storyChoices');choices.replaceChildren();for(let i=0;i<3;i++){const b=document.createElement('button');b.textContent='Svar '+(i+1);b.onclick=()=>{window.answers.push([round,i]);round++;draw()};choices.append(b)}pages.refresh('story')}
  draw();
 });
 const choice=i=>page.locator('#storyChoices button').nth(i),next=page.locator('#storyPanel .readingNav button').filter({hasText:'Fleire val'});
 assert(await choice(0).isVisible());assert(!(await choice(2).isVisible()));
 await next.click();assert(await choice(2).isVisible());await choice(2).click();
 assert.equal(await page.locator('#storyPrompt').textContent(),'Runde 2');assert(await choice(0).isVisible());assert(!(await choice(2).isVisible()));
 await choice(0).click();assert.deepEqual(await page.evaluate(()=>window.answers),[[0,2],[1,0]]);
 console.log('PASS new story round starts on first page; all options remain actionable');
 // Seed an older shared recording; later candidate operations must not mutate it.
 await page.evaluate(async()=>{const d=await new Promise((ok,no)=>{const r=indexedDB.open('gtanja.radio.local.v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('tracks',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});await new Promise((ok,no)=>{const t=d.transaction('tracks','readwrite');t.objectStore('tracks').put({id:'old',title:'Original'});t.oncomplete=ok;t.onerror=no});d.close()});
 async function studio(release){await page.goto(origin+'/gesamtwerk/radio-studio.html?release='+release);await page.waitForFunction(()=>!!window.radioStudio);await page.evaluate(()=>window.radioStudio.refresh())}
 const r=id=>page.locator('[data-r="'+id+'"]');const bytes=Buffer.alloc(46);bytes.write('RIFF',0);bytes.writeUInt32LE(38,4);bytes.write('WAVEfmt ',8);bytes.writeUInt32LE(16,16);bytes.writeUInt16LE(1,20);bytes.writeUInt16LE(1,22);bytes.writeUInt32LE(8000,24);bytes.writeUInt32LE(16000,28);bytes.writeUInt16LE(2,32);bytes.writeUInt16LE(16,34);bytes.write('data',36);bytes.writeUInt32LE(2,40);
 async function addTrack(name){await r('name').fill(name);await r('license').fill('Original QA fixture');await r('rights').check();await r('file').setInputFiles({name:'fixture.wav',mimeType:'audio/wav',buffer:bytes});await r('form').locator('button[type=submit]').click();await page.waitForFunction(name=>document.querySelector('[data-r=status]').textContent.includes('Importert: '+name),name)}
 const listThemes=()=>page.evaluate(async()=>{const m=await import('/gesamtwerk/tanja-theme-ow11.mjs?v=scope1');return (await m.listThemes()).map(t=>t.id)});
 const theme=()=>page.evaluate(async()=>{const m=await import('/gesamtwerk/tanja-theme-ow11.mjs?v=scope1');await m.storeTheme('country',new Blob([new Uint8Array([1,2])],{type:'audio/wav'}))});
 await studio('gesamtwerk');await addTrack('Kandidat');await theme();assert.equal(await page.evaluate(()=>window.radioStudio.state().count),1);
 await studio('christmas');assert.equal(await page.evaluate(()=>window.radioStudio.state().count),0);assert.deepEqual(await listThemes(),[]);await addTrack('Jul');assert.equal(await page.evaluate(()=>window.radioStudio.state().count),1);
 await studio('gesamtwerk');assert.equal(await page.evaluate(()=>window.radioStudio.state().count),1);assert.match(await r('library').textContent(),/Kandidat/);assert.deepEqual(await listThemes(),['country']);await r('library').getByRole('button',{name:'Fjern'}).click();await page.waitForFunction(()=>window.radioStudio.state().count===0);
 await studio('christmas');assert.match(await r('library').textContent(),/Jul/);
 await page.goto(origin+'/fixture');const old=await page.evaluate(async()=>{const d=await new Promise((ok,no)=>{const r=indexedDB.open('gtanja.radio.local.v1',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});return await new Promise((ok,no)=>{const t=d.transaction('tracks'),r=t.objectStore('tracks').get('old');t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=no})});assert.equal(old.title,'Original');assert.deepEqual(errors,[]);
 console.log('PASS studio import/delete, theme recording and legacy audio are isolated across release namespaces');
 await context.close();
}finally{await browser?.close();await new Promise(ok=>server.close(ok))}
