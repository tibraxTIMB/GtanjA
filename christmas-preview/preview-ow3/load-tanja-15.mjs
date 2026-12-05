// 1205SXLUB750 (311017), dimensioned reference: 2000 x 1500 x 600 mm bed,
// 2990 x 1590 x 1090 mm overall; optional 48mm jockey wheel, 13-pole plug.
// Original procedural likeness. Coupler reference Knott K7.5, not certified CAD.
// Origin at ball centre horizontally; trailer extends along negative Z.
export function buildXL(pc,root,mat,part,node,beam,device){
 const e=node(root,'Tanja LOAD MASTER game specification',[0,0,0]),zinc=mat([.70,.73,.75],true),edge=mat([.54,.58,.60],true),black=mat([.035,.04,.045]),wood=mat([.25,.19,.13]),green=mat([.10,.70,.22]),red=mat([.78,.08,.035]);
 const B=(n,p,s,m=zinc)=>part(e,n,'box',p,s,m);
 B('Phenolic bed',[0,.545,-1.94],[1.50,.035,2],wood);B('Chassis',[0,.46,-1.94],[1.55,.10,2.04],edge);
 for(const side of [-1,1]){const x=side*.762;B('Steel side',[x,.8625,-1.94],[.025,.60,2]);for(const y of [.69,.86,1.04])B('Pressed profile',[x+side*.017,y,-1.94],[.025,.035,2]);B('Black Brenderup stripe',[x+side*.033,.76,-1.94],[.006,.055,2],black);for(const z of [-2.94,-.94])B('Corner upright',[x,.8625,z],[.045,.60,.045]);for(let i=0;i<4;i++)part(e,'Cover button','sphere',[x+side*.035,1.14,-1.13-i*.50],[.025,.025,.025],black);const tyre=part(e,'145/80R13 tyre','cylinder',[side*.88,.28,-1.94],[.562,.15,.562],black);tyre.setLocalEulerAngles(0,0,90);const hub=part(e,'Steel rim','cylinder',[side*.96,.28,-1.94],[.33,.022,.33],zinc);hub.setLocalEulerAngles(0,0,90);B('Mudguard crown',[side*.87,.592,-1.94],[.18,.065,.64],black);for(const z of [-2.23,-1.65])B('Mudguard skirt',[side*.87,.48,z],[.18,.20,.08],black);beam(e,[side*.64,.43,-.98],[0,.43,-.12],.052,zinc)}
 const z=-.9275;B('Front panel',[0,.8625,z],[1.50,.60,.025]);for(const y of [.67,.82,.98])B('Pressed profile',[0,y,z+.018],[1.50,.035,.025]);B('Black band',[0,.74,z+.033],[1.50,.055,.006],black);
 const gate=node(e,'Removable tailgate',[0,.5625,-2.9525]);const G=(name,p,size,m=zinc)=>part(gate,name,'box',p,size,m);
 G('Tailgate sheet',[0,.30,0],[1.50,.60,.025]);for(const y of [.1075,.2575,.4175])G('Pressed stiffener',[0,y,-.018],[1.50,.035,.025]);G('Black band',[0,.1775,-.033],[1.50,.055,.006],black);G('Top lip',[0,.597,0],[1.50,.018,.045],edge);
 const locks={};for(const [id,side] of [['left',-1],['right',1]]){const p=node(e,'Tailgate latch '+id,[side*.758,1.04,-2.965]);part(p,'Latch bracket','box',[0,0,0],[.038,.078,.030],edge);const l=node(p,'Latch lever',[0,0,-.022]);part(l,'Steel latch lever','box',[0,.035,0],[.024,.11,.018],zinc);part(l,'Hook','box',[-side*.027,.075,0],[.075,.019,.018],edge);locks[id]=l;
 const hinge=part(e,'Fixed hinge barrel','cylinder',[side*.55,.565,-2.968],[.036,.095,.036],edge);hinge.setLocalEulerAngles(0,0,90);const pin=part(gate,'Removable hinge pin','cylinder',[side*.55,0,0],[.024,.122,.024],zinc);pin.setLocalEulerAngles(0,0,90)}
 let gateState={position:'closed',left:true,right:true},gateAngle=0,gateP=[0,.5625,-2.9525];
 function setGate(s){gateState={...s}}
 function animateGate(dt){const dest=gateState.position==='removed'?[-1.8,.02,-3.65]:[0,.5625,-2.9525],angle=gateState.position==='closed'?0:gateState.position==='open'?-90:90,k=1-Math.exp(-Math.min(.1,Math.max(0,dt))*12);gateAngle+=(angle-gateAngle)*k;gateP=gateP.map((v,i)=>v+(dest[i]-v)*k);gate.setLocalPosition(...gateP);gate.setLocalEulerAngles(gateAngle,0,0);for(const id of ['left','right'])locks[id].setLocalEulerAngles(gateState[id]?0:-90,0,0)}

 const lampHousing=mat([.035,.04,.045]),redOff=mat([.29,.025,.025]),amberOff=mat([.34,.15,.025]),tailOn=mat([.38,.018,.012]),brakeOn=mat([1,.09,.055]),blinkOn=mat([1,.48,.025]);
 for(const [m,rgb,power] of [[tailOn,[.38,.018,.012],.32],[brakeOn,[1,.045,.025],3.5],[blinkOn,[1,.37,.01],2.6]]){m.useLighting=false;m.emissive.set(...rgb);m.emissiveIntensity=power;m.update()}
 const lamps={};for(const side of [-1,1]){const cx=side*.65;B('Rear light housing',[cx,.435,-2.995],[.216,.126,.055],lampHousing);const tail=B('Red tail and brake lens',[cx-side*.040,.435,-3.027],[.118,.096,.014],redOff),blink=B('Amber indicator lens',[cx+side*.067,.435,-3.027],[.074,.096,.014],amberOff);const ribs=[];for(let i=0;i<5;i++)ribs.push(B('Lens rib',[cx-side*.04,.397+i*.019,-3.036],[.110,.002,.002],redOff));const pool=node(e,'Rear red light spill',[cx,.43,-3.10]);pool.addComponent('light',{type:'omni',color:new pc.Color(1,.035,.015),intensity:0,range:1.15,castShadows:false});lamps[side===1?'left':'right']={tail,blink,ribs,pool}}
 let lastLights='';function setLights(v){const sig=[v.left,v.right,v.tailL,v.tailR,v.brake].join(',');if(sig===lastLights)return;lastLights=sig;for(const [id,l] of Object.entries(lamps)){const tail=id==='left'?v.tailL:v.tailR;const redMat=v.brake?brakeOn:tail?tailOn:redOff;l.tail.render.material=redMat;for(const rib of l.ribs)rib.render.material=redMat;l.pool.light.intensity=v.brake?1.15:tail?.055:0;l.blink.render.material=v[id]?blinkOn:amberOff}}

 // Detailed stamped channel, hollow rounded cup, pivot jaw and release lever.
 const bright=mat([.78,.80,.82],true),shadowSteel=mat([.36,.40,.43],true);
 function cyl(parent,n,p,s,m,axis='y'){const q=part(parent,n,'cylinder',p,s,m);if(axis==='x')q.setLocalEulerAngles(0,0,90);if(axis==='z')q.setLocalEulerAngles(90,0,0);return q}
 function hex(parent,n,p,r,axis='x'){const q=node(parent,n,p);for(let i=0;i<6;i++){const a=i*Math.PI/3,b=(i+1)*Math.PI/3;beam(q,[Math.cos(a)*r,0,Math.sin(a)*r],[Math.cos(b)*r,0,Math.sin(b)*r],r*.65,bright)}cyl(q,'Bolt core',[0,0,0],[r*1.6,.008,r*1.6],bright);if(axis==='x')q.setLocalEulerAngles(0,0,90);return q}
 B('50 mm square draw tube',[0,.43,-.18],[.05,.05,.27]);
 // Smooth pressed shell with open underside, photo-derived proportions.
 const sections=[[-.226,.031,.026],[-.216,.037,.034],[-.185,.038,.036],[-.12,.038,.037],[-.075,.039,.040],[-.040,.040,.041],[-.015,.041,.041],[.010,.038,.038],[.027,.031,.030],[.039,.018,.019],[.043,.004,.006]],positions=[],indices=[],N=32;
 for(const [z,w,h] of sections)for(let i=0;i<=N;i++){const a=Math.PI*i/N;positions.push(-Math.cos(a)*w,.409+Math.sin(a)*(h+.010),z)}
 for(let j=0;j<sections.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;indices.push(a,a+1,b,a+1,b+1,b)}
 const mesh=new pc.Mesh(device);mesh.setPositions(positions);mesh.setNormals(pc.calculateNormals(positions,indices));mesh.setIndices(indices);mesh.update();const skin=node(e,'Continuous pressed steel coupling shell',[0,0,0]),shellMat=mat([.70,.73,.75],true);shellMat.cull=pc.CULLFACE_NONE;shellMat.update();skin.addComponent('render',{meshInstances:[new pc.MeshInstance(mesh,shellMat)]});
 for(const side of [-1,1]){for(let j=1;j<sections.length;j++){const [a,aw]=sections[j-1],[b,bw]=sections[j];beam(e,[side*aw,.409,a],[side*bw,.409,b],.005,bright)}for(const z of [-.18,-.09]){cyl(e,'Washer',[side*.041,.433,z],[.024,.004,.024],edge,'x');hex(e,'M12 bolt head',[side*.048,.433,z],.012)}}
 const jaw=node(e,'Spring locking jaw',[0,.432,-.029]);for(let i=0;i<10;i++){const a=(i/9-.5)*1.9,b=((i+1)/9-.5)*1.9;beam(jaw,[Math.sin(a)*.027,-.012,Math.cos(a)*.027],[Math.sin(b)*.027,-.012,Math.cos(b)*.027],.009,shadowSteel)}
 const lever=node(e,'Curved stamped release handle',[0,.465,-.055]);cyl(e,'Lever pivot pin',[0,.465,-.055],[.014,.082,.014],edge,'x');
 const handlePath=[[0,.012,0],[0,.036,-.012],[0,.065,-.036],[0,.084,-.066],[0,.087,-.096],[0,.083,-.124],[0,.077,-.148]];
 for(let i=1;i<handlePath.length;i++){const a=handlePath[i-1],b=handlePath[i],d=b.map((v,k)=>v-a[k]),q=part(lever,'Rounded stamped handle section','box',a.map((v,k)=>(v+b[k])/2),[.034,.017,Math.hypot(...d)+.006],zinc);q.setLocalEulerAngles(-Math.atan2(d[1],d[2])*180/Math.PI,0,0);part(lever,'Rounded edge','sphere',b,[.034,.018,.025],zinc)}
 part(lever,'Release trigger','box',[0,.054,-.089],[.018,.014,.023],shadowSteel);
 const indicator=B('Lock indicator',[.041,.478,-.067],[.007,.018,.033],red);for(const z of [-.084,-.05])B('Indicator frame',[.042,.478,z],[.009,.022,.005],shadowSteel);
 B('Jockey cross bracket',[0,.426,-.52],[.42,.055,.055]);const jack=node(e,'48 mm jockey wheel',[.10,.43,-.51]);
 // Split collar and moving ear, with visible threaded screw, not an on/off lever.
 for(let i=0;i<22;i++){const a=.28+i*(Math.PI*2-.56)/22,b=.28+(i+1)*(Math.PI*2-.56)/22;beam(jack,[Math.cos(a)*.031,-.016,Math.sin(a)*.031],[Math.cos(b)*.031,-.016,Math.sin(b)*.031],.013,edge);beam(jack,[Math.cos(a)*.031,.016,Math.sin(a)*.031],[Math.cos(b)*.031,.016,Math.sin(b)*.031],.013,zinc)}
 part(jack,'Fixed clamp ear','box',[.04,0,-.014],[.027,.041,.016],zinc);const movingEar=part(jack,'Moving clamp ear','box',[.04,0,.014],[.027,.041,.016],zinc);
 const clampLever=node(jack,'Threaded clamp screw',[.042,0,0]);cyl(clampLever,'Screw spindle',[0,0,0],[.009,.071,.009],bright,'z');for(let i=0;i<14;i++)cyl(clampLever,'Thread crest',[0,0,-.026+i*.0038],[.011,.0015,.011],edge,'z');beam(clampLever,[0,0,.039],[.067,0,.039],.012,zinc);part(clampLever,'Black grip','box',[.067,0,.039],[.025,.052,.024],black);
 const tube=node(jack,'Sliding tube',[0,0,0]);part(tube,'Outer tube','cylinder',[0,.08,0],[.048,.42,.048],zinc);const inner=node(tube,'Telescopic inner tube',[0,0,0]);part(inner,'Inner tube','cylinder',[0,-.16,0],[.038,.30,.038],edge);for(const x of [-.033,.033])part(inner,'Wheel fork','box',[x,-.29,.026],[.012,.16,.05],zinc);const wheel=part(inner,'200 x 50 wheel','cylinder',[0,-.33,.026],[.20,.05,.20],black);wheel.setLocalEulerAngles(0,0,90);const hub=part(inner,'Wheel hub','cylinder',[0,-.33,.026],[.11,.064,.11],edge);hub.setLocalEulerAngles(0,0,90);
 const crank=node(tube,'Crank',[0,.30,0]);beam(crank,[0,0,0],[.11,0,0],.014,zinc);part(crank,'Crank knob','cylinder',[.11,.039,0],[.035,.075,.035],black);
 function update(s){const pitch=-Math.asin(Math.max(-.15,Math.min(.15,(s.h-430)/1940))),c=Math.cos(pitch),sn=Math.sin(pitch);e.setLocalEulerAngles(pitch*180/Math.PI,0,0);e.setLocalPosition(s.x/1000,s.h/1000-.43*c,s.z/1000-.43*sn);lever.setLocalEulerAngles(s.handle*52,0,0);indicator.render.material=s.latched&&s.handle<.94?green:red;crank.setLocalEulerAngles(0,s.crank,0);jaw.setLocalEulerAngles(s.latched&&s.handle<.94?0:-35,0,0);movingEar.setLocalPosition(.04,0,.014+(1-s.clamp)*.008);clampLever.setLocalPosition(.042,0,(1-s.clamp)*.014);clampLever.setLocalEulerAngles(0,0,-(s.clampTurns??0)*360);tube.setLocalPosition(0,s.wheel*.21,0);inner.setLocalPosition(0,-(s.h-430)/1000*(1-.51/1.94)+s.retract*.064,0)}
// Removable galvanized mesh side extensions, installed on the four existing upper rails.
 const kit={},lockGreen=mat([.14,.65,.30]),lockRed=mat([.82,.14,.08]);
 for(const key of ['left','right','front','rear']){
  const side=key==='left'?-1:key==='right'?1:0,z=key==='front'?-.9275:key==='rear'?-2.9525:-1.94,span=side?2:1.50;
  const p=node(e,'Removable mesh extension '+key,[side*.762,1.1625,z]);if(side)p.setLocalEulerAngles(0,90,0);
  const Q=(n,xyz,size,m=zinc)=>part(p,n,'box',xyz,size,m);
  for(const y of [.015,.385])Q('Galvanized horizontal rail',[0,y,0],[span,.035,.035],edge);
  for(const x of [-span/2+.022,span/2-.022])Q('Vertical corner tube',[x,.20,0],[.04,.40,.04],edge);
  const cols=Math.ceil(span/.10);for(let i=1;i<cols;i++)Q('Welded mesh vertical',[-span/2+i*span/cols,.20,0],[.009,.36,.009]);
  for(let i=1;i<4;i++)Q('Welded mesh horizontal',[0,i*.10,0],[span-.05,.009,.009]);
  const latches={};for(const [id,sign] of [['a',-1],['b',1]]){const x=sign*(span/2-.14);Q('Extension socket',[x,-.045,0],[.055,.12,.06],edge);const pivot=node(p,'Extension latch '+id,[x,.025,.043]);part(pivot,'Over-centre lever','box',[0,.035,0],[.025,.10,.018],zinc);part(pivot,'Hook','box',[0,.085,-.016],[.034,.025,.04],edge);const status=part(p,'Latch indicator','box',[x,.065,.061],[.023,.023,.012],lockRed);latches[id]={pivot,status}}
  p.enabled=false;kit[key]={p,latches}
 }
 function setExtensions(state){for(const [key,k] of Object.entries(kit)){const p=state?.[key];k.p.enabled=!!p?.mounted;for(const [id,l] of Object.entries(k.latches)){l.pivot.setLocalEulerAngles(p?.[id]?0:75,0,0);l.status.render.material=p?.[id]?lockGreen:lockRed}}}

 return {root:e,zinc,update,setLights,setGate,animateGate,setExtensions}
}
