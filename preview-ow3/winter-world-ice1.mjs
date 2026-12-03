// Fictional winter recreation areas; same world coordinates and save format.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export const winterSites=[
 {id:'byisen',label:'Byisen · Hockey og isrunde',x:238,z:-112,hx:43,hz:29,edge:['town','south'],entry:[155,-112],via:[[182,-112],[195,-112]],rise:0},
 {id:'frosttoppen',label:'Frosttoppen · Fjellis',x:270,z:647,hx:46,hz:31,edge:['high','ridge'],entry:[300,540],via:[[300,568],[297,589],[280,610],[270,616]],rise:4}
];
const rect=(s,x,z)=>Math.max(Math.abs(x-s.x)-s.hx,Math.abs(z-s.z)-s.hz);
function segment(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return {d:Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),t}}
export function createWinter(net){
 const areas=winterSites.map(s=>{const path=net.paths.find(p=>p.a===s.edge[0]&&p.b===s.edge[1]);if(!path)throw Error('Winter connection missing '+s.id);const entry=path.points.reduce((a,b)=>Math.hypot(b[0]-s.entry[0],b[1]-s.entry[1])<Math.hypot(a[0]-s.entry[0],a[1]-s.entry[1])?b:a);const points=[entry,...s.via],y=net.height(...entry),lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));return {...s,points,lengths,y:y+s.rise,startY:y}});
 function access(s,x,z){let best={d:Infinity,f:0};for(let i=1;i<s.points.length;i++){const q=segment(x,z,s.points[i-1],s.points[i]);if(q.d<best.d)best={d:q.d,f:(s.lengths[i-1]+q.t*(s.lengths[i]-s.lengths[i-1]))/s.lengths.at(-1)}}return best}
 function reserved(x,z,r=0){return areas.some(s=>rect(s,x,z)<r+7||access(s,x,z).d<r+5)}
 function grade(x,z,y){for(const s of areas){const e=rect(s,x,z),a=access(s,x,z),blend=1-smooth(e/18);if(e<18)y+=(s.y-y)*blend;if(a.d<12&&e>0){const f=(1-smooth((a.d-3.8)/8))*smooth(a.f*9);y+=(s.startY+s.rise*smooth(a.f)-y)*f}}return y}
 function surface(x,z){for(const s of areas){const e=rect(s,x,z),a=access(s,x,z);if(e<=0){if(s.id==='byisen'){const u=Math.abs(x-s.x),v=Math.abs(z-s.z);return u<=30&&v<=15||u>=32||v>=17?'ice':'packed_snow'}return Math.abs(x-s.x)>40||Math.abs(z-s.z)>26?'packed_snow':'ice'}if(e<3)return 'packed_snow';if(a.d<=3.8&&a.f>.11)return a.f>.60?'ice':'packed_snow'}return null}
 const paths=areas.map(s=>({a:s.edge[0],b:s.id,type:'winter',w:7.6,points:s.points})),segments=paths.flatMap(p=>p.points.slice(1).map((b,i)=>({a:p.points[i],b,w:p.w,type:'winter'})));
 const destinations=areas.map(s=>({x:s.points.at(-1)[0],z:s.points.at(-1)[1],label:s.label,winter:true,landmark:true}));
 return {areas,reserved,grade,surface,paths,segments,destinations};
}
export function iceMotion({speed,curvature,steer,slip,handbrake,surface,dt}){
 const ice=surface==='ice',v=Math.abs(speed),sign=Math.sign(speed),turn=steer||0;
 const yawRate=speed*curvature*(ice?.68:.85)+(ice&&handbrake?turn*v*.055:0);
 const target=clamp(-yawRate*v*(ice?.25:.12)-(handbrake?turn*v*(ice?.46:.20)*sign:0),-v*.72,v*.72);
 const response=1-Math.exp(-dt*(ice?1.6:3.5));return {yawRate,slip:slip+(target-slip)*response};
}
export function buildWinter({winter,add,box,mat,at,occupy,stats}){
 const ice=mat('Winter ice',[.55,.76,.86],.93),snow=mat('Winter snow',[.89,.93,.96],.25),line=mat('Winter hockey red',[.65,.12,.16]),blue=mat('Winter hockey blue',[.13,.36,.66]),board=mat('Winter boards',[.91,.94,.96]),dark=mat('Winter steel',[.20,.27,.32]),wood=mat('Winter timber',[.38,.22,.13]),roof=mat('Winter roof',[.19,.25,.30]),light=mat('Winter lamp',[.88,.95,1],.5);
 ice.specular?.set(.75,.83,.9);ice.update();light.emissive?.set(.35,.46,.56);light.update();
 function tile(x,z,w,d,m,off=.12){const p=[x,at(x,z)+off,z,x+w,at(x+w,z)+off,z,x,at(x,z+d)+off,z+d,x+w,at(x+w,z+d)+off,z+d];add(m,p,[0,2,1,1,2,3])}
 function prop(x,z,w,h,d,m,off=0,solid=true){box(x,at(x,z)+h/2+off,z,w,h,d,m);if(solid)occupy(x,z,w,d)}
 function stripe(x,z,w,d,m){tile(x-w/2,z-d/2,w,d,m,.15)}
 let tiles=0;
 for(const s of winter.areas){
  const xs=[s.x-s.hx-3,...s.points.map(p=>p[0])],zs=[s.z-s.hz-3,...s.points.map(p=>p[1])];
  const minX=Math.floor((Math.min(...xs)-5)/2)*2,maxX=s.x+s.hx+5,minZ=Math.floor((Math.min(...zs)-5)/2)*2,maxZ=s.z+s.hz+5;
  for(let x=minX;x<maxX;x+=2)for(let z=minZ;z<maxZ;z+=2){const type=winter.surface(x+1,z+1);if(!type)continue;tile(x,z,2,2,type==='ice'?ice:snow);tiles++}
  if(s.id==='byisen'){
   for(const z of [s.z-15.5,s.z+15.5]){prop(s.x,z,61,.95,.22,board);prop(s.x,z,61,.10,.28,blue,.95,false)}
   for(const x of [s.x-30.5,s.x+30.5])for(const z of [s.z-11.5,s.z+11.5]){prop(x,z,.22,.95,8,board);prop(x,z,.28,.1,8,blue,.95,false)}
   stripe(s.x,s.z,.22,30,line);for(const dx of [-10,10])stripe(s.x+dx,s.z,.26,30,blue);
   for(const dx of [-20,20])for(const dz of [-7,7])for(let j=0;j<32;j++){const a=j*Math.PI/16;stripe(s.x+dx+3.2*Math.cos(a),s.z+dz+3.2*Math.sin(a),.23,.23,line)}
   for(const dx of [-25,25]){for(const dz of [-1.5,1.5])prop(s.x+dx,s.z+dz,.09,1.25,.09,line,0,false);prop(s.x+dx,s.z,.09,.09,3,line,1.25,false);prop(s.x+dx+Math.sign(dx)*.8,s.z,.10,.85,3,board)}
   for(const dx of [-36,36])for(const dz of [-23,23]){prop(s.x+dx,s.z+dz,.22,7,.22,dark);prop(s.x+dx,s.z+dz,1.6,.25,.65,light,7,false)}
   prop(s.x+12,s.z+32,14,2.8,4,wood);prop(s.x+12,s.z+32,15,.28,4.8,roof,2.8,false);
  }else{
   for(const dz of [-27,27])for(let dx=-39;dx<=39;dx+=13){if(dz===-27&&Math.abs(dx)<1)continue;prop(s.x+dx,s.z+dz,.18,.9,.18,wood);prop(s.x+dx,s.z+dz,.25,.18,.25,line,.9,false)}
   for(const dx of [-39,39])for(let dz=-18;dz<=18;dz+=12){prop(s.x+dx,s.z+dz,.18,.9,.18,wood);prop(s.x+dx,s.z+dz,.25,.18,.25,line,.9,false)}
   // Hidden, non-colliding props outside the winter area. Entrance gap stays clear.
   prop(218,647,.52,.32,.42,wood,0,false);prop(218,647,.18,.18,.18,line,.32,false);prop(240,685,.45,.55,.4,dark,0,false);prop(240,685,.34,.34,.3,wood,.55,false);
   // Timber shelter and viewing bench, off the drift area.
   prop(s.x+15,s.z+35,9,2.5,4.5,wood);prop(s.x+15,s.z+35,10,.3,5.2,roof,2.5,false);prop(s.x-12,s.z+34,3,.45,.65,wood);
   for(let j=0;j<7;j++){const x=s.x-30+j*10,z=s.z-24+2*Math.sin(j);stripe(x,z,1.1,.18,blue)}
  }
 }
 stats.winter={sites:winter.areas.map(s=>({id:s.id,x:s.x,z:s.z,altitude:s.y})),tiles,access:winter.paths.length};
}
