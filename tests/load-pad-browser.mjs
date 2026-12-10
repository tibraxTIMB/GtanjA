import assert from 'node:assert/strict';
import {directionIndex} from '../preview-ow3/gamepad-tv-gp1.mjs';

const dpad={up:12,down:13,left:14,right:15};
const steps=[[-30,60],[45,60],[-45,160],[30,160],[-30,60],[45,60],[30,160]];
export async function setupPad(page,id='Xbox Wireless Controller (Vendor: 045e Product: 0b13)'){
  // No click, focus injection, cargo fixture, save seeding, or positioning.
  // The only synthetic input is a polled standard gamepad on a normal clean boot.
  await page.evaluate(id=>{
    const pad={connected:true,index:0,id,mapping:'standard',
      axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))};
    let polls=0, sample=null;
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{
      polls++;
      if(sample===null)return [pad];
      const i=sample;
      sample=null;
      return [{...pad,buttons:pad.buttons.map((b,index)=>index===i?{value:1,pressed:true}:b)}];
    }});
    window.__testPadSingleSample=i=>{sample=i;return polls};
    window.__testLoadConnection=v=>{pad.connected=v;return polls};
    window.__testLoadPad=(i,v)=>{
      if(i!==undefined){pad.buttons[i].value=v;pad.buttons[i].pressed=!!v}
      return polls;
    };
  },id);
  const pollAfter=(n)=>page.waitForFunction(x=>window.__testLoadPad()>x,n,{timeout:12000});
  await pollAfter(0);
  async function pulse(i){
    for(const v of [1,0]){
      const n=await page.evaluate(([i,v])=>window.__testLoadPad(i,v),[i,v]);
      await pollAfter(n);
    }
  }
  async function focusViaPad(ctx,root,target,workshop=false,confirm=true){
    const data=()=>ctx.evaluate(({root,target,workshop})=>{
      const selectors=workshop?'button,select,input:not([type=hidden]),summary':
        'button,select,input:not([type=file]):not([type=hidden]),a[href],summary';
      const nodes=[...document.querySelector(root).querySelectorAll(selectors)].filter(e=>
        !e.disabled&&!e.closest('[hidden],[inert]')&&!!e.getClientRects().length&&
        (workshop||getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none'));
      const match=e=>target.css?e.matches(target.css):e.textContent.trim()===target.text;
      const key=workshop?'loadPadFocus':'padFocus';
      return {from:nodes.findIndex(e=>e.classList.contains(key)),goal:nodes.findIndex(match),nodes:nodes.map(e=>{
        const r=e.getBoundingClientRect();
        return {x:r.left+r.width/2,y:r.top+r.height/2,label:e.id||e.textContent.trim().slice(0,52),
          horizontal:e.tagName==='SELECT'||(!workshop&&e.type==='range')};
      })};
    },{root,target,workshop});
    await ctx.waitForFunction(({root,cls})=>document.querySelector(root+' .'+cls),{root,cls:workshop?'loadPadFocus':'padFocus'},{timeout:12000});
    for(let attempts=0;attempts<35;attempts++){
      const {from,goal,nodes}=await data();
      if(from<0)continue;
      assert(goal>=0,JSON.stringify({root,target,nodes:nodes.map(n=>n.label)}));
      if(from===goal){if(confirm)await pulse(0);return}
      const visited=new Set([from]),queue=[[from,[]]];
      let path=null;
      while(queue.length){
        const [i,dirs]=queue.shift();
        if(i===goal){path=dirs;break}
        for(const d of Object.keys(dpad)){
          if(nodes[i].horizontal&&(d==='left'||d==='right'))continue;
          const next=directionIndex(nodes,i,d);
          if(!visited.has(next)){visited.add(next);queue.push([next,[...dirs,d]])}
        }
      }
      assert(path,JSON.stringify({unreachable:target,from:nodes[from].label,visited:[...visited].map(i=>nodes[i].label)}));
      await pulse(dpad[path[0]]);
    }
    assert.fail('Focus did not reach '+JSON.stringify(target));
  }

  const setButton=async(i,value)=>{
    const frame=await page.evaluate(([i,value])=>window.__testLoadPad(i,value),[i,value]);
    await pollAfter(frame);
  };
  const sampleTap=async i=>{
    const n=await page.evaluate(index=>window.__testPadSingleSample(index),i);
    await pollAfter(n+1);
  };
  return {pulse,focusViaPad,pollAfter,setButton,sampleTap};
}

export async function testLoadPad(page){
  const timed=process.env.GTANJA_LOAD_PAD_TIMED==='1';
  const {pulse,focusViaPad,pollAfter}=await setupPad(page);
  await pulse(0);
  await page.locator('#titleScreen').waitFor({state:'hidden'});
  const before=await page.evaluate(()=>window.lightningDiagnostics().position);
  await pulse(8); // Xbox View
  await page.locator('#journeyPanel').waitFor({state:'visible'});
  await focusViaPad(page,'#journeyPanel',{css:'#journeyJobs'});
  await page.locator('#activityBoard').waitFor({state:'visible'});
  await focusViaPad(page,'#activityBoard',{css:'.missionTabs [data-kind="activity"]'});
  await focusViaPad(page,'#activityBoard',{text:'TanjaTetris'});
  await page.locator('#storyPanel').waitFor({state:'visible'});
  await focusViaPad(page,'#storyPanel',timed?{css:'#storyChoices button:first-of-type'}:{text:'Øv utan tidsfrist'});
  await page.locator('#loadOverlay').waitFor({state:'visible'});
  const frame=await (await page.locator('#loadFrame').elementHandle()).contentFrame();
  assert(frame);
  await frame.waitForFunction(()=>!!window.gtanjaLoadPad&&window.loadDiagnostics?.().renderer,null,{timeout:45000});
  await focusViaPad(frame,'body',{css:'#start'},true);
  if(process.env.GTANJA_LOAD_PAD_MIXED==='1'){
    const panel=frame.locator('#loadPad');
    await pulse(2);
    await frame.locator('#loadPad .loadPadBed').waitFor({state:'visible'});
    await page.evaluate(()=>window.__testLoadPad(15,1)); // Keep D-pad right held.
    await frame.locator('#cameraOpen').click();
    await frame.locator('#cameraPanel').waitFor({state:'visible'});
    const n=await page.evaluate(()=>window.__testLoadPad());
    await pollAfter(n+8);
    assert(await panel.isHidden(),'Repeated held D-pad reopened the workshop overlay after mouse');
    const released=await page.evaluate(()=>window.__testLoadPad(15,0));
    await pollAfter(released);
    await frame.locator('#cameraClose').focus();
    await page.keyboard.press('Enter');
    await frame.locator('#cameraPanel').waitFor({state:'hidden'});
    const quiet=await page.evaluate(()=>window.__testLoadPad());
    await pollAfter(quiet+4);
    assert(await panel.isHidden(),'Keyboard should keep the controller hints out of the way');
    await pulse(2);
    await frame.locator('#loadPad .loadPadBed').waitFor({state:'visible'});
    assert.match(await frame.locator('#loadPad strong').textContent(),/XBOX.*Plassering/);
    await frame.locator('#cameraOpen').tap();
    await frame.locator('#cameraPanel').waitFor({state:'visible'});
    const touch=await page.evaluate(()=>window.__testLoadPad());
    await pollAfter(touch+4);
    assert(await panel.isHidden(),'Touch after resumed controller should hide the hints');
    await frame.locator('#cameraClose').tap();
    await frame.locator('#cameraPanel').waitFor({state:'hidden'});
    await pulse(2);
    await frame.locator('#loadPad .loadPadBed').waitFor({state:'visible'});
    console.log('LOAD PAD MIXED PASSED mouse, held D-pad, keyboard, touch, fresh X');
    return;
  }
  if(timed){
    await frame.waitForFunction(()=>window.loadDiagnostics().state.elapsed>.3);
    await page.evaluate(()=>window.__testLoadConnection(false));
    await frame.locator('#loadPadPaused').waitFor({state:'visible'});
    const paused=await frame.evaluate(()=>window.loadDiagnostics().state.elapsed);
    const n=await page.evaluate(()=>{window.__testLoadPad(0,1);return window.__testLoadConnection(true)});
    await pollAfter(n+8);
    assert(await frame.locator('#loadPadPaused').isVisible(),'Reconnected while holding A');
    assert.equal(await frame.evaluate(()=>window.loadDiagnostics().state.elapsed),paused,'Paused clock');
    const released=await page.evaluate(()=>window.__testLoadPad(0,0));
    await pollAfter(released);
    await pulse(0);
    await frame.locator('#loadPadPaused').waitFor({state:'hidden'});
    await frame.waitForFunction(at=>window.loadDiagnostics().state.elapsed>at+.3,paused);
    console.log('LOAD PAD TIMED PASSED reconnect with held A, frozen clock, deliberate resume');
    return;
  }
  // Group the placements by location, with bases before stacked items. This
  // shortens the public D-pad route without changing the approved arrangement.
  await packAndApprove(frame,{pulse,focusViaPad},steps,false,[2,3,6,1,5,0,4]);
  await page.locator('#loadOverlay').waitFor({state:'hidden'});
  await page.locator('#storyPanel').waitFor({state:'visible'});
  const result=await page.locator('#storyPanel').innerText();
  assert.match(result,/OPPDRAG FULLFØRT.*Øving/i);
  assert.match(result,/\d+ poeng/);
  await pulse(1);
  await page.locator('#storyPanel').waitFor({state:'hidden'});
  const end=await page.evaluate(()=>window.lightningDiagnostics());
  assert(end.journey.world==='city'&&!end.journey.paused&&end.homeState.coupled&&!end.load.active);
  assert(Math.hypot(before.x-end.position.x,before.z-end.position.z)<.25,JSON.stringify(end.position));
  console.log('LOAD PAD PASSED',JSON.stringify({result,position:end.position,coupled:end.homeState.coupled}));
}

async function packAndApprove(frame,{pulse,focusViaPad},positions,net=false,order=positions.map((_,i)=>i)){
  const cursor=frame.locator('#loadPad output');
  await pulse(2); // Xbox X switches to the top-down cargo cursor.
  await cursor.waitFor({state:'visible'});
  assert.match(await frame.locator('#loadPad strong').textContent(),/XBOX.*Plassering/);
  let [cx,cz]=(await cursor.textContent()).match(/(-?\d+) \/ (\d+) cm$/).slice(1).map(Number);
  let selected=0;
  for(const [i,item] of order.entries()){
    const forward=(item-selected+positions.length)%positions.length;
    const backward=(selected-item+positions.length)%positions.length;
    for(let j=0;j<Math.min(forward,backward);j++)await pulse(forward<=backward?5:4);
    selected=item;
    const [x,z]=positions[item];
    while(cx!==x){await pulse(dpad[x<cx?'left':'right']);cx+=x<cx?-5:5}
    while(cz!==z){await pulse(dpad[z<cz?'down':'up']);cz+=z<cz?-5:5}
    assert.match(await cursor.textContent(),new RegExp(' · '+x+' / '+z+' cm$'));
    await pulse(0);
    assert.match(await frame.locator('#progressLabel').textContent(),new RegExp('^'+(i+1)+'/'+positions.length+' lasta'));
    console.log('LOAD PAD placement',i+1,x,z);
  }
  await pulse(1);
  await focusViaPad(frame,'body',{css:'[data-step=rig]'},true);
  await focusViaPad(frame,'body',{css:'#groupRig'},true);
  if(net)await focusViaPad(frame,'body',{css:'#autoNet'},true);
  assert.equal(await frame.locator('#progressLabel').textContent(),positions.length+'/'+positions.length+' lasta · '+positions.length+' sikra');
  await focusViaPad(frame,'body',{css:'[data-step=check]'},true);
  await focusViaPad(frame,'body',{css:'#finish'},true);
}

// The caller positions the city rig at the campaign stops; no cargo or cargo state is seeded.
export async function playBeritWorkshop(page,frame,padID){
  await frame.waitForFunction(()=>!!window.gtanjaLoadPad&&window.loadDiagnostics?.().renderer,null,{timeout:45000});
  assert.equal(new URL(frame.url()).searchParams.get('mission'),'ombruk');
  assert.equal(new URL(frame.url()).searchParams.get('kind'),'job');
  const pad=await setupPad(page,padID);
  await pad.pulse(2); // Establish ownership without beginning the timed step.
  await pad.focusViaPad(frame,'body',{css:'#start'},true);
  await packAndApprove(frame,pad,[[-50,35],[0,35],[50,35]],true);
  await page.locator('#loadOverlay').waitFor({state:'hidden'});
  const live=await page.evaluate(()=>window.lightningDiagnostics());
  assert.equal(live.cityActivity,'story:berit');
  assert.equal(live.load.cargo,3);
  assert.equal(live.load.mass,75);
  assert.equal(live.load.attached,true);
  console.log('BERIT WORKSHOP PASSED',JSON.stringify({cargo:live.load.cargo,mass:live.load.mass,step:live.load.step}));
}

export async function playGardenWorkshop(page,frame,padID){
  await frame.waitForFunction(()=>!!window.gtanjaLoadPad&&window.loadDiagnostics?.()?.renderer,null,{timeout:45000});
  assert.equal(new URL(frame.url()).searchParams.get('mission'),'garden');
  assert.equal(new URL(frame.url()).searchParams.get('kind'),'job');
  const pad=await setupPad(page,padID);
  await pad.pulse(2);
  await pad.focusViaPad(frame,'body',{css:'#start'},true);
  await packAndApprove(frame,pad,[[-20,55],[25,55],[-25,115],[20,115]],true);
  await page.locator('#loadOverlay').waitFor({state:'hidden'});
  const live=await page.evaluate(()=>window.lightningDiagnostics());
  assert.equal(live.cityActivity,'story:kvist');
  assert(live.load.cargo===4&&live.load.mass===123&&live.load.attached&&live.homeState.coupled,JSON.stringify(live.load));
  console.log('COLD CAMPAIGN KVIST WORKSHOP PASSED',JSON.stringify({cargo:live.load.cargo,mass:live.load.mass,step:live.load.step}));
  return live;
}
