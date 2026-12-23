import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile,mkdir} from 'node:fs/promises';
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
    if(process.env.GW_TITLE_ONLY==='1'&&name==='/gesamtwerk/main-33.mjs'){
      // Only the local test server supplies a goal pose. Production still validates the stop.
      res.end(content.toString()+`
window.testReversePose=(exam=false)=>{
        if(exam)beginStage(4);
        const [x,z,yaw]=stages[stageIndex].goal;
        p.reset(x+Math.sin(yaw)*4.8,z+Math.cos(yaw)*4.8,yaw);
      };`);return;
    }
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
    if (init) await page.addInitScript(init,process.env.GTANJA_PS5==='1'?'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)':'Xbox One Controller');
    await page.goto(origin + entry);
    if(entry==='/'){
      const viewport=page.viewportSize();
      await page.evaluate(async()=>{const img=new Image();img.src='gesamtwerk/juleutgaava.jpg';await img.decode()});
      for(const [width,height] of [[1280,800],[390,844],[320,568],[693,320],[568,320]]){
        await page.setViewportSize({width,height});
        const box=await page.locator('#start').boundingBox();
        assert(box&&box.y>=0&&box.y+box.height<=height&&box.x>=0&&box.x+box.width<=width,'Visible start '+width);
      }
      if(viewport)await page.setViewportSize(viewport);
      // Exercise the direct navigation fallback for browsers without fullscreen.
      // gesamtwerk-flow-29.mjs tests the tap-to-fullscreen entry and nested document.
      await page.evaluate(()=>{document.documentElement.requestFullscreen=undefined;document.documentElement.webkitRequestFullscreen=undefined});
      await page.locator('#start').click();
    }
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

// A standard Gamepad API double, not physical hardware and not keyboard emulation.
function installPad(deviceId) {
  const held = new Set();
  const axes=[0,0,0,0];
  window.qaSetXbox=(button,pressed)=>pressed?held.add(button):held.delete(button);
  window.qaPadCalls=0;
  window.qaPadConnected=true;
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{
    window.qaPadCalls++;
    return !window.qaPadConnected?[{id:'Xbox Spare',mapping:'standard',connected:true,index:1,timestamp:performance.now(),axes,buttons:Array.from({length:17},(_,i)=>({pressed:i===7&&held.has(7),touched:false,value:i===7&&held.has(7)?1:0}))}]:[{id:deviceId,mapping:'standard',connected:true,index:0,
      timestamp:performance.now(),axes,buttons:Array.from({length:17},(_,i)=>({
        pressed:held.has(i),touched:held.has(i),value:held.has(i)?1:0
      }))}];
  }});
}
const get=page=>page.evaluate(()=>({calls:window.qaPadCalls,diagnostics:window.lightningDiagnostics()}));
const toggle=(page,n,on)=>page.evaluate(([i,v])=>window.qaSetXbox(i,v),[n,on]);

async function probeController(page, supported, disconnect=false) {
  const initial=await get(page);
  await toggle(page,0,true);
  let remained;
  try {
    if(supported) await page.locator('#titleScreen').waitFor({state:'hidden',timeout:18000});
    else await page.evaluate(()=>new Promise(resolve=>{
      let frames=0;function frame(){if(++frames===18)resolve();else requestAnimationFrame(frame)}requestAnimationFrame(frame);
    }));
    remained=await page.locator('#titleScreen').isVisible();
  } finally { await toggle(page,0,false); }
  const postTitle=await get(page);
  if(supported){
    assert(!remained);
    assert(postTitle.calls>initial.calls);
    await page.waitForFunction(()=>window.lightningDiagnostics().homeState.coupled);
  }else{
    assert(remained,'Canonical controller availability changed: update this known-gap test');
    assert.equal(postTitle.calls,0,'No gamepad polling on the canonical game script');
    await page.locator('#titleContinue').click();
    await page.locator('#titleScreen').waitFor({state:'hidden'});
  }
  const start=(await get(page)).diagnostics.position.distance;
  await toggle(page,7,true);
  try{
    if(supported){
      await page.waitForFunction(start=>window.lightningDiagnostics().position.distance>start+.5,start,{timeout:23000});
    }else{
      await page.evaluate(()=>new Promise(resolve=>{
        let frames=0;function frame(){if(++frames===18)resolve();else requestAnimationFrame(frame)}requestAnimationFrame(frame);
      }));
    }
  }finally{await toggle(page,7,false);}
  const measured=await get(page);
  const driven=measured.diagnostics.position.distance-start;
  if(!supported){
    assert.equal(measured.calls,0);
    assert(driven<.15,'Trigger should not be attributed to a functioning canonical controller');
    await page.keyboard.down('ArrowUp');
    try{await page.waitForFunction(start=>window.lightningDiagnostics().position.distance>start+.5,start,{timeout:23000});}
    finally{await page.keyboard.up('ArrowUp');}
  }
  if(disconnect){
    await toggle(page,7,true);
    await page.waitForFunction(()=>window.lightningDiagnostics().position.speed>.4);
    await page.evaluate(()=>window.qaPadConnected=false);
    await page.locator('#settings').waitFor({state:'visible'});
    const paused=(await get(page)).diagnostics;
    assert.equal(paused.position.speed,0);
    assert.equal(paused.controls.gas,0);
    await page.waitForTimeout(200);
    assert.equal((await get(page)).diagnostics.position.distance,paused.position.distance,'Held spare input must not silently take over');
    await toggle(page,7,false);
    await page.evaluate(()=>window.qaPadConnected=true);
    await page.waitForFunction(()=>window.qaPadCalls>0);
    const ticks=(await get(page)).calls;
    await page.waitForFunction(ticks=>window.qaPadCalls>ticks+2,ticks);
    await toggle(page,0,true);
    try{await page.locator('#settings').waitFor({state:'hidden'});}
    finally{await toggle(page,0,false);}
    const resumed=(await get(page)).diagnostics;
    assert.equal(resumed.position.distance,paused.position.distance);
    await page.keyboard.down('ArrowUp');
    try{await page.waitForFunction(start=>window.lightningDiagnostics().position.distance>start+.5,resumed.position.distance,{timeout:23000});}
    finally{await page.keyboard.up('ArrowUp');}
    console.log('CANONICAL CONTROLLER RECOVERY: active controller loss stops and pauses despite held spare; fresh reconnect and confirm resume; keyboard still drives');
  }
  console.log('CONTROLLER ENTRY',JSON.stringify({entry:page.url(),supported,titleStayedOpen:remained,
    gamepadPolls:measured.calls,controllerDistance:driven,keyboardFallback:!supported}));
}

async function probeReleaseEntry(browser){
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const raw=JSON.stringify({version:1,progress:{credits:100},npc:{xp:20},active:null});
 const key='gtanja.citysession.v1',scoped='gtanja.release.gesamtwerk:'+key;
 try{
  await page.addInitScript(([key,raw])=>{if(location.pathname==='/')localStorage.setItem(key,raw)},[key,raw]);
  await page.goto(origin+'/');
  await page.locator('#copy').waitFor({state:'visible'});
  assert.equal(await page.locator('#legacy,a[href*=fjord-drive]').count(),0);
  assert.equal(await page.locator('#start').getAttribute('href'),'gesamtwerk/weltbau.html?entry=menu&build=gesamtwerk01&release=gesamtwerk&v=flow29');
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),scoped),null,'No automatic import');
  await page.locator('#copy').click();
  await page.waitForFunction(()=>document.querySelector('#result').textContent.includes('kopierte'));
  assert.deepEqual(await page.evaluate(([a,b])=>[localStorage.getItem(a),localStorage.getItem(b)],[key,scoped]),[raw,raw]);
  await page.reload();
  await page.locator('#migration').waitFor({state:'hidden'});
  assert.deepEqual(await page.evaluate(([a,b])=>[localStorage.getItem(a),localStorage.getItem(b)],[key,scoped]),[raw,raw]);
  console.log('RELEASE ENTRY: explicit import preserves original and existing candidate; legacy links removed');
 }finally{await page.close()}
}
async function probeTitle(page){
 await mkdir('test-output/title',{recursive:true});
 const hero=await page.evaluate(()=>window.lightningDiagnostics().titleHero);assert.equal(hero.wheels,2);assert.ok(Math.abs(hero.wallHeight-.60)<1e-5);assert.equal(hero.model,'TANJA 750XL');
 assert.equal(await page.evaluate(()=>window.lightningDiagnostics().worldStats.explorerSecrets),12);
 for(const [width,height] of [[1280,720],[852,393],[693,320],[568,320],[390,844],[360,640]]){
  await page.setViewportSize({width,height});
  await page.waitForTimeout(250);
  const layout=await page.evaluate(()=>{const rect=id=>{const e=document.querySelector(id),r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:r.x,y:r.y,w:r.width,h:r.height,visible:s.display!=='none'&&s.visibility!=='hidden'&&r.height>0}};const panel=document.querySelector('.titleContent'),logo=document.querySelector('#titleTanjaLogo');return {hero:rect('.titleArt'),quote:rect('.titleQuote'),primary:rect('#titleContinue'),jobs:rect('#titleJobs'),academy:rect('#titleGames'),garage:rect('#titleGarage'),reverse:rect('#titleBtauDirect'),radio:rect('#titleRadio'),more:rect('#titleMore'),logo:rect('#titleTanjaLogo'),logoLoaded:logo.complete&&logo.naturalWidth===195&&logo.naturalHeight===78,shortcuts:rect('.titleShortcuts'),scroll:panel.scrollHeight-panel.clientHeight,quoteText:document.querySelector('#titleTanjaLine').textContent}});
  for(const id of ["titleRace","titleSide"])assert(await page.locator("#"+id).isVisible());
  assert(layout.hero.w>100&&layout.hero.h>80&&layout.quote.visible&&layout.quoteText.includes('tur'));
  assert(layout.primary.h>=44&&layout.jobs.h>=44&&layout.academy.h>=44&&layout.radio.h>=44&&layout.more.h>=44);assert(!layout.garage.visible&&!layout.reverse.visible,'Secondary shortcuts are initially collapsed');assert(layout.radio.visible&&layout.more.visible);assert(layout.logoLoaded&&layout.logo.visible);
  assert(layout.primary.y+layout.primary.h<=layout.jobs.y+1);
  assert(layout.jobs.x+layout.jobs.w<=layout.academy.x+1);assert(layout.radio.x+layout.radio.w<=layout.more.x+1);assert(layout.radio.y+layout.radio.h<=height+1,'Radio accessible without scrolling');
  assert(layout.primary.x>=0&&layout.primary.x+layout.primary.w<=width+1);
  assert(layout.quote.y>=layout.hero.y&&layout.quote.y+layout.quote.h<=layout.hero.y+layout.hero.h+1);
  console.log('TITLE LAYOUT',JSON.stringify({width,height,...layout}));
  await page.screenshot({path:'test-output/title/'+width+'x'+height+'.png',timeout:30000});
 }
 await page.locator('#titleGames').click();
 assert(await page.locator('#titleAcademy').isVisible());
 for(const id of ['titleHitch','titleBtau','titleLoad'])assert(await page.locator('#'+id).isVisible());
 await page.keyboard.press('Escape');
 assert(await page.locator('#titleMainActions').isVisible());
 assert.equal(await page.evaluate(()=>document.activeElement.id),'titleGames');
 await page.locator('#titleContinue').focus();await page.keyboard.press('Shift+Tab');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'titleFullscreen');
 await page.setViewportSize({width:852,height:393});
 await page.locator('#titleRadio').click();await page.locator('#tanjaPhone').waitFor({state:'visible'});assert.equal(await page.locator('#phoneTitle').textContent(),'Radio');await page.locator('#radioNow').waitFor({state:'visible'});assert(await page.getByRole('button',{name:/Neste låt/}).isVisible());assert.equal(await page.locator('#phoneBody input[type=file],#phoneBody a[href*=radio-studio]').count(),0);await page.locator('#playTanja').click();const theme=await page.locator('#radioNow').textContent();await page.getByRole('button',{name:/Neste låt/}).click();await page.getByRole('button',{name:/Førre låt/}).click();assert.equal(await page.locator('#radioNow').textContent(),theme);assert(await page.getByRole('button',{name:/Tanja Country/}).isVisible());await page.locator('#phoneClose').click();await page.locator('#titleScreen').waitFor({state:'visible'});
 await page.locator('#titleMore').click();assert.equal(await page.locator('#titleMore').getAttribute('aria-expanded'),'true');for(const id of ['titleGarage','titleBtauDirect'])assert(await page.locator('#'+id).isVisible());await page.locator('#titleGarage').click();await page.locator('#tanjaPhone').waitFor({state:'visible'});assert.equal(await page.locator('#phoneTitle').textContent(),'Garasje');await page.locator('#phoneClose').click();await page.locator('#titleScreen').waitFor({state:'visible'});
 await page.locator('#titleGames').click();await page.locator('#titleBtau').click();
 await page.evaluate(()=>window.testReversePose());
 await page.locator('#btauGo').waitFor({state:'visible',timeout:40000});
 assert.match(await page.locator('#btauGo').innerText(),/Neste øving/);
 await page.locator('#btauGo').click();
 await page.evaluate(()=>window.testReversePose(true));
 await page.locator('#btauGo').waitFor({state:'visible',timeout:40000});
 assert.match(await page.locator('#btauHeading').innerText(),/Meisterprøva/);
 await page.locator('#btauGo').click();await page.locator('#titleScreen').waitFor({state:'visible'});
 assert(await page.locator('#btauPass').isHidden());console.log('BTAU terminal screen returns to title');
 for(const [id,kind] of [['titleSide','side'],['titleJobs','main'],['titleRace','activity']]){
  await page.locator('#'+id).click();
  await page.locator('#activityBoard').waitFor({state:'visible',timeout:8000});
  assert.equal(await page.locator('.missionTabs [aria-pressed=true]').getAttribute('data-kind'),kind);
  const first=page.locator('#activityList button[data-mission-id]').first();
  assert.equal(await first.getAttribute('data-kind'),kind);
  assert((await first.locator('.jobWhere').innerText()).length>0);
  if(kind==='activity')assert.match(await first.innerText(),/Tøm Tanja/);
  await page.locator('#activityClose').click();
  if(kind!=='activity'){
   await page.locator('#menu').click();
   assert.equal(await page.locator('#settings a[href*=html]').count(),0);
   await page.locator('#returnTitle').click();
   await page.locator('#titleScreen').waitFor({state:'visible'});
  }
 }
 await page.locator('#mapOpen').click();
 await page.locator('#cityMap').waitFor({state:'visible'});
 assert(await page.locator('#mapMatches button').count()>0);
 await page.locator('#mapQuery').fill('bir');
 await page.locator('#mapMatches button').first().click();
 assert.match(await page.locator('#navTarget').innerText(),/bir/i);
 assert(await page.locator('#navGo').isEnabled());
 await page.locator('#navGo').click();
 await page.locator('#navMini').waitFor({state:'visible'});
 await page.locator('#navMini').click();
 await page.locator('#navClear').click();
 assert(await page.locator('#navGo').isDisabled());
 await page.locator('#mapClose').click();
 console.log('Fjordbyen nearby, search, guidance and clear route passed');
}
async function probePerformance(page){
 await page.locator('#titleContinue').click();
 await page.locator('#titleScreen').waitFor({state:'hidden'});
 await page.waitForFunction(()=>window.lightningDiagnostics().homeState.coupled);
 const read=()=>page.evaluate(()=>{const d=window.lightningDiagnostics();return {build:d.build,position:d.position,frames:d.frames,renderScale:d.renderScale,fps:d.measuredFPS,performance:d.performance,road:d.worldStats.roadSurfaceTriangles??null}});
 const start=await page.evaluate(()=>window.prepareScenicDrive?.());assert.ok(start,'QA setup selects clear straight lane; actual movement remains keyboard-driven');
 await page.waitForTimeout(1000);
 const before=await read(),started=Date.now();
 await page.keyboard.down('ArrowUp');
 try{await page.waitForTimeout(6000)}finally{await page.keyboard.up('ArrowUp')}
 const after=await read(),seconds=(Date.now()-started)/1000,frames=after.frames-before.frames;
 assert.ok(frames>0&&after.position.distance>before.position.distance,'actual browser input moves vehicle and renders');
 console.log('GW12 SOFTWARE-WEBGL PERFORMANCE',JSON.stringify({build:after.build,seconds,frames,fps:frames/seconds,position:after.position,distance:after.position.distance-before.position.distance,scale:after.renderScale,performance:after.performance,road:after.road}));
}
try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  const options={viewport:{width:1280,height:720}};
  if(process.env.GTANJA_PS5==='1')console.log('Simulated standard-mapped DualSense (not physical hardware)');
  if(process.env.GW_TITLE_ONLY==='1'){await probeReleaseEntry(browser);await check('TITELWERK responsive front page via release entry','/','/gesamtwerk/weltbau.html',options,probeTitle);}else{
  await check('GESAMTWERK 01 test entry controller and keyboard recovery','/gesamtwerk-test.html','/gesamtwerk/weltbau.html',options,page=>probeController(page,true,true),installPad);
  await check('Canonical road comparison','/fjord-drive/weltbau.html?entry=menu&qa=culture','/fjord-drive/weltbau.html',options,probePerformance);
  await check('GESAMTWERK actual road performance','/gesamtwerk/weltbau.html?entry=menu&release=gesamtwerk&qa=culture','/gesamtwerk/weltbau.html',options,probePerformance);
  }
} finally {
  if(browser)await browser.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
