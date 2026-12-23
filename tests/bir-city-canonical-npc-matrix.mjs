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
const preview=process.env.GTANJA_NPC_PREVIEW==='1';
const gw=process.env.GTANJA_NPC_GESAMTWERK==='1';const gameFolder=gw?'gesamtwerk':preview?'preview-ow3':'fjord-drive';
const entryPath='/'+gameFolder+'/weltbau.html';

async function check(name, entry, expectedPath, options, run, fixture = '') {
  const page = await browser.newPage(options);
  if(process.env.GTANJA_NPC_JOB_SAVE){
    const state=JSON.parse(await readFile(process.env.GTANJA_NPC_JOB_SAVE,'utf8'));
    const entries=state.origins.flatMap(o=>o.localStorage);
    await page.addInitScript(({entries,preview})=>{
      if(sessionStorage.getItem('gtanja-test-seed'))return;
      for(const {name,value} of entries)localStorage.setItem((preview?'gtanja.preview.ow3:':'')+name,value);
      sessionStorage.setItem('gtanja-test-seed','true');
    },{entries,preview});
  }
  if(process.env.GTANJA_NPC_TRACE==='1')await page.addInitScript(()=>{
    const events=window.qaNpcEvents=[];
    const record=e=>{const pos=e.changedTouches?.[0]||e,v=visualViewport;
      events.push({type:e.type,target:e.target?.id||e.target?.tagName,hitNow:document.elementFromPoint(pos.clientX,pos.clientY)?.id,value:e.defaultPrevented,x:pos.clientX,y:pos.clientY,width:v.width,height:v.height,scale:v.scale,ox:v.offsetLeft,oy:v.offsetTop,full:!!document.fullscreenElement});
      if(events.length>20)events.shift();
    };
    for(const type of ['touchstart','touchend','pointerdown','pointerup','click'])addEventListener(type,record,{capture:true,passive:true});
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route(cdn + '**', async route => {
    const file = resolve(engine, new URL(route.request().url()).pathname.split('playcanvas@2.8.0/')[1]);
    if (!file.startsWith(engine + sep)) return route.abort();
    await route.fulfill({body: await readFile(file), contentType: 'text/javascript'});
  });
  if (fixture) await page.route('**/'+gameFolder+'/main-33.mjs*', async route => {
    const original = await readFile(resolve(root, gameFolder+'/main-33.mjs'), 'utf8');
    await route.fulfill({contentType:'text/javascript',body:original+'\n'+fixture});
  });
  try {
    await page.goto(origin + entry);
    await page.waitForURL(url => url.pathname === expectedPath);
    await page.waitForFunction(() => {
      const loading = document.querySelector('#loading');
      return loading?.hidden || loading?.textContent.includes('Oppstartsfeil');
    }, null, {timeout: 150000});
    assert.equal(await page.locator('#loading').isHidden(), true, await page.locator('#loading').textContent());
    await page.locator('#titleScreen').waitFor({state:'visible',timeout:150000});
    await page.waitForFunction(() => window.lightningDiagnostics?.().titleHero?.active, null, {timeout:150000});
    if (run) await run(page);
    assert.deepEqual(errors, [], 'Unhandled browser errors');
    console.log('PASS ' + name);
  } finally {
    await page.close();
  }
}

const fixture = `
window.dialogueTextForQA=()=>dialogue.line;window.qaNpcPlacement=(mode,id)=>{
  if(mode==='inventory'){app.autoRender=false;return {
    people:hardanger.birStaff.people.map(({id,name,interactive,meetingPlace})=>({id,name,interactive,meetingPlace})),
    rivals:hardanger.traffic.rivals.map(({id,name})=>({id,name,interactive:true}))
  }};
  if(mode==='observe'){
    const b=$('staffTalk'),r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    const ctx=$('gameplayContext').getBoundingClientRect();
    return {x:p.x,z:p.z,speed:p.speed,paused,cardTop:ctx.top,cardBottom:ctx.bottom,buttonTop:r.top,buttonBottom:r.bottom,activityReady:!$('activityAction').disabled,activityHidden:$('activityHud').hidden,nearest:hardanger.birStaff.nearest(p)?.id,staff:nearbyStaff?.id,
      hidden:$('staffPanel').hidden,disabled:b.disabled,hit:hit?.id,h:r.height,resident:hardanger.birStaff.people.find(v=>v.id===id)?{x:hardanger.birStaff.people.find(v=>v.id===id).x,z:hardanger.birStaff.people.find(v=>v.id===id).z}:null};
  }
  // Stages proximity only. The visible prompt, reply, history, exit and reload run normally.
  const rival=hardanger.traffic.rivals.find(v=>v.id===id);
        const n=rival??hardanger.birStaff.people.find(v=>v.id===id&&v.interactive);
        if(!n)return false;
        if(rival){rival.parkedAt??='Teststopp';rival.wait=Math.max(rival.wait??0,20)}
        const offsets=[[.8,0],[-.8,0],[0,.8],[0,-.8],[0,0]];
        const [dx,dz]=offsets.find(([x,z])=>{
          if(rival)return true;
          const at={x:n.x+x,z:n.z+z};
          return !hardanger.traffic.rivals.some(r=>r.parkedAt&&r.wait>0&&Math.hypot(r.x-at.x,r.z-at.z)<12)
            && hardanger.birStaff.nearest(at)?.id===id;
        })??[0,0];
        p.reset(n.x+dx,n.z+dz,0);clear();navCache=null;staffUpdate();app.renderNextFrame=true;
        return true;

};
`;
const mobile=process.env.GTANJA_NPC_MOBILE==='1';
const width=+(process.env.GTANJA_NPC_WIDTH||390),height=+(process.env.GTANJA_NPC_HEIGHT||844);
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  await check(gameFolder+' named NPC roundtrip (staged proximity)', gw?entryPath+'?entry=menu&release=gesamtwerk':preview?entryPath+'?entry=menu':'/', entryPath,
    mobile?{viewport:{width,height},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}},
    async page=>{
      const painted=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const tap=async l=>{
        if(mobile){
          await painted();
          if(process.env.GTANJA_NPC_COMPOSITOR==='1')await page.screenshot({timeout:30000});
        }
        await l.waitFor({state:'visible',timeout:10000});
        // Keep the input trusted, but use a real hit-test instead of Playwright's
        // animation-stability wait (which can stall while SwiftShader shares a worker).
        const {x,y,label,hit}=await l.evaluate(e=>{
          let r=e.getBoundingClientRect();let x=r.x+r.width/2,y=r.y+r.height/2;
          if(!e.contains(document.elementFromPoint(x,y))){e.scrollIntoView({block:'nearest'});r=e.getBoundingClientRect();x=r.x+r.width/2;y=r.y+r.height/2;}
          const at=document.elementFromPoint(x,y);
          return {x,y,label:e.id||e.textContent,hit:!e.disabled&&e.contains(at)};
        });
        assert(hit,'expected an enabled on-screen target for '+label);
        if(mobile)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
      };
      await tap(page.locator('#titleContinue'));
      await page.locator('#titleScreen').waitFor({state:'hidden',timeout:15000});
      await page.waitForFunction(()=>window.lightningDiagnostics().homeState.coupled);
      if(gw){
        assert.equal(await page.locator('#style').inputValue(),'arc');
        assert(await page.locator('#steer.arc').isVisible());
      }
      const active=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gtanja.citysession.v1'))?.active);
      const initial=process.env.GTANJA_NPC_JOB_SAVE?await active():null;
      if(process.env.GTANJA_NPC_JOB_SAVE){
        assert.equal(initial?.id,'story:professor');
        assert.equal(initial.i,2);
        await page.locator('#activityHud').waitFor({state:'visible',timeout:10000});
      }
      // Continue can request fullscreen. A normal player first drives to a person;
      // let the viewport finish that transition before the staged walk-up.
      if(mobile)await page.waitForTimeout(650);
      const {people,rivals}=await page.evaluate(()=>window.qaNpcPlacement('inventory'));
      const candidates=[...people.filter(n=>n.interactive),...rivals].filter(n=>!process.env.GTANJA_NPC_ONLY||process.env.GTANJA_NPC_ONLY.split(',').includes(n.id)||(gw&&/Bjarte/i.test(n.name)));
      assert(candidates.length>0);
      const seen=[], failed=[];
      for(const n of candidates){
        let stage='first proximity',before=null;
        try{
          assert(await page.evaluate(id=>window.qaNpcPlacement('place',id),n.id),'proximity fixture');
          assert((await page.locator("#staffName").innerText()).startsWith(n.name));
          stage='first talk';before=await page.evaluate(id=>window.qaNpcPlacement('observe',id),n.id);
          if(mobile)assert(before.h>=44,'Snakk needs a 44 CSS-pixel touch surface');
          if(initial){
            assert.equal(before.activityHidden,false);
            if(gw&&mobile&&width>height)assert(await page.evaluate(()=>{
              const a=document.querySelector('#activityHud').getBoundingClientRect();
              const b=document.querySelector('#staffPanel').getBoundingClientRect();
              return a.bottom<=b.top||b.bottom<=a.top||a.right<=b.left||b.right<=a.left;
            }),'No overlap between the mission and conversation');
            console.log('ACTIVE_JOB_TALK',JSON.stringify({preview,mobile,width,height,before}));
            assert.equal(before.hit,'staffTalk','parked conversation is accessible without shifting the HUD');
            if(mobile)assert(before.buttonTop>=before.cardTop&&before.buttonBottom<=before.cardBottom,
              'the full 44px parked conversation action fits above the driving controls');
          }
          await tap(page.locator('#staffTalk'));
          await page.locator('#dialoguePanel').waitFor({state:'visible',timeout:3000});
          assert.equal(await page.locator('#dialogueName').innerText(),n.name);
          if(gw){await page.waitForTimeout(400);
          assert(await page.evaluate(()=>document.querySelector('#dialogueFeed .dialogueLatest p').textContent===window.dialogueTextForQA()),'Entire NPC line shown');
          const layout=await page.locator('#dialoguePanel').evaluate(e=>({h:e.getBoundingClientRect().height,top:e.getBoundingClientRect().top,scroll:e.scrollHeight-e.clientHeight,feed:document.querySelector('#dialogueFeed').scrollHeight-document.querySelector('#dialogueFeed').clientHeight}));assert(layout.top>=0&&layout.scroll<=2&&layout.feed<=2,'Normal dialogue must fit without scrolling '+JSON.stringify(layout));console.log('SIGHTLINE DIALOGUE',JSON.stringify(layout))}await tap(page.locator('#dialogueChoices button[data-reply-id]:visible').first());
          assert.equal(await page.locator('#dialogueFeed .dialogueYou').count(),1);
          assert((await page.locator('#dialogueFeed .dialogueNpc').count())>=2);
          if(gw){
            await painted();
            const feed=page.locator('#dialogueFeed'),line=feed.locator('.dialogueLatest p');
            const original=await line.textContent();
            assert.equal(original,await page.evaluate(()=>window.dialogueTextForQA()));
            const long=Array(16).fill(original+' På veg til Øystese.').join(' ')+' SLUTT';
            await line.evaluate((p,s)=>p.textContent=s,long);await painted();
            const read=page.locator('#dialoguePanel .readRest');
            assert.equal(await line.textContent(),long);
            assert(await read.isVisible(),'Long response must offer reading control');
            await tap(read);
            assert(await feed.evaluate(e=>e.scrollTop>0),'Read more moves through the actual reply');
            await feed.evaluate(e=>e.scrollTop=e.scrollHeight);await painted();
            assert(await line.evaluate(p=>{const f=document.querySelector('#dialogueFeed').getBoundingClientRect(),r=p.getBoundingClientRect();return r.bottom<=f.bottom+2&&r.bottom>f.top&&p.scrollWidth<=p.clientWidth+1}),'Last line is inside the feed');
            await line.evaluate((p,s)=>p.textContent=s,original);await painted();
            assert(await page.locator('#dialogueChoices button:visible').evaluateAll(bs=>bs.every(b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1)),'Reply labels fit');
          }
          await tap(page.locator('#dialogueHistory'));
          assert.equal(await page.locator('#dialogueHistory').getAttribute('aria-expanded'),'true');
          await tap(page.locator('#dialogueLeave'));
          assert(await page.locator('#dialoguePanel').isHidden());
          assert.equal(await page.evaluate(()=>window.lightningDiagnostics().journey.paused),false);
          assert(await page.evaluate(id=>window.qaNpcPlacement('place',id),n.id));
          stage='second talk';before=await page.evaluate(id=>window.qaNpcPlacement('observe',id),n.id);
          await tap(page.locator('#staffTalk'));
          await page.locator('#dialoguePanel').waitFor({state:'visible',timeout:3000});
          assert.match(await page.locator('#dialogueMeta').innerText(),/Møte 2/);
          if(mobile)await tap(page.locator('#dialogueLeave'));else await page.keyboard.press('Escape');
          assert(await page.locator('#dialoguePanel').isHidden());
          assert.equal(await page.evaluate(()=>window.lightningDiagnostics().journey.paused),false);
          if(initial){
            const current=await active();
            assert.equal(current.id,initial.id);assert.equal(current.i,initial.i);
            assert.equal(current.runId,initial.runId);assert.equal(current.cargo,initial.cargo);
          }
          seen.push(n);
        }catch(e){
          failed.push({id:n.id,name:n.name,stage,before,after:await page.evaluate(id=>window.qaNpcPlacement('observe',id),n.id),events:await page.evaluate(()=>window.qaNpcEvents||[]),error:e.message});
          await page.keyboard.press('Escape').catch(()=>{});
          const leave=page.locator('#dialogueLeave');
          if(await leave.isVisible())await tap(leave).catch(()=>{});
        }
      }
      if(gw&&!initial&&seen.some(n=>n.id==='kvist')){
        assert(await page.evaluate(()=>window.qaNpcPlacement('place','kvist')));await tap(page.locator('#staffJob'));await page.locator('#storyPanel').waitFor({state:'visible'});await page.waitForTimeout(400);
        assert.match(await page.locator('#storyTitle').innerText(),/Hageoppdraget/);
        const measure=()=>page.locator('#storyPanel').evaluate(e=>{const r=e.getBoundingClientRect(),controls=[...e.querySelectorAll('button')].filter(b=>!b.disabled&&b.getClientRects().length).map(b=>{const q=b.getBoundingClientRect();return {text:b.textContent,top:q.top,bottom:q.bottom,hit:b.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2))}});return {top:r.top,bottom:r.bottom,scroll:e.scrollHeight-e.clientHeight,controls,height:innerHeight}});
        let layout=await measure();console.log('SIGHTLINE STORY',JSON.stringify(layout));assert(layout.top>=0&&layout.bottom<=layout.height+1&&layout.scroll<=2&&layout.controls.every(b=>b.top>=0&&b.bottom<=layout.height+1&&b.hit),'Mission intro must fit and controls be accessible');
        await tap(page.locator('#storyChoices .routeToggle'));assert.equal(await page.locator('.missionBriefSteps li:visible').count(),1);await tap(page.locator('#storyChoices .routeToggle'));assert.equal(await page.locator('.missionBriefSteps li:visible').count(),1);await tap(page.locator('#storyChoices .routeToggle'));assert.equal(await page.locator('.missionBriefSteps li:visible').count(),0);
        await tap(page.locator('#storyChoices button').filter({hasText:'Ikkje no'}));assert(await page.locator('#storyPanel').isHidden());
      }
      await page.reload({waitUntil:'domcontentloaded',timeout:120000});
      await page.locator('#titleScreen').waitFor({state:'visible',timeout:150000});
      const memo=await page.evaluate(()=>window.lightningDiagnostics().dialogueMemory);
      const persisted=seen.filter(n=>memo[n.id]?.visits===2).length;
      console.log('NPC_RESULT',JSON.stringify({preview,mobile,width:mobile?width:1280,height:mobile?height:720,seen:seen.map(n=>n.name),failed,persisted,nonInteractive:people.filter(n=>!n.interactive).map(n=>n.name)}));
      assert.equal(persisted,seen.length,'all two-visit memories persist');
      assert.equal(failed.length,0,'all named interactive residents and rivals can be reached');
    },fixture);
} finally {
  await browser?.close();
  await new Promise(resolveClose=>server.close(resolveClose));
}

