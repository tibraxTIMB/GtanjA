import assert from 'node:assert/strict';
for(const side of ['fjord-drive','preview-ow3']){
 const {tick,ready,recordReverseTravel}=await import('../'+side+'/activities-31.mjs');
 const target={x:0,z:0}, world={height:()=>0,isRoad:()=>true,surface:()=> 'asphalt',obstacles:[]};
 const {Lightning}=await import('../'+side+'/drive-21.mjs');
 function trial(batch, physics){
  const p=new Lightning();p.reset(0,7.1,0);p.speed=-1.5;p.gear=-1;
  const job={def:{},i:0,steps:[{kind:'reverse',target}],time:0,reverse:0,hits:0,cool:0};
  const frame=[],i={gear:-1,gas:.1,brake:0,steer:0};
  for(let k=0;k<94;k++){
   const before=p.distance;p.step(1/60,i,world);
   if(physics)recordReverseTravel(job,p,p.distance-before);
   if(k%batch===batch-1)tick(job,p,batch/60,false,physics);
   frame.push(p.distance);
  }
  p.speed=0;
  return {reverse:job.reverse,distance:p.distance,ready:ready(job,p)};
 }
 const old60=trial(1,false),old5=trial(12,false);
 assert(old60.reverse>old5.reverse,'Visual-frame timing should show the original undercount');
 const a=trial(1,true),b=trial(12,true);
 assert.equal(a.reverse,a.distance);
 assert.equal(b.reverse,b.distance);
 assert.equal(a.reverse,b.reverse);
 assert.equal(a.ready,b.ready);
 assert(a.ready,'Same real maneuver must qualify at both frame rates');
 const j={i:0,steps:[{kind:'reverse',target}],reverse:0};
 for(const [p,d] of [[{gear:1,tx:0,tz:0},2],[{gear:-1,tx:0,tz:30},2],[{gear:-1,tx:0,tz:0},0],[{gear:-1,tx:0,tz:0},Infinity]])recordReverseTravel(j,p,d);
 assert.equal(j.reverse,0);
 console.log('Reverse meter',side,{old60:old60.reverse,old5:old5.reverse,actual:a.distance,ready:a.ready});
}
