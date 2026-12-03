import {chooseSecretSites} from './explorer-offroad-01.mjs';
export function buildExplorer({bounds,clear,net,at,box,cone,mat,occupy,stats}){
 const sites=chooseSecretSites({bounds,clear,near:net.nearest,height:at,wet:net.wet});const gold=mat('Explorer brass',[.81,.59,.22]),steel=mat('Explorer steel',[.63,.67,.65]),wood=mat('Explorer weathered timber',[.35,.24,.14]),red=mat('Explorer red',[.67,.17,.12]),dark=mat('Explorer black',[.13,.16,.17]),cream=mat('Explorer porcelain',[.92,.87,.68]),green=mat('Explorer moss',[.25,.40,.20]);
 for(const s of sites){const {x,z,kind}=s,y=at(x,z);const b=(dx,dy,dz,w,h,d,m,a=0)=>box(x+dx,y+dy,z+dz,w,h,d,m,a);
 // A recognizable miniature scene rather than a floating collectible icon.
 b(0,.08,0,2.1,.14,1.8,wood);for(const sign of [-1,1])b(sign*.83,.26,.72,.18,.4,.18,steel);
 if(kind==='chair'||kind==='bench'){b(0,.55,0,1.55,.15,.58,wood);b(0,.94,-.25,1.55,.68,.12,wood);for(const a of [-1,1])b(a*.58,.29,0,.13,.58,.48,steel)}
 else if(kind==='waffle'){b(0,.55,0,.85,1,.65,red);b(0,1.10,0,.65,.13,.55,dark);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)b(i*.11,1.19,j*.09,.08,.04,.07,gold)}
 else if(kind==='plan'){b(0,.72,0,1.3,.10,.8,wood);for(const a of [-1,1])b(a*.51,.35,0,.1,.7,.6,wood);b(0,.80,0,1.05,.035,.60,cream);for(let i=-2;i<=2;i++)b(i*.18,.825,0,.015,.012,.49,red)}
 else if(kind==='shelter'){b(0,1.0,-.6,2,1.9,.15,wood);for(const a of [-1,1])b(a*.93,.9,0,.14,1.8,1.2,wood);b(0,2.05,0,2.2,.15,1.5,green);b(0,.25,0,1.4,.25,.9,cream)}
 else if(kind==='grill'){for(const a of [-1,1])b(a*.38,.5,0,.08,1,.08,steel);b(0,1.05,0,.95,.37,.7,dark);b(0,1.29,0,.96,.1,.7,red);b(.48,1.04,0,.38,.1,.45,wood)}
 else if(kind==='cup'){b(0,.4,0,1.2,.65,1.2,wood);b(0,.97,0,.42,.48,.42,cream);b(.28,.98,0,.17,.25,.11,cream);b(0,1.22,0,.29,.02,.29,dark)}
 else if(kind==='golf'){for(let i=0;i<3;i++)cone(x+(i-1)*.27,y+.16,z,.13,.24,cream,10);b(.6,.78,.3,.055,1.5,.055,steel);b(.78,1.4,.3,.36,.24,.035,red)}
 else if(kind==='strap'){b(0,.48,0,1,.65,.6,steel);for(let i=0;i<5;i++)b(0,.84+i*.055,0,.7-i*.09,.05,.43-i*.055,gold);b(0,1.15,0,.26,.15,.26,dark)}
 else if(kind==='bin'){for(const a of [-1,1]){b(a*.5,.53,0,.74,.88,.74,a<0?green:blueFallback(red));b(a*.5,1.0,0,.8,.10,.8,steel)}}
 else if(kind==='flag'){for(const a of [-1,1])b(a*.8,1,0,.09,2,.09,wood);for(let i=0;i<5;i++)b((i-2)*.32,1.76-Math.abs(i-2)*-.04,0,.25,.19,.04,i%2?cream:red)}
 else if(kind==='hat'){b(0,.52,0,1.1,.75,.8,wood);b(0,1.03,0,.64,.08,.52,dark);b(0,1.15,0,.43,.22,.40,cream);b(0,1.05,.28,.48,.08,.25,gold)}
 occupy(x,z,kind==='shelter'?2.3:1.8,kind==='shelter'?1.8:1.6);
 }stats.explorerSecrets=sites.length;return sites
}
function blueFallback(m){return m}
