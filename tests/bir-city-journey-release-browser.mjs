import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {setupPad} from './load-pad-browser.mjs';
import {directionIndex} from '../preview-ow3/gamepad-tv-gp1.mjs';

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

async function chooseJourneyByPad(page,pad){
 const keys={up:12,down:13,left:14,right:15};
 for(let attempt=0;attempt<22;attempt++){
  const {from,to,points}=await page.evaluate(()=>{
   const controls=[...document.querySelectorAll('#journeyPanel button')].filter(b=>!b.disabled&&!b.closest('[hidden],[inert]')&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden');
   return {from:controls.indexOf(document.activeElement),to:controls.findIndex(b=>b.id==='journeyRelease'),points:controls.map(b=>{const q=b.getBoundingClientRect();return {x:q.x+q.width/2,y:q.y+q.height/2}})};
  });
  assert(to>=0);
  if(from===to){await pad.pulse(0);return;}
  if(from<0){await pad.pulse(13);continue;}
  const seen=new Set([from]),paths=[[from,[]]];
  let route=null;
  while(paths.length&&!route){
   const [at,arr]=paths.shift();
   if(at===to){route=arr;break;}
   for(const direction of Object.keys(keys)){
    const next=directionIndex(points,at,direction);
    if(!seen.has(next)){seen.add(next);paths.push([next,[...arr,direction]]);}
   }
  }
  assert(route?.length,'The local-release button must be reachable by D-pad');
  await pad.pulse(keys[route[0]]);
 }
 assert.fail('Controller focus did not reach local release');
}

// A genuine loaded Trine save from the Factory approach. Reopen it without changing pose,
// cargo, run token or progress; only the local dev server's origin changes.
try {
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 const state=JSON.parse(await readFile(process.env.GTANJA_RELEASE_SAVE,'utf8'));
 for (const row of state.origins)row.origin=origin;
 await check('Local recovery keeps active cargo and campaign phase','/','/fjord-drive/weltbau.html',
  {viewport:process.env.GTANJA_RELEASE_TOUCH==='1'?{width:360,height:640}:{width:1280,height:720},hasTouch:process.env.GTANJA_RELEASE_TOUCH==='1',storageState:state},async page=>{
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1')));
  const diag=()=>page.evaluate(()=>lightningDiagnostics());
  const click=async locator=>process.env.GTANJA_RELEASE_TOUCH==='1'?locator.tap({timeout:15000}):locator.click({timeout:15000});
  const padId='DualSense Wireless Controller (Vendor: 054c Product: 0ce6)';
  const pad=process.env.GTANJA_RELEASE_PAD==='1'?await setupPad(page,padId):null;
  if(pad)await pad.pulse(0);else await click(page.locator('#titleContinue'));
  await page.locator('#titleScreen').waitFor({state:'hidden'});
  const old=(await save()),start=await diag();
  assert.equal(old.active?.id,'story:trine');
  assert.equal(old.active?.i,2);
  assert.equal(old.active?.cargo,'boxes');
  assert(start.homeState.coupled&&Math.abs(start.position.speed)<.055);
  if(pad)await pad.pulse(8);else await click(page.locator('#parkingNow'));
  await page.locator('#journeyPanel').waitFor({state:'visible',timeout:15000});
  const release=page.getByRole('button',{name:/Kom laus/});
  assert(await release.isVisible(),'Canonical Journey has no local release while stopped with a live load');
  if(pad)await chooseJourneyByPad(page,pad);else await click(release);
  await page.locator('#journeyPanel').waitFor({state:'hidden',timeout:10000});
  const moved=await diag(),after=await save();
  const delta=Math.hypot(moved.position.x-start.position.x,moved.position.z-start.position.z);
  assert(delta<=24.05&&moved.homeState.coupled&&Math.abs(moved.position.speed)<.055);
  assert(Math.hypot(after.active.pose.tx-old.active.pose.tx,after.active.pose.tz-old.active.pose.tz)>=.95||delta>=.95,'Release moves rather than merely closing its menu');
  for (const field of ['id','i','runId','cargo','storyTasks'])assert.deepEqual(after.active[field],old.active[field]);
  assert.deepEqual(after.progress.completed,old.progress.completed);
  await page.reload();
  await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
  if(pad){const rejoined=await setupPad(page,padId);await rejoined.pulse(0);}else await click(page.locator('#titleContinue'));
  await page.locator('#titleScreen').waitFor({state:'hidden',timeout:15000});
  const restored=await save();
  for (const field of ['id','i','runId','cargo','storyTasks','loadApproved','profile','academyResult'])assert.deepEqual(restored.active[field],after.active[field]);
  // Several normal fixed steps can run before the controller test samples
  // the restored scene. Verify the location, not bit-for-bit time/roundoff.
  for(const field of ['x','z','tx','tz','yaw','tyaw'])assert(Math.abs(restored.active.pose[field]-after.active.pose[field])<.02,field);
  assert(restored.active.stats.time>=after.active.stats.time&&restored.active.stats.time<after.active.stats.time+3);
  assert((await diag()).homeState.coupled);
  console.log('RECOVERY RECEIPT',JSON.stringify({pad:!!pad,delta,start:start.position,after:moved.position,next:restored.active.i,cargo:restored.active.cargo}));
 });
} finally {
 if(browser)await browser.close();
 await new Promise(done=>server.close(done));
}
