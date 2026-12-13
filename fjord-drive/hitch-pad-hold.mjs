// Precision on a tap; bounded, time-based motion on a sustained press.
export function hitchPadHold({stage,mode,adjust,translate,turn,rate}){
 let held=null,waitNeutral=false;
 function reset(){held=null;waitNeutral=false}
 function cancel(){held=null;waitNeutral=true}
 function step({direction,nav},now){
  if(!direction){reset();return}
  if(waitNeutral||!Number.isFinite(now))return;
  const action=mode(),phase=stage();
  if(held?.direction!==direction){
   held={direction,action,phase,since:now,at:now};
   if(nav)adjust(nav);
   return;
  }
  // A held direction must never fall through into a new operation.
  if(held.phase!==phase||held.action!==action)return;
  const aligning=action==='align'&&typeof translate==='function';
  if(!aligning&&action!=='crank'&&action!=='clamp'){if(nav)adjust(nav);return}
  const elapsed=(now-held.since)/1000,dt=Math.min(.25,Math.max(0,(now-held.at)/1000));
  held.at=now;
  if(elapsed<.45||dt===0)return;
  if(aligning){translate(direction,28*dt);return}
  const sign=direction==='left'||direction==='down'?-1:1;
  turn(sign*rate(action,elapsed)*dt);
 }
 return {step,reset,cancel};
}
