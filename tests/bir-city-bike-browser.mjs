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
  await page.route('**/fjord-drive/main-33.mjs?*', async route => {
    const base=await readFile(resolve(root,'fjord-drive/main-33.mjs'),'utf8');
    await route.fulfill({contentType:'text/javascript',body:base+`
window.bikeFixture=(at,offset=0)=>{
  const t=targets.find(t=>t.label===at);
  if(!t) throw Error('Unknown position '+at);
  p.reset(t.x,t.z+offset,0);
  return {x:p.x,z:p.z};
};`});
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


const works='Bilverkstaden', bridge='Fjordbrua';
const desktop={viewport:{width:1280,height:720}};
const mobile={viewport:{width:390,height:844},hasTouch:true,isMobile:true};
const place=(page,label,offset)=>page.evaluate(([label,offset])=>window.bikeFixture(label,offset),[label,offset]);
const card=page=>page.locator('#activityList button').filter({hasText:/^Tour de Tanja/});
const press=(target,touch)=>touch?target.tap():target.click();
async function mapToWorks(page,touch){
  await press(page.locator('#titleJobs'),touch);
  await press(card(page),touch);
  await page.locator('#cityMap').waitFor({state:'visible'});
  assert.equal((await page.evaluate(()=>window.lightningDiagnostics())).navigation.goal,works);
  await press(page.locator('#mapClose'),touch);
}
async function completeBike(page,touch=false){
  await mapToWorks(page,touch); // No save/progress or position fixture used to get the cold-start route.
  await place(page,works,-12); // Targeted approach fixture, outside action range.
  await press(page.locator('#activityOpen'),touch);
  await press(card(page),touch);
  const panel=page.locator('#storyPanel');
  await panel.waitFor({state:'visible'});
  const intro=await page.locator('#storyPrompt').innerText();
  await press(page.getByRole('button',{name:'Start køyring',exact:true}),touch);
  const action=page.locator('#activityAction');
  await action.waitFor();
  const approach=await page.locator('#activityNext').innerText();
  console.log(JSON.stringify({intro,approach,action:await action.innerText()}));
  assert.match(intro,/turkise markøren/);
  assert.match(approach,/turkise markøren/);
  assert.equal(await action.innerText(),'Hent reservedelane');
  assert(await action.isDisabled(),'No pickup 12 m from the mark with the rig beyond it');
  await place(page,works,0);
  await press(action,touch);
  await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='Fjordbrua');
  await place(page,bridge,-12);
  await page.waitForFunction(()=>{
    const action=document.querySelector('#activityAction'), hint=document.querySelector('#activityNext');
    return action?.disabled && hint?.textContent.includes('turkise markøren');
  });
  assert.match(await page.locator('#activityNext').innerText(),/turkise markøren/);
  assert.equal(await action.innerText(),'Lever reservedelane');
  await place(page,bridge,0);
  await press(action,touch);
  await panel.waitFor({state:'visible'});
  assert.match(await page.locator('#storySpeaker').innerText(),/OPPDRAG FULLFØRT/);
  assert.match(await page.locator('#storyPrompt').innerText(),/Sykkel-Svein/);
  await press(page.getByRole('button',{name:'Tilbake til Fjordbyen',exact:true}),touch);
  assert(await panel.isHidden());
  const state=await page.evaluate(()=>window.lightningDiagnostics());
  assert.equal(state.cityActivity,null);
  assert.equal(state.journey.paused,false);
}
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check('canonical cold-start route and position-fixtured Tour de Tanja pickup, delivery, and return','/','/fjord-drive/weltbau.html',desktop,completeBike);
  await check('mobile touch and position-fixtured bike delivery','/','/fjord-drive/weltbau.html',mobile,page=>completeBike(page,true));
} finally {
  if(browser)await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
