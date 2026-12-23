// Load Master helper. All placements, fittings, safety and approval pass
// through the same game engine as a manually packed trailer.
import * as E from './load-engine-22.mjs';
import {validateProfile} from './load-dynamics-17.mjs';

const clone=s=>typeof structuredClone==='function'?structuredClone(s):JSON.parse(JSON.stringify(s));
const grid=(n,x0,z0,dx,dz)=>Array.from({length:n},(_,i)=>[x0+(i%3)*dx,z0+Math.floor(i%12/3)*dz]);
// Layouts for shaped puzzles, stacked cargo and the two campaign manifests.
const layouts={
 hagebonanza:grid(24,-.5,.25,.5,.5),
 perfekt750:grid(6,-.5,.47,.5,.94),
 tanjatetris:[[-.3,.6],[.45,.6],[-.45,1.6],[.3,1.6],[-.3,.6],[.45,.6],[.3,1.6]],
 kulekunst:[[-.25,.38],[.25,.38],[-.25,1.13],[.25,1.13]],
 kaoskontoret:grid(6,-.5,.325,.5,.65),
 langlastduell:[[-.25,1.5],[.25,2]],
 ombruk:grid(3,-.5,.325,.5,.65),
 garden:[[-.3,.55],[.3,1.25],[-.3,1.25],[.3,.55]],
 overload:[[-.48,.90],[0,.90],[.48,.90]],
 cold:[[-.21,.875,0,'end'],[.33,.5],[.33,.94]],
 bike:[[-.32,.87],[.3,.54],[.36,1.135]],
 branchday:[[-.26,.825],[.275,.46],[.275,1.085]],
 christmas:[[-.22,.925],[.38,.45],[.38,1.05]],
 longload:[[-.1,2],[.1,2],[-.5,.3],[.5,.3]],
 ladderrun:[[0,1.75],[-.55,.275],[.5,.3]]
};
function prepare(s,long){
 if(s.net)E.toggleNet(s);
 if(long){
  if(s.extensions.rear.mounted)return false;
  for(const k of ['left','right'])if(s.gate[k])E.gateAction(s,k);
  if(s.gate.position==='closed')E.gateAction(s,'lower');
  if(s.gate.position==='open')E.gateAction(s,'remove');
  return s.gate.position==='removed'
 }
 if(s.gate.position==='removed')E.gateAction(s,'mount');
 if(s.gate.position==='open')E.gateAction(s,'raise');
 for(const k of ['left','right'])if(!s.gate[k])E.gateAction(s,k);
 if(s.mission.requireExtension||E.extensionInfo(s).count)for(const [k,p] of Object.entries(s.extensions)){
  if(!p.mounted)E.extensionAction(s,k,'mount');
  for(const lock of ['a','b'])if(!p[lock])E.extensionAction(s,k,lock)
 }
 return E.enclosureClosed(s)
}
function validated(game){
 if(E.issues(game).length)return false;
 const preview=clone(game);
 return !!E.finish(preview)&&validateProfile(E.drivingProfile(preview))
}
function secure(s){
 const cargo=s.items.filter(o=>o.loaded);
 if(!cargo.length)return false;
 if(E.groupRoutes(s).length)E.toggleGroup(s);
 for(const o of cargo){
  if(o.secured)E.secure(s,o.id);
  if(o.long)E.longitudinal(s,o.id)
 }
 if(E.markingTargets(s).length&&!s.marked)E.markLoad(s);
 if(s.mission.requireNet||cargo.some(o=>o.secure==='net'||['tree','branches','leaves','bag'].includes(o.kind)))E.toggleNet(s);
 if(E.groupReport(s).net)return validated(s);
 if(E.toggleGroup(s)){
  if(E.groupReport(s).ok)return validated(s);
  E.toggleGroup(s)
 }
 for(const [i,o] of cargo.entries()){
  if(s.mission.id==='longload'||s.mission.id==='ladderrun'){
   // Distribute direct straps among the four anchors. Each hook has a
   // shared capacity across the load, checked in E.issues().
   if(s.mission.id==='ladderrun'&&i===1){E.longitudinal(s,o.id);continue}
   if(s.mission.id==='ladderrun'&&i===0)E.secure(s,o.id);
   else {const end=o.longCargo?'1':'0';E.setRig(s,o.id,'cross','L'+end,'R'+end)}
   const side=o.x<=0?'L':'R';
   E.setRig(s,o.id,'direct',side+'0',side+'1')
  }else if(s.mission.id==='garden'){
   if(i===0||i===3)E.longitudinal(s,o.id);else E.secure(s,o.id)
  }else{
   E.secure(s,o.id);
   if(!E.restraint(s,o).ok)E.longitudinal(s,o.id)
  }
 }
 return validated(s)
}
// Group consecutive items into snug rows, align the centre of mass
// with the centreline and leave a little positive load on the hitch.
function* rows(items){
 if(items.length>10)return;
 const {w,l}=E.spec;
 for(const sideways of [false,true]){
  const a=items.map((o,i)=>({i,kg:o.kg,w:o.w,l:o.l,rot:0}));
  if(sideways)for(const o of a)[o.w,o.l,o.rot]=[o.l,o.w,90];
  a.sort((u,v)=>v.l-u.l);
  for(const order of [a,[...a].reverse()]){
   const lines=[];
   for(const o of order){
    let r=lines.find(row=>row.width+o.w<=w+1e-7);
    if(!r)lines.push(r={width:0,length:0,items:[]});
    r.width+=o.w;r.length=Math.max(r.length,o.l);r.items.push(o)
   }
   const depth=lines.reduce((sum,r)=>sum+r.length,0);
   if(depth>l+1e-7||lines.some(r=>r.width>w+1e-7))continue;
   let start=0,total=0,moment=0;
   const plan=[];
   for(const r of lines){
    let x=0,kg=0,bias=0;
    for(const o of r.items){
     plan[o.i]=[x+o.w/2,start+o.l/2,o.rot];
     bias+=o.kg*(x+o.w/2);x+=o.w;kg+=o.kg;moment+=o.kg*(start+o.l/2)
    }
    const left=Math.min(w/2-x,Math.max(-w/2,-bias/kg));
    for(const o of r.items)plan[o.i][0]+=left;
    start+=r.length;total+=kg
   }
   const shift=Math.max(0,Math.min(l-depth,.91-moment/total));
   for(const row of plan)row[1]+=shift;
   yield plan
  }
 }
}
function fill(source,plan,keep){
 const s=keep?clone(source):E.makeGame(source.mission.id,source.playMode);
 if(!keep){
  if(source.mission.free){
   s.items=source.items.map(o=>({ ...o,loaded:false,secured:false,long:false,y:0,x:0,z:0,rot:0,support:null,supports:[],supportShares:[],compression:0,settledCompression:0 }));
   s.serial=source.serial
  }else E.start(s);
  s.elapsed=source.elapsed;s.attempts=source.attempts
 }
 const long=s.items.some(o=>o.longCargo&&o.l>E.spec.l);
 if(!prepare(s,long))return null;
 for(const [i,o] of s.items.entries()){
  if(o.loaded||!plan[i])continue;
  const [x,z,rot=0,pose='upright']=plan[i];
  if(!E.setPose(s,o.id,pose)||!E.place(s,o.id,x,z,rot))return null
 }
 if(!secure(s))return null;
 return s
}

export function autoLoad(input){
 const fail=message=>({ok:false,game:null,rearranged:false,message});
 if(!input||input.done||input.expired)return fail('Runden er avslutta.');
 if(!input.items?.length)return fail('Vel last frå biblioteket først.');
 const source=clone(input);
 if(!E.active(source)&&!E.start(source))return fail('Start ei ny økt.');
 const done=game=>{
  const rearranged=source.items.some((o,i)=>{
   if(!o.loaded)return false;
   const q=game.items[i];
   return !q.loaded||o.x!==q.x||o.z!==q.z||o.y!==q.y||o.rot!==q.rot||(o.pose??'upright')!==(q.pose??'upright')
  });
  const message=game.items.some(o=>!o.loaded)?'Tanja er sikra. Resten må venta til neste tur.':rearranged?'Lasta er fordelt på nytt og sikra.':'Alt er lasta og sikra.';
  game.message=message;
  return {ok:true,game,rearranged,message}
 };
 const partial=source.items.some(o=>o.loaded);
 if(partial&&(!source.mission.free||source.items.every(o=>o.loaded))&&validated(source))return done(source);
 const preset=layouts[source.mission.id];
 for(const keep of partial?[true,false]:[false]){
  for(const plan of preset?[preset]:rows(source.mission.free?source.items:source.mission.items)){
   const game=fill(source,plan,keep);
   if(game)return done(game)
  }
 }
 return fail('Fann inga trygg fordeling. Prøv å flytta eller snu lasta.')
}
