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
  // Read-only pointer aim instrumentation; placement remains real mouse input.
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
 const reject=async(label,frame)=>{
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
 assert.match(await reject('empty load',frame),/tomt|gjenstand/);
 for(let i=0;i<4;i++){
  await frame.locator('[data-step=load]').click();
  await frame.locator('#objectMenuOpen').click();
  await frame.locator('#assist').click();
  if(await frame.locator('#objectClose').isVisible())await frame.locator('#objectClose').click();
  const current=await status(frame);
  assert.equal(current.items.length,i+1,JSON.stringify(current));
  if(i===0)assert.match(await reject('one of four loaded',frame),/Alle gjenstandane/);
  if(i<3)await frame.locator('#next').click();
 }
 assert.match(await reject('four loaded but unsecured',frame),/Sikra den stabla lasta/);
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

 const itemLabel=reopened.locator('#objectMenuOpen');
 await reopened.locator('[data-step=load]').click();
 for(let i=0;i<4&&!/Jordsekk 2/.test(await itemLabel.textContent());i++)await reopened.locator('#next').click();
 assert.match(await itemLabel.textContent(),/Jordsekk 2/);
 await itemLabel.click();
 await reopened.locator('#rotate').click();
 await reopened.locator('#objectClose').click();
 assert.equal((await status(reopened)).items.find(o=>o.id==='soil2').rot,0);
 await reopened.locator('#cameraOpen').click();
 await reopened.locator('[data-view=top]:visible').click();
 const box=await page.locator('#loadFrame').boundingBox();
 const from=await reopened.evaluate(()=>loadDiagnostics().point('soil2'));
 assert(box&&from);
 await page.mouse.move(box.x+from.x,box.y+from.y);
 await page.mouse.down();
 try{
  const target=await reopened.evaluate(()=>{
   const {y,offset}=qaDragPlane();
   return loadDiagnostics().point('soil2',[-.45-offset[0],y,-.94-.85-offset[1]]);
  });
  await page.mouse.move(box.x+target.x,box.y+target.y,{steps:14});
  assert.equal(await reopened.locator('#dropHint').getAttribute('data-state'),'valid');
 }finally{await page.mouse.up();}
 const rearranged=await status(reopened);
 assert.equal(rearranged.items.length,4);
 const moved=rearranged.items.find(o=>o.id==='soil2');
 assert.equal(moved.x,-.45);assert.equal(moved.z,.85);
 await reopened.locator('[data-step=rig]').click();
 await reopened.locator('#groupRig').click();
 assert.equal(await reopened.locator('#groupRig').textContent(),'Løys felles');
 assert.match(await reject('group straps, net still missing',reopened),/Sikra den stabla lasta/);
 await reopened.locator('[data-step=rig]').click();
 await reopened.locator('#autoNet').click();
 await reopened.locator('[data-step=check]').click();
 const safe=await status(reopened);
 assert(safe.net);
 assert.deepEqual(safe.issues,[]);
 const approval=reopened.locator('#finish');
 await approval.click();
 await page.locator('#loadOverlay').waitFor({state:'hidden',timeout:20000});
 const approved=(await read()).active;
 assert.equal(approved.id,'story:kvist');
 assert.equal(approved.runId,before.runId);
 assert.equal(approved.i,1);
 assert.equal(approved.profile.cargo.length,4);
 assert.equal(approved.profile.cargo.reduce((mass,item)=>mass+item.kg,0),123);
 assert.deepEqual(Object.keys(approved.loadApproved),['0']);
 const goal=()=>page.evaluate(()=>lightningDiagnostics().navigation.goal);
 assert.match(await goal(),/heim|safe/i);
 await page.reload();
 await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 const resumed=(await read()).active;
 assert.equal(resumed.runId,approved.runId);
 assert.equal(resumed.i,1);
 assert.deepEqual(resumed.loadApproved,approved.loadApproved);
 assert.deepEqual(resumed.profile.cargo,approved.profile.cargo);
 assert.match(await goal(),/heim|safe/i);
 const p0=await page.evaluate(()=>lightningDiagnostics().position);
 await page.keyboard.down('ArrowUp');
 try{
  await page.waitForFunction(position=>Math.hypot(lightningDiagnostics().position.x-position.x,lightningDiagnostics().position.z-position.z)>1,p0,{timeout:20000});
 }finally{await page.keyboard.up('ArrowUp');}
 const p1=await page.evaluate(()=>lightningDiagnostics().position);
 const afterDrive=(await read()).active;
 assert.equal(afterDrive.i,1);
 assert.deepEqual(afterDrive.loadApproved,approved.loadApproved);
 console.log('GARDEN APPROVED ONCE',JSON.stringify({goal:await goal(),run:resumed.runId,phase:resumed.i,approvedKeys:Object.keys(resumed.loadApproved),cargo:resumed.profile.cargo.map(x=>x.kg),driven:Math.hypot(p1.x-p0.x,p1.z-p0.z)}));


}

try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Hagebonanza unsafe draft recovery, correct approval and once-only drive phase','/','/fjord-drive/weltbau.html',{viewport:{width:1280,height:720}},testGardenSafety,seedHagesenteret);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
