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

// Test-only precondition: award the already-covered Berit chapter and park at
// Hagesenteret. No Hagebonanza mission, draft, inventory or progress seeded.
function seedHagesenteret(){
 if(window!==window.top||localStorage.getItem('gtanja.citysession.v1'))return;
 const home={coupled:true,wire:true,plug:true,jack:true};
 const pose={x:-190,z:-190,yaw:0,tx:-190,tz:-194.8,tyaw:0};
 const progress={credits:180,completed:{'story:berit':1},stars:{'story:berit':2}};
 localStorage.setItem('gtanja.citysession.v1',JSON.stringify({version:1,free:{home,pose},active:null,progress,npc:{xp:80,done:{}}}));
}

async function testGardenDraft(page){
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
 const select=label=>page.locator('#storyChoices').getByRole('button',{name:label,exact:true}).click();
 const accept=async()=>{
  await page.locator('#featuredStart').click();
  await page.locator('#storyPanel').waitFor({state:'visible'});
  assert.match(await page.locator('#storyTitle').textContent(),/Hagebonanza/);
  await select('Start køyring');
 };
 const workshop=async()=>{
  await page.locator('#activityAction').click();
  await page.locator('#loadOverlay').waitFor({state:'visible'});
  const frame=await (await page.locator('#loadFrame').elementHandle()).contentFrame();
  await frame.waitForFunction(()=>window.loadDiagnostics?.()?.renderer===true,null,{timeout:45000});
  return frame;
 };
 const status=frame=>frame.evaluate(()=>{const d=window.loadDiagnostics(),q=new URLSearchParams(location.search);return {
  mission:d.state.mission.id,draft:q.get('draft'),started:d.state.started,
  items:d.state.items.filter(x=>x.loaded).map(({id,x,z,rot,kg})=>({id,x,z,rot,kg}))
 };});
 assert.equal((await read()).active,null);
 await page.locator('#titleJobs').click();
 await page.locator('#activityBoard').waitFor({state:'visible'});
 await accept();
 let frame=await workshop();
 assert.equal((await status(frame)).mission,'garden');
 assert.deepEqual((await status(frame)).items,[]);
 await frame.locator('#start').click();
 await frame.locator('#objectMenuOpen').click();
 await frame.locator('#assist').click();
 const packed=await status(frame);
 assert.equal(packed.items.length,1);
 assert.equal(packed.items[0].kg,40);
 const started=(await read()).active;
 assert.equal(started.id,'story:kvist');
 assert.equal(started.i,0);
 assert.match(packed.draft,new RegExp(started.runId+'[.]0$'));
 await page.reload();
 await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
 await page.locator('#titleContinue').click();
 frame=await workshop();
 assert.deepEqual(await status(frame),packed);
 const resumed=(await read()).active;
 assert.equal(resumed.runId,started.runId);
 assert.equal(resumed.i,0);
 await page.locator('#loadClose').click();
 await page.locator('#loadOverlay').waitFor({state:'hidden'});
 await page.locator('#activityCancel').click();
 await select('Ja, avslutt');
 assert.equal((await read()).active,null);
 assert.equal(await page.evaluate(key=>localStorage.getItem(key),packed.draft),null);
 assert.equal((await read()).progress.completed['story:berit'],1);
 await page.locator('#activityOpen').click();
 await accept();
 frame=await workshop();
 const fresh=await status(frame);
 assert.notEqual(fresh.draft,packed.draft);
 assert.equal(fresh.started,false);
 assert.deepEqual(fresh.items,[]);
 assert.notEqual((await read()).active.runId,started.runId);
 console.log('HAGEBONANZA VERIFIED',JSON.stringify({resumed:packed.items[0],cancelCleared:true,freshRestartEmpty:true}));
}

try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Hagebonanza draft survives reload and cancel creates clean restart','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},testGardenDraft,seedHagesenteret);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
