import assert from 'node:assert/strict';
import {setupPad} from './load-pad-browser.mjs';

// Phone/Map acceptance needs a real selector path and drive, not click/focus fixtures.
export async function testPhoneMapPad(page){
  const pad=await setupPad(page,'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)');
  const show=id=>page.locator(id).waitFor({state:'visible'});
  const hide=id=>page.locator(id).waitFor({state:'hidden'});
  const diagnostics=()=>page.evaluate(()=>window.lightningDiagnostics());
  const speed=()=>page.waitForFunction(()=>Math.abs(window.lightningDiagnostics().position.speed)<.055);
  await pad.pulse(0); // Cross
  await hide('#titleScreen');
  const start=await diagnostics();
  assert(start.journey.world==='city'&&start.homeState.coupled);
  await page.waitForFunction(()=>document.getElementById('padStatus').textContent.includes('PLAYSTATION'));
  if(process.env.GTANJA_TV_LAYOUT==='1'){
    const hint=await page.locator('#padStatus').evaluate(e=>{
      const s=getComputedStyle(e),r=e.getBoundingClientRect();
      return {font:parseFloat(s.fontSize),background:s.backgroundColor,text:s.color,x:r.x,y:r.y,w:r.width,h:r.height,
        separatesCentre:r.right<innerWidth*.45,bottomSafe:innerHeight-r.bottom};
    });
    assert(hint.font>=16&&hint.font<=23&&hint.background!=='rgba(0, 0, 0, 0)'&&hint.x>=24&&hint.bottomSafe>=20&&hint.separatesCentre,JSON.stringify(hint));
    console.log('TV PAD HINT',JSON.stringify(hint));
  }
  await pad.pulse(2); // Square -> TanjaPhone
  await show('#tanjaPhone');
  await pad.focusViaPad(page,'#tanjaPhone',{css:'[data-phone=map]'});
  await hide('#tanjaPhone');
  await show('#cityMap');
  const select=page.locator('#mapDestination');
  await pad.focusViaPad(page,'#cityMap',{css:'#mapDestination'},false,false);
  const before=await select.evaluate(e=>({chosen:e.selectedIndex,all:[...e.options].map(o=>o.textContent.trim())}));
  const bir=before.all.indexOf('BIR');
  assert(bir>0,JSON.stringify(before.all));
  for(let i=before.chosen;i!==bir;){
    const next=i+(i<bir?1:-1);
    await pad.sampleTap(i<bir?15:14);
    const got=await select.evaluate(e=>e.selectedIndex);
    assert.equal(got,next,JSON.stringify({from:before.all[i],expected:before.all[next],actual:before.all[got]}));
    i=got;
  }
  console.log('PHONE MAP selected BIR via one sampled D-pad step at a time',JSON.stringify({from:before.chosen,to:bir}));
  assert.equal(await select.evaluate(e=>e.options[e.selectedIndex].textContent.trim()),'BIR');
  await page.waitForFunction(()=>window.lightningDiagnostics().navigation.goal==='BIR');
  const route=(await diagnostics()).navigation.route;
  assert(route&&route.points.length>=2&&route.distance>100,JSON.stringify(route));
  await pad.focusViaPad(page,'#cityMap',{css:'#navGo'});
  await hide('#cityMap');

  try{
    await pad.setButton(7,.8); // R2
    await page.waitForFunction(from=>window.lightningDiagnostics().position.distance-from>=1&&window.lightningDiagnostics().position.speed>.5,start.position.distance,{timeout:20000});
    await pad.pulse(2);
    assert(await page.locator('#tanjaPhone').isHidden(),'Phone may not cover driving');
    assert((await diagnostics()).position.speed>.055,'The guard must have been tested while moving');
    await pad.setButton(7,0);
    await pad.setButton(5,1); // R1 handbrake
    await speed();
  }finally{
    await pad.setButton(7,0);
    await pad.setButton(5,0);
  }
  await pad.pulse(2);
  await show('#tanjaPhone');
  await pad.pulse(1); // Circle
  await hide('#tanjaPhone');
  const end=await diagnostics();
  assert(end.navigation.goal==='BIR'&&end.homeState.coupled&&!end.journey.paused&&end.position.distance-start.position.distance>=1);
  console.log('PHONE MAP PAD PASSED',JSON.stringify({family:'DualSense (simulated)',goal:end.navigation.goal,routeMeters:route.distance,driven:end.position.distance-start.position.distance,coupled:end.homeState.coupled}));
}
