import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {testMobileRotation} from './mobile-rotation-browser.mjs';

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

try {
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  if(process.env.CANDIDATE_ONLY==='rotation'){
    await check('Mobil: drei skjermen i kart og avbryt gassberøring', '/christmas-preview.html','/preview-ow3/weltbau.html',
      {viewport:{width:393,height:852},isMobile:true,hasTouch:true},testMobileRotation);
  }else{
  if (!process.env.CANDIDATE_ONLY) await check('Root URL reaches a rendered current title screen', '/', '/fjord-drive/weltbau.html',
    {viewport:{width:1280,height:720}}, async page => {
      assert.equal(await page.locator('#titleContinue').isVisible(), true);
    });
  if (!['mission','tour','bike','road','trip'].includes(process.env.CANDIDATE_ONLY)) await check('Julekandidat: isolert lagring, Academy-retur og fri køyring med berøring', '/christmas-preview.html',
    '/preview-ow3/weltbau.html', {viewport:{width:844,height:390},isMobile:true,hasTouch:true}, async page => {
      assert.equal(await page.locator('#titleContinue strong').textContent(), 'Fri køyring');
      assert.equal(new URL(page.url()).searchParams.get('release'), 'christmas');
      assert.equal(await page.title(), 'GTanjA 6 – Julekandidat');
      assert.match(await page.locator('#build').textContent(), /^Julekandidat 05/);
      const saved = await page.evaluate(() => {
        const raw = window.getRawStorageForTest();
        if (!raw) return null;
        raw.setItem('gtanja.preview.ow3:christmas-test', 'preview');
        const prior = localStorage.getItem('christmas-test');
        localStorage.setItem('christmas-test', 'release');
        return [prior, raw.getItem('gtanja.preview.ow3:christmas-test'),
          raw.getItem('gtanja.release.christmas:christmas-test')];
      });
      assert.deepEqual(saved, [null, 'preview', 'release']);
      await page.locator('#titleGames').tap();
      await page.locator('#titleAcademy').waitFor({state:'visible'});
      await page.locator('#titleBtau').tap();
      await page.locator('#academyReturn').waitFor({state:'visible'});
      await page.locator('#academyReturn').tap();
      await page.locator('#titleScreen').waitFor({state:'visible'});
      await page.locator('#titleContinue').tap();
      await page.locator('#titleScreen').waitFor({state:'hidden'});
      await page.waitForFunction(() => window.lightningDiagnostics().homeState.coupled);
      assert.equal(await page.locator('#freeRoam').isChecked(), true);
      const distance = await page.evaluate(() => window.lightningDiagnostics().position.distance);
      const gas = page.locator('#gas');
      await gas.waitFor({state:'visible'});
      const box = await gas.boundingBox();
      assert(box, 'Berøringspedalen har ingen trefflate');
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Input.dispatchTouchEvent', {type:'touchStart',
        touchPoints:[{x:box.x+box.width*.55,y:box.y+box.height*.20,id:0}]});
      try {
        await page.waitForFunction(start => window.lightningDiagnostics().position.distance >= start + 3,
          distance, {timeout:45000});
      } finally {
        await cdp.send('Input.dispatchTouchEvent', {type:'touchEnd',touchPoints:[]});
      }
      await page.waitForFunction(() => document.querySelector('#gasValue').textContent==='0%');
      await page.reload();
      await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
      assert.equal(await page.evaluate(() => localStorage.getItem('christmas-test')), 'release');
    });
  if (!['entry','tour','bike','road','trip'].includes(process.env.CANDIDATE_ONLY)) await check('Julekandidat: aktivt oppdrag kan takast opp att etter omlasting',
    '/preview-ow3/weltbau.html?release=christmas&entry=menu&qa=manual', '/preview-ow3/weltbau.html',
    {viewport:{width:844,height:390}}, async page => {
      await page.locator('#titleContinue').click();
      await page.waitForFunction(() => window.lightningDiagnostics().homeState.coupled);
      // Use the built-in fixture solely to seed an active mission. Everything after that
      // (reload, title decision and resume) is exercised through normal player controls.
      assert(await page.evaluate(() => window.qaDiscardFixture()), 'could not start fixture');
      const id = await page.evaluate(() => window.lightningDiagnostics().cityActivity);
      await page.reload();
      await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
      assert.equal(await page.locator('#titleContinue strong').textContent(), 'Hald fram med oppdraget');
      await page.locator('#titleContinue').click();
      await page.locator('#titleScreen').waitFor({state:'hidden'});
      assert(id);
      assert.equal(await page.evaluate(() => window.lightningDiagnostics().cityActivity), id);
    });
  if (!process.env.CANDIDATE_ONLY || process.env.CANDIDATE_ONLY === 'tour') {
    await check('Julekandidat: oppdrag via meny, markerte stopp og synleg belønning',
      '/christmas-preview.html', '/preview-ow3/weltbau.html', {viewport:{width:1024,height:620}}, async page => {
        await page.locator('#titleContinue').click();
        await page.waitForFunction(() => window.lightningDiagnostics().homeState.coupled);
        const initialCredits = await page.evaluate(() => window.lightningDiagnostics().cityProgress.credits);
        // Skip driving between fixed locations, not the player-facing mission or its stop rules.
        assert(await page.evaluate(() => window.__tourFixture('origin')));
        await page.locator('#activityOpen').click();
        await page.locator('.missionTabs [data-kind="activity"]').click();
        await page.locator('[data-mission-id="tour"]').click();
        assert.equal(await page.locator('.missionBriefSteps li').count(), 4);
        await page.getByRole('button',{name:'Start oppdraget',exact:true}).click();
        for (const [i, place] of ['Fossen','Fjordbrua','Utsikta','Gardane'].entries()) {
          const data = await page.evaluate(() => window.__tourFixture('stop'));
          assert.deepEqual(data,{i,place});
          await page.waitForFunction(() => window.__tourFixture('marker'));
          if (i===0) {
            const stuck = await page.evaluate(() => window.__tourFixture('stuck'));
            await page.locator('#mf2Release').click();
            await page.locator('#mf2Release').waitFor({state:'hidden'});
            const recovered = await page.evaluate(() => window.lightningDiagnostics());
            assert.equal(recovered.cityActivity, 'tour');
            assert.equal(recovered.homeState.coupled, true);
            const p = recovered.position;
            assert(Math.max(Math.hypot(p.x-stuck.x,p.z-stuck.z),Math.hypot(p.tx-stuck.tx,p.tz-stuck.tz))>=1);
            assert(Math.hypot(p.x-stuck.x,p.z-stuck.z)<=85);
            assert.deepEqual(await page.evaluate(() => window.__tourFixture('stop')), {i,place});
          }
          await page.locator('#activityAction').waitFor({state:'visible'});
          await page.waitForFunction(() => !document.querySelector('#activityAction').disabled);
          await page.locator('#activityAction').click();
        }
        await page.locator('.missionResultCard').waitFor({state:'visible'});
        assert.match(await page.locator('#storyPanel').innerText(),/OPPDRAG FULLFØRT/i);
        assert.equal(await page.locator('.missionResultStats div').filter({hasText:'Kredittar'}).locator('b').textContent(), '+300');
        const finalCredits=await page.evaluate(() => window.lightningDiagnostics().cityProgress.credits);
        assert(finalCredits>=initialCredits+300, 'mission payment missing');

        await page.reload();
        await page.locator('#titleScreen').waitFor({state:'visible',timeout:60000});
        const progress = await page.evaluate(() => window.lightningDiagnostics().cityProgress);
        assert.equal(progress.completed.tour, 1);
        assert.equal(progress.credits, finalCredits);
      }, `
        window.__tourFixture=(action)=>{
          if(action==='marker')return mfZone.enabled && mfReady===true;
          if(action==='stuck'){
            p.tx=p.x+4.8; p.tz=p.z; p.tyaw=-Math.PI/2; p.speed=0; stuckTime=1.2;
            return {x:p.x,z:p.z,tx:p.tx,tz:p.tz};
          }
          const step=current(cityJob), target=action==='origin'?targets.find(t=>t.label==='Fossen'):step?.target;
          if(!target)return null;
          p.reset(target.x,target.z,0); clear(); navCache=null;
          return step?{i:cityJob.i,place:target.label}:true;
        };
      `);
  }
  if (!process.env.CANDIDATE_ONLY || process.env.CANDIDATE_ONLY === 'bike') {
    await check('Julekandidat: sykkeloppdraget krev henting og korrekt levering',
      '/christmas-preview.html', '/preview-ow3/weltbau.html', {viewport:{width:844,height:390},isMobile:true,hasTouch:true}, async page => {
        await page.locator('#titleJobs').tap();
        await page.locator('.missionTabs [data-kind="side"]').tap();
        await page.locator('[data-mission-id="bike"]').tap();
        await page.locator('#cityMap').waitFor({state:'visible'});
        assert.match(await page.locator('#cityMap').innerText(),/Bilverkstaden/);
        await page.locator('#mapClose').tap();
        assert(await page.evaluate(() => window.__bikeFixture('origin')));
        await page.locator('#activityOpen').tap();
        await page.locator('.missionTabs [data-kind="side"]').tap();
        await page.locator('[data-mission-id="bike"]').tap();
        assert.match(await page.locator('.missionBriefSteps').innerText(),/reservedelar/);
        assert.equal(await page.locator('.missionBriefSteps li').count(), 2);
        await page.getByRole('button',{name:'Start oppdraget',exact:true}).tap();
        const actions = page.locator('#activityAction');
        await page.waitForFunction(label => {
          const button=document.querySelector('#activityAction');
          return !button.hidden && !button.disabled && button.textContent===label;
        }, 'Hent reservedelane');
        await actions.tap();
        const destination=await page.evaluate(() => window.__bikeFixture('outside'));
        assert.deepEqual(destination,{place:'Fjordbrua',parking:false});
        await page.waitForFunction(() => document.querySelector('#activityAction').disabled);
        await page.evaluate(() => window.__bikeFixture('parked'));
        await page.waitForFunction(label => {
          const button=document.querySelector('#activityAction');
          return !button.hidden && !button.disabled && button.textContent===label;
        }, 'Lever reservedelane');
        await actions.tap();
        await page.locator('.missionResultCard').waitFor({state:'visible'});
        assert.match(await page.locator('#storyPanel').innerText(),/OPPDRAG FULLFØRT/i);
      }, `
        window.__bikeFixture=action=>{
          const target=action==='origin'?targets.find(t=>t.label==='Bilverkstaden'):current(cityJob)?.target;
          if(!target)return null;
          const yaw=target.parking?.yaw??0;
          const dx=Math.sin(yaw), dz=Math.cos(yaw);
          const offset=action==='outside'?12:2.4;
          p.reset(target.x+dx*offset,target.z+dz*offset,yaw);
          p.tx=p.x-dx*4.8; p.tz=p.z-dz*4.8; p.tyaw=yaw;
          clear(); navCache=null;
          return {place:target.label,parking:!!target.parking};
        };
      `);
  }
  if (!process.env.CANDIDATE_ONLY || process.env.CANDIDATE_ONLY === 'road') {
    await check('Ubroten køyretest: gass, sving og kontrollert stopp', '/preview-ow3/weltbau.html?release=christmas&entry=menu&qa=culture', '/preview-ow3/weltbau.html',
      {viewport:{width:1280,height:720}}, async page => {
        await page.locator('#titleContinue').click();
        await page.waitForFunction(() => window.lightningDiagnostics().homeState.coupled);
        const start=await page.evaluate(() => window.prepareScenicDrive());
        assert(start);
        await page.keyboard.down('ArrowUp');
        try {
          await page.waitForFunction(() => {
            const d=window.lightningDiagnostics();return d.position.distance>=12&&d.position.speed>5;
          },null,{timeout:80000});
          const before=await page.evaluate(() => window.lightningDiagnostics().position.distance);
          await page.keyboard.down('ArrowLeft');
          try { await page.waitForFunction(distance => {
            const d=window.lightningDiagnostics();
            return d.position.distance>distance+1.5 && d.position.speed>3;
          },before); } finally { await page.keyboard.up('ArrowLeft'); }
        } finally { await page.keyboard.up('ArrowUp'); }
        await page.keyboard.down('ArrowDown');
        try { await page.waitForFunction(() => Math.abs(window.lightningDiagnostics().position.speed)<.08); }
        finally { await page.keyboard.up('ArrowDown'); }
        const end=await page.evaluate(()=>window.lightningDiagnostics());
        assert(end.homeState.coupled);
        assert(Math.hypot(end.position.x-start.x,end.position.z-start.z)>10);
        console.log(JSON.stringify({distance:end.position.distance,stopped:end.position.speed}));
      });
  }
  if (process.env.CANDIDATE_ONLY === 'trip') {
    await check('SafeHouse → Hagesenteret utan ny plassering eller berging',
      '/christmas-preview.html','/preview-ow3/weltbau.html',{viewport:{width:700,height:394}},async page=>{
        await page.locator('#titleContinue').click();
        await page.waitForFunction(() => window.lightningDiagnostics().homeState.coupled);
        await page.locator('#mapOpen').click();
        const option=await page.locator('#mapDestination option').filter({hasText:'Hagesenteret'}).first().getAttribute('value');
        assert(option);
        await page.locator('#mapDestination').selectOption(option);
        await page.locator('#mapClose').click();
        const start=await page.evaluate(()=>window.__roadRun('begin'));
        assert(start);
        console.log('ROAD START',JSON.stringify({...start,points:start.points.length}));
        let telemetry=null;
        for(let i=0;i<65;i++){
          await new Promise(r=>setTimeout(r,4000));
          telemetry=await page.evaluate(()=>window.__roadRun('status'));
          console.log('ROAD',JSON.stringify(telemetry));
          if(telemetry.done)break;
        }
        assert(telemetry.done, 'Could not continuously drive to destination');
        assert(telemetry.coupled);
        assert(telemetry.distance>=40);
        assert(telemetry.arrival<=10);
        assert(Math.abs(telemetry.speed)<.12);
        assert(telemetry.jump<5,'Discontinuous world position');
      },`
        let qaRoad=null;
        const makePad=()=>({connected:true,id:'Playwright standard controls',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))});
        const testPad=makePad();
        const clampTest=(v,l,h)=>Math.min(h,Math.max(l,v));
        const wrapTest=v=>Math.atan2(Math.sin(v),Math.cos(v));
        const roadStatus=()=>qaRoad&&({x:p.x,z:p.z,yaw:p.yaw,speed:p.speed,steer:qaRoad.steer,gas:testPad.buttons[7].value,progress:qaRoad.progress,arrival:Math.hypot(p.x-qaRoad.goal.x,p.z-qaRoad.goal.z),distance:p.distance-qaRoad.odometer,coupled:homeState.coupled,done:qaRoad.done,jump:qaRoad.jump,stuck:stuckTime,gear:p.gear});
        window.__roadRun=mode=>{
          if(mode==='status')return roadStatus();
          const goal=navigationGoal(), route=goal&&roadRoute(goal);
          if(!route||goal.label!=='Hagesenteret')return null;
          const points=[{x:p.x,z:p.z},...route.points,goal].filter((q,i,all)=>!i||Math.hypot(q.x-all[i-1].x,q.z-all[i-1].z)>.1);
          const d=[0];for(let i=1;i<points.length;i++)d.push(d[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z));
          qaRoad={goal,points,d,total:d.at(-1),progress:0,jump:0,last:{x:p.x,z:p.z},odometer:p.distance,armedAt:performance.now()+400,done:false,steer:0};
          Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[testPad]});
          return {...roadStatus(),label:goal.label,points,total:qaRoad.total};
        };
        app.on('update',()=>{
          if(!qaRoad||qaRoad.done||performance.now()<qaRoad.armedAt)return;
          const r=qaRoad,last=r.last;r.jump=Math.max(r.jump,Math.hypot(p.x-last.x,p.z-last.z));r.last={x:p.x,z:p.z};
          let best=null;
          for(let i=1;i<r.points.length;i++){
            const a=r.points[i-1],b=r.points[i],len=r.d[i]-r.d[i-1];
            if(r.d[i]<r.progress-3||r.d[i-1]>r.progress+20)continue;
            const t=clampTest(((p.x-a.x)*(b.x-a.x)+(p.z-a.z)*(b.z-a.z))/(len*len),0,1);
            const progress=r.d[i-1]+t*len, error=Math.hypot(p.x-a.x-t*(b.x-a.x),p.z-a.z-t*(b.z-a.z));
            if(!best||error<best.error)best={progress,error};
          }
          if(best)r.progress=Math.max(r.progress,best.progress);
          const look=Math.min(r.total,r.progress+Math.max(5,Math.abs(p.speed)*1.2));
          let i=r.d.findIndex((k,j)=>j>0&&k>=look);if(i<0)i=r.points.length-1;
          const a=r.points[i-1],b=r.points[i],t=clampTest((look-r.d[i-1])/(r.d[i]-r.d[i-1]),0,1);
          const target={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
          const angle=wrapTest(Math.atan2(target.x-p.x,target.z-p.z)-p.yaw);
          const remaining=Math.hypot(p.x-r.goal.x,p.z-r.goal.z);
          const desired=remaining<7?0:Math.abs(angle)>.52?2.4:remaining<18?3.4:7.5;
          const steer=clampTest(angle*1.7,-1,1);r.steer=steer;
          testPad.axes[0]=-Math.sign(steer)*(Math.abs(steer)<.015?0:.13+.87*Math.abs(steer));
          const gas=desired>0?clampTest((desired-p.speed)*.28,0,.8):0;
          const brake=p.speed>desired+.35?clampTest((p.speed-desired)*.3,.22,.9):0;
          testPad.buttons[7].value=gas>.01?.055+gas*.945:0;
          testPad.buttons[6].value=brake>.01?.055+brake*.945:0;
          if(desired===0&&Math.abs(p.speed)<.12){
            r.done=true;testPad.buttons[6].value=testPad.buttons[7].value=0;testPad.axes[0]=0;
          }
        });
      `);
  }
  }
} finally {
  await browser?.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
