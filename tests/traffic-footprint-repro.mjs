import assert from 'node:assert/strict';
for(const dir of ['fjord-drive','preview-ow3']){
 const {Lightning}=await import('../'+dir+'/drive-21.mjs');
 const h=3.5/Math.sqrt(2),obb=[Math.PI/4,1.1,2.4];
 const test=(obstacle,x)=>{
  const p=new Lightning();p.reset(x,-5.2,0);
  const world={height:()=>0,isRoad:()=>true,surface:()=> 'asphalt',obstacles:obstacle?[obstacle]:[]};
  let impact=0;
  for(let i=0;i<240&&p.z< -2.7;i++){
   p.step(1/60,{gear:1,gas:.45,steer:0,coupled:false},world);
   impact=Math.max(impact,p.impact);
  }
  return {x:p.x,z:p.z,impact};
 };
 const box={x:0,z:0,hx:h,hz:h};
 const empty=test(null,2.8),staticBox=test(box,2.8),angled=test({...box,obb},2.8),colliding=test({...box,obb},.2);
 console.log(dir,{empty,staticBox,angled,colliding});
 assert(empty.z>=-2.7);
 assert(staticBox.z<-4);
 assert(angled.z>=-2.7&&angled.impact===0,'A player touches only the empty AABB corner of angled traffic');
 assert(colliding.z<-2.7,'True contact remains blocking');
}
