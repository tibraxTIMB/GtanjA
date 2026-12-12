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

// Seed only a stopped coupled rig close to the BIR marker; no mission, cargo,
// credits, answers or stars. All campaign progress comes from player actions.
function parkNearBir(){
  if(localStorage.getItem('gtanja.citysession.v1'))return;
  const home={coupled:true,wire:true,plug:true,jack:true};
  const pose={x:-379,z:-27,yaw:Math.PI,tx:-379,tz:-22.2,tyaw:Math.PI};
  localStorage.setItem('gtanja.citysession.v1',JSON.stringify({
    version:1,free:{pose,home},active:null,progress:{credits:0},npc:{xp:0,done:{}}
  }));
}
async function firstChapterContinuity(page){
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
  const goal=()=>page.evaluate(()=>window.lightningDiagnostics().navigation.goal);
  const choose=label=>page.locator('#storyChoices').getByRole('button',{name:label,exact:true}).click();
  const continueTitle=async()=>{await page.locator('#titleContinue').click();await page.locator('#titleScreen').waitFor({state:'hidden'});};
  const startQuiz=async()=>{await page.locator('#activityAction').click();await page.locator('#storyPanel').waitFor({state:'visible'});};
  const reload=async()=>{await page.reload();await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});await continueTitle();};
  assert.equal((await save()).active,null);
  await page.locator('#titleJobs').click();
  await page.locator('#activityBoard').waitFor({state:'visible'});
  await page.locator('#featuredStart').click();
  await page.locator('#storyPanel').waitFor({state:'visible'});
  await choose('Start køyring');
  await startQuiz();
  await choose('Restavfall');
  await choose('Ombruk');
  assert.match(await page.locator('#storyPrompt').textContent(),/Tom målingsboks/);
  const mid=await save();
  assert.equal(mid.active.id,'story:berit');
  assert.equal(mid.active.i,0);
  await reload();
  await startQuiz();
  assert.match(await page.locator('#storyPrompt').textContent(),/Tom målingsboks/,'Reload resumes the second question without losing the first answer');
  await choose('Farleg avfall');
  await choose('Papir/papp');
  await choose('Fortset oppdraget');
  const next=await save();
  assert.equal(next.active.runId,mid.active.runId);
  assert.equal(next.active.i,1);
  assert.equal(next.active.storyTasks[0].mistakes,1);
  assert.equal(next.active.storyTasks[0].done,true);
  assert.equal(await goal(),'Ombruksbutikken');
  await reload();
  const restored=await save();
  assert.equal(restored.active.runId,mid.active.runId);
  assert.equal(restored.active.i,1);
  assert.equal(await goal(),'Ombruksbutikken');
  const start=await page.evaluate(()=>window.lightningDiagnostics());
  assert(start.homeState.coupled);
  await page.keyboard.down('ArrowDown');
  try{await page.waitForFunction(d=>window.lightningDiagnostics().position.distance>d+.5,start.position.distance,{timeout:22000});}
  finally{await page.keyboard.up('ArrowDown');}
  const end=await page.evaluate(()=>window.lightningDiagnostics());
  console.log('BERIT CONTINUITY',JSON.stringify({wrongAnswers:next.active.storyTasks[0].mistakes,previousLeg:mid.active.i,restoredLeg:restored.active.i,route:await goal(),realDrive:end.position.distance-start.position.distance,coupled:end.homeState.coupled}));
}
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check('BIR CITY actual first mission and two reloads','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},firstChapterContinuity,parkNearBir);
}finally{
  if(browser)await browser.close();
  await new Promise(done=>server.close(done));
}
