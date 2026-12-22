// Browser coverage is not a driving playthrough: setup teleports to each stop and
// feeds synthetic inputs to specialized reducers. Screens and buttons are real.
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
  page.on('pageerror', error => {errors.push(error.message);console.log('PAGE ERROR',error.stack);});
  await page.route(cdn + '**', async route => {
    const file = resolve(engine, new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1]);
    if (!file.startsWith(engine + sep)) return route.abort();
    await route.fulfill({body: await readFile(file), contentType: 'text/javascript'});
  });
  if (fixture) await page.route('**/gesamtwerk/main-33.mjs*', async route => {
    const original = await readFile(resolve(root, 'gesamtwerk/main-33.mjs'), 'utf8');
    await route.fulfill({contentType:'text/javascript',body:original+'\n'+fixture});
  });
  try {
    await page.goto(origin + entry);
    await page.waitForURL(url => url.pathname === expectedPath);
    await page.waitForFunction(() => {
      const loading = document.querySelector('#loading');
      return loading?.hidden || loading?.textContent.includes('Oppstartsfeil');
    }, null, {timeout: 140000});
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

const fixture = `
import {iceStart,iceCommand} from '../tests/ice-driver.mjs';
const iceId='play:byisen';
let iceRun=null;
const icePad={connected:true,id:'Standard Gamepad QA',index:0,mapping:'standard',
 axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
window.placeIceStart=()=>{
 if(cityJob||npcJob||birRun||!homeState.coupled)return false;
 p.reset(...iceStart);clear();navCache=null;mapGoal=null;return true;
};
window.startIceDriver=()=>{
 if(iceRun||cityJob?.def.id!==iceId||current(cityJob)?.kind!=='play')return false;
 iceRun={i:0,odometer:p.distance,maxJump:0,last:[p.x,p.z],ready:performance.now()+600,peakImpact:0,surfaces:new Set()};
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[icePad]});
 return true;
};
window.iceBrowserState=()=>{
 const q=playState(cityJob);
 return {id:cityJob?.def.id,step:current(cityJob)?.kind,gate:q?.gate,done:q?.done,speed:p.speed,x:p.x,z:p.z,
  coupled:homeState.coupled,distance:iceRun?p.distance-iceRun.odometer:0,
  waypoint:iceRun?.i,peakImpact:iceRun?.peakImpact,maxJump:iceRun?.maxJump,surfaces:[...iceRun?.surfaces??[]]};
};
app.on('update',()=>{
 if(!iceRun||performance.now()<iceRun.ready)return;
 const r=iceRun;
 r.maxJump=Math.max(r.maxJump,Math.hypot(p.x-r.last[0],p.z-r.last[1]));
 r.last=[p.x,p.z];r.peakImpact=Math.max(r.peakImpact,p.impact||0);r.surfaces.add(p.surface);
 if(cityJob?.def.id!==iceId||current(cityJob)?.kind!=='play'){
  icePad.axes[0]=icePad.buttons[6].value=icePad.buttons[7].value=0;return;
 }
 const cmd=iceCommand(p,r.i,playState(cityJob).done);r.i=cmd.i;
 icePad.axes[0]=Math.abs(cmd.steer)>.001?-Math.sign(cmd.steer)*(.13+.87*Math.abs(cmd.steer)):0;
 icePad.buttons[6].value=cmd.brake>0?.055+.945*cmd.brake:0;
 icePad.buttons[7].value=cmd.gas>0?.055+.945*cmd.gas:0;
});
const pos=(s)=>{const q=s.target,y=q.parking?.yaw||0;
 const offset=s.kind==='unload'&&q.parking?2.4:s.kind==='reverse'?4.8:0;
 return {x:q.x+offset*Math.sin(y),z:q.z+offset*Math.cos(y),yaw:y,tyaw:y,
 tx:q.x+(offset-4.8)*Math.sin(y),tz:q.z+(offset-4.8)*Math.cos(y),speed:0,gear:s.kind==='reverse'?-1:1,slip:0,impact:0,articulation:0};};
const steerPose=(pose)=>{p.reset(pose.x,pose.z,pose.yaw);Object.assign(p,pose);navCache=null;};
const summ=d=>({id:d.id,title:d.title,category:d.category,race:!!d.race,play:!!d.worldPlay,steps:d.steps?.length??0});
const prepareModel=(j,s)=>{
 let pose=pos(s);
 if(s.kind==='reverse')for(let i=0;i<26;i++)tick(j,{...pose,speed:-.8},.1,false);
 if(s.kind==='fire')for(let i=0;i<52;i++)tick(j,pose,.1,true);
 if(s.kind==='chase')for(let i=0;i<182;i++)tick(j,{...pose,x:pose.x+20,speed:3},.1,false);
 if(s.kind==='raceStart'||s.kind==='race'){
   const d=s.kind==='raceStart'?j.course.startD:s.target.raceD;
   const [x,z]=hardanger.laneData.target(j.course.route,d);
   pose={...pose,x,z,tx:x,tz:z-4.8};
 }
 if(s.kind==='play'){
   const d=j.def;
   if(d.kind==='drift'){const [x,z]=d.zone;for(let i=0;i<82;i++)tick(j,{...pose,x,z,slip:.7,speed:4,surface:'ice'},.1,false);}
   else for(const [x,z] of d.gates){
     const a={...pose,x,z,speed:d.kind==='gates'?2:0,surface:d.surface||'ice'};
     if(d.kind==='gates'){tick(j,{...a,x:x+4},.1,false);tick(j,a,.1,false);}
     else for(let i=0;i<11;i++)tick(j,a,.1,false);
   }
   const target=d.gates?.at(-1)??d.zone;pose={...pose,x:target[0],z:target[1]};
 }
 if(sortPlan(j).length){
   while(sortPending(j).length){
      const q=sortTarget(j),z=stationApproach(q);pose={...pose,x:z.x,z:z.z,tx:z.x,tz:z.z-3};
      if(!sortDeliver(j,pose,'inside'))throw Error('BIR sort rejected at '+q.id);
   }
 }
 return pose;
};
window.sideQA={
 fast(){app.autoRender=false;},
 arcade(){return arcadeMissions.map(id=>({id,name:loadMissions.find(m=>m.id===id)?.name??null}));},
 inventory(){return {jobs:jobs.map(summ),incidents:incidents.map(summ),episodes:hardanger.life.sites.map(q=>({id:q.id,...summ(episodeJob(q))})),minis:arcadeMissions,unlisted:jobs.filter(j=>j.id==='elk-sign').map(summ)};},
 audit(){
  const target0=targets.find(x=>x.label==='Bensinstasjonen');
  const fakeTraffic={raceCourse:(...a)=>hardanger.traffic.raceCourse(...a),incidentTarget:()=>target0,suspect:{x:target0.x+50,z:target0.z,label:'Testbil'}};
  const defs=[...jobs,...incidents,...hardanger.life.sites.map(episodeJob)];
  const graph=buildRouteGraph(hardanger.paths,(x,z)=>hardanger.speedLimit(x,z));
  return defs.map(def=>{
   const e=hardanger.life.sites.find(q=>'episode:'+q.id===def.id);
   const j=createJob(def,targets,fakeTraffic,e?.target);
   if(!j)return {id:def.id,error:'missing target',missing:def.steps.filter(([q])=>!q.startsWith('@')&&!targets.some(x=>x.label===q)).map(s=>s[0])};
   const localProgress=fresh(),kinds=j.steps.map(x=>x.kind);
   const routeGaps=[];
   let routeDistance=0,lastResult;
   try{
    for(let i=0;i<j.steps.length;i++){
      const s=current(j),prev=j.steps[i-1];
      if(prev&&!['race','play','chase'].includes(s.kind)){
        const r=graph.route(prev.target,s.target);if(r)routeDistance+=r.distance;else routeGaps.push([prev.target.label,s.target.label]);
      }
      const pose=prepareModel(j,s);
      if(s.kind!=='race'&&s.kind!=='play'&&s.kind!=='chase'&&s.kind!=='reverse'&&s.kind!=='fire'&&!sortPlan(j).length){
        const far={...pose,x:pose.x+40,tx:pose.tx+40};
        if(ready(j,far)||finish(j,far,localProgress).ok)throw Error('far-away finish accepted');
      }
      lastResult=finish(j,pose,localProgress,s.kind==='talk'?1:undefined);
      if(!lastResult.ok)throw Error('Finish rejected '+s.kind+' at '+s.target.label);
    }
    if(!lastResult?.done||localProgress.completed[def.id]!==1)throw Error('completion not booked');
    const previousCredits=localProgress.credits;
    if(finish(j,pos(j.steps.at(-1)),localProgress,1).ok||localProgress.credits!==previousCredits)throw Error('duplicate completion rewarded');
    return {id:def.id,passed:true,steps:kinds.length,routeGaps,routeDistance:Math.round(routeDistance)};
   }catch(e){return {id:def.id,error:e.message,index:j.i,kinds,routeGaps};}
  });
 },
 dispatchAudit(){
  const previous=dispatch;
  hardanger.traffic.endIncident();
  try{return incidents.map(d=>{
    const unit=hardanger.traffic.startIncident(d.unit);
    const breakdown=hardanger.traffic.incidentTarget();
    const first=d.steps[0]?.[0]==='@unit'?breakdown:jobOrigin(d,targets);
    hardanger.traffic.endIncident();
    return {id:d.id,spawned:!!unit,cleared:!!unit&&!unit.broken&&!hardanger.traffic.incidentTarget(),unit:d.unit,actualName:unit?.name,shownAs:breakdown?.label,first:first?.label,breakdown:first&&breakdown?Math.round(Math.hypot(first.x-breakdown.x,first.z-breakdown.z)):null};
  })}finally{if(previous)hardanger.traffic.startIncident(previous.unit);}
 },
 acceptDispatchInTitle(id){
  const def=incidents.find(d=>d.id===id);
  if(!def||cityJob||npcJob||birRun)return false;
  hardanger.traffic.endIncident();
  if(!hardanger.traffic.startIncident(def.unit))return false;
  dispatch=def;dispatchClock=0;
  phoneState=chooseOffer(phoneState,def);
  storePhone();
  return showTitle();
 },
 liveEpisode(){const active=hardanger.life.current();return {id:active?"episode:"+active.id:null,held:hardanger.life.state.held,clock:hardanger.life.state.clock};},
 origin(id,keepLive=false){
  if(cityJob||npcJob||birRun)return null;
  const e=hardanger.life.sites.find(q=>'episode:'+q.id===id), incident=incidents.find(q=>q.id===id);
  if(incident){hardanger.traffic.endIncident();if(!hardanger.traffic.startIncident(incident.unit))return null;dispatch=incident;dispatchClock=0;}
  if(e&&keepLive&&hardanger.life.current()!==e)return null;
  if(e&&!keepLive){hardanger.life.state.active=e;hardanger.life.state.remaining=50;}
  const d=jobs.find(q=>q.id===id)??incident??(e?episodeJob(e):null);
  const t=d&&(d.steps[0]?.[0]==='@unit'?hardanger.traffic.incidentTarget():jobOrigin(d,targets,e?.target));
  if(!t)return null;
  mapGoal=null;navCache=null;
  steerPose(pos({target:t}));
  return summ(d);
 },
 state(){const s=current(cityJob);return {id:cityJob?.def.id??null,i:cityJob?.i??null,done:Object.assign({},cityProgress.completed),step:s?.kind??null,place:s?.target?.label??null,bir:birWorld,paused,board:$('activityBoard').hidden,story:$('storyPanel').hidden,storyContent:$('storyPanel').innerText.slice(0,900),storyButtons:[...$('storyChoices').querySelectorAll('button')].map(e=>({text:e.textContent,visible:!!e.getClientRects().length}))};},
 raceGrid(){const c=cityJob?.course,s=current(cityJob);if(!c||s?.kind!=='raceStart')return false;const d=c.startD,[x,z]=hardanger.laneData.target(c.route,d),[nx,nz]=hardanger.laneData.target(c.route,d+.5),yaw=Math.atan2(nx-x,nz-z);steerPose({x,z,yaw,tx:x-4.8*Math.sin(yaw),tz:z-4.8*Math.cos(yaw),tyaw:yaw,speed:0,gear:1,slip:0,impact:0,articulation:0});$('lane').checked=true;return {x,z,yaw};},
 raceView(){const status=hardanger.traffic.raceStatus(p);return {countdown:status?.countdown??null,elapsed:status?.elapsed??null,gate:racePortal.enabled,hint:$('activityNext').textContent,distance:p.distance,speed:p.speed,rank:status?.rank??null};},
 gardenEnter(){p.reset(-379,-52,0);birGate=restoreGateState('inside',p,{x:p.tx,z:p.tz},true);clear();},
 gardenState(){return {birWorld,ready:!!birDelivery,station:birTarget()?.id??null,ceremony:!!birExitReport};},
 gardenStation(){const station=birTarget();if(!station)return false;p.reset(station.x,station.z,0);p.tx=station.x+3;p.tz=station.z;birGate=restoreGateState('inside',p,{x:p.tx,z:p.tz},true);clear();navCache=null;return true;},
 place(){
  const s=current(cityJob);if(!s)return null;
  const q=sortTarget(cityJob);
  if(q){
    const z=stationApproach(q);
    // Align along the delivery lane so both vehicle bodies stay inside the chosen bay.
    steerPose(pos({target:{...z,parking:{yaw:0}}}));
    birGate=restoreGateState('inside',p,{x:p.tx,z:p.tz},true);clear();
    return {kind:s.kind,sort:true,station:q.id,label:q.label,left:sortPending(cityJob).length};}
  const pose=prepareModel(cityJob,s);steerPose(pose);return {kind:s.kind,ready:ready(cityJob,p),sort:false};
 },
 exitStage(){steerPose(pos({target:{x:-379,z:-44}}));birGate=restoreGateState('inside',p,{x:p.tx,z:p.tz},true);clear();},
 sorting(){return {left:sortPending(cityJob).length,bir:birWorld,phase:birGate.phase,report:!!birExitReport};},
 abort(){if(cityJob)cancelCity();if(!$('activityBoard').hidden)closeBoard();if(!$('storyPanel').hidden)closeStoryPanel();}
};
`;
try {
 browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 await check('side missions stress', '/gesamtwerk/weltbau.html?entry=menu&build=gesamtwerk01&release=gesamtwerk&qa=load85', '/gesamtwerk/weltbau.html',
  {viewport:{width:800,height:450}},async page=>{
   await page.locator('#titleContinue').click();
   await page.waitForFunction(()=>window.lightningDiagnostics().homeState.coupled);
   await page.evaluate(()=>window.sideQA.fast());
   if(process.env.SIDE_MODE==='arcade-launch'){
     const ids=await page.evaluate(()=>window.sideQA.arcade());
     assert.equal(ids.length,6,'All six Load Master minigames must be covered');
     assert.equal(new Set(ids.map(d=>d.id)).size,ids.length);
     const ready=await page.evaluate(()=>window.lightningDiagnostics().position);
     const nonces=new Set();
     for(const [i,mission] of ids.entries()){
       const mode=i%2?'practice':'timed';
       console.log('ARCADE START',mission.id,mode);
       assert(mission.name,'Missing Load Master mission '+mission.id);
       await page.locator('#activityOpen').click();
       await page.locator('.missionTabs [data-kind="activity"]').click();
       await page.locator('#activityList').getByRole('button',{name:mission.name,exact:true}).click();
       const choices=page.locator('#storyChoices');
       await choices.getByRole('button',{name:mode==='timed'?/^Spel på tid/:/^Øv utan tidsfrist$/}).click();
       await page.locator('#loadOverlay').waitFor({state:'visible'});
       const frame=page.locator('#loadFrame');
       const src=await frame.getAttribute('src');
       const url=new URL(src,origin+'/gesamtwerk/');
       assert.equal(url.pathname,'/gesamtwerk/load.html');
       assert.equal(url.searchParams.get('mission'),mission.id);
       assert.equal(url.searchParams.get('playMode'),mode);
       assert.equal(url.searchParams.get('release'),'gesamtwerk');
       const nonce=url.searchParams.get('nonce');
       assert(nonce&&!nonces.has(nonce),'Each launch requires a fresh session');
       nonces.add(nonce);
       const stats=async()=>frame.evaluate(e=>{
         const a=e.contentWindow.loadDiagnostics?.();
         return a?{id:a.state.mission.id,mode:a.state.playMode,started:a.state.started,done:a.state.done,
           items:a.state.items.length,renderer:a.renderer}:null;
       });
       await page.waitForFunction(()=>{
         const a=document.getElementById('loadFrame')?.contentWindow?.loadDiagnostics?.();
         return a?.state.items.length>0&&a.renderer;
       },null,{timeout:45000});
       const before=await stats();
       assert(before.id===mission.id&&before.mode===mode&&!before.started&&!before.done);
       await page.frameLocator('#loadFrame').locator('#start').click();
       assert((await stats()).started,'The visible start control must start the round');
       await page.locator('#loadClose').click();
       await page.locator('#loadOverlay').waitFor({state:'hidden'});
       assert.equal(await frame.getAttribute('src'),'about:blank');
       const after=await page.evaluate(()=>window.lightningDiagnostics());
       assert(!after.journey.paused,'Exiting Load Master must unpause the world');
       assert(after.homeState.coupled,'Exiting Load Master must preserve attachment');
       assert(Math.hypot(after.position.x-ready.x,after.position.z-ready.z)<.5,'Return to the same spot');
       console.log('ARCADE PASS',mission.id,mode,before.items);
     }
     assert.equal(nonces.size,6);
     console.log('PASS 6 Load Master launches, visible start controls and clean returns; no score/completion claim');
     return;
   }
   const inventory=await page.evaluate(()=>window.sideQA.inventory());
   console.log('INVENTORY',JSON.stringify(inventory));
   const results=await page.evaluate(()=>window.sideQA.audit());
   console.log('MODEL',JSON.stringify(results));
   console.log('DISPATCH',JSON.stringify(await page.evaluate(()=>window.sideQA.dispatchAudit())));
   assert.equal(results.filter(r=>!r.passed).length,0,'Model lifecycle failures');
   await page.locator('#activityOpen').evaluate(e=>e.click());
   await page.locator('.missionTabs [data-kind="activity"]').evaluate(e=>e.click());
   console.log('BROWSER_MINIS',JSON.stringify(await page.locator('#activityList button').evaluateAll(els=>els.filter(e=>!e.dataset.missionId&&!e.dataset.kind).map(e=>e.textContent))));
   await page.locator('#activityClose').evaluate(e=>e.click());
   if(process.env.SIDE_MODE==='audit')return;
   const activate=async selector=>{
     const clicked=await page.evaluate(sel=>{
       const e=document.querySelector(sel);
       if(!e||e.disabled||e.closest('[hidden],[inert]')||!e.getClientRects().length)return false;
       e.click();return true;
     },selector);
     assert(clicked,'not visible/enabled: '+selector);
   };
   if(process.env.SIDE_MODE==='race-launch'){
     const id=process.env.RACE_ID??'race:fjord';
     assert(await page.evaluate(id=>window.sideQA.origin(id),id));
     await activate('#activityOpen');await activate('.missionTabs [data-kind="activity"]');await activate('[data-mission-id="'+id+'"]');
     await page.locator('#storyChoices').getByRole('button',{name:'Start oppdraget',exact:true}).click();
     const start=await page.evaluate(()=>window.sideQA.raceGrid());assert(start,JSON.stringify(start));
     await page.waitForFunction(()=>window.sideQA.raceView().gate);
     await page.locator('#activityAction:not(:disabled)').click();
     await page.waitForFunction(()=>window.sideQA.raceView().countdown>0,null,{timeout:12000});
     const before=await page.evaluate(()=>window.sideQA.raceView());
     assert(before.gate&&before.hint.includes('START OM'),JSON.stringify(before));
     await page.keyboard.down('ArrowUp');try{
       await page.waitForFunction(()=>window.sideQA.raceView().countdown===0,null,{timeout:30000});
       const green=await page.evaluate(()=>window.sideQA.raceView());
       await page.waitForFunction(d=>window.sideQA.raceView().distance>d+6,green.distance,{timeout:30000});
     }finally{await page.keyboard.up('ArrowUp')}
     const after=await page.evaluate(()=>window.sideQA.raceView());
     assert(after.elapsed>0&&after.gate&&/PORT|MÅL/.test(after.hint),JSON.stringify(after));
     console.log('RACE REAL INPUT',JSON.stringify({id,before,after}));
     await page.evaluate(()=>window.sideQA.abort());
     assert.equal(await page.evaluate(()=>window.sideQA.raceView().countdown),null);
     console.log('PASS race launch, countdown, real throttle, gate and cancel');
     return;
   }
   if(process.env.SIDE_MODE==='ice-drive'){
     assert(await page.evaluate(()=>window.placeIceStart()),'Stage at the city rink entrance once');
     await page.locator('#activityOpen').click();
     await page.locator('.missionTabs [data-kind="activity"]').click();
     await page.locator('[data-mission-id="play:byisen"]').click();
     await page.locator('#storyChoices').getByRole('button',{name:'Start oppdraget',exact:true}).click();
     await page.locator('#activityAction:not(:disabled)').click();
     assert(await page.evaluate(()=>window.startIceDriver()),'Visible start button must start the real lap');
     try{
       await page.waitForFunction(()=>{const s=window.iceBrowserState();return s.done&&Math.abs(s.speed)<.1;},null,{polling:100,timeout:200000});
     }finally{
       console.log('ICE BROWSER',JSON.stringify(await page.evaluate(()=>window.iceBrowserState())));
     }
     const end=await page.evaluate(()=>window.iceBrowserState());
     assert(end.done&&end.gate===9&&end.distance>140&&end.maxJump<5&&end.coupled&&end.surfaces.includes('ice'));
     await page.locator('#activityAction:not(:disabled)').click();
     await page.locator('.missionResultCard').waitFor({state:'visible'});
     assert.equal((await page.evaluate(()=>window.sideQA.state().done))['play:byisen'],1);
     await page.locator('#storyClose').click();
     console.log('PASS full Byisen lap through nine gates and return to the city');
     return;
   }
   if(process.env.SIDE_MODE==='dispatch-route'){
     // Stage a live simulated dispatch and saved offer; the visible resume button
     // must route to the first job stop, not straight to the broken vehicle.
     assert(await page.evaluate(()=>window.sideQA.acceptDispatchInTitle('tow')));
     assert.match(await page.locator('#titleFirstRide small').textContent(),/Bergingspatruljen · Bilverkstaden/);
     await activate('#titleFirstRide');
     await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='Bilverkstaden',null,{timeout:10000});
     assert(await page.evaluate(()=>!!window.lightningDiagnostics().navigation.route));
     console.log('PASS accepted Bergingspatruljen resumes toward Bilverkstaden (staged offer, actual resume button)');
     return;
   }
   const report=[];
   const naturalEpisode=process.env.SIDE_MODE==='episode-live';
   let first=null;
   if(naturalEpisode){
     // Let the in-game director create its own first event in a fresh city.
     await page.waitForFunction(()=>window.sideQA.liveEpisode().id!==null,null,{timeout:70000});
     first=await page.evaluate(()=>window.sideQA.liveEpisode());
     assert(!first.held&&first.clock>=12,'The event must start naturally before the player accepts');
     assert(inventory.episodes.some(d=>d.id===first.id),'The active event needs a playable mission');
     console.log('LIVE EPISODE',JSON.stringify(first));
   }
   const list=naturalEpisode?inventory.episodes.filter(d=>d.id===first.id):
     process.env.SIDE_MODE==='dynamic'?[...inventory.incidents,...inventory.episodes]:inventory.jobs;
   const eligible=list.filter(d=>!d.race&&!d.play&&d.id!=='elk-sign');
   const requested=process.env.SIDE_ONLY?.split(',').map(id=>id.trim()).filter(Boolean);
   if(process.env.SIDE_ONLY!==undefined)assert(requested.length,'SIDE_ONLY did not name any browser scenarios');
   for(const id of requested??[]){
    assert(eligible.some(d=>d.id===id),'Unavailable or unsupported browser scenario: '+id);
   }
   const choices=requested?eligible.filter(d=>requested.includes(d.id)):eligible;
   assert(choices.length,'No eligible browser scenarios; refusing a vacuous pass');
   for(const d of choices){
    console.log('BROWSER START',d.id);
    let phase='origin';let steps=0;
    try{
     assert(await page.evaluate(([id,live])=>window.sideQA.origin(id,live),[d.id,naturalEpisode]));
     phase='open board';await activate('#activityOpen');
     phase='switch tab';await activate('.missionTabs [data-kind="'+(d.category??'side')+'"]');
     const text=await page.evaluate(id=>[...document.querySelectorAll('[data-mission-id]')].find(e=>e.dataset.missionId===id)?.innerText,d.id);
     assert.match(text??'',/Her på staden|Trafikkmelding/);
     phase='select mission';await activate('[data-mission-id="'+d.id+'"]');
     phase='intro';
     const started=await page.evaluate(()=>{
      const b=[...document.querySelectorAll('#storyChoices button')].find(e=>e.textContent==='Start oppdraget');
      if(!b||b.disabled||b.closest('[hidden],[inert]')||!b.getClientRects().length)return false;
      b.click();return true;
     });
     assert(started,'Start button unavailable in open mission brief');
     if(naturalEpisode){
      const live=await page.evaluate(()=>window.sideQA.liveEpisode());
      assert(live.held&&live.id===d.id,'The live event should remain active during the mission');
     }
     for(;;){
      const state=await page.evaluate(()=>window.sideQA.state());
      if(!state.id)break;
      assert(steps<d.steps+1,'step loop');
      phase='step '+state.i+' '+state.step;
      if(d.id==='kvist-garden'&&state.step==='unload'){
       phase='garden cargo delivery';
       await page.evaluate(()=>window.sideQA.gardenEnter());
       await page.waitForFunction(()=>{const q=window.sideQA.gardenState();return q.birWorld&&q.ready&&q.station},null,{timeout:15000});
       let delivered=0;
       while((await page.evaluate(()=>window.sideQA.state().i))===state.i){
         assert(delivered<4,'Only four cargo items expected');
         assert(await page.evaluate(()=>window.sideQA.gardenStation()));
         await page.locator('#birDeliveryItems button[data-correct=true]:not(:disabled)').first().waitFor({state:'visible',timeout:15000});
         await page.locator('#birDeliveryItems button[data-correct=true]:not(:disabled)').first().evaluate(e=>e.click());delivered++;
         await page.waitForTimeout(100);
       }
       assert.equal(delivered,4);
       if((await page.evaluate(()=>window.sideQA.gardenState())).ceremony){
        await page.evaluate(()=>window.sideQA.exitStage());
        await page.keyboard.down('ArrowUp');try{await page.waitForFunction(()=>{const q=window.sideQA.gardenState();return !q.birWorld&&!q.ceremony},null,{polling:75,timeout:30000})}finally{await page.keyboard.up('ArrowUp')}
        if(!(await page.evaluate(()=>window.sideQA.state().paused))){await page.keyboard.down('ArrowDown');try{await page.waitForFunction(()=>Math.abs(window.lightningDiagnostics().position.speed)<.45||window.sideQA.state().paused,null,{timeout:30000})}finally{await page.keyboard.up('ArrowDown')}}
       }
       steps++;console.log('GARDEN FOUR CARGO ITEMS DELIVERED');continue;
      }
      const step=await page.evaluate(()=>window.sideQA.place());
      if(step.sort){
       phase='BIR sorting '+step.station;
       await page.waitForFunction(label=>{
        const control=document.querySelector('#birDeliveryItems button');
        const status=document.getElementById('birDeliveryStatus');
        if(status?.textContent!==label||!control||control.disabled||control.closest('[hidden],[inert]')||!control.getClientRects().length)return false;
        control.click();return true;
       },step.label,{timeout:15000});
       await page.waitForFunction(n=>window.sideQA.sorting().left<n,step.left,{timeout:8000});
       const sort=await page.evaluate(()=>window.sideQA.sorting());
       console.log('SORTED',step.station,JSON.stringify(sort));
       if(sort.report){
        phase='BIR exit ceremony';
        await page.evaluate(()=>window.sideQA.exitStage());
        await page.keyboard.down('ArrowUp');
        try{await page.waitForFunction(()=>!window.sideQA.sorting().bir,null,{polling:75,timeout:30000});}
        finally{await page.keyboard.up('ArrowUp');}
        await page.keyboard.down('ArrowDown');
        try{await page.waitForFunction(()=>Math.abs(window.lightningDiagnostics().position.speed)<.45||window.sideQA.state().paused,null,{polling:75,timeout:30000});}
        finally{await page.keyboard.up('ArrowDown');}
       }
       if(sort.left===0)steps++;
       continue;
      }
      const control=step.kind==='talk'?'#activityTalk':'#activityAction';
      await page.waitForFunction(sel=>{const e=document.querySelector(sel);return e&&!e.disabled&&!e.closest('[hidden],[inert]')&&e.getClientRects().length;},control,{timeout:8000});
      await activate(control);
      if(d.id==='kvist-garden'&&step.kind==='wood'){
        phase='Load Master garden packing';
        const frame=page.locator('#loadFrame');await frame.waitFor({state:'visible',timeout:30000});
        const ctx=await (await frame.elementHandle()).contentFrame();
        assert.equal(new URL(ctx.url()).searchParams.get('mission'),'garden');
        assert.equal(new URL(ctx.url()).searchParams.get('release'),'gesamtwerk');
        await ctx.waitForFunction(()=>window.loadDiagnostics?.()?.renderer&&typeof window.qaPackPilot85==='function',null,{timeout:45000});
        const packed=await ctx.evaluate(()=>window.qaPackPilot85());assert(packed.ok,JSON.stringify(packed));
        await ctx.locator('[data-step=check]').evaluate(e=>e.click());
        await ctx.locator('#finish').evaluate(e=>e.click());
        await frame.waitFor({state:'hidden',timeout:30000});
        const live=await page.evaluate(()=>window.lightningDiagnostics());
        assert(live.load.cargo===4&&live.load.mass===123&&live.load.attached&&live.homeState.coupled,JSON.stringify(live.load));
        console.log('GARDEN LOAD APPROVED',JSON.stringify(live.load));
      }
      await page.waitForFunction(i=>window.sideQA.state().i!==i,state.i,{timeout:15000});
      steps++;
     }
     phase='reward';await page.locator('.missionResultCard').waitFor({state:'visible',timeout:4000});
     assert.equal((await page.evaluate(()=>window.sideQA.state().done))[d.id],1);
     await activate('#storyClose');
     if(naturalEpisode){
      const end=await page.evaluate(()=>({episode:window.sideQA.liveEpisode(),journey:window.lightningDiagnostics().journey}));
      assert(!end.episode.held&&!end.journey.paused,'The event director and city must resume after the result');
      assert.equal(steps,d.steps,'Complete all live event steps with visible controls');
      console.log('LIVE EPISODE RESUMED',JSON.stringify(end));
     }
     report.push({id:d.id,steps,completed:true});
     console.log('BROWSER PASS',d.id,steps);
    }catch(e){
     report.push({id:d.id,steps,completed:false,phase});
     console.log('BROWSER LIMIT',d.id,phase,steps,JSON.stringify(await page.evaluate(()=>window.sideQA.state())),e.message.split('\n').slice(0,6).join(' | '));
     await page.evaluate(()=>window.sideQA.abort());
    }
   }
   console.log('BROWSER SUMMARY',JSON.stringify(report));
   assert.equal(report.filter(r=>!r.completed).length,0,'Unfinished browser lifecycles; see BROWSER SUMMARY');
  },fixture);
}finally{
 await browser?.close();
 await new Promise(resolveClose=>server.close(resolveClose));
}
