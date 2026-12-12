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

async function testGardenSafety(page){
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
 const status=frame=>frame.evaluate(()=>{const d=window.loadDiagnostics();return {
  mission:d.state.mission.id, net:d.state.net, issues:d.issues,
  items:d.state.items.filter(x=>x.loaded).map(({id,x,z,rot,kg})=>({id,x,z,rot,kg}))
 };});
 assert.equal((await read()).active,null);
 await page.locator('#titleJobs').click();
 await page.locator('#activityBoard').waitFor({state:'visible'});
 await accept();
 const frame=await workshop();
 assert.equal((await status(frame)).mission,'garden');
 assert.deepEqual((await status(frame)).items,[]);
 await frame.locator('#start').click();
 const before=(await read()).active;
 const reject=async(label)=>{
  await frame.locator('[data-step=check]').click();
  assert(await frame.locator('#finish').isEnabled());
  await frame.locator('#finish').click();
  const reason=await frame.locator('#checkIssue').textContent();
  assert(reason&&reason!=='Klar til kontroll.',label);
  assert(await page.locator('#loadOverlay').isVisible(),label);
  assert.deepEqual(((await read()).active).loadApproved,before.loadApproved,label);
  assert.equal(((await read()).active).i,0,label);
  console.log('GARDEN REJECTED',label,reason,JSON.stringify(await status(frame)));
  return reason;
 };
 // Broken/unsafe actions use only player-facing mouse controls.
 assert.match(await reject('empty load'),/tomt|gjenstand/);
 for(let i=0;i<4;i++){
  await frame.locator('[data-step=load]').click();
  await frame.locator('#objectMenuOpen').click();
  await frame.locator('#assist').click();
  if(await frame.locator('#objectClose').isVisible())await frame.locator('#objectClose').click();
  const current=await status(frame);
  assert.equal(current.items.length,i+1,JSON.stringify(current));
  if(i===0)assert.match(await reject('one of four loaded'),/Alle gjenstandane/);
  if(i<3)await frame.locator('#next').click();
 }
 assert.match(await reject('four loaded but unsecured'),/Sikra den stabla lasta/);
 assert.equal((await read()).progress.completed['story:berit'],1);
 const packed=await status(frame);
 assert.equal(packed.items.reduce((mass,item)=>mass+item.kg,0),123);
 assert.equal(packed.net,false);
 await page.reload();
 await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
 await page.locator('#titleContinue').click();
 const reopened=await workshop();
 assert.deepEqual(await status(reopened),packed);
 assert.equal((await read()).active.runId,before.runId);
 assert.equal((await read()).active.i,0);
 console.log('GARDEN REJECTED DRAFT RESTORED',JSON.stringify(packed));

}

try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Hagebonanza rejects empty, incomplete and unsecured loads without losing the draft','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},testGardenSafety,seedHagesenteret);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
