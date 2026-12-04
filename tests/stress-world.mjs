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

const engineModules = [
  'https://cdn.jsdelivr.net/npm/playcanvas@2.8.0/',
  'https://unpkg.com/playcanvas@2.8.0/'
];
async function boot(page) {
  await page.locator('#titleScreen').waitFor({state:'visible',timeout:90000});
  await page.waitForFunction(() => window.lightningDiagnostics?.().titleHero?.active,null,{timeout:90000});
}
await mkdirOutput();
async function mkdirOutput() {
  const {mkdir}=await import('node:fs/promises');
  await mkdir(process.env.GTANJA_STRESS_OUTPUT??'/tmp/gtanja-stress-world',{recursive:true});
}
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  const page=await browser.newPage({viewport:{width:820,height:480},hasTouch:true});
  let mode='both-down';
  const errors=[], engineRequests=[];
  page.on('pageerror',e=>errors.push(e.message));
  for(const [i,url] of engineModules.entries()) await page.route(url+'**',async route=>{
    engineRequests.push(i);
    if(mode==='both-down'||(mode==='fallback'&&i===0))return route.abort('failed');
    const part=new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1];
    const file=resolve(engine,part);
    assert(file.startsWith(engine+sep));
    await route.fulfill({contentType:'text/javascript',body:await readFile(file)});
  });
  await page.addInitScript(()=>{
    localStorage.setItem('gtanja.release.christmas:gtanja.citysession.v1','{bad-json');
  });
  await page.route('**/preview-ow3/main-33.mjs*',async route=>{
    const source=await readFile(resolve(root,'preview-ow3/main-33.mjs'),'utf8');
    await route.fulfill({contentType:'text/javascript',body:source+`
      // Explicit gate pose fixture. Do not alter route or portal state.
      window.__worldBirPose=(z,tz)=>{
        p.reset(-379,z,Math.PI);p.tx=-379;p.tz=tz;p.speed=0;
        clear();updateBirWorld();drawMap();
        return {phase:birGate.phase,exits:birGate.exits,target:$('navMiniTarget').textContent,
         instruction:$('navMiniInstruction').textContent,goal:navigationGoal()?.label??null,route:!!roadRoute(navigationGoal())};
      };
      window.__worldCampTurnoff=()=>{
        const goal=navigationGoal();
        if(goal?.label!=='Campingplassen')return null;
        const end=roadRoute(goal)?.points?.at(-1);
        if(!end)return null;
        p.reset(end.x,end.z,Math.PI/2);p.speed=0;navCache=null;
        clear();drawMap();updateNavigationCard(goal);
        return {goal:goal.label,arrow:$('navMiniArrow').textContent,
         instruction:$('navMiniInstruction').textContent,visible:!$('navMini').hidden};
      };
      window.__worldStress=()=>{
        const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
        const sites=targets.filter(q=>Number.isFinite(q.x+q.z));
        const home=sites.map(q=>({label:q.label,route:graph.route(p,q)?.distance??null}));
        const pairs={checked:0,missing:[]};
        for(const a of sites)for(const b of sites)if(a!==b){
          pairs.checked++;
          if(!graph.route(a,b))pairs.missing.push([a.label,b.label]);
        }
        return {sites:sites.length,home,pairs};
      };
    `});
  });
  await page.goto(origin+'/christmas-preview.html');
  await page.getByText('Oppstartsfeil · Julekandidat 05',{exact:true}).waitFor({timeout:60000});
  assert(engineRequests.includes(0)&&engineRequests.includes(1));
  mode='fallback';
  await page.getByRole('button',{name:'Prøv på nytt',exact:true}).click();
  await boot(page);
  assert.equal(await page.locator('#titleContinue strong').textContent(),'Fri køyring');
  await page.locator('#titleContinue').click();
  assert.equal(await page.locator('#titleScreen').isHidden(),true);
  await page.waitForFunction(()=>window.lightningDiagnostics().homeState.coupled);
  console.log('PASS both CDN failures show retry; fallback starts after retry; corrupt session does not soft-lock');
  const network=await page.evaluate(()=>window.__worldStress());
  console.log('GRAPH',JSON.stringify({sites:network.sites,checked:network.pairs.checked,missing:network.pairs.missing}));
  await page.locator('#mapOpen').click({noWaitAfter:true,timeout:90000});
  const results=await page.evaluate(()=>{
    const select=document.querySelector('#mapDestination');
    return [...select.options].filter(o=>o.value!=='').map(o=>{
      select.value=o.value;
      select.dispatchEvent(new Event('change',{bubbles:true}));
      return {label:o.textContent,goal:document.querySelector('#navTarget').textContent,
        distance:document.querySelector('#mapDistance').textContent,go:!document.querySelector('#navGo').disabled};
    });
  });
  const {writeFile}=await import('node:fs/promises');
  await writeFile((process.env.GTANJA_STRESS_OUTPUT??'/tmp/gtanja-stress-world')+'/coverage.json',JSON.stringify({network,map:results,engineRequests},null,2));
  console.log('MAP UI',JSON.stringify({options:results.length,missing:results.filter(r=>!r.go)}));
  assert.equal(network.pairs.missing.length,0);
  assert(results.every(r=>r.go));
  await page.locator('#navClear').click({noWaitAfter:true,timeout:90000});
  await page.locator('#mapClose').click({noWaitAfter:true,timeout:90000});
  await page.locator('#cityMap').waitFor({state:'hidden',timeout:90000});
  assert.equal(await page.evaluate(()=>window.lightningDiagnostics().journey.paused),false);
  await page.keyboard.down('ArrowUp');
  try {
    await page.waitForFunction(()=>window.lightningDiagnostics().position.distance>=4,null,{timeout:80000});
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await page.waitForFunction(()=>window.lightningDiagnostics().controls.gas===0);
  } finally { await page.keyboard.up('ArrowUp'); }
  console.log('PASS map clears and unpauses; input releases on focus loss');
  await page.keyboard.down('ArrowDown');
  try {
    await page.waitForFunction(()=>Math.abs(window.lightningDiagnostics().position.speed)<.05,null,{timeout:90000});
  }finally{await page.keyboard.up('ArrowDown')}
  for(const viewport of [{width:360,height:780},{width:693,height:320},{width:1280,height:720}]){
    await page.evaluate(async()=>{if(document.fullscreenElement)await document.exitFullscreen()});
    await page.setViewportSize(viewport);
    await page.locator('#mapOpen').click({noWaitAfter:true,timeout:90000});
    const panel=await page.locator('#cityMap').boundingBox();
    assert(panel&&panel.width>0&&panel.height>0);
    await page.locator('#mapClose').click({noWaitAfter:true,timeout:90000});
    assert.equal(await page.evaluate(()=>window.lightningDiagnostics().journey.paused),false);
  }
  // Use the real destination picker, then stage a voluntary detour into and out of BIR.
  await page.locator('#mapOpen').click({noWaitAfter:true,timeout:90000});
  const camping=await page.locator('#mapDestination option').filter({hasText:/^Campingplassen$/}).getAttribute('value');
  assert(camping);
  await page.locator('#mapDestination').selectOption(camping);
  await page.locator('#mapClose').click({noWaitAfter:true,timeout:90000});
  const diversion=await page.evaluate(()=>{
    const pose=window.__worldBirPose;
    pose(-26,-21);pose(-34,-29);pose(-41,-36);
    const inside=pose(-46,-41);
    pose(-40,-45);
    const crossing=pose(-34,-39.5);
    const outside=pose(-29,-34);
    return {inside,crossing,outside};
  });
  assert.equal(diversion.inside.phase,'inside');
  assert.equal(diversion.inside.goal,'BIR · Utgang');
  assert.match(diversion.inside.instruction,/Køyr heilt ut porten med Tanja/);
  assert.equal(diversion.crossing.goal,'BIR · Utgang','Keep exit guidance until the trailer crosses');
  assert.equal(diversion.outside.phase,'outside');
  assert.equal(diversion.outside.exits,1);
  assert.equal(diversion.outside.goal,'Campingplassen');
  assert(diversion.outside.route,'Restore the original route after the detour');
  console.log('PASS selected city route survives a BIR detour (staged gate poses)');
  if(process.env.WORLD_CAMPSITE_TURNOFF==='1'){
    const turnoff=await page.evaluate(()=>window.__worldCampTurnoff());
    assert.deepEqual(turnoff,{goal:'Campingplassen',arrow:'↱',instruction:'Ta av frå vegen mot målet',visible:true});
    console.log('PASS campsite last 18 m has a visible turnoff cue (staged at the real road entrance)');
  }
  assert.deepEqual(errors,[],'Uncaught exceptions before and after recovery');
  console.log('PASS world map opens and closes at 3 portrait/landscape sizes');
}finally{
  await browser?.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}
