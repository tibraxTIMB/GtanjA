// Decorative compact 18-hole par-three course, in game metres.
// Routing stays outside playing surfaces; no playable golf mode.
export const golfBounds={minX:635,maxX:815,minZ:195,maxZ:695};
export const golfReserved=(x,z,r=0)=>x>=golfBounds.minX-r&&x<=golfBounds.maxX+r&&z>=golfBounds.minZ-r&&z<=golfBounds.maxZ+r;
export const golfHoles=Object.freeze(Array.from({length:18},(_,i)=>{
 const c=Math.floor(i/6),row=c%2?5-i%6:i%6,x=655+c*63,z=209+row*79,dir=c%2?-1:1,bend=((i*7)%5-2)*4;
 const tee=[x-bend*.35,z+(dir>0?5:70)],green=[x+bend*.55,z+(dir>0?65:10)];
 return Object.freeze({number:i+1,par:3,tee,green,bend,length:Math.round(Math.hypot(green[0]-tee[0],green[1]-tee[1]))})
}));
const lerp=(a,b,t)=>a+(b-a)*t;
export function buildGolf({pc,root,at,add,box,cone,mat,occupy,stats,materials}){
 const fair=mat('Golf fairway meadow',[.30,.54,.20]),stripe=mat('Golf fairway mowing meadow',[.34,.59,.23]),rough=mat('Golf rough meadow',[.24,.43,.19]),putt=mat('Golf green meadow',[.43,.66,.24]),sand=mat('Golf bunker paving',[.81,.74,.54]),path=mat('Golf path gravel',[.56,.52,.43]),white=materials.white,wood=materials.wood,flag=mat('Golf flag red',[.86,.17,.12]),dark=materials.dark;
 const center=(h,t)=>[lerp(h.tee[0],h.green[0],t)+h.bend*Math.sin(Math.PI*t),lerp(h.tee[1],h.green[1],t)];
 function patch(x,z,rx,rz,m,off=.13){const n=24,rings=4,p=[x,at(x,z)+off,z],ix=[];for(let j=1;j<=rings;j++)for(let i=0;i<n;i++){const a=i*2*Math.PI/n,X=x+rx*j/rings*Math.cos(a),Z=z+rz*j/rings*Math.sin(a);p.push(X,at(X,Z)+off,Z)}for(let i=0;i<n;i++){ix.push(0,1+(i+1)%n,1+i);for(let j=1;j<rings;j++){const a=1+(j-1)*n+i,b=1+(j-1)*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}}add(m,p,ix)}
 function ribbon(h,m,width,offset=.09){const n=20,p=[],ix=[];for(let i=0;i<=n;i++){const t=i/n,[x,z]=center(h,t),w=width*(.70+.30*Math.sin(Math.PI*t));for(const side of [-1,0,1]){const X=x+side*w/2;p.push(X,at(X,z)+offset,z)}if(i){const a=(i-1)*3,b=i*3;for(let j=0;j<2;j++)ix.push(a+j,b+j,a+j+1,a+j+1,b+j,b+j+1)}}// reverse winding for holes played in the other direction
 if(h.green[1]<h.tee[1])for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];add(m,p,ix)}
 const groups=[];const skin=mat('Golfers skin',[.73,.53,.38]),pants=mat('Golfers trousers',[.16,.21,.25]),shirts=[[.85,.87,.80],[.24,.44,.67],[.74,.26,.21],[.86,.65,.23]].map((c,i)=>mat('Golf shirt '+i,c));
 function part(e,name,pos,scale,m,type='box'){const q=new pc.Entity(name);e.addChild(q);q.addComponent('render',{type});q.render.material=m;q.render.castShadows=false;q.setLocalPosition(...pos);q.setLocalScale(...scale);return q}
 for(const h of golfHoles){const [tx,tz]=h.tee,[gx,gz]=h.green;
  ribbon(h,rough,38,.08);ribbon(h,fair,22,.10);ribbon(h,stripe,10,.115);
  patch(tx,tz,5.8,4.2,putt);patch(gx,gz,9,10,putt,.16);
  for(const sign of [-1,1]){patch(gx+sign*11,gz+(h.number%3-1)*5,4.8,6,sand,.15);box(tx+sign*3,at(tx+sign*3,tz)+.2,tz,.32,.32,.32,white)}
  box(gx,at(gx,gz)+1.05,gz,.055,2.1,.055,white);box(gx+.24,at(gx,gz)+1.88,gz,.48,.32,.045,flag);
  box(tx-8,at(tx-8,tz)+.65,tz,.12,1.3,.12,wood);box(tx-8,at(tx-8,tz)+1.3,tz,.75,.45,.10,white);
  // Mown links to the next tee, protected from road traffic.
  const next=golfHoles[h.number];if(next){const a=h.green,b=next.tee,L=Math.hypot(b[0]-a[0],b[1]-a[1]),p=[],ix=[],dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,n=Math.max(2,Math.ceil(L/3));for(let i=0;i<=n;i++){const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n);for(const k of [-.8,.8])p.push(x+dz*k,at(x+dz*k,z-dx*k)+.12,z-dx*k);if(i){const j=2*i;ix.push(j-2,j,j-1,j-1,j,j+1)}}add(path,p,ix)}
  if(h.number%2===1){const group=[];for(let j=0;j<2;j++){const e=new pc.Entity('Golfar '+h.number+'-'+j);root.addChild(e);const shirt=shirts[(h.number+j)%shirts.length];part(e,'Polo',[0,1.14,0],[.37,.55,.27],shirt);part(e,'Head',[0,1.58,0],[.23,.25,.23],skin,'sphere');part(e,'Cap',[0,1.72,.035],[.28,.11,.32],white);const legs=[-1,1].map(k=>part(e,'Leg',[k*.105,.44,0],[.14,.80,.15],pants));const arm=part(e,'Club arm',[.26,1.04,0],[.12,.51,.13],shirt);part(e,'Golf club',[.28,.63,.30],[.035,.72,.035],dark);part(e,'Bag',[-.32,.5,-.08],[.24,.9,.28],wood);group.push({e,legs,arm,j})}groups.push({h,group})}
 }
 let clock=0;function step(dt,player){clock+=Math.min(.1,Math.max(0,dt));for(const {h,group} of groups){const near=Math.hypot(player.x-h.tee[0],player.z-h.tee[1])<250,t=(clock*.012+h.number*.127)%1;for(const g of group){g.e.enabled=near;if(!near)continue;const progress=Math.min(.96,t),[x,z]=center(h,progress),walking=t>.12&&t<.8;g.e.setPosition(x+g.j*1.8,at(x+g.j*1.8,z)+.15,z);g.e.setEulerAngles(0,h.green[1]>h.tee[1]?0:180,0);g.legs.forEach((l,i)=>l.setLocalEulerAngles(walking?Math.sin(clock*7+i*Math.PI)*24:0,0,0));g.arm.setLocalEulerAngles(!walking?Math.sin(clock*3+g.j)*50:0,0,0)}}}
 stats.golfHoles=golfHoles.length;stats.golfers=groups.reduce((n,g)=>n+g.group.length,0);stats.golfBunkers=36;return {step};
}
