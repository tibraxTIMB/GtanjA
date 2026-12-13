// GTanjA Academy browser drives. No rig pose changes: keys for Rett bak, a simulated gamepad for Blindside.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {setupPad} from './load-pad-browser.mjs';
import {blindsideFixture} from './academy-blindside-fixture.mjs';

const root = fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, '');
const types = {'.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
  '.css':'text/css', '.svg':'image/svg+xml', '.json':'application/json', '.wasm':'application/wasm'};
const entryDir=process.env.ACADEMY_ENTRY==='canonical'?'fjord-drive':'preview-ow3';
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
  if (fixture) await page.route('**/'+entryDir+'/main-33.mjs*', async route => {
    const original = await readFile(resolve(root, entryDir, 'main-33.mjs'), 'utf8');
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
  await check(process.env.ACADEMY_CASE==='return'?'Standalone Academy returns to its launch menu':process.env.ACADEMY_CASE==='blind'?'Blindside: Academy exam with simulated standard controls':process.env.ACADEMY_CASE==='landscape-hud'?'Rett bak: landscape HUD and normal reverse':'Rett bak: Academy reverse without pose changes',entryDir==='fjord-drive'?'/':process.env.GTANJA_GESAMTWERK==='1'?'/gesamtwerk-test.html':'/christmas-preview.html','/'+entryDir+'/weltbau.html',{viewport:process.env.ACADEMY_CASE==='landscape-hud'?{width:852,height:393}:{width:760,height:440},hasTouch:process.env.ACADEMY_CASE==='landscape-hud',acceptDownloads:true},async page=>{
    if(process.env.ACADEMY_CASE==='return'){
      const screen=page.locator('#titleScreen'),out=page.locator('#academyReturn');
      await page.locator('#titleGames').click();
      await page.locator('#titleBtau').click();
      await page.waitForFunction(()=>window.academyRoadState().active);
      const fromTitle=await out.textContent();
      console.log('ACADEMY TITLE RETURN LABEL',fromTitle);
      assert.equal(fromTitle,'Til startmenyen');
      // Changing stage must preserve the original entry and exit path.
      await page.locator('#academyMenu').click();
      await page.locator('#academyStage').selectOption('4');
      await page.waitForFunction(()=>window.academyRoadState().index===4);
      assert.equal(await out.textContent(),'Til startmenyen');
      if(await page.locator('#academyTools').isVisible())await page.locator('#academyToolsClose').click();
      await out.click();
      await screen.waitFor({state:'visible',timeout:10000});
      assert(!(await page.evaluate(()=>window.academyRoadState().active)));
      await page.locator('#titleContinue').click();
      await screen.waitFor({state:'hidden',timeout:10000});
      assert(!(await page.evaluate(()=>window.academyRoadState().active)));
      return;
    }
    if(process.env.ACADEMY_CASE==='pad-roundtrip'){
      const pad=await setupPad(page);
      const state=()=>page.evaluate(()=>window.academyRoadState());
      // Move off the default Continue button using the real D-pad, then discover the direct BTAU entry.
      await pad.pulse(12);
      await pad.focusViaPad(page,'#titleScreen',{css:'#titleBtauDirect'});
      await page.waitForFunction(()=>window.academyRoadState().active);
      const start=await state();
      assert(start.index===0&&start.distance===0&&start.remaining>15&&start.automatic);
      await page.waitForFunction(()=>document.querySelector('#padStatus').textContent.includes('View: Øving og verktøy'));
      await pad.pulse(8);
      await page.locator('#academyTools').waitFor({state:'visible'});
      assert(await page.locator('#academyToolsReturn').isVisible());
      await pad.pulse(1); // B closes tools, not the exercise.
      await page.locator('#academyTools').waitFor({state:'hidden'});
      assert((await state()).active);
      try{
        await pad.setButton(6,.9);
        await page.waitForFunction(()=>window.academyRoadState().remaining<1.4,null,{polling:32,timeout:85000});
        await pad.setButton(6,.4);
        await page.waitForFunction(()=>window.academyRoadState().remaining<=.28,null,{polling:25,timeout:22000});
        await pad.setButton(5,1);
        await pad.setButton(6,0);
        await page.waitForFunction(()=>window.academyRoadState().won,null,{timeout:13000});
      }finally{
        await pad.setButton(6,0);
        await pad.setButton(5,0);
        console.log('ACADEMY PAD STOP',JSON.stringify(await state()));
      }
      const end=await state();
      assert(end.won&&end.inside&&end.reverse>=15&&end.contacts===0&&end.forward<.01);
      await pad.pulse(8);
      await page.locator('#academyTools').waitFor({state:'visible'});
      await pad.focusViaPad(page,'#academyTools',{css:'#academyToolsReturn'});
      await page.locator('#titleScreen').waitFor({state:'visible'});
      assert(!(await state()).active);
      console.log('ACADEMY PAD PASSED from title, 0 DOM clicks, straight reverse and return to title',JSON.stringify(end));
      return;
    }
    const diploma=process.env.ACADEMY_DIPLOMA==='1';
    await page.locator('#titleGames').click();
    if(diploma){
      assert.equal(process.env.ACADEMY_CASE,'blind');
      const progress=await page.evaluate(()=>window.seedDiplomaPractice());
      assert.equal(progress.completed,progress.count-1);
      assert(!progress.eligible&&!progress.exam);
      assert(await page.locator('#titleDiploma').isDisabled(),'Keep diploma locked until the actual exam passes');
    }
    await page.locator('#titleBtau').click();
    const state=()=>page.evaluate(()=>window.academyRoadState());
    await page.waitForFunction(()=>window.academyRoadState().active);
    if(process.env.ACADEMY_CASE==='landscape-hud'){
      const menu=page.locator('#academyMenu');
      await page.locator('#camera').tap();
      await page.getByRole('button',{name:/Utvendig/,exact:false}).tap();
      await page.locator('#cameraChoices').waitFor({state:'hidden'});
      await menu.tap();
      await page.locator('#lessonToggle').check();
      const film=page.locator('#academyFilm');
      await page.locator('#academyFilmOpen').tap();
      await film.waitFor({state:'visible'});
      await page.locator('#academyFilmClose').tap();
      await film.waitFor({state:'hidden'});
      if(await page.locator('#academyTools').isVisible()) await page.locator('#academyToolsClose').tap();
      await page.waitForFunction(()=>document.querySelector('#academyCoach').textContent.startsWith('Tanja: '));
      // Change page metrics, not the outer window: the mobile entry may already be fullscreen.
      const cdp=await page.context().newCDPSession(page);
      for(const [width,height] of [[852,393],[640,360],[568,320],[1280,720],[852,393]]){
        await cdp.send('Emulation.setDeviceMetricsOverride',{
          width,height,deviceScaleFactor:1,mobile:false,
          screenWidth:width,screenHeight:height,screenOrientation:{type:'landscapePrimary',angle:90}
        });
        await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height],{timeout:8000});
        const panel=await page.locator('#parkingPanel').boundingBox();
        const toolButton=await menu.boundingBox();
        const wheel=await page.locator('#left').boundingBox();
        assert(panel&&panel.x>=0&&panel.x+panel.width<width*.3,'Tools and coach stay clear of the middle of the scene');
        assert(wheel&&panel.y+panel.height<=wheel.y,'Tools stay above the touch steering area');
        assert(toolButton&&toolButton.height>=44,'Tools remain a usable touch target');
        assert(await page.locator('#academyExplain').isHidden(),'No duplicate tutorial button over the scene');
        assert(await page.locator('#academyReturn').isVisible(),'Return stays available');
        if(await page.locator('#centerWheel').isVisible())await page.locator('#centerWheel').tap({trial:true});
        else {assert(await page.locator('#leftArrow').isVisible()&&await page.locator('#rightArrow').isVisible(),'Default arrow steering must remain visible');await page.locator('#leftArrow').tap({trial:true});await page.locator('#rightArrow').tap({trial:true});}
        await menu.tap({trial:true});
        await page.locator('#academyReturn').tap({trial:true});
        console.log('ACADEMY LANDSCAPE HUD',JSON.stringify({width,height,panel}));
      }
      if(process.env.ACADEMY_SCREENSHOT) await page.screenshot({path:process.env.ACADEMY_SCREENSHOT});
      await cdp.detach();
      // Continue into the normal Rett bak run below, not a layout-only test.
    }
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
      if(diploma){
        await page.locator('#titleGames').click();
        await page.locator('#titleDiploma:not(:disabled)').click();
        await page.locator('#diplomaName').fill('Tanja Testførar');
        const [file]=await Promise.all([page.waitForEvent('download',{timeout:30000}),page.locator('#diplomaSave').click()]);
        assert.equal(file.suggestedFilename(),'Tanja-Academy-diplom-Tanja-Testførar.pdf');
        const pdf=await readFile(await file.path());
        assert(pdf.length>10000&&pdf.subarray(0,5).toString()==='%PDF-','Download a rendered PDF');
        await page.locator('#diplomaClose').click();
        console.log('PASS named Academy PDF after actual Blindside; other practice results prefilled');
      }
      return;
    }
    const start=await state(); assert.equal(start.index,0); assert.equal(start.distance,0); assert(start.remaining>15);
    const pedal=start.automatic?'ArrowDown':'ArrowUp';
    if(!start.automatic) assert.equal(start.gear,-1);
    await page.keyboard.down(pedal);
    try {
      await page.waitForFunction(()=>window.academyRoadState().distance>2,null,{polling:40,timeout:25000});
      console.log('ACADEMY REVERSE MOVING',JSON.stringify(await state()));
      // Practice work speed is up to 2.5 m/s; brake before the target by the actual stopping distance. Keep the same scoring tolerance.
      await page.waitForFunction(()=>{const q=window.academyRoadState();return q.remaining<=q.speed*q.speed/(2*3.8)+.16},null,{polling:25,timeout:55000});
      await page.keyboard.down('Space');
    } finally { await page.keyboard.up(pedal); }
    try {
      await page.waitForFunction(()=>window.academyRoadState().won,null,{polling:40,timeout:12000});
    } finally { await page.keyboard.up('Space'); console.log('ACADEMY END',JSON.stringify(await state())); }
    const end=await state();assert(end.reverse>=15&&end.contacts===0&&end.forward<.01);
    assert.match(await page.locator('#challenge').textContent(),/godkjend/);
    await page.locator('#academyReturn').click();
    await page.locator('#titleScreen').waitFor({state:'visible'});
  },blindsideFixture);
} finally {
  await browser?.close();
  await new Promise(done=>server.close(done));
}
