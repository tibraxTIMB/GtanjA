// GTanjA Academy browser drives. No rig pose changes: keys for Rett bak, a simulated gamepad for Blindside.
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

async function check(name, entry, expectedPath, options, run, fixture = '') {
  const page = await browser.newPage(options);
  await page.addInitScript(() => { window.getRawStorageForTest = () => raw; const raw = window.localStorage; });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(cdn + '**', async route => {
    const file = resolve(engine, new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1]);
    if (!file.startsWith(engine + sep)) return route.abort();
    await route.fulfill({body: await readFile(file), contentType: 'text/javascript'});
  });
  if (fixture) await page.route('**/preview-ow3/main-33.mjs*', async route => {
    const original = await readFile(resolve(root, 'preview-ow3/main-33.mjs'), 'utf8');
    await route.fulfill({contentType:'text/javascript',body:original+'\n'+fixture});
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

// Start at the natural first Academy spawn. The fixture only reads physics; no state override.
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check(process.env.ACADEMY_CASE==='blind'?'Blindside: Academy exam with simulated standard controls':'Rett bak: Academy reverse without pose changes','/christmas-preview.html','/preview-ow3/weltbau.html',{viewport:{width:760,height:440}},async page=>{
    await page.locator('#titleGames').click();
    await page.locator('#titleBtau').click();
    const state=()=>page.evaluate(()=>window.academyRoadState());
    await page.waitForFunction(()=>window.academyRoadState().active);
    if(process.env.ACADEMY_CASE==='blind'){
      const toolsPanel=page.locator('#academyTools');
      const menu=page.locator('#academyMenu');
      const exam=page.locator('#academyExam');
      await menu.click();
      await page.locator('#academyStage').selectOption('4');
      if(!await exam.isChecked()){
        // Selecting a stage resets the lesson and closes its tools panel.
        if(await toolsPanel.isHidden()) await menu.click();
        await exam.check();
      }
      if(await toolsPanel.isVisible()) await page.locator('#academyToolsClose').click();
      const spawn=await state();
      assert.equal(spawn.index,4);
      assert(spawn.exam&&spawn.distance===0&&spawn.automatic);
      assert(await page.evaluate(()=>window.beginBlindsideDrive()));
      try {await page.waitForFunction(()=>window.academyRoadState().won||window.academyRoadState().contacts>0||window.academyRoadState().attemptSettled,null,{polling:75,timeout:110000});}
      finally {console.log('ACADEMY BLINDSIDE END',JSON.stringify(await state()));}
      const result=await state();
      assert(result.won&&result.inside&&result.reverse>17&&result.contacts===0&&result.forward<.01);
      await page.locator('#academyReturn').click();
      await page.locator('#titleScreen').waitFor({state:'visible'});
      return;
    }
    const start=await state(); assert.equal(start.index,0); assert.equal(start.distance,0); assert(start.remaining>15);
    const pedal=start.automatic?'ArrowDown':'ArrowUp';
    if(!start.automatic) assert.equal(start.gear,-1);
    await page.keyboard.down(pedal);
    try {
      await page.waitForFunction(()=>window.academyRoadState().distance>2,null,{polling:40,timeout:25000});
      console.log('ACADEMY REVERSE MOVING',JSON.stringify(await state()));
      await page.waitForFunction(()=>window.academyRoadState().remaining<=.27,null,{polling:25,timeout:55000});
      await page.keyboard.down('Space');
    } finally { await page.keyboard.up(pedal); }
    try {
      await page.waitForFunction(()=>window.academyRoadState().won,null,{polling:40,timeout:12000});
    } finally { await page.keyboard.up('Space'); console.log('ACADEMY END',JSON.stringify(await state())); }
    const end=await state();assert(end.reverse>=15&&end.contacts===0&&end.forward<.01);
    assert.match(await page.locator('#challenge').textContent(),/godkjend/);
    await page.locator('#academyReturn').click();
    await page.locator('#titleScreen').waitFor({state:'visible'});
  },`
    window.academyRoadState=()=>{
      const s=stages[stageIndex],q=parkingStatus(p,s);
      return {index:stageIndex,active:challenge,exam:parkExam,won,automatic:autoGear(),gear:p.gear,x:p.x,z:p.z,distance:p.distance,reverse:p.reverseDistance,forward:p.forwardDistance,speed:p.speed,remaining:q.long,lateral:q.lat,contacts:p.contacts,inside:q.inside,angle:q.angle,wheel:p.wheelAngle,segment:blindDrive?.i??null,segments:blindDrive?.results??[],attemptSettled:!!blindDrive?.endAt&&performance.now()-blindDrive.endAt>1500};
    };
    // The geometric reference supplies target angles and lengths only.
    // The browser's normal gamepad polling, gear interlock, physics and scoring remain in charge.
    let blindDrive=null;
    const blindPad={connected:true,id:'Browser QA standard gamepad',index:0,mapping:'standard',
      axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
    window.beginBlindsideDrive=()=>{
      if(!challenge||!parkExam||stageIndex!==4||p.distance!==0)return false;
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[blindPad]});
      blindDrive={i:0,start:null,readyAt:performance.now()+500,results:[],endAt:null,segments:stages[stageIndex].segments.slice().reverse()};
      return true;
    };
    app.on('update',()=>{
      const d=blindDrive;
      if(!d||performance.now()<d.readyAt)return;
      const segment=d.segments[d.i];
      if(!segment||won||p.contacts>0){
        blindPad.axes[0]=blindPad.buttons[6].value=0;
        d.endAt??=performance.now();
        return;
      }
      const [length,angle]=segment,steer=angle/.61,goal=Math.round(length/.02)*.02;
      blindPad.axes[0]=steer===0?0:-Math.sign(steer)*(.13+.87*Math.abs(steer));
      if(d.start===null){
        if(Math.abs(p.wheelAngle-angle)<.00002&&Math.abs(p.speed)<.0001)d.start=p.distance;
        blindPad.buttons[6].value=0;
        return;
      }
      const remaining=goal-(p.distance-d.start);
      if(remaining<=.0007){
        blindPad.buttons[6].value=0;
        if(Math.abs(p.speed)<.0001){
          const q=parkingStatus(p,stages[stageIndex]);
          d.results.push({index:d.i,targetDistance:goal,distance:p.distance-d.start,angle,wheel:p.wheelAngle,lat:q.lat,long:q.long,trailerAngle:q.angle});
          d.i++;d.start=null;
        }
        return;
      }
      // Ease into each transition and finish in millimetres, not centimetres.
      // A small target speed stays above the production trigger deadzone.
      const commanded=Math.max(.008,Math.min(.55,Math.sqrt(remaining)*.45,remaining*5));
      blindPad.buttons[6].value=.055+.945*Math.pow(commanded/1.35,1/1.35);
    });
  `);
} finally {
  await browser?.close();
  await new Promise(done=>server.close(done));
}
