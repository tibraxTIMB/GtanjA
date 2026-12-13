import * as E from './load-engine-19.mjs';
let pairs=0,orientations=0,accepted=0,rejected=0,approved=0,unapproved=0,baseImpossible=0,checks=0,triples=0;
const ck=(v,m)=>{if(!v)throw Error(m);checks++};
const clone=s=>({...s,gate:{...s.gate},items:s.items.map(o=>({...o}))});
for(const base of E.catalog){
 const poses=[];
 for(const side of [false,true])for(const rot of [0,90]){
  const s=E.makeGame();E.addItem(s,base.id);const o=s.items[0];if(side)E.lay(s,o.id);const [w,l]=E.dims(o,rot);
  if(l>2){for(const k of ['left','right','lower','remove'])E.gateAction(s,k)}
  if(E.place(s,o.id,0,l>2?l/2:Math.max(l/2,1),rot))poses.push(s);
 }
 for(const top of E.catalog){
  pairs++;if(!poses.length){baseImpossible++;continue}
  let any=false,secured=false;
  for(const p of poses)for(const side of [false,true])for(const rot of [0,90]){
   const s=clone(p),a=s.items[0];E.addItem(s,top.id);const o=s.items[1];if(side)E.lay(s,o.id);const before=JSON.stringify(s.items);
   orientations++;const ok=E.place(s,o.id,0,a.z,rot);
   if(!ok){rejected++;ck(JSON.stringify(s.items)===before,'rejected placement mutated cargo '+base.id+'/'+top.id);continue}
   accepted++;any=true;ck(o.y>0&&E.parentsOf(o).includes(a.id),'missing support');ck(Math.abs(o.y-E.effectiveHeight(a))<1e-7,'floating');ck(E.stackInfo(s,a).above<=E.capacity(a)+1e-7,'overload');ck(!E.remove(s,a.id),'removed bearing object');
   if(!secured){for(const q of [a,o]){E.secure(s,q.id);E.longitudinal(s,q.id)}if(E.enclosureClosed(s))E.toggleNet(s);if(E.rearOverhang(s)>1)E.markLoad(s);if(!E.issues(s).length){ck(!!E.finish(s),'approval mismatch');secured=true}}
  }
  if(any)approved++;if(secured)unapproved++; // renamed in result: geometrically possible / auto-secured.
 }
}
for(let i=0;i<1000;i++){const s=E.makeGame(),ids=['planks','woodoffcuts','movingbox','leaves','bricksmall'];for(let j=0;j<3;j++){E.addItem(s,ids[(i+j*3)%ids.length]);const o=s.items.at(-1);if(E.place(s,o.id,0,1)){const parents=E.parentsOf(o);ck(parents.every(id=>s.items.some(q=>q.id===id&&q.loaded)),'invalid chain');triples++}}}
console.log(JSON.stringify({pairs,orientations,accepted,rejected,baseImpossible,possiblePairs:approved,autoSecuredPairs:unapproved,threeItemPlacements:triples,checks}));
