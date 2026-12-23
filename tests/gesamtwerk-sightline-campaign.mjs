import {playBeritWorkshop} from './load-pad-browser.mjs';
// Campaign UI stress harness for the unpublished OW3 Christmas candidate.
// CAMPAIGN_FAST=1 turns off rendering only after game boot; DOM, controls, physics and runtime reducers stay active.
// Inter-site positions are staged. Each ordinary mission advances via its real app action; the BIR exits use keyboard driving.
// The Academy goal pose and reverse-distance threshold are staged; these are not driven performance tests.
// Run an explicit chapter range with CAMPAIGN_START=7 CAMPAIGN_STOP=14. Earlier progress is then seeded, not counted.
// Run the Berit iframe storage regression with CAMPAIGN_SCOPE_ONLY=1 CAMPAIGN_EXPECT_SCOPE=christmas.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {blindsideFixture} from './academy-blindside-fixture.mjs';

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
  page.on('pageerror', error => {errors.push(error.message);console.error('CAMPAIGN PAGE ERROR',error.stack??error.message);});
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
    }, null, {timeout: 60000});
    assert.equal(await page.locator('#loading').isHidden(), true, await page.locator('#loading').textContent());
    await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
    await page.waitForFunction(() => typeof window.__campaign === 'function', null, {timeout:90000});
    if (run) await run(page);
    assert.deepEqual(errors, [], 'Unhandled browser errors');
    console.log('PASS ' + name);
  } finally {
    await page.close();
  }
}

const evidence={chapters:[],staged:[],clicks:0,domClicks:0,choices:0,loadPacks:0,loadStorage:[],sorted:0,drivenGateExits:0,nonFinalGateExits:[],attempts:[]};
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check(process.env.CAMPAIGN_SCOPE_ONLY?'Load Master draft scope and restore':'UI campaign', process.env.CAMPAIGN_GESAMTWERK==='1'?'/gesamtwerk/weltbau.html?entry=menu&build=gesamtwerk01&release=gesamtwerk&qa=load85':'/gesamtwerk/weltbau.html?entry=menu&release=christmas&qa=load85','/gesamtwerk/weltbau.html',{viewport:{width:693,height:320}},async page=>{
    const loc=(id)=>page.locator(id);
    async function click(id){
      if(id.startsWith('#storyChoices button')){
        const visible=selector=>{const q=document.querySelector(selector);return !!q&&!q.disabled&&!q.closest('[hidden]')&&q.getClientRects().length>0};
        const next=loc('#storyPanel .readingNav button').filter({hasText:'Fleire val'});
        for(let i=0;i<8;i++){
          const state=await page.waitForFunction(({id})=>{
            const v=selector=>{const q=document.querySelector(selector);return !!q&&!q.disabled&&!q.closest('[hidden]')&&q.getClientRects().length>0};
            if(v(id))return 'target';
            const b=[...document.querySelectorAll('#storyPanel .readingNav button')].find(e=>e.textContent.includes('Fleire val')&&!e.disabled&&!e.closest('[hidden]')&&e.getClientRects().length);
            return b?'nav':false;
          },{id},{polling:100,timeout:30000});
          if(await state.jsonValue()==='target')break;
          const before=await loc('#storyPanel .readingStatus').textContent();
          await next.click({timeout:30000});
          await page.waitForFunction(before=>document.querySelector('#storyPanel .readingStatus').textContent!==before,before,{polling:100,timeout:30000});
        }
        await page.waitForFunction(visible,id,{polling:100,timeout:30000});
      }

      if(process.env.CAMPAIGN_TRUSTED){await loc(id).first().click({timeout:30000});evidence.clicks++;return;}
      await page.waitForFunction(id=>{const q=document.querySelector(id);return !!q&&!q.disabled&&!q.closest('[hidden]')&&q.getClientRects().length},id,{polling:100,timeout:90000});
      await loc(id).first().evaluate(e=>e.click());evidence.domClicks++;
    }
    async function auditStory(phase,id){await page.waitForTimeout(160);const layout=await loc('#storyPanel').evaluate(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,screen:innerHeight,scroll:e.scrollHeight-e.clientHeight,controls:[...e.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length).map(b=>{const q=b.getBoundingClientRect();return {label:b.textContent,top:q.top,bottom:q.bottom}})}});console.log('CAMPAIGN SIGHTLINE',JSON.stringify({phase,id,...layout}));assert(layout.top>=-1&&layout.bottom<=layout.screen+1&&layout.scroll<=2&&layout.controls.every(b=>b.top>=0&&b.bottom<=layout.screen+1),'Campaign panel must fit: '+id+' '+phase+' '+JSON.stringify(layout))}
    const dbg=(a, v)=>page.evaluate(([a,v])=>window.__campaign(a,v),[a,v]);
    const run=process.env.CAMPAIGN_STOP?Number(process.env.CAMPAIGN_STOP):20;
    const first=process.env.CAMPAIGN_START?Number(process.env.CAMPAIGN_START)-1:0;
    if(process.env.CAMPAIGN_FAST)await dbg('logicOnly');
    await click('#titleContinue');
    if(process.env.CAMPAIGN_SCOPE_ONLY){
      assert.equal((await page.evaluate(()=>window.qaLoadPickup('story:berit')))?.mission,'ombruk');
      const iframe=page.locator('#loadFrame');
      await iframe.waitFor({state:'visible'});
      const ctx=await (await iframe.elementHandle()).contentFrame();
      await ctx.waitForFunction(()=>window.loadDiagnostics?.()?.renderer&&typeof window.qaPackPilot85==='function',undefined,{timeout:45000});
      const packed=await ctx.evaluate(()=>window.qaPackPilot85());
      assert(packed.ok,JSON.stringify(packed));
      const scope=await ctx.evaluate(()=>{
        const raw=window.getRawStorageForTest(),q=new URLSearchParams(location.search),key=q.get('draft');
        return {release:q.get('release'),key,previewBefore:!!raw.getItem('gtanja.preview.ow3:'+key),christmasBefore:!!raw.getItem('gtanja.release.christmas:'+key),previousLoaded:window.loadDiagnostics().state.items.filter(i=>i.loaded).length};
      });
      console.log('LIVE DRAFT BEFORE RELOAD',JSON.stringify(scope));
      await Promise.all([page.waitForEvent('framenavigated',{predicate:f=>f===ctx,timeout:90000}),ctx.evaluate(()=>{setTimeout(()=>location.reload(),20)})]);
      await ctx.waitForFunction(()=>window.loadDiagnostics?.()?.state.items.filter(i=>i.loaded).length===3,undefined,{timeout:90000});
      scope.restoredLoaded=await ctx.evaluate(()=>window.loadDiagnostics().state.items.filter(i=>i.loaded).length);
      console.log('LIVE DRAFT AFTER RELOAD',JSON.stringify(scope));
      await ctx.locator('[data-step=check]').evaluate(e=>e.click());
      const completion=await ctx.locator('#finish').evaluate(e=>{
        const d=window.loadDiagnostics(),before={disabled:e.disabled,issues:d.issues,started:d.state.started,loaded:d.state.items.filter(i=>i.loaded).length,label:e.textContent};
        e.click();
        const after=window.loadDiagnostics();
        return {before,after:{done:after.state.done,issues:after.issues,message:after.state.message,elapsed:after.state.elapsed}};
      });
      console.log('LIVE RESUMED APPROVAL CLICK',JSON.stringify(completion));
      await iframe.waitFor({state:'hidden',timeout:45000});
      const after=await page.evaluate(key=>{const raw=window.getRawStorageForTest();return {previewAfter:!!raw.getItem('gtanja.preview.ow3:'+key),christmasAfter:!!raw.getItem('gtanja.release.christmas:'+key),previewBest:!!raw.getItem('gtanja.preview.ow3:gtanja.load.best.v1.ombruk.practice'),christmasBest:!!raw.getItem('gtanja.release.christmas:gtanja.load.best.v1.ombruk.practice')};},scope.key);
      Object.assign(scope,after);evidence.loadStorage.push(scope);
      console.log('LIVE DRAFT STORAGE PROOF',JSON.stringify(scope));
      if(process.env.CAMPAIGN_EXPECT_SCOPE==='christmas'){
        assert.equal(scope.release,'christmas');
        assert.equal(scope.previewBefore,false);
        assert.equal(scope.christmasBefore,true);
        assert.equal(scope.restoredLoaded,scope.previousLoaded);
        assert.equal(scope.previewAfter,false);
        assert.equal(scope.christmasAfter,false);
        assert.equal(scope.previewBest,false);
        assert.equal(scope.christmasBest,true);
      }
      return;
    }
    const campaign=await dbg('campaign');
    if(first)await dbg('seed',first);
    for(let ch=first;ch<run;ch++){
      const chapter=campaign[ch];let step;
      try{
        evidence.staged.push(await dbg('start',chapter.id));
        await click('#activityOpen');
        await click('.missionTabs button[data-kind=main]');
        await click('[data-story-id="'+chapter.id+'"]');
        await auditStory('intro',chapter.id);await click('#storyChoices button:not(.routeToggle)');
        for(let i=0;i<chapter.steps;i++){
          step=await dbg('stage');
          if(!step?.kind)throw Error('No active step '+i);
          if(!step.bir&&!['chase','race','play'].includes(step.kind))
            await page.waitForFunction(()=>window.__campaign('fieldCheck'),null,{polling:100,timeout:15000});
          evidence.staged.push(step);
          console.log('STEP',ch+1,i+1,JSON.stringify(step));
          if(step.bir){
            await dbg('birEnter');
            // Check from the runner: the browser can stall timers during scene construction.
            try{
              const deadline=Date.now()+12000;
              for(;;){
                const state=await dbg('status');
                if(state.phase==='inside'&&state.birWorld&&state.deliveryReady&&state.birTarget)break;
                if(Date.now()>=deadline)throw Error('BIR did not become ready in 12 seconds');
                await new Promise(resolve=>setTimeout(resolve,100));
              }
            }catch(error){
              console.error('BIR ENTRY TIMEOUT',JSON.stringify({chapter:chapter.id,step:i,beforeSort:await dbg('status')}));
              throw error;
            }
            while((await dbg('status')).step===i){
              const b=await dbg('bir');
              if(!b)throw Error('No BIR station');
              const btn=b.cargo?'#birDeliveryItems button[data-correct=true]:not(:disabled)':'#birDeliveryItems button:not(:disabled)';
              await click(btn);
              evidence.sorted++;
              await page.waitForTimeout(50);
            }
            const afterSort=await dbg('status');
            const nonFinalExit=!afterSort.ceremonyPending&&afterSort.birWorld&&afterSort.step!==null&&afterSort.nextPlace!=='BIR';
            if(afterSort.ceremonyPending||nonFinalExit){
              if(nonFinalExit){assert.equal(afterSort.navTarget,'bir-exit','BIR exit guidance before resuming external mission');evidence.nonFinalGateExits.push(ch+1);}
              await dbg('exit');
              await page.keyboard.down('ArrowUp');
              try{await page.waitForFunction(()=>{const s=window.__campaign('status');return ['outside','approach'].includes(s.phase)&&!s.ceremonyPending;},undefined,{polling:75,timeout:30000});}
              finally{await page.keyboard.up('ArrowUp');}
              if(!(await dbg('status')).paused){
                await page.keyboard.down('ArrowDown');
                try{await page.waitForFunction(()=>Math.abs(window.lightningDiagnostics().position.speed)<.45||window.__campaign('status').paused,undefined,{polling:75,timeout:30000});}
                finally{await page.keyboard.up('ArrowDown');}
              }
              evidence.drivenGateExits++;
            }
          }else{
            if(step.spray){const b=loc('#activitySpray');await b.waitFor({state:'visible'});const rect=await b.boundingBox();await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await page.mouse.down();try{await page.waitForFunction(()=>window.__campaign('status').spray>=5,undefined,{timeout:45000})}finally{await page.mouse.up()}}
            const expected=process.env.CAMPAIGN_CLEAR_ACTION_LABELS==='1'?({"story:mayor":{"0":"Last scenemateriala","1":"Lever scena","2":"Last vaflane","4":"Stadfest støtta"},"story:rolf":{"0":"Last saksmandatet","2":"Ta imot miljøfråsegna","3":"Ta imot trafikkfråsegna"}})[chapter.id]?.[i]:null;
            if(expected){
              const label=loc('#activityAction:not(:disabled)').first();
              await label.waitFor({state:'visible',timeout:15000});
              assert.equal((await label.textContent()).trim(),expected);
              console.log('CAMPAIGN CLEAR ACTION',chapter.id,i+1,expected);
            }
            if(step.kind==='talk')await click('#activityTalk');else await click('#activityAction:not(:disabled)');
            if(step.task){
              for(let j=0;j<step.task.length;j++){
                const correct=step.task[j];
                if(j===0){await click('#storyChoices button:nth-of-type('+(((correct+1)%3)+1)+')');evidence.choices++}
                await click('#storyChoices button:nth-of-type('+(correct+1)+')');evidence.choices++;
              }
              await click('#storyChoices button');
              if(step.load)await click('#activityAction:not(:disabled)');
            }
            if(step.load){
              const frame=loc('#loadFrame');
              await frame.waitFor({state:'visible'});
              const handle=await frame.elementHandle();
              const ctx=await handle.contentFrame();
              if(process.env.CAMPAIGN_LIVE_LOAD==='1'){
                assert.equal(chapter.id,'story:berit');
                await playBeritWorkshop(page,ctx);evidence.loadPacks++;
              }else{
                await ctx.waitForFunction(()=>window.loadDiagnostics?.()?.renderer&&typeof window.qaPackPilot85==='function',undefined,{timeout:30000});
                const packed=await ctx.evaluate(()=>window.qaPackPilot85());
                assert(packed.ok,JSON.stringify(packed));evidence.loadPacks++;
                await ctx.locator('[data-step=check]').evaluate(e=>e.click());evidence.domClicks++;
                if(process.env.CAMPAIGN_TRUSTED){await ctx.locator('#finish').click({timeout:30000});evidence.clicks++}
                else{await ctx.locator('#finish').evaluate(e=>e.click());evidence.domClicks++}
              }
              await frame.waitFor({state:'hidden'});
            }
            if(step.kind==='academy'){
              await loc('#academyReturn').waitFor({state:'visible'});
              await click('#academyReturn'); // Check abort returns to live campaign and does not award success.
              assert(!(await dbg('status')).academyPassed);
              await click('#activityAction:not(:disabled)');
              await loc('#academyReturn').waitFor({state:'visible'});
              if(process.env.CAMPAIGN_LIVE_ACADEMY==='1'){
                assert.equal(chapter.id,'story:tommy');
                const spawn=await page.evaluate(()=>window.academyRoadState());
                assert(spawn.exam&&spawn.active&&spawn.index===4&&spawn.distance===0);
                assert(await page.evaluate(()=>window.beginBlindsideDrive()));
                await page.waitForFunction(()=>{const s=window.academyRoadState();return s.won||s.contacts>0||s.attemptSettled;},null,{polling:100,timeout:120000});
                const attempt=await page.evaluate(()=>window.academyRoadState());
                console.log('CAMPAIGN BLINDSIDE',JSON.stringify(attempt));
                assert(attempt.won&&attempt.inside&&attempt.contacts===0&&attempt.forward<.01&&attempt.reverse>17);
              }else evidence.staged.push(await dbg('academy'));
              await page.waitForFunction(()=>document.querySelector('#academyReturn')?.textContent.startsWith('Godkjend'),undefined,{timeout:40000});
              await click('#academyReturn');
              const returned=await dbg('status');
              assert(returned.academyPassed&&returned.id==='story:tommy');
              if(process.env.CAMPAIGN_LIVE_ACADEMY==='1')console.log('PASS Tommy continues in the city after the actual exam');
              await click('#activityAction:not(:disabled)');
            }
          }
          await page.waitForFunction(i=>{const s=window.__campaign('status');return s.step!==i},i,{polling:100,timeout:30000});
        }
        await loc('#storyPanel').waitFor({state:'visible',timeout:12000});
        const e=await dbg('status');assert.equal(e.completed[chapter.id],1,JSON.stringify(e));
        if(chapter.id==='story:berit')assert.match(await loc('#storyPrompt').textContent(),/^Berit:/);
        if(chapter.id==='story:kvist')assert.match(await loc('#storyPrompt').textContent(),/^Kari:/);
        await auditStory('outro',chapter.id);evidence.chapters.push({id:chapter.id,stars:e.stars[chapter.id],text:await loc('#storyPanel').innerText()});
        console.log('CHAPTER',ch+1,chapter.id,e.stars[chapter.id]);
        if(ch===19){
          const handbook=loc('#storyChoices button').filter({hasText:/handbok/i});
          if(await handbook.count()){await handbook.first().click();evidence.clicks++;assert((await loc('#storyPanel').innerText()).length>300);}
        }
        await click('#storyClose');
        if(chapter.id==='story:elk'&&process.env.CAMPAIGN_ELK_RIDE==='1'){
          await page.waitForFunction(()=>window.__campaign('elkRide')?.visible,undefined,{timeout:15000});
          const dock=await dbg('elkDock');
          assert(dock?.placed,JSON.stringify(dock));
          evidence.staged.push(dock);
          const invite=page.getByRole('button',{name:'Bli med, Elgopaten!',exact:true});
          await page.waitForFunction(()=>window.__campaign('elkRide')?.allowed===true,undefined,{timeout:15000});
          const pre=await dbg('elkRide');
          const events=[];
          await page.exposeFunction('recordElkClick',value=>events.push(value));
          await invite.evaluate(button=>{
            for(const type of ['pointerdown','click'])button.addEventListener(type,e=>{
              window.recordElkClick({type,phase:'before',trusted:e.isTrusted,state:window.__campaign('elkRide')});
              if(type==='click')queueMicrotask(()=>window.recordElkClick({type,phase:'after',trusted:e.isTrusted,state:window.__campaign('elkRide')}));
            },{capture:true});
          });
          await invite.click({timeout:15000});
          evidence.clicks++;
          try{await page.waitForFunction(()=>window.__campaign('elkRide')?.riding===true,undefined,{timeout:10000});}
          finally{console.log('ELGOPATEN BOARDING TRACE',JSON.stringify({pre,post:await dbg('elkRide'),events}));}
          const ride=page.getByRole('button',{name:'Avslutt tur',exact:true});
          const rideButton=page.locator('#elkRideAction');
          await ride.waitFor({state:'visible',timeout:12000});
          const before=await dbg('elkRide');
          assert(before.friend&&before.riding&&before.coupled&&!before.cargo);
          await page.keyboard.down('ArrowUp');
          try{
            await page.waitForFunction(start=>{const v=window.__campaign('elkRide'); return v.riding&&v.coupled&&v.distance-start>=7&&Math.abs(v.speed)>.2;},before.distance,{timeout:26000});
            await page.waitForFunction(()=>{
              const v=window.__campaign('elkRide');
              return v.riding&&Math.abs(v.speed)>.055&&document.getElementById('elkRideAction').disabled;
            },undefined,{timeout:5000});
            const movingHud=await rideButton.evaluate(button=>({
              disabled:button.disabled,
              sightline:document.body.matches('.playerFirst.gameplayMoving'),
              panelDisplay:getComputedStyle(document.getElementById('elkRidePanel')).display
            }));
            assert(movingHud.disabled,'Dismount must be disabled while moving');
            if(movingHud.sightline)assert.equal(movingHud.panelDisplay,'none','Keep sightlines clear while driving');
          }finally{await page.keyboard.up('ArrowUp');}
          await page.keyboard.down('Space');
          try{await page.waitForFunction(()=>Math.abs(window.__campaign('elkRide').speed)<=.055,undefined,{timeout:12000});}
          finally{await page.keyboard.up('Space');}
          const atStop=await dbg('elkRide');
          assert(atStop.riding&&atStop.coupled&&Math.hypot(atStop.x-before.x,atStop.z-before.z)>=6);
          await ride.waitFor({state:'visible',timeout:12000});
          await page.waitForFunction(()=>!document.getElementById('elkRideAction').disabled,undefined,{timeout:5000});
          await ride.click({timeout:12000});
          await page.waitForFunction(()=>!window.__campaign('elkRide').riding,undefined,{timeout:12000});
          const end=await dbg('elkRide');
          assert(end.friend&&end.coupled&&!end.riding&&!end.cargo&&end.visible);
          console.log('ELGOPATEN RIDE COMPLETE',JSON.stringify({placedAtStart:true,drove:atStop.distance-before.distance,displacement:Math.hypot(atStop.x-before.x,atStop.z-before.z),dismountBlockedWhileMoving:true,friend:end.friend,coupled:end.coupled}));
        }
      }catch(error){console.error('CAMPAIGN FAILURE', JSON.stringify({ch:ch+1,chapter,step,state:await dbg('status'),body:(await page.locator('body').innerText()).slice(-3300)}),error.message);throw error}
    }
    assert.equal(evidence.chapters.length,run-first);
    if(first<=13&&run>=14)assert(evidence.nonFinalGateExits.includes(14),'Chapter 14 must actually drive out of BIR after sorting');
  },blindsideFixture+`
    const auditPlace=(target, yaw=target.parking?.yaw??0)=>{
      const n=target.parking?2.4:0;
      p.reset(target.x+Math.sin(yaw)*n,target.z+Math.cos(yaw)*n,yaw);
      clear();navCache=null;
    };
    window.__campaign=(action,id)=>{
      if(action==='fieldCheck'){
        const s=current(cityJob);
        if(!s||paused)return false;
        const variant=cargoVariant(cityJob.cargo,cityJob,null);
        const expected=loadedProfile?loadedCargoRoot:variant?cargoModels[variant]:null;
        if(cityJob.cargo&&!expected)return false;
        if(expected&&(!expected.enabled||!(loadedProfile?loadedCargoRoot:cargoRoot).enabled||(loadedProfile?loadedCargoRoot:cargoRoot).parent!==tanja.root||!expected.findComponents('render').length))return false;
        if(!expected&&(cargoRoot.enabled||loadedCargoRoot.enabled))return false;
        const a=$('activityNext').getBoundingClientRect(),b=$('pfDetails').getBoundingClientRect();
        if(a.width&&b.width&&a.left<b.right&&a.right>b.left&&a.bottom>b.top&&a.top<b.bottom)return false;
        return mfZone.enabled&&mfBars.every(e=>e.render.material===mfGold)
      }
      if(action==='logicOnly'){app.autoRender=false;return true;}
      if(action==='campaign')return campaign.map(v=>({id:v.id,title:v.title,steps:v.steps.length}));
      if(action==='status')return {step:cityJob?.i??null,id:cityJob?.def.id,phase:birGate.phase,birWorld,birTarget:birTarget()?.id??null,navTarget:navigationGoal()?.id??null,nextPlace:current(cityJob)?.target?.label??null,spray:cityJob?.spray,paused,deliveryReady:!loadedProfile||!!birDelivery,ceremonyPending:!!birExitReport,completed:cityProgress.completed,stars:cityProgress.stars??{},academyPassed:cityJob?.academyResult?.passed};
      if(action==='elkRide'){
        const e=hardanger.elk;
        const button=$('elkRideAction');
        return {visible:e.visible,riding:e.riding,friend:e.friend,coupled:homeState.coupled,cargo:!!(cityJob?.cargo||loadedProfile),distance:p.distance,speed:p.speed,x:p.x,z:p.z,allowed:elkInviteAllowed(),available:elkRideAvailable(),paused,floor:tanja.bed?.floor,insideBir:birWorld,button:button.textContent,hidden:$('elkRidePanel').hidden,disabled:button.disabled,parent:e.entity.parent?.name,elkGap:Math.min(Math.hypot(p.x-e.x,p.z-e.z),Math.hypot(p.tx-e.x,p.tz-e.z))};
      }
      if(action==='elkDock'){
        const e=hardanger.elk,b=hardanger.bounds;
        if(!e.friend||!e.visible||e.riding||cityJob||!homeState.coupled)return null;
        const clearPoint=(x,z)=>x>b.minX+4&&x<b.maxX-4&&z>b.minZ+4&&z<b.maxZ-4&&!hardanger.bir.isPublic(x,z)&&!(hardanger.nearObstacles(x,z).some(o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.hx),Math.max(0,Math.abs(z-o.z)-o.hz))<2.7));
        for(const radius of [20,22,24,18])for(let i=0;i<24;i++){
          const yaw=i*Math.PI/12,dx=Math.sin(yaw),dz=Math.cos(yaw),x=e.x+dx*radius,z=e.z+dz*radius;
          const ground=hardanger.height(x,z);
          if(![-5,0,3,6,9,12].every(d=>clearPoint(x+dx*d,z+dz*d)&&Math.abs(hardanger.height(x+dx*d,z+dz*d)-ground)<1.25))continue;
          auditPlace({x,z},yaw);
          return {placed:true,type:'ride start placement beside live elk',x,z,elkX:e.x,elkZ:e.z};
        }
        return null;
      }
      if(action==='seed'){
        cityProgress.stars??={};
        for(const chapter of campaign.slice(0,id)){cityProgress.completed[chapter.id]=1;cityProgress.stars[chapter.id]=3;}
        return id;
      }
      if(action==='start'){
        const target=jobOrigin(campaign.find(v=>v.id===id),targets);auditPlace(target);
        return {type:'chapter start placement',place:target.label};
      }
      if(action==='academy'){
        const [x,z,yaw]=stages[stageIndex].goal;
        p.reset(x+Math.sin(yaw)*4.8,z+Math.cos(yaw)*4.8,yaw); // Staged pose; normal Academy validation remains active.
        return {type:'academy goal pose'};
      }
      if(action==='birEnter'){
        if(birWorld)return true;
        p.reset(-379,-52,0);birGate=restoreGateState('inside',p,{x:p.tx,z:p.tz},true);clear();return true;
      }
      if(action==='exit'){
        p.reset(-379,-44,0);birGate=restoreGateState('inside',p,{x:p.tx,z:p.tz},true);clear();return true;
      }
      if(action==='bir'){
        const station=birTarget();
        if(!station)return null;
        // Position both rig bodies at the real station; emulate arrival through the production gate restore logic.
        p.reset(station.x,station.z,0);p.tx=station.x+3;p.tz=station.z;
        birGate=restoreGateState('inside',p,{x:p.tx,z:p.tz},true);clear();navCache=null;
        return {station:station.id,cargo:!!loadedProfile};
      }
      if(action==='stage'){
        const s=current(cityJob);if(!s)return null;
        const bir=s.kind==='unload'&&s.target.label==='BIR'&&(!!loadedProfile||sortPlan(cityJob).length>0);
        if(!bir)auditPlace(s.target);
        if(s.kind==='reverse'){p.tz=s.target.z;p.z=s.target.z+4.8;cityJob.reverse=3;p.gear=-1}
        if(s.kind==='wash'||s.kind==='fire'){p.tz=s.target.z;p.z=s.target.z+4.8}
        const task=taskFor(cityJob);
        return {kind:s.kind,place:s.target.label,load:loadMission(cityJob),task:task?.rounds.map(r=>r.correct),sw:s.kind==='reverse',bir,spray:s.kind==='wash'||s.kind==='fire'};
      }
    };
  `);
} finally {
  console.log('CAMPAIGN EVIDENCE',JSON.stringify(evidence));
  await browser?.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}

