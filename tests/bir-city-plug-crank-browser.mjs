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

async function crankFromAcademy(page) {
 await page.locator('#titleGames').tap();
 await page.locator('#titleHitch').tap();
 await page.locator('#hitchPractice').waitFor({state:'visible'});
 const handle=await page.locator('#hitchPracticeFrame').elementHandle();
 const frame=await handle.contentFrame();
 await frame.waitForFunction(()=>window.hitchDiagnostics?.().renderer,null,{timeout:45000});
 const diag=()=>frame.evaluate(()=>window.hitchDiagnostics());
 const pressUntil=async(test,key,max)=>{
  for(let i=0;i<max;i++){
   if(test(await diag()))return;
   await page.keyboard.press(key);
  }
  const state=await diag();
  assert(test(state),JSON.stringify({key,max,stage:state.stage,state:state.state}));
 };
 await frame.locator('#status').click();
 assert.equal((await diag()).stage,'approach');
 await pressUntil(v=>v.stage==='wire','ArrowUp',45);
 await pressUntil(v=>v.stage==='align','ArrowUp',22);
 await pressUntil(v=>v.state.contact==='ball','ArrowUp',120);
 assert.match(await frame.locator('#status').textContent(),/Sveiv høgare/);
 await frame.getByRole('button',{name:'Sveiv / høgd',exact:true}).tap();
 const before=await diag(),minus=frame.locator('#turnMinus'),plus=frame.locator('#turnPlus');
 const portrait=await plus.boundingBox();
 assert(portrait&&portrait.height>=44,'Crank target should be at least 44px tall on touch screens: '+JSON.stringify(portrait));
 const cdp=await page.context().newCDPSession(page);
 const hold=async(box,stop,value)=>{
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]});
  try { await frame.waitForFunction(stop,value,{timeout:72000}); }
  finally { await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); }
 };
 try{
  await hold(portrait,h=>window.hitchDiagnostics().state.h>=h,482);
  const released=await diag();
  await page.waitForTimeout(300);
  assert.equal((await diag()).state.h,released.state.h,'Release must stop changing the crank');
  await frame.getByRole('button',{name:'Posisjon',exact:true}).tap();
  await frame.locator('#status').click();
  await pressUntil(v=>Math.abs(v.state.z)<=1,'ArrowUp',100);
  await frame.getByRole('button',{name:'Sveiv / høgd',exact:true}).tap();
  // Use ordinary keyboard for most rotations to bound the software-rendered test.
  // The touch hold below must still perform the final descent and actual latch.
  await frame.locator('#status').click();
  await pressUntil(v=>v.state.h<433,'ArrowDown',185);
  assert.equal((await diag()).state.latched,false);
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:852,height:393,screenWidth:852,screenHeight:393,mobile:true,deviceScaleFactor:1,screenOrientation:{type:'landscapePrimary',angle:90}});
  await page.waitForFunction(()=>innerWidth===852&&innerHeight===393);
  const sideways=await minus.boundingBox();
  assert(sideways&&sideways.height>=44,'Crank target remains at least 44px in landscape: '+JSON.stringify(sideways));
  await minus.tap({trial:true});
  console.log('PLUG RAISED AND ALIGNED',JSON.stringify({portrait,sideways,state:(await diag()).state}));
  try{await hold(sideways,()=>window.hitchDiagnostics().state.latched===true,null);}
  catch(error){console.log('PLUG LOWER DIAGNOSTIC',JSON.stringify(await diag()));throw error;}
  const latched=await diag();
  assert.equal(latched.stage,'lift');
  assert.equal(latched.state.h,latched.state.ball);
  console.log('PLUG CRANK',JSON.stringify({initial:before.state.h,raised:released.state.h,latched:latched.state.h,stage:latched.stage,portrait:portrait.height,landscape:sideways.height}));
 }finally{await cdp.detach()}
 await page.locator('#hitchPracticeAcademy').tap();
 await page.locator('#titleAcademy').waitFor({state:'visible'});
}
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('Mobile Academy Plug & Pray crank and return','/','/fjord-drive/weltbau.html',{viewport:{width:393,height:852},isMobile:true,hasTouch:true},crankFromAcademy);
}finally{if(browser)await browser.close();await new Promise(done=>server.close(done));}
