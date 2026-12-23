import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root = fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
const types = {'.mp3':'audio/mpeg', '.jpg':'image/jpeg','.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
  '.css':'text/css', '.svg':'image/svg+xml', '.json':'application/json', '.wasm':'application/wasm'};
const cdn = 'https://cdn.jsdelivr.net/npm/playcanvas@2.8.0/';
const engine = resolve(root, 'node_modules/playcanvas');
const server = createServer(async (req, res) => {
  try {
    const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + (name.endsWith('/') ? name + 'index.html' : name));
    if (!file.startsWith(root + sep)) throw new Error('Outside project');
    const content = await readFile(file);
    res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    res.end(content);
  } catch {
    res.writeHead(404).end('Not found');
  }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
let browser;
try {
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 async function open(width,height){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)});
  await page.route('**/*',async r=>{
   const u=r.request().url();
   if(u.startsWith(origin+'/'))return r.continue();
   if(u.startsWith(cdn))return r.fulfill({body:await readFile(resolve(engine,u.slice(cdn.length))),contentType:'text/javascript'});
   return r.abort()
  });
  return {page,errors};
 }
 async function check(frame,button){
  await frame.locator('#'+button).waitFor({state:'visible',timeout:30000});
  const bounds=await frame.locator('#'+button).evaluate(b=>{
   const p=document.querySelector('.panel'),r=b.getBoundingClientRect();
   return {w:r.width,h:r.height,clipped:r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth,scroll:p.scrollHeight-p.clientHeight,label:b.textContent};
  });
  console.log(button,bounds);
  assert(!bounds.clipped&&bounds.w>=195&&bounds.h>=(button==='start'?56:44)&&bounds.scroll<=1);
 }
 async function snap(page,name){
  if(process.env.WORKSHOP_SHOTS)await page.screenshot({path:process.env.WORKSHOP_SHOTS+'/'+name+'.png'});
 }
 for(const [w,h,id] of [[568,272,'garden'],[390,760,'ombruk'],[844,345,'kaoskontoret'],[740,306,'tanjatetris'],[1280,650,'hagebonanza']]){
  const {page,errors}=await open(w,h);
  await page.route(origin+'/shell',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'})); await page.goto(origin+'/shell');
  const kind=['garden','ombruk'].includes(id)?'job':'arcade';
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><iframe style="position:fixed;inset:0;width:100%;height:100%;border:none" src="/gesamtwerk/load.html?embedded=1&release=gesamtwerk&kind='+kind+'&mission='+id+'&nonce=demo&playMode=timed"></iframe>');
  await page.evaluate(()=>window.onmessage=ev=>{if(ev.data?.type==='gtanja.load.complete')window.result=ev.data});
  const f=page.frames()[1];await f.waitForFunction(()=>window.loadDiagnostics?.().renderer);
  await check(f,'start');await snap(page,id+'-start');
  if(id==='garden'){
   await f.locator('#help').tap();
   await f.locator('#helpPanel summary').tap();
   await f.locator('#closeHelp').tap();
   assert(await f.locator('#helpPanel').isHidden());
  }
  await f.locator('#start').tap();
  await snap(page,id+'-load');await check(f,'autoSecure');
  await f.locator('#manualMode').tap();assert(await f.locator('#steps').isVisible());await f.locator('#manualMode').tap();
  if(id==='garden'){
   for(let i=1;i<=4;i++){
    await f.locator('#pieceNext').tap();
    assert.equal(await f.evaluate(()=>window.loadDiagnostics().metrics.count),i);
   }
   assert.equal(await f.locator('#autoSecure').textContent(),'Sikre alt');
  }
  await f.locator('#autoSecure').tap();
  await check(f,'finish');assert.deepEqual(await f.evaluate(()=>window.loadDiagnostics().issues),[]);
  await snap(page,id+'-ready');await f.locator('#finish').tap();
  await page.waitForFunction(()=>window.result);
  assert(await page.evaluate(()=>result.assisted&&result.score===0&&result.nonce==='demo'));
  assert.deepEqual(errors,[]);await page.close()
 }
 {
  const {page,errors}=await open(844,390);
  await page.goto(origin);await page.locator('#start').tap();
  const game=page.frameLocator('#fjordGame');
  await game.locator('#titleGames').tap({timeout:90000});
  await game.locator('#titleLoad').tap();
  const list=game.locator('#journeyLoadList');
  assert.equal(await list.locator('button').count(),6);
  assert(await game.locator('#journeyContext').isHidden());
  await snap(page,'load-menu');
  await list.locator('[data-load-mission=kaoskontoret]').tap();
  const f=game.frameLocator('#loadFrame');
  for(const id of ['start','autoSecure','finish'])await f.locator('#'+id).tap({timeout:45000});
  await game.locator('#storyChoices .missionSummary').waitFor({state:'visible'});
  await snap(page,'load-ended');
  assert.deepEqual(errors,[]);await page.close()
 }
 for(const [id,mission,mass,count] of [['story:berit','ombruk',75,3],['story:kvist','garden',123,4]]){
  const {page,errors}=await open(844,390);
  await page.goto(origin+'/gesamtwerk/weltbau.html?release=gesamtwerk&qa=load85');
  await page.waitForFunction(()=>typeof window.qaLoadPickup==='function'&&document.getElementById('loading').hidden,null,{timeout:90000});
  const entry=await page.evaluate(id=>window.qaLoadPickup(id),id);assert.equal(entry.mission,mission);
  const frame=page.frameLocator('#loadFrame');
  await check(frame,'start');await snap(page,mission+'-world');await frame.locator('#start').tap({timeout:60000});
  await check(frame,'autoSecure');await frame.locator('#autoSecure').tap({timeout:60000});
  await check(frame,'finish');await snap(page,mission+'-world-ready');await frame.locator('#finish').tap({timeout:60000});
  await page.waitForFunction(({mass,count})=>{const x=window.lightningDiagnostics().load;return !x.active&&x.mass===mass&&x.cargo===count&&x.visible},{mass,count},{timeout:90000});
  const load=await page.evaluate(()=>window.lightningDiagnostics().load);
  assert.equal(load.step,entry.i+1);assert(load.attached&&!load.fallbackVisible);
  console.log('Back on the road',id,load.step,load.mass,load.cargo);
  assert.deepEqual(errors,[]);await page.close();
 }
} finally {await browser?.close();server.close()}
