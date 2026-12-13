import assert from 'node:assert/strict';

const portrait={width:393,height:852};
const landscape={width:852,height:393};
const read=page=>page.evaluate(()=>window.lightningDiagnostics());
const point=async(page,selector)=>page.locator(selector).evaluate(e=>{
  const r=e.getBoundingClientRect();
  for(const y of [.20,.35,.50,.65,.80])for(const x of [.55,.35,.65,.25,.75]){
    const p={x:r.x+r.width*x,y:r.y+r.height*y};
    if(p.x>0&&p.y>0&&p.x<innerWidth&&p.y<innerHeight&&e.contains(document.elementFromPoint(p.x,p.y)))return p;
  }
  return null;
});
export async function testMobileRotation(page){
  const cdp=await page.context().newCDPSession(page);
  const resize=async size=>{
    const sideways=size.width>size.height;
    // Rotate device metrics, not the outer browser window. The game may be fullscreen.
    await cdp.send('Emulation.setDeviceMetricsOverride',{
      ...size,screenWidth:size.width,screenHeight:size.height,mobile:true,deviceScaleFactor:1,
      screenOrientation:{type:sideways?'landscapePrimary':'portraitPrimary',angle:sideways?90:0}
    });
    console.log('MOBILE DEVICE METRICS',JSON.stringify(size));
    await page.waitForFunction(({width,height})=>innerWidth===width&&innerHeight===height,size);
  };
  assert(await point(page,'#titleContinue'),'Portrait start button must be on screen and tappable');
  await page.locator('#titleContinue').tap();
  await page.locator('#titleScreen').waitFor({state:'hidden'});
  await page.waitForFunction(()=>window.lightningDiagnostics().homeState.coupled);
  const initial=await read(page);
  const map=page.locator('#cityMap');
  await page.locator('#mapOpen').tap();
  await map.waitFor({state:'visible'});
  await resize(landscape);
  assert(await map.isVisible(),'Map must remain open during rotation');
  assert(await point(page,'#mapClose'),'Landscape map must have a tappable return button');
  await page.locator('#mapClose').tap();
  await map.waitFor({state:'hidden'});
  const afterMap=await read(page);
  assert(afterMap.homeState.coupled&&!afterMap.journey.paused);
  assert(Math.hypot(afterMap.position.x-initial.position.x,afterMap.position.z-initial.position.z)<.15,'Changing size in the map must not move the vehicle');

  const idle=()=>page.waitForFunction(()=>{
    const d=window.lightningDiagnostics();
    return d.activePointers.length===0&&d.controls.gas===0;
  },null,{timeout:12000});
  async function gasStart(){
    const p=await point(page,'#gas');
    assert(p,'Gas pedal must have a clear touch surface');
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...p,id:1}]});
  }
  try{
    await gasStart();
    await page.waitForFunction(start=>window.lightningDiagnostics().position.distance>=start+.8,initial.position.distance,{timeout:24000});
    await resize(portrait);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
    await idle();
    const stoppedInput=await read(page);
    assert(stoppedInput.homeState.coupled&&stoppedInput.journey.world==='city'&&!stoppedInput.journey.paused);
    await resize(landscape);
    await gasStart();
    await page.waitForFunction(start=>window.lightningDiagnostics().position.distance>=start+.8,stoppedInput.position.distance,{timeout:24000});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await idle();
    const end=await read(page);
    assert(end.homeState.coupled);
    console.log('MOBILE ROTATION PASSED',JSON.stringify({portrait,landscape,throttleAfterCancel:stoppedInput.controls.gas,driven:end.position.distance-initial.position.distance,coupled:end.homeState.coupled}));
  }finally{await cdp.detach();}
}
