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
  await page.route('**/fjord-drive/load-render-22.mjs', async route=>{
    let js=await readFile(resolve(root,'fjord-drive/load-render-22.mjs'),'utf8');
    const hit='events.select(item.id);return}}';assert(js.includes(hit));
    js=js.replace(hit,'window.qaDragPlane=()=>({y:grab?.planeY,offset:grab?.offset});'+hit);
    await route.fulfill({contentType:'text/javascript',body:js});
  });
  try {
    if(init)await page.addInitScript(init);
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

async function packOmbruk(page,frame) {
  const state=()=>frame.evaluate(()=>{const d=window.loadDiagnostics();return {items:d.state.items.map(o=>({id:o.id,x:o.x,z:o.z,loaded:o.loaded})),issues:d.issues,kg:d.metrics.load,net:d.state.net,message:d.state.message}});
  await frame.locator('#start').click();
  await frame.locator('[data-step=load]').click();
  await frame.locator('#cameraOpen').click();
  await frame.locator('[data-view=top]:visible').click();
  const box=await page.locator('#loadFrame').boundingBox();
  for(const [id,x] of [['ombruk-a',-.5],['ombruk-b',0],['ombruk-c',.5]]){
    const {from,to}=await frame.evaluate(([id,x])=>{const d=window.loadDiagnostics();return {from:d.point(id),to:d.point(id,[x,.35,-1.29])};},[id,x]);
    assert(from&&to);
    await page.mouse.move(box.x+from.x,box.y+from.y);
    await page.mouse.down();
    try{const target=await frame.evaluate(([id,x])=>{const {y,offset}=window.qaDragPlane();return window.loadDiagnostics().point(id,[x-offset[0],y,-1.29-offset[1]])},[id,x]);await page.mouse.move(box.x+target.x,box.y+target.y,{steps:16});assert.equal(await frame.locator('#dropHint').getAttribute('data-state'),'valid');}
    finally{await page.mouse.up();}
    const placed=await state();
    console.log('OMBRUK PLACED',id,JSON.stringify(placed));
    assert(placed.items.find(o=>o.id===id).loaded,JSON.stringify(placed));
  }
  await frame.locator('[data-step=rig]').click();
  await frame.locator('#groupRig').click();
  await frame.locator('#autoNet').click();
  await frame.locator('[data-step=check]').click();
  const secured=await state();
  assert.equal(secured.kg,75);
  assert.equal(secured.net,true);
  assert.deepEqual(secured.issues,[]);
  await frame.locator('#finish').click();
  await page.locator('#loadOverlay').waitFor({state:'hidden',timeout:20000});
  console.log('OMBRUK APPROVED',JSON.stringify(secured));
}

// Exact test-only localStorage snapshot captured at the workshop on a real
// 710.16 m continuous Chromium drive. No cargo or progress beyond pickup seeded.
function parkNearWorkshop() {
 if(localStorage.getItem('gtanja.citysession.v1'))return;
 const snapshot={"version":1,"free":null,"progress":{"credits":20,"completed":{},"best":{},"discovered":{"BIR":true,"Ombruksbutikken":true},"stars":{}},"npc":{"xp":0,"done":{}},"active":{"id":"story:berit","runId":"2ddc8450-ad1b-41d7-8398-80e236b71d86","i":1,"stats":{"time":117.12800000000166,"hits":0,"cool":0,"reverse":0,"follow":0,"spray":0,"talk":0,"handlingFaults":0,"handlingCooldown":0},"cargo":null,"storyTasks":{"0":{"round":3,"mistakes":1,"done":true,"feedback":"Godkjent!"}},"loadApproved":{},"academyResult":null,"pose":{"x":270.57434506322596,"z":-15.605120858621941,"yaw":-3.0605610416996667,"tx":270.80435914136183,"tz":-10.812858485340929,"tyaw":-3.121614571633481},"profile":null}};
 localStorage.setItem('gtanja.citysession.v1',JSON.stringify(snapshot));
}
async function shortCheck(page){
 await page.locator('#titleContinue').click();
 await page.locator('#activityAction').click();
 await page.locator('#loadOverlay').waitFor({state:'visible'});
 const frame=await (await page.locator('#loadFrame').elementHandle()).contentFrame();
 await frame.waitForFunction(()=>window.loadDiagnostics?.()?.renderer===true,null,{timeout:45000});
 await packOmbruk(page,frame);
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const goal=()=>page.evaluate(()=>window.lightningDiagnostics().navigation.goal);
 const active=(await save()).active;
 assert.equal(active.id,'story:berit');
 assert.equal(active.i,2);
 assert.equal(await goal(),'BIR');
 assert.deepEqual(active.profile.cargo.map(o=>o.kg),[25,25,25]);
 await page.reload();
 await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 const restored=(await save()).active;
 assert.equal(restored.runId,active.runId);
 assert.equal(restored.i,2);
 assert.deepEqual(restored.profile.cargo.map(o=>o.kg),[25,25,25]);
 assert.equal(await goal(),'BIR');
 const diag=await page.evaluate(()=>window.lightningDiagnostics());
 assert(diag.homeState.coupled);
 console.log('RETURN LEG RESTORED',JSON.stringify({goal:await goal(),step:restored.i,mass:restored.profile.cargo.reduce((n,o)=>n+o.kg,0),coupled:diag.homeState.coupled}));
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Berit saved arrival, real packing and return reload','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},shortCheck,parkNearWorkshop);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
