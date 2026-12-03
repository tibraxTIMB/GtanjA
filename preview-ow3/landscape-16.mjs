// Procedural material and landscape art; all geometry stays in the world tile batcher.
import {roadsideSites} from './fjord-gigafix-g1.mjs';
export function materialLift({pc,app,materials,stats}){
 const {road,wood,roof,redRoof,concrete,brick,rock,grass,forest,water,glass,fallWater}=materials;
 function texture(m,base,period,pattern,normal=false){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d'),im=ctx.createImageData(512,512);let seed=221;
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){seed=Math.imul(seed,1664525)+1013904223|0;const noise=((seed>>>0)/4294967296-.5),v=pattern(x,y,noise),i=(y*512+x)*4;for(let k=0;k<3;k++)im.data[i+k]=Math.max(0,Math.min(255,base[k]+v));im.data[i+3]=255}ctx.putImageData(im,0,0);
 const t=new pc.Texture(app.graphicsDevice,{width:512,height:512,format:pc.PIXELFORMAT_SRGBA8??pc.PIXELFORMAT_RGBA8,mipmaps:true,addressU:pc.ADDRESS_REPEAT,addressV:pc.ADDRESS_REPEAT,anisotropy:8});t.setSource(c);m.diffuseMap=t;m.diffuse.set(1,1,1);m.diffuseMapTiling.set(1/period,1/period);m.update();return t
 }
 texture(road,[57,60,62],4,(x,y,n)=>n*39+5*Math.sin(x*.22+y*.11)+3*Math.sin(x*.51-y*.37)+2*Math.cos(x*.09+y*.17));
 texture(wood,[124,86,50],2,(x,y,n)=>n*15+15*Math.sin(x*.24+3*Math.sin(y*.035))-(x%64<3?35:0));
 texture(roof,[49,54,58],2,(x,y,n)=>n*12-(y%32<3?19:0)-(x%64<2?10:0));
 texture(redRoof,[142,70,44],2,(x,y,n)=>n*16+9*Math.sin(x*Math.PI/16)-(y%32<3?33:0));
 texture(concrete,[149,151,145],3,(x,y,n)=>n*19+8*Math.sin(x*.036+y*.08)-(x%128<2?25:0));
 texture(brick,[133,72,51],2,(x,y,n)=>n*17+(y%32<3||(x+(Math.floor(y/32)%2)*32)%64<3?45:0));
 texture(rock,[113,117,115],5,(x,y,n)=>n*36+24*Math.sin(x*.051+y*.09)+16*Math.sin(x*.22-y*.07)-8*Math.pow(Math.abs(Math.sin(x*.048+y*.095)),14));
 texture(grass,[86,120,65],12,(x,y,n)=>n*27+9*Math.sin(x*.037+y*.025)+5*Math.cos(y*.19-x*.06)+4*Math.sin(x*.64+y*.7));
 texture(forest,[58,84,45],13,(x,y,n)=>n*31+8*Math.sin(x*.14+y*.08)+6*Math.cos(x*.037-y*.041));
 texture(water,[36,95,119],12,(x,y,n)=>n*4+9*Math.sin(x*Math.PI/32+y*Math.PI/16)+6*Math.cos(y*Math.PI/8-x*Math.PI/64));
 texture(fallWater,[170,216,224],1.5,(x,y,n)=>n*23+26*Math.sin(x*.32+Math.sin(y*.05)));
 // Tileable wave normal map: direct sunlight produces moving specular highlights, not a fake reflection capture.
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),im=ctx.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const u=x*Math.PI/64,v=y*Math.PI/64,dx=.26*Math.cos(4*u+2*v)+.16*Math.cos(7*u-v),dy=.22*Math.cos(4*u+2*v)-.18*Math.cos(7*u-v),l=Math.hypot(dx,dy,1),i=(y*128+x)*4;im.data[i]=128+127*dx/l;im.data[i+1]=128+127*dy/l;im.data[i+2]=128+127/l;im.data[i+3]=255}ctx.putImageData(im,0,0);const t=new pc.Texture(app.graphicsDevice,{width:128,height:128,format:pc.PIXELFORMAT_RGBA8,mipmaps:true,addressU:pc.ADDRESS_REPEAT,addressV:pc.ADDRESS_REPEAT});t.setSource(c);
 water.normalMap=t;if(water.normalMapTiling)water.normalMapTiling.set(.18,.18);if(water.specular)water.specular.set(.7,.8,.9);water.gloss=.82;water.bumpiness=.7;water.update();glass.gloss=.8;if(glass.specular)glass.specular.set(.65,.72,.78);glass.update();stats.materialsUpgraded=12;
 // Cheap sky/environment reflection: a generated cubemap, not a second scene render.
 // Texture upload supports six canvases in PlayCanvas. Mock tests intentionally skip this path.
 if(pc.TEXTURETYPE_DEFAULT!==undefined&&typeof water.cubeMap!=='undefined'){
 try{const faces=[];for(let f=0;f<6;f++){const face=document.createElement('canvas');face.width=face.height=64;const g=face.getContext('2d'),im=g.createImageData(64,64);
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){const u=(i+.5)/32-1,v=(j+.5)/32-1,dir=[[1,-v,-u],[-1,-v,u],[u,1,v],[u,-1,-v],[u,-v,1],[-u,-v,-1]][f],h=dir[1]/Math.hypot(...dir),t=Math.max(0,h),horizon=Math.exp(-Math.abs(h)*6),cloud=Math.max(0,Math.sin(dir[0]*8+dir[2]*5)*Math.cos(dir[2]*9-dir[1]*4)-.15)*t,idx=(j*64+i)*4;const rgb=h<0?[64+70*horizon,87+55*horizon,85+65*horizon]:[111+76*horizon-35*t+58*cloud,155+55*horizon-20*t+48*cloud,191+37*horizon+35*cloud];for(let k=0;k<3;k++)im.data[idx+k]=Math.max(0,Math.min(255,rgb[k]));im.data[idx+3]=255}g.putImageData(im,0,0);faces.push(face)}
 const env=new pc.Texture(app.graphicsDevice,{name:'Fjord sky reflection',width:64,height:64,cubemap:true,format:pc.PIXELFORMAT_RGBA8,mipmaps:true});env.setSource(faces);water.cubeMap=env;water.reflectivity=.33;water.update();glass.cubeMap=env;glass.reflectivity=.17;glass.update();stats.skyReflection=1;
 }catch(e){console.warn('Optional sky reflection unavailable',e.message);stats.skyReflection=0}
 }

}
export function landscapeLift({net,design,box,cone,add,mat,at,h,clear,occupy,stats,waterInfo,materials,buildings,rnd}){
 const {wood,rock,grass,forest,leaf,pine,concrete,metal,road,pave,white,foam,water,dark,green,red,cream}=materials;
 const hedge=mat('Clipped hedge',[.18,.34,.13]),birch=mat('Birch bark',[.69,.71,.64]),blossom=mat('Garden blossom',[.76,.36,.49]),gravel=mat('Garden gravel',[.65,.61,.51]),soil=mat('Garden soil',[.32,.23,.15]),steel=mat('Bridge structure',[.48,.51,.52]),asphalt=road;
 stats.retainingM=0;stats.gardens=0;stats.bridgeDetails=0;stats.tunnelDetails=0;stats.shoreDetails=0;stats.streetDetails=0;stats.extraTrees=0;
 function pad(x,z,w,d,m){const p=[x-w/2,at(x-w/2,z-d/2)+.095,z-d/2,x+w/2,at(x+w/2,z-d/2)+.095,z-d/2,x-w/2,at(x-w/2,z+d/2)+.095,z+d/2,x+w/2,at(x+w/2,z+d/2)+.095,z+d/2];add(m,p,[0,2,1,1,2,3])}
 // Gardens and small private arrival areas around detached houses.
 for(const b of buildings.filter(b=>b.kind==='house')){
 const x=b.x,z=b.z+b.d/2+3;if(!clear(x,z,2.4))continue;pad(x,z,4.5,4,gravel);for(const side of [-1,1]){const xx=x+side*2.7;if(clear(xx,z,.65)){box(xx,at(xx,z)+.48,z,.75,.96,3.6,hedge);occupy(xx,z,.75,3.6,'shrub')}}if(clear(x,z+2.8,.8)){box(x,at(x,z+2.8)+.22,z+2.8,1.5,.44,1.0,soil);for(let j=0;j<5;j++)cone(x-.6+j*.3,at(x,z+2.8)+.44,z+2.8,.23,.38,blossom,5)}stats.gardens++;
 }
 // Retaining edges only where the verge and surrounding ground differ substantially.
 for(const path of net.paths){const pts=path.points;if(path.type==='ring')continue;for(let i=5;i<pts.length-5;i+=3){const a=pts[i-1],b=pts[i+1],x=pts[i][0],z=pts[i][1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=dz/l,nz=-dx/l,y=h(x,z);
 if(path.type==='bridge'){if(waterInfo(x,z)<-1&&i%9===5){const H=Math.max(.4,y+.1);box(x,H/2-.5,z,3.5,H+1,3.1,steel,Math.atan2(dx,dz));box(x,y-.83,z,path.w+1.6,.55,3.6,concrete,Math.atan2(dx,dz));stats.bridgeDetails++}continue}
 if(path.type==='tunnel'){if(i%9===5){for(const side of [-1,1]){const xx=x+nx*side*(path.w/2+.36),zz=z+nz*side*(path.w/2+.36);box(xx,y+.8,zz,.12,.34,1.7,cream,Math.atan2(dx,dz));box(xx,y+.8,zz,.14,.13,1.45,red,Math.atan2(dx,dz));stats.tunnelDetails++}}continue}
 if(design.nearJunction(x,z))continue;
 for(const side of [-1,1]){const xx=x+nx*side*(path.w/2+1.7),zz=z+nz*side*(path.w/2+1.7),g=at(xx+nx*side*5,zz+nz*side*5);if(waterInfo(xx,zz)<2||Math.abs(y-g)<2.2||!clear(xx,zz,.45))continue;const wall=Math.min(3.2,Math.abs(g-y)),yy=at(xx,zz),len=Math.min(8,Math.hypot(b[0]-a[0],b[1]-a[1])*1.5);box(xx,yy+(g>y?wall/2:-wall/2),zz,.55,wall,len,rock,Math.atan2(dx,dz));stats.retainingM+=len}
 // Flush maintenance covers in town, not obstacles.
 if(path.w>=8&&x>70&&x<330&&z>-180&&z<140&&i%9===5){box(x+nx*1.6,y+.235,z+nz*1.6,.65,.025,.65,metal,Math.atan2(dx,dz));stats.streetDetails++}
 }}
 // Irregular shoreline rock groups and small deciduous groves.
 for(let i=0;i<260;i++){const x=-560+rnd()*1160,z=-260+rnd()*880,d=waterInfo(x,z);if(d<1||d>8||!clear(x,z,.9))continue;const y=at(x,z),r=.45+rnd()*1.25;cone(x,y-.16,z,r,.55+rnd()*.8,rock,5);stats.shoreDetails++}
 for(let i=0;i<100;i++){const x=-300+rnd()*620,z=-175+rnd()*300;if(!clear(x,z,2))continue;const y=at(x,z),H=3+rnd()*3;box(x,y+H*.43,z,.19,H*.86,.19,birch);cone(x,y+H*.38,z,1.6,H*.8,leaf,9);cone(x+.6,y+H*.6,z-.3,1.25,H*.55,green,9);occupy(x,z,.25,.25,'tree');stats.extraTrees++}
 // Landmark tunnel mouths: continuous arch voussoirs and wing walls, outside the running envelope.
 stats.portalDetails=0;stats.bridgeAbutments=0;
 for(const path of net.paths){
 if(path.type==='tunnel'){
 for(const j of [4,path.points.length-5]){const [x,z]=path.points[j],a=path.points[j-1],b=path.points[j+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,fx=dx/L,fz=dz/L,nx=fz,nz=-fx,y=path.elevations[j],R=path.w/2+.95;
 for(let k=0;k<16;k++){const a=k*Math.PI/16,b=(k+1)*Math.PI/16,p=[];for(const depth of [-.38,.38])for(const angle of [a,b])for(const r of [0,.65]){p.push(x+fx*depth+nx*(R+r)*Math.cos(angle),y+3.2+(4.45+r)*Math.sin(angle),z+fz*depth+nz*(R+r)*Math.cos(angle))}add(concrete,p,[0,1,2,1,3,2,4,6,5,5,6,7,0,4,1,1,4,5,2,3,6,3,7,6,0,2,4,2,6,4,1,5,3,3,5,7]);stats.portalDetails++}
 const outward=j===4?-1:1;
 for(const side of [-1,1]){for(let m=0;m<4;m++){const xx=x+fx*outward*(m*1.7)+nx*side*(R+1.4+m*.38),zz=z+fz*outward*(m*1.7)+nz*side*(R+1.4+m*.38);if(design.pavementDistance(xx,zz)<.9)continue;const ht=3.5-m*.55;box(xx,y+ht/2,zz,.7,ht,1.9,concrete,Math.atan2(fx,fz));stats.portalDetails++}}
 }}
 if(path.type==='bridge'){
 for(let j=1;j<path.points.length-1;j++){const [x,z]=path.points[j],p=path.points[j-1],q=path.points[j+1];if((waterInfo(...p)<0)===(waterInfo(x,z)<0))continue;const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz)||1,nx=dz/L,nz=-dx/L,y=path.elevations[j],base=at(x,z),H=Math.max(.8,y-base);
 box(x,y-H/2-.1,z,path.w+1.8,H,2.2,concrete,Math.atan2(dx,dz));for(const side of [-1,1])box(x+nx*side*(path.w/2+.95),y+.35,z+nz*side*(path.w/2+.95),.55,.9,2.2,concrete,Math.atan2(dx,dz));stats.bridgeAbutments++}
 }}
 const heather=mat('Hardanger heather',[.38,.26,.38]),meadow=mat('Roadside meadow',[.34,.43,.20]);stats.meadowClusters=0;
 for(const q of roadsideSites(net.paths,clear,waterInfo,design.nearJunction)){for(const j of [-1,0,1]){const x=q.x+j*.36*Math.cos(q.yaw),z=q.z-j*.36*Math.sin(q.yaw);cone(x,at(x,z)-.015,z,.23,.20+.08*Math.abs(j),q.kind==='heather'?heather:meadow,5)}stats.meadowClusters++}
 // Pool foam around existing cascade; layered bands animated by shared waterfall texture.
 for(let i=0;i<18;i++){const x=-165-i*.45,z=431+i*.66,y=Math.max(.03,at(x,z)+.04);if(waterInfo(x,z)<2)box(x,y,z,2+rnd()*2,.025,.25+rnd()*.35,foam)}
}
