import {hitchStatus} from './hitch-guide-72.mjs';
// Pure campaign rules shared by the UI and regression tests.
import {facilities,onLot} from './city-sites-27.mjs';
export const home=facilities.find(f=>f.id==='home');
export const homeStart={x:home.x,z:home.z+10,yaw:0};
export const onHome=(x,z)=>onLot(home,x,z,-2.3);
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const freshHome=()=>({coupled:false,wire:false,plug:false,jack:false});
export const roadReady=h=>!!(h.coupled&&h.wire&&h.plug&&h.jack);
 // Explicit Explorer shortcut; never an Academy result or an automatic manoeuvre on the road.
 export function quickCoupling(p,h,busy=false){
  if(busy||roadReady(h)||!p||!Number.isFinite(p.x+p.z+p.tx+p.tz+p.tyaw+p.speed)||Math.abs(p.speed)>=.055||!onHome(p.x,p.z)||!onHome(p.tx,p.tz))return null;
  const yaw=p.tyaw,x=p.tx+4.8*Math.sin(yaw),z=p.tz+4.8*Math.cos(yaw);
  for(const [cx,cz,w,l] of [[x,z,1.08,2.09],[p.tx,p.tz,1.15,1.52]])for(const a of [-1,1])for(const d of [-1,1])if(!onHome(cx+a*w*Math.cos(yaw)+d*l*Math.sin(yaw),cz-a*w*Math.sin(yaw)+d*l*Math.cos(yaw)))return null;
  const pose={x,z,yaw,tx:p.tx,tz:p.tz,tyaw:yaw,speed:0,articulation:0};
  if(!hitchStatus(pose).ready)return null;
  return {pose,home:{coupled:true,wire:true,plug:true,jack:true}};
 }
export function hitchGap(p){return Math.hypot(p.x-2.2*Math.sin(p.yaw)-p.tx-2.6*Math.sin(p.tyaw),p.z-2.2*Math.cos(p.yaw)-p.tz-2.6*Math.cos(p.tyaw))}
export function hitchAction(h,p,busy=false){
 if(busy||Math.abs(p.speed)>.15||!onHome(p.x,p.z)||!onHome(p.tx,p.tz))return 'stop';
 if(!h.coupled){if(!hitchStatus(p).ready)return 'align';h.coupled=true;return 'coupled'}
 if(!h.wire){h.wire=true;return 'wire'}
 if(!h.plug){h.plug=true;return 'plug'}
 if(!h.jack){h.jack=true;return 'ready'}
 Object.assign(h,freshHome());return 'parked'
}
export const products=[
 {id:'strap-orange',shop:'strap',label:'Rally Orange · stroppesett',cost:80},
 {id:'strap-blue',shop:'strap',label:'Fjord Blue · stroppesett',cost:120},
 {id:'strap-black',shop:'strap',label:'Black Mamba · stroppesett',cost:180},
 {id:'paint-red',shop:'pimp',label:'Rallyraud lakk',cost:120},
 {id:'paint-blue',shop:'pimp',label:'Fjordblå lakk',cost:120},
 {id:'paint-stock',shop:'pimp',label:'Original Tanja-dekor',cost:0},
 {id:'mattress',shop:'pimp',label:'Campingmadrass',cost:90},
 {id:'poles',shop:'pimp',label:'Teltstenger',cost:120},
 {id:'canvas',shop:'pimp',label:'Teltduk',cost:140}
];
export function freshGarage(){return {owned:[],paint:'paint-stock',strap:null,camping:false,elkMet:false,elkFriend:false,elkSign:false}}
export function buy(g,id,xp,shop){const item=products.find(p=>p.id===id&&p.shop===shop);if(!item)return {ok:false,xp};const owned=g.owned.includes(id)||id==='paint-stock',price=owned?0:item.cost;if(xp<price)return {ok:false,xp};if(!owned)g.owned.push(id);if(id.startsWith('paint-'))g.paint=id;if(id.startsWith('strap-'))g.strap=id;return {ok:true,xp:xp-price}}
export const campingReady=g=>['mattress','poles','canvas'].every(k=>g.owned.includes(k));
export const phase=m=>m<360||m>=1380?'home':m<540?'work':m<900?'work':m<1080?'leisure':m<1260?'leisure':'home';
export const population=200;
export const characterRoster=[["berit","BIR-Berit","homes","birJ","factory"],["per","Pratesjuke Per","homes","factory","town"],["vigdis","Vaffel-Vigdis","civicSouth","town","north"],["rolf","Regulerings-Rolf","homes","quay","town"],["kvist","Kvist-Kari","hill","factory","park"],["camilla","Camping-Camilla","south","shore","north"],["tor","Traktor-Tor","hill","westBank","park"],["sladre","Sladre-Sissel","south","town","quay"],["bjarte","Betrevitar-Bjarte","homes","works","town"],["mayor","Ordførar-Odd","civicSouth","quay","town"],["knut","Kontor-Knut","homes","quay","town"],["frode","Fiskar-Frode","south","harbour","town"],["svein","Sykkel-Svein","homes","north","town"],["post","Post-Petra","west","yard","factory"],["fool","Noldusen Nils","homes","factory","town"],["professor","Professor Pål","civicSouth","town","north"],["gunnar","Gunnar Gaupen","west","yard","factory"],["tommy","Tommy Tysse","homes","yardEast","town"],["trine","Trine Tredal","civicSouth","works","town"]].map(([id,name,home,work,leisure])=>({id,name,home,work,leisure,driver:['gunnar','tommy','trine'].includes(id)}));
export const characterIds=new Set(characterRoster.map(n=>n.id));
export const backgroundPopulation=population-characterRoster.length;
export const residentDefs=characterRoster.filter(n=>!n.driver&&n.id!=='berit').map(n=>[n.id,n.home,n.work,n.leisure]);
// Walking-only links around the roundabout, outside the driving lane.
export function walkingPaths(paths){const out=paths.filter(p=>!['private','bridge','tunnel','bir','ring'].includes(p.type));const ring=[['rE',0],['rN',Math.PI/2],['rW',Math.PI],['rS',Math.PI*1.5],['rE',Math.PI*2]];for(let i=0;i<4;i++){const [a,A]=ring[i],[b,B]=ring[i+1];out.push({a,b,w:0,type:'walk',points:Array.from({length:9},(_,j)=>[24*Math.cos(A+(B-A)*j/8),24*Math.sin(A+(B-A)*j/8)])})}return out}
export function pathRoute(paths,start,end){if(start===end)return [];const q=[start],seen=new Set(q),prev=new Map();for(let i=0;i<q.length;i++){const a=q[i];if(a===end)break;for(const p of paths){if(['private','bridge','tunnel','bir','ring'].includes(p.type))continue;const b=p.a===a?p.b:p.b===a?p.a:null;if(!b||seen.has(b))continue;seen.add(b);prev.set(b,{a,p});q.push(b)}}if(!seen.has(end))return null;const chain=[];for(let b=end;b!==start;){const {a,p}=prev.get(b);chain.unshift({p,reverse:p.b===a,to:b});b=a}return chain}
