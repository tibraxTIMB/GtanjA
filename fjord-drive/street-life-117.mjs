// Street-scale visual pass, using existing clearance, terrain and mesh batches.
import {facilities} from './city-sites-27.mjs';
export function streetLife({pc,app,net,box,add,mat,at,clear,occupy,stats,buildings,materials:M}){
 const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=512;const ctx=atlas.getContext('2d');
 const labels=['FJORDBYEN','BIR','SENTRUM','HAMNA','SAFEHOUSE','STROPSHOP','PIMPMYTRAILER','BENZEN','Vaffelstova','Hagesenteret','Rådhuset','Ombruk','Postterminalen','Camping','Verkstad','Gardane'];
 for(let i=0;i<labels.length;i++){const x=i%4*256,y=Math.floor(i/4)*128;ctx.fillStyle='#e8ece6';ctx.fillRect(x+2,y+2,252,124);ctx.fillStyle='#315267';ctx.fillRect(x+8,y+8,240,112);ctx.fillStyle='#fff';ctx.font='600 22px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(labels[i],x+128,y+53,224);ctx.font='12px system-ui';ctx.fillText('FJORDBYEN',x+128,y+90)}
 const tex=new pc.Texture(app.graphicsDevice,{width:1024,height:512,format:pc.PIXELFORMAT_RGBA8,mipmaps:true});tex.setSource(atlas);const signage=mat('Street identity atlas',[1,1,1]);signage.diffuseMap=tex;signage.update();
 const zinc=mat('Weathered zinc',[.46,.49,.49]),slate=mat('Window frame slate',[.16,.21,.23]),timber=mat('Weathered timber',[.39,.33,.26]);let facades=0,signs=0,street=0;
 // Small architectural details attached to existing axis-aligned buildings; no new lot footprints.
 for(const b of buildings.filter(b=>['house','shop','industrial'].includes(b.kind)).slice(0,65)){
 const {x,z,w,d,y,H}=b;if(w<5||d<5)continue;
 for(const side of [-1,1]){const xx=x+side*(w/2-.23);box(xx,y+H/2,z-d/2-.09,.075,H,.09,zinc);box(xx,y+.19,z-d/2-.17,.12,.38,.12,zinc)}
 box(x,y+.28,z-d/2-.045,w-.12,.22,.10,slate);
 if(b.kind==='industrial'){for(const a of [-.3,.3])box(x+a*w,y+H*.46,z-d/2-.09,.10,H*.76,.14,zinc)}
 else {for(const a of [-.29,.29]){box(x+a*w,y+1.05,z-d/2-.12,Math.min(1.45,w*.22),.10,.24,timber);box(x+a*w,y+1.12,z-d/2-.095,.08,.75,.10,slate)}}
 facades++}
 // Place orientation signs at clear roadside pockets beside actual destinations.
 const ids=[['home',4],['fuel',7],['cafe',8],['garden',9],['hall',10],['reuse',11],['post',12],['camp',13],['repair',14]];
 const positions=[];
 for(const [id,index] of ids){const f=facilities.find(v=>v.id===id);if(!f)continue;let q=null;
 for(const side of [-1,1])for(const offset of [12,20,28,36,44])for(const depth of [8,13,19,-8,-13]){if(q)break;const x=f.ax+f.fz*side*offset-f.fx*depth,z=f.az-f.fx*side*offset-f.fz*depth;if(clear(x,z,1.7))q={x,z}}
 if(!q)continue;const {x,z}=q,y=at(x,z),yaw=Math.atan2(f.fx,f.fz),dx=Math.cos(yaw)*.95,dz=-Math.sin(yaw)*.95;
 for(const s of [-1,1])box(x+s*dx*.72,y+.88,z+s*dz*.72,.085,1.76,.085,zinc);
 const u=(index%4)/4,v=Math.floor(index/4)/4;
 for(const side of [-1,1]){const ox=side*f.fx*.035,oz=side*f.fz*.035;add(signage,[x-dx+ox,y+1.05,z-dz+oz,x+dx+ox,y+1.05,z+dz+oz,x+dx+ox,y+1.95,z+dz+oz,x-dx+ox,y+1.95,z-dz+oz],side===1?[0,1,2,0,2,3]:[0,2,1,0,3,2],[u+.002,v+.246,u+.248,v+.246,u+.248,v+.004,u+.002,v+.004])}
 occupy(x,z,Math.abs(dx)*2+.15,Math.abs(dz)*2+.15);positions.push({id,x,z});signs++;
 }
 // A few small, credible street objects, placed only on tested free plots.
 for(const [cx,cz] of [[155,-70],[325,-95],[-310,80],[155,95],[-120,-165],[-570,115]]){
 for(const [ox,oz] of [[8,8],[-8,8],[8,-8],[-8,-8],[16,8],[-16,8]]){const x=cx+ox,z=cz+oz;if(!clear(x,z,1.3))continue;const y=at(x,z);box(x,y+.43,z,.55,.86,.55,M.green);box(x,y+.91,z,.63,.10,.63,zinc);box(x,y+.82,z-.285,.31,.16,.025,M.dark);box(x+.67,y+.50,z,.10,1,.10,zinc);box(x+.67,y+1.02,z,.19,.08,.19,zinc);occupy(x,z,1.5,.75);street++;break}}
 // Distinct shop canopies and small meeting pockets; avoid any change to road/lot geometry.
 let shopfronts=0,pockets=0;const awning=[mat('Canopy red canvas',[.42,.13,.11]),mat('Canopy green canvas',[.19,.36,.27]),mat('Canopy slate canvas',[.20,.29,.38])];
 for(const b of buildings.filter(b=>b.kind==='shop').slice(0,16)){const {x,z,w,d,y,H}=b;if(w<5||H<2.9)continue;const width=Math.min(3.8,w*.55);box(x,y+2.65,z-d/2-.19,width,.14,.30,awning[shopfronts%3]);box(x,y+2.49,z-d/2-.34,width,.18,.045,awning[shopfronts%3]);for(const s of [-1,1])box(x+s*(width/2-.12),y+2.50,z-d/2-.17,.06,.27,.30,zinc);shopfronts++}
 for(const f of facilities.filter(f=>['cafe','hall','camp','garden'].includes(f.id))){let spot=null;for(const side of [-1,1])for(const offset of [18,24,31,39])for(const depth of [9,15,22]){if(spot)break;const x=f.ax+f.fz*side*offset-f.fx*depth,z=f.az-f.fx*side*offset-f.fz*depth;if(clear(x,z,2.4))spot={x,z}}if(!spot)continue;const {x,z}=spot,y=at(x,z);for(const dx of [-.65,.65]){box(x+dx,y+.25,z,.12,.50,.52,zinc);box(x+dx,y+.73,z-.24,.08,.58,.08,zinc)}for(const dz of [-.16,0,.16])box(x,y+.51,z+dz,1.75,.085,.13,timber);for(const dy of [.72,.88])box(x,y+dy,z-.24,1.75,.11,.08,timber);box(x+1.15,y+.42,z,.45,.84,.45,M.green);occupy(x,z,2.8,.8);pockets++}
 stats.streetIdentity={facades,signs,street,positions,shopfronts,pockets};
}
