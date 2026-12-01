import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
await mkdir('weltbau-qa',{recursive:true});
const root=process.cwd(),server=createServer(async(req,res)=>{try{let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(path.endsWith('/'))path+='index.html';let file=resolve(root,'.'+path);if(!file.startsWith(root+'/'))throw Error('invalid path');res.setHeader('Content-Type',({'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.wasm':'application/wasm'})[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.statusCode=404;res.end('Not found')}});
await new Promise(r=>server.listen(8173,'127.0.0.1',r));
let browser,page;const errors=[],consoleErrors=[],requests=[];try{
browser=await chromium.launch({args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
page=await browser.newPage({viewport:{width:924,height:428},deviceScaleFactor:1,hasTouch:true,isMobile:true});
page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.stack||e.message)});page.on('console',m=>{if(m.type()==='error'){consoleErrors.push(m.text());console.error('BROWSER',m.text())}});page.on('requestfailed',r=>{requests.push(r.url()+' '+r.failure()?.errorText);console.error('REQUEST',requests.at(-1))});
await page.route('https://cdn.jsdelivr.net/npm/playcanvas@2.8.0/**',async route=>{const path=new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1];try{const f=resolve(root,'node_modules/playcanvas',path);await route.fulfill({contentType:'text/javascript',body:await readFile(f)})}catch{await route.continue()}});
await page.goto('http://127.0.0.1:8173/fjord-drive/weltbau.html');
await page.waitForFunction(()=>document.getElementById('loading').hidden||document.getElementById('loading').textContent.includes('Oppstartsfeil'),{},{timeout:60000});const loading=await page.locator('#loading').textContent();assert(!loading.includes('Oppstartsfeil'),loading);
// Reject empty sky-only renders, even when the HUD runs.
async function visibleScene(name){
 await page.waitForTimeout(500);
 const png=await page.screenshot({path:'weltbau-qa/'+name+'.png'});
 const result=await page.evaluate(async data=>{
  const img=new Image();img.src=data;await img.decode();
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
  const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
  const x=Math.floor(c.width*.25),y=Math.floor(c.height*.32),w=Math.floor(c.width*.5),h=Math.floor(c.height*.30);
  const pixels=ctx.getImageData(x,y,w,h).data;const colors=new Set();
  for(let i=0;i<pixels.length;i+=16)colors.add((pixels[i]>>4)*256+(pixels[i+1]>>4)*16+(pixels[i+2]>>4));
  return {colors:colors.size}
 },'data:image/png;base64,'+png.toString('base64'));
 assert(result.colors>=6,name+': empty/flat 3D frame '+JSON.stringify(result));
 return result;
}
await visibleScene('living-safehouse');const diagnostics=()=>page.evaluate(()=>window.lightningDiagnostics());let d=await diagnostics();assert.equal(d.homeState.coupled,false);assert.equal(d.worldStats.population,200);assert.equal(d.worldStats.humanNPCs,19);assert.equal(d.worldStats.backgroundPopulation,181);assert.equal(d.worldStats.namedAnimalNPCs,1);assert.equal(d.elk.friend,false);assert.equal(d.parkingAudit.routes,14);assert.equal(d.parkingAudit.clear,14);assert(d.worldStats.parkingSurfaceM2>0);assert.equal(d.worldStats.cultureLandmarks,17);assert.equal(d.worldStats.cultureVignettes,72);assert.equal(d.worldStats.scenicLaybys.length,5);assert(d.worldStats.cultureFacades>=7);assert.equal(d.worldStats.cultureTables,2);assert.equal(d.worldStats.cultureChannels,2);assert.equal(d.worldStats.cultureWaterwheels,1);assert.equal(d.worldStats.cultureHarvestCrates,6);assert.equal(d.worldStats.roadReview.roads,55);assert.equal(d.worldStats.roadReview.smoothed.length,4);assert(d.worldStats.roadReview.junctionReview.after.worst<d.worldStats.roadReview.junctionReview.before.worst);assert(d.worldStats.roadReview.sightProfiles>40);console.log('ROAD GEOMETRY '+JSON.stringify(d.worldStats.roadReview));assert.equal(d.worldStats.scenicBoats,2);assert(d.worldStats.scenicWorkers>=1);assert.equal(d.worldStats.cultureRhythm.after.covered,d.worldStats.cultureRhythm.after.length);assert(d.worldStats.cultureSight.length>0);assert(d.worldStats.cultureSight.fraction>=0&&d.worldStats.cultureSight.fraction<=1);console.log('CULTURE SIGHT '+JSON.stringify(d.worldStats.cultureSight));console.log('CULTURE AUDIT '+JSON.stringify({sites:d.worldStats.cultureSites,missed:d.worldStats.cultureMissed,rhythm:d.worldStats.cultureRhythm,wall:d.worldStats.cultureWallM,trees:d.worldStats.cultureTrees,fountains:d.worldStats.cultureFountains,vignettes:d.worldStats.cultureVignettes,laybys:d.worldStats.scenicLaybys,props:d.worldStats.cultureProps}));assert.equal(d.trafficFlow.vehicles,28);assert(d.trafficFlow.states.every(c=>Number.isFinite(c.speed)&&c.speed>=0));console.log('TRAFFIC RENDER '+JSON.stringify({fps:d.measuredFPS,renderers:d.renderers,vehicles:d.trafficFlow.vehicles}));console.log('TRAFFIC PARKING AUDIT '+JSON.stringify(d.parkingAudit));
await page.locator('#facilityAction').click();assert((await diagnostics()).hitch.open);assert(await page.locator('#hitchNext').isDisabled());await page.locator('#hitchReverse').click();await page.keyboard.down('ArrowUp');try{await page.waitForFunction(()=>window.lightningDiagnostics().hitch.ready,{},{timeout:90000})}finally{await page.keyboard.up('ArrowUp')}await visibleScene('hitch-aligned');for(const label of ['Lås kopling','Fest wire','Kopla straum','Hev nasehjul']){await page.waitForFunction(l=>document.querySelector('#hitchNext')?.textContent===l,label);await page.locator('#hitchNext').click()}d=await diagnostics();assert(d.homeState.coupled&&d.homeState.wire&&d.homeState.plug&&d.homeState.jack);await page.locator('#facilityAction').click();await page.locator('#hitchNext').click();assert((await diagnostics()).homeState.coupled);await page.locator('#hitchNext').click();assert.equal((await diagnostics()).homeState.coupled,false);await page.locator('#hitchClose').click();
await page.locator('#mapOpen').click();assert(await page.locator('#mapDestination option').filter({hasText:'StropShop'}).count());assert(await page.locator('#mapDestination option').filter({hasText:'PimpMyTrailer'}).count());await page.locator('#mapClose').click();
await page.setViewportSize({width:390,height:844});await visibleScene('living-portrait');await page.setViewportSize({width:693,height:320});await visibleScene('living-small-landscape');// P01: exercise the new cockpit through the actual public controls, not a mocked camera.
// Dedicated real-engine landscape views at roadside height.
await page.goto('http://127.0.0.1:8173/fjord-drive/weltbau.html?qa=culture');
await page.waitForFunction(()=>typeof window.inspectCulture==='function'&&document.getElementById('loading').hidden,{},{timeout:90000});
const cultural=(await diagnostics()).worldStats.cultureSites;
const selected=[];for(const kind of ['fountain','orchard','ruin','boathouses','terraces','lookout']){const s=cultural.find(t=>t.kind===kind);if(s)selected.push(s)}
assert(selected.length>=4,'Missing cultural scene types');
for(const s of selected){const before=(await diagnostics()).frames;assert(await page.evaluate(id=>window.inspectCulture(id),s.id));await page.waitForFunction(({id,before})=>{const d=window.lightningDiagnostics();return d.inspection===id&&d.frames>before+1},{id:s.id,before},{timeout:30000});await visibleScene('culture-'+s.id)}
const oldFrame=(await diagnostics()).frames;assert(await page.evaluate(()=>window.inspectCulture('torg',1240)));await page.waitForFunction(n=>{const d=window.lightningDiagnostics();return d.inspection==='torg'&&d.frames>n+1&&d.worldStats.nightLight>.9},oldFrame,{timeout:30000});assert((await diagnostics()).worldStats.nightLight>.9);await visibleScene('culture-evening');console.log('CULTURE SCENES '+JSON.stringify(selected.map(s=>s.label)));
const driveStart=await page.evaluate(()=>window.prepareScenicDrive());assert(driveStart,'No safe directed QA lane');await page.keyboard.down('ArrowUp');try{await page.waitForFunction(()=>{const d=window.lightningDiagnostics();return d.position.distance>=4&&d.position.speed>1},{},{timeout:120000})}finally{await page.keyboard.up('ArrowUp')}await page.keyboard.down('ArrowDown');try{await page.waitForFunction(()=>Math.abs(window.lightningDiagnostics().position.speed)<.08,{},{timeout:90000})}finally{await page.keyboard.up('ArrowDown')}const driven=await diagnostics();assert(driven.homeState.coupled);assert(driven.position.distance>=4);assert(Math.hypot(driven.position.tx-driveStart.x,driven.position.tz-driveStart.z)<40);await visibleScene('culture-drive-stop');console.log('CULTURE ROAD DRIVE '+JSON.stringify(driven.position));
await page.goto('http://127.0.0.1:8173/fjord-drive/weltbau.html?mode=parking');
await page.waitForFunction(()=>window.lightningDiagnostics?.().bzCockpit?.active===true,{},{timeout:60000});
assert.equal((await diagnostics()).bzCockpit.mirrors.filter(m=>m.enabled).length,2);
await visibleScene('bz4x-driver-693x320');
await page.locator('#bzLeft').click();await page.waitForFunction(()=>window.lightningDiagnostics().bzCockpit.focus===-1);await visibleScene('bz4x-left');
await page.locator('#bzRight').click();await page.waitForFunction(()=>window.lightningDiagnostics().bzCockpit.focus===1);await visibleScene('bz4x-right');
await page.locator('#bzFront').click();await page.waitForFunction(()=>window.lightningDiagnostics().bzCockpit.focus===0);
await page.locator('#academyExam').check();await page.waitForFunction(()=>document.getElementById('academyGuide').disabled);
for(let i=0;i<3;i++){await page.locator('#camera').click();await page.waitForTimeout(100);assert((await diagnostics()).bzCockpit.active,'Exam allowed outside camera')}
await page.locator('#academyExam').uncheck();await page.locator('#academyLab').click();await page.waitForFunction(()=>window.lightningDiagnostics().academy.lab);await page.locator('#academyLab').click();await page.waitForFunction(()=>!window.lightningDiagnostics().academy.lab);await page.locator('#bzMirrorTools summary').click();await page.locator('[data-cal="eyeHeight"][data-delta=".03"]').click();assert((await diagnostics()).bzCockpit.calibration.eyeHeight>1.25);await page.locator('#bzCalibrationReset').click();assert.equal((await diagnostics()).bzCockpit.calibration.eyeHeight,1.25);await page.locator('#bzMirrorTools summary').click();await page.locator('#academyFilmOpen').click();assert(await page.locator('#academyFilm').isVisible());await page.locator('#academyFilmClose').click();
await page.setViewportSize({width:390,height:844});await visibleScene('bz4x-driver-portrait');await page.setViewportSize({width:1280,height:800});await visibleScene('bz4x-tablet');await page.setViewportSize({width:924,height:428});await visibleScene('bz4x-wide-landscape');
assert.deepEqual(errors,[]);console.log('Living and cockpit browser smoke passed');
}finally{await browser?.close();await new Promise(r=>server.close(r))}
