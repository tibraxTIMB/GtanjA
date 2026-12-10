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

async function check(name, entry, expectedPath, options, run) {
  const page = await browser.newPage(options);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(cdn + '**', async route => {
    const file = resolve(engine, new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1]);
    if (!file.startsWith(engine + sep)) return route.abort();
    await route.fulfill({body: await readFile(file), contentType: 'text/javascript'});
  });
  try {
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

try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  const portrait=process.env.GTANJA_HITCH_PORTRAIT==='1';
  const compactLandscape=process.env.GTANJA_HITCH_LANDSCAPE==='1';
  if(process.env.GTANJA_HITCH_FULL!=='1')await check('BIR CITY: fri sikt når ein ryggjer i Plug & Pray', '/preview-ow3/weltbau.html?entry=menu','/preview-ow3/weltbau.html',
    {viewport:portrait?{width:320,height:568}:{width:852,height:393},isMobile:true,hasTouch:true},async page=>{
      const visible=id=>page.locator('#'+id).isVisible();
      const state=()=>page.evaluate(()=>({labels:['hitchCoach','hitchChecklist','hitchDistance','hitchAlign','hitchCabin','hitchClose'].map(id=>[id,getComputedStyle(document.getElementById(id)).display]),
        next:document.getElementById('hitchNext').disabled,
        moving:document.getElementById('hitchDock').hasAttribute('data-moving'),
        distance:window.lightningDiagnostics().position.distance}));
      await page.locator('#titleQuickManual').tap({timeout:20000});
      await page.locator('#hitchDock').waitFor({state:'visible',timeout:20000});
      assert(await visible('hitchCoach')&&await visible('hitchChecklist'));
      if(portrait||compactLandscape){
        const sizes=portrait?[[320,568],[360,640],[393,852]]:[[852,393],[640,360],[568,320]];
        for(const [width,height] of sizes){
          await page.setViewportSize({width,height});
          const bounds=await page.evaluate(()=>Object.fromEntries(['hitchClose','hitchAlign','hitchCabin','hitchNext','hitchDock','brake','gas','hand','left'].map(id=>{
            const {x,y,width,height}=document.getElementById(id).getBoundingClientRect();
            return [id,{x,y,width,height}];
          })));
          console.log('HITCH MOBILE',JSON.stringify({width,height,bounds}));
          assert(bounds.hitchClose.width>=44&&bounds.hitchClose.height>=44,'Close needs a usable touch target');
          assert(bounds.hitchCabin.height>=44&&bounds.hitchNext.height>=44,'Camera and lock need usable touch targets');
          const overlaps=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
          for(const id of ['gas','brake','hand','left']) assert(!overlaps(bounds.hitchDock,bounds[id]),'Stopped dock cannot cover '+id);
          assert(bounds.hitchAlign.height>=44&&bounds.hitchAlign.width>=44,'Alignment camera needs a usable touch target');
          for(const id of ['hitchClose','hitchCabin','gas','brake','hand','left']) await page.locator('#'+id).tap({trial:true});
        }
      }
      const start=await state();
      const cdp=(portrait||compactLandscape)?await page.context().newCDPSession(page):null;
      const touchStart=async id=>{
        const p=await page.locator('#'+id).boundingBox();
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x+p.width/2,y:p.y+p.height/2,id:1}]});
      };
      const touchEnd=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      if(cdp)await touchStart('brake');else await page.keyboard.down('ArrowDown');
      try{
        await page.waitForFunction(()=>document.getElementById('hitchDock').hasAttribute('data-moving'),undefined,{timeout:22000});
        const moving=await state();
        const labels=Object.fromEntries(moving.labels);
        assert.equal(labels.hitchCoach,'none');assert.equal(labels.hitchChecklist,'none');
        for(const id of ['hitchDistance','hitchAlign','hitchCabin','hitchClose'])assert.notEqual(labels[id],'none');
        assert(moving.next&&moving.moving);
        if(portrait||compactLandscape)assert(await page.locator('#hitchNext').isHidden(),'Disabled lock does not occupy driving space');
        await page.waitForFunction(start=>window.lightningDiagnostics().position.distance>start+.1,start.distance,{timeout:16000});
      }finally{
        if(cdp)await touchEnd();
        else await page.keyboard.up('ArrowDown');
      }
      if(cdp)await touchStart('hand');else await page.keyboard.down('Space');
      try{await page.waitForFunction(()=>!document.getElementById('hitchDock').hasAttribute('data-moving'),undefined,{timeout:18000});}
      finally{
        if(cdp){await touchEnd();await cdp.detach();}
        else await page.keyboard.up('Space');
      }
      assert(await visible('hitchCoach'));
      if(!compactLandscape)assert(await visible('hitchChecklist'));
      assert(await visible('hitchDistance'));
      assert(await visible('hitchNext'),'Lock prompt returns after stopping');
      await page.locator('#hitchClose').tap();
      await page.locator('#hitchDock').waitFor({state:'hidden'});
      console.log('HITCH SIGHTLINE PASSED',JSON.stringify({start,stopped:await state()}));
    });
  else await check('BIR CITY: manuell til- og fråkopling frå tittelskjermen',
    '/preview-ow3/weltbau.html?entry=menu&qa=manual','/preview-ow3/weltbau.html',
    {viewport:{width:852,height:393},isMobile:true,hasTouch:true},async page=>{
      const next=page.locator('#hitchNext'), dock=page.locator('#hitchDock');
      const state=()=>page.evaluate(()=>window.lightningDiagnostics().homeState);
      const empty={coupled:false,wire:false,plug:false,jack:false};
      await page.locator('#titleQuickManual').tap();
      await dock.waitFor({state:'visible'});
      assert(await next.isDisabled(),'Lock must be unavailable before alignment');
      assert.deepEqual(await state(),empty);
      // Loopback helper steps actual coupling physics at 60Hz. It does not set a pose or click a control.
      const approach=await page.evaluate(()=>{
        let h;
        for(let i=0;i<130;i++){h=window.qaManualHitch(0,.12,10);if(h.forward<=.038)break}
        const stopped=window.qaManualHitch(1,0,60);
        window.qaManualHitch(0,0,1);
        return stopped;
      });
      assert(approach.ready,'Physical alignment '+JSON.stringify(approach));
      const expected={...empty};
      for(const [label,field] of [['Lås kopling','coupled'],['Fest wire','wire'],['Kopla straum','plug'],['Hev nasehjul','jack']]){
        assert.equal(await next.textContent(),label);
        assert(await next.isEnabled());
        await next.tap();
        expected[field]=true;
        await page.waitForFunction(target=>Object.entries(target).every(([key,value])=>window.lightningDiagnostics().homeState[key]===value),expected);
        assert.deepEqual(await state(),expected);
      }
      await dock.waitFor({state:'hidden'});
      await page.locator('#homeDepart').waitFor({state:'visible'});
      await page.locator('#facilityAction').tap();
      await dock.waitFor({state:'visible'});
      assert.equal(await next.textContent(),'Kopla frå');
      await next.tap();
      assert.equal(await next.textContent(),'Stadfest fråkopling');
      assert.deepEqual(await state(),expected,'First tap does not detach');
      await page.locator('#hitchClose').tap();
      await dock.waitFor({state:'hidden'});
      assert.deepEqual(await state(),expected,'Closing cancels pending detachment');
      await page.locator('#facilityAction').tap();
      await dock.waitFor({state:'visible'});
      assert.equal(await next.textContent(),'Kopla frå');
      await next.tap();
      await next.tap();
      assert.deepEqual(await state(),empty);
      assert(await next.isEnabled(),'Parked rig can be coupled again if still aligned');
      console.log('HITCH COMPLETE PASSED',JSON.stringify({gap:approach.gap,ready:true,detached:await state()}));
    });
} finally {
  if(browser)await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
