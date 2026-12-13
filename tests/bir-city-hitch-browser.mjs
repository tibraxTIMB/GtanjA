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
  if(process.env.GTANJA_HITCH_FULL!=='1')await check('BIR CITY: fri sikt når ein ryggjer i Plug & Pray', process.env.GTANJA_GESAMTWERK==='1'?'/gesamtwerk-test.html':'/preview-ow3/weltbau.html?entry=menu','/preview-ow3/weltbau.html',
    {viewport:{width:852,height:393},isMobile:true,hasTouch:true},async page=>{
      const visible=id=>page.locator('#'+id).isVisible();
      const state=()=>page.evaluate(()=>({labels:['hitchCoach','hitchChecklist','hitchDistance','hitchAlign','hitchCabin','hitchClose'].map(id=>[id,getComputedStyle(document.getElementById(id)).display]),
        next:document.getElementById('hitchNext').disabled,
        moving:document.getElementById('hitchDock').hasAttribute('data-moving'),
        distance:window.lightningDiagnostics().position.distance}));
      await page.locator('#titleQuickManual').tap({timeout:20000});
      await page.locator('#hitchDock').waitFor({state:'visible',timeout:20000});
      assert(await visible('hitchCoach')&&await visible('hitchChecklist'));
      const start=await state();
      await page.keyboard.down('ArrowDown');
      try{
        await page.waitForFunction(()=>document.getElementById('hitchDock').hasAttribute('data-moving'),undefined,{timeout:22000});
        const moving=await state();
        const labels=Object.fromEntries(moving.labels);
        assert.equal(labels.hitchCoach,'none');assert.equal(labels.hitchChecklist,'none');
        for(const id of ['hitchDistance','hitchAlign','hitchCabin','hitchClose'])assert.notEqual(labels[id],'none');
        assert(moving.next&&moving.moving);
        await page.waitForFunction(start=>window.lightningDiagnostics().position.distance>start+.1,start.distance,{timeout:16000});
      }finally{await page.keyboard.up('ArrowDown');}
      await page.keyboard.down('Space');
      try{await page.waitForFunction(()=>!document.getElementById('hitchDock').hasAttribute('data-moving'),undefined,{timeout:18000});}
      finally{await page.keyboard.up('Space');}
      assert(await visible('hitchCoach')&&await visible('hitchChecklist'));
      assert(await visible('hitchDistance'));
      await page.locator('#hitchClose').tap();
      await page.locator('#hitchDock').waitFor({state:'hidden'});
      console.log('HITCH SIGHTLINE PASSED',JSON.stringify({start,stopped:await state()}));
    });
  else await check('BIR CITY: manuell til- og fråkopling frå tittelskjermen',
    process.env.GTANJA_GESAMTWERK==='1'?'/preview-ow3/weltbau.html?entry=menu&release=gesamtwerk&qa=manual':'/preview-ow3/weltbau.html?entry=menu&qa=manual','/preview-ow3/weltbau.html',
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
