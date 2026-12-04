// Point-to-point trailer races: real lane geometry, ordered checkpoints, no cargo.
export const raceRoutes=[
 {id:'race:fjord',title:'Fjordsprint',origin:'Hamna',finish:'Kaia',nodes:['south','harbour','eastSouth','eastNorth','shore','quay']},
 {id:'race:harbour',title:'Industrisprinten',origin:'Industriparken',finish:'Høgdevegen',nodes:['factory','yard','yardEast','lakeSouth','north','cross','high']},
 {id:'race:tredal',title:'Tredal Grand Prix',origin:'Høgda',finish:'Gardane',nodes:['high','ridge','upper','lakeNorth','farm']}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function projectRace(route,p){
 let best={d:0,error:Infinity};
 for(let i=1;i<route.pts.length;i++){const a=route.pts[i-1],b=route.pts[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.001)continue;
 const t=clamp(((p.x-a[0])*dx+(p.z-a[1])*dz)/(len*len),0,1),x=a[0]+dx*t,z=a[1]+dz*t,error=Math.hypot(x-p.x,z-p.z);
 if(error<best.error)best={d:route.lengths[i-1]+t*len,error}}
 return best;
}
export function makeCourse(def,route,origin,point){
 const startD=projectRace(route,origin).d,endD=route.lengths.at(-1)-35;
 if(endD-startD<200||startD<40)throw Error('Invalid sprint geometry: '+def.id);
 const checkpoints=[];const count=Math.ceil((endD-startD)/125);
 for(let i=1;i<=count;i++){const d=startD+(endD-startD)*i/count,q=point(route,d);checkpoints.push({x:q[0],z:q[1],raceD:d,label:i===count?def.finish:'Kontrollpunkt '+i})}
 return {route,startD,endD,checkpoints,distance:endD-startD};
}
export function raceRanking(course,player,rivals,playerFinished=null){
 const p=projectRace(course.route,player),entries=[{id:'player',name:'Tanja',d:p.d,finished:playerFinished},...rivals.map(r=>({id:r.id,name:r.name,d:r.d,finished:r.finished??null}))];
 return entries.sort((a,b)=>a.finished!=null&&b.finished!=null?a.finished-b.finished:a.finished!=null?-1:b.finished!=null?1:b.d-a.d);
}
export function raceScore(seconds,hits){return Math.max(0,seconds)+Math.max(0,hits)*5}
