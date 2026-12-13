import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root = fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
const types = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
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

async function check(name, entry, expectedPath, options, run, init) {
  const page = await browser.newPage(options);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(cdn + '**', async route => {
    const file = resolve(engine, new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1]);
    if (!file.startsWith(engine + sep)) return route.abort();
    await route.fulfill({body: await readFile(file), contentType: 'text/javascript'});
  });
  try {
    if (init) await page.addInitScript(init);
    await page.goto(origin + entry);
    await page.waitForURL(url => url.pathname === expectedPath);
    await page.waitForFunction(() => {
      const loading = document.querySelector('#loading');
      return loading?.hidden || loading?.textContent.includes('Oppstartsfeil');
    }, null, {timeout: 60000});
    assert.equal(await page.locator('#loading').isHidden(), true, await page.locator('#loading').textContent());
    await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
    await page.waitForFunction(() => window.lightningDiagnostics?.().titleHero?.active, null, {timeout:60000});
    if (run) await run(page);
    assert.deepEqual(errors, [], 'Unhandled browser errors');
    console.log('PASS ' + name);
  } finally {
    await page.close();
  }
}

import {setupPad} from './load-pad-browser.mjs';
import {directionIndex} from '../preview-ow3/gamepad-tv-gp1.mjs';

async function mainNav(page,pad,root,target){
 const moves={up:12,down:13,left:14,right:15};
 for(let j=0;j<30;j++){
  const {current,goal,points}=await page.evaluate(({root,target})=>{
   const nodes=[...document.querySelector(root).querySelectorAll('button,select,input:not([type=hidden]):not([type=file]),summary,a[href]')].filter(e=>!e.disabled&&!e.closest('[hidden],[inert]')&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden');
   return {current:nodes.indexOf(document.activeElement),goal:nodes.findIndex(e=>e.matches(target)),points:nodes.map(e=>{const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})};
  },{root,target});
  assert(goal>=0,'Missing '+target);
  if(current===goal){await pad.pulse(0);return}
  const seen=new Set(),q=[[Math.max(0,current),[]]];let route;
  while(q.length){const [i,track]=q.shift();if(seen.has(i))continue;seen.add(i);if(i===goal){route=track;break}for(const d of Object.keys(moves))q.push([directionIndex(points,i,d),[...track,d]]);}
  assert(route?.length,'Unreachable '+target);
  await pad.pulse(moves[route[0]]);
 }
 assert.fail('Navigation timeout '+target);
}
async function run(page) {
 const pad=await setupPad(page);
 const tetris=process.env.GTANJA_TANJATETRIS==='1';
 const mission=tetris?'tanjatetris':'kulekunst';
 await mainNav(page,pad,'#titleScreen','#titleGames');
 await page.locator('#titleAcademy').waitFor({state:'visible'});
 await mainNav(page,pad,'#titleScreen','#titleLoad');
 await page.locator('#journeyLoadOptions').waitFor({state:'visible'});
 const before=await page.evaluate(()=>window.lightningDiagnostics());
 await mainNav(page,pad,'#journeyPanel','[data-load-mission='+mission+']');
 await page.locator('#loadOverlay').waitFor({state:'visible'});
 const frame=await (await page.locator('#loadFrame').elementHandle()).contentFrame();
 await frame.waitForFunction(()=>window.loadDiagnostics?.().renderer,null,{timeout:45000});
 assert.equal(new URL(frame.url()).pathname,process.env.GTANJA_GESAMTWERK==='1'?'/preview-ow3/load.html':'/fjord-drive/load.html');if(process.env.GTANJA_GESAMTWERK==='1')assert.equal(new URL(frame.url()).searchParams.get('release'),'gesamtwerk');
 assert.equal(new URL(frame.url()).searchParams.get('mission'),mission);
 console.log('Reached actual canonical workshop');
 assert.equal(await frame.evaluate(()=>typeof window.gtanjaLoadPad),'function','No controller handoff in canonical workshop');
 await pad.focusViaPad(frame,'body',{css:'#start'},true);
 await frame.waitForFunction(()=>window.loadDiagnostics().state.elapsed>.15);
 console.log('Started '+mission+' with the controller');
 await pad.pulse(2);
 await frame.locator('#loadPad .loadPadBed').waitFor({state:'visible'});
 // Keep a spare connected with confirm and D-pad already held. Neither may
 // take over the cargo cursor or acknowledge the pause on active-pad loss.
 const sparePoll=await page.evaluate(()=>{
  const primary=navigator.getGamepads;
  const spare={connected:true,index:1,id:'DualSense Wireless Controller',mapping:'standard',
    axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===0||i===15,value:Number(i===0||i===15)}))};
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[...primary(),spare]});
  window.__testRemoveLoadSpare=()=>Object.defineProperty(navigator,'getGamepads',{configurable:true,value:primary});
  return window.__testLoadPad();
 });
 await pad.pollAfter(sparePoll+4);
 await page.evaluate(()=>window.__testLoadConnection(false));
 await frame.locator('#loadPadPaused').waitFor({state:'visible'});
 console.log('Active-pad disconnect paused even with held spare');
 const snapshot=()=>frame.evaluate(()=>({state:window.loadDiagnostics().state,progress:document.querySelector('#progressLabel').textContent,cursor:document.querySelector('#loadPad output').textContent}));
 const pausedState=await snapshot();
 let frameCount=await page.evaluate(()=>window.__testLoadPad());
 await pad.pollAfter(frameCount+8);
 assert(await frame.locator('#loadPadPaused').isVisible(),'Held spare must not resume');
 assert.deepEqual(await snapshot(),pausedState,'Held spare must not alter timer, cargo, or cursor');
 const paused=pausedState.state.elapsed;
 frameCount=await page.evaluate(()=>{window.__testRemoveLoadSpare();return window.__testLoadPad()});
 await pad.pollAfter(frameCount+3);
 const n=await page.evaluate(()=>{window.__testLoadPad(0,1);return window.__testLoadConnection(true)});
 await pad.pollAfter(n+4);
 assert(await frame.locator('#loadPadPaused').isVisible(),'Held A must not resume on reconnect');
 assert.equal(await frame.evaluate(()=>window.loadDiagnostics().state.elapsed),paused);
 await pad.setButton(0,0);await pad.pulse(0);
 await frame.locator('#loadPadPaused').waitFor({state:'hidden'});
 await pad.pulse(2);
 const cursor=frame.locator('#loadPad output');
 let [cx,cz]=(await cursor.textContent()).match(/(-?\d+) \/ (\d+) cm$/).slice(1).map(Number);
 const positions=tetris?[[-30,60],[45,60],[-45,160],[30,160],[-30,60],[45,60],[30,160]]:[[-25,115],[25,115],[25,40],[-25,40]];
 for(const [i,[x,z]] of positions.entries()){
  for(const [axis,goal,minus,plus] of [['x',x,14,15],['z',z,13,12]]){
   const old=axis==='x'?cx:cz;
   const delta=goal-old;
   await page.evaluate(({delta,minus,plus})=>new Promise(resolve=>{
    const getPad=navigator.getGamepads,button=delta<0?minus:plus;
    let ticks=0,remaining=Math.abs(delta)/5*2;
    if(!remaining){resolve();return}
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{
     const pads=getPad();
     if(ticks>=remaining){Object.defineProperty(navigator,'getGamepads',{configurable:true,value:getPad});resolve();return pads}
     if(ticks++%2)return pads;
     return pads.map(p=>({...p,buttons:p.buttons.map((b,i)=>i===button?{value:1,pressed:true}:b)}));
    }});
   }),{delta,minus,plus});
   if(axis==='x')cx=goal;else cz=goal;
  }
  assert.match(await cursor.textContent(),new RegExp(' · '+x+' / '+z+' cm$'));
  await pad.pulse(0);
  assert.match(await frame.locator('#progressLabel').textContent(),new RegExp('^'+(i+1)+'/'+positions.length+' lasta'));
  if(i<positions.length-1)await pad.pulse(5);
  console.log('Placement',i+1);
 }
 await pad.pulse(1);
 await pad.focusViaPad(frame,'body',{css:'[data-step=rig]'},true);
 await pad.focusViaPad(frame,'body',{css:'#groupRig'},true);
 assert.equal(await frame.locator('#progressLabel').textContent(),positions.length+'/'+positions.length+' lasta · '+positions.length+' sikra');
 await pad.focusViaPad(frame,'body',{css:'[data-step=check]'},true);
 await pad.focusViaPad(frame,'body',{css:'#finish'},true);
 await page.locator('#loadOverlay').waitFor({state:'hidden'});
 if(process.env.GTANJA_GESAMTWERK==='1'){await page.locator('#storyPanel').waitFor({state:'visible'});assert.match(await page.locator('#storySpeaker').textContent(),/OPPDRAG FULLFØRT/);await mainNav(page,pad,'#storyPanel','#storyChoices button:last-child');await page.locator('#storyPanel').waitFor({state:'hidden'});}
 const end=await page.evaluate(()=>window.lightningDiagnostics());
 assert.equal(end.load.active,null);
 assert.equal(end.journey.world,'city');
 assert.equal(end.journey.paused,false);
 assert.deepEqual(end.homeState,before.homeState);
 assert(Math.hypot(before.position.x-end.position.x,before.position.z-end.position.z)<.25);
 console.log('Canonical workshop completion, reconnect freeze, unpaused city return');
}
try {
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Canonical Load Master', process.env.GTANJA_GESAMTWERK==='1'?'/gesamtwerk-test.html':'/',process.env.GTANJA_GESAMTWERK==='1'?'/preview-ow3/weltbau.html':'/fjord-drive/weltbau.html',{viewport:{width:960,height:540}},run);
} finally {
 if(browser)await browser.close();
 await new Promise(resolveClose=>server.close(resolveClose));
}
