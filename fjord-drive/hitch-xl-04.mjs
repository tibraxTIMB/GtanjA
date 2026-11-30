// 1205SXLUB750 (311017), dimensioned reference: 2040 x 1160 x 550 mm bed,
// 2990 x 1590 x 1090 mm overall; optional 48mm jockey wheel, 13-pole plug.
// Original procedural likeness. Coupler reference Knott K7.5, not certified CAD.
// Origin at ball centre horizontally; trailer extends along negative Z.
export function buildXL(pc,root,mat,part,node,beam){
 const e=node(root,'Brenderup 1205SXLUB750',[0,0,0]),zinc=mat([.70,.73,.75],true),edge=mat([.54,.58,.60],true),black=mat([.035,.04,.045]),wood=mat([.25,.19,.13]),green=mat([.10,.70,.22]),red=mat([.78,.08,.035]);
 const B=(n,p,s,m=zinc)=>part(e,n,'box',p,s,m);
 B('Phenolic bed',[0,.545,-1.96],[1.16,.035,2.04],wood);B('Chassis',[0,.46,-1.96],[1.21,.10,2.06],edge);
 for(const side of [-1,1]){const x=side*.59;B('Steel side',[x,.82,-1.96],[.025,.55,2.04]);for(const y of [.67,.82,.98])B('Pressed profile',[x+side*.017,y,-1.96],[.025,.035,2.04]);B('Black Brenderup stripe',[x+side*.033,.74,-1.96],[.006,.055,2.04],black);for(const z of [-2.95,-.94])B('Corner upright',[x,.82,z],[.045,.55,.045]);for(let i=0;i<4;i++)part(e,'Cover button','sphere',[x+side*.035,1.02,-1.13-i*.50],[.025,.025,.025],black);const tyre=part(e,'145/80R13 tyre','cylinder',[side*.71,.28,-1.94],[.562,.15,.562],black);tyre.setLocalEulerAngles(0,0,90);const hub=part(e,'Steel rim','cylinder',[side*.79,.28,-1.94],[.33,.022,.33],zinc);hub.setLocalEulerAngles(0,0,90);B('Mudguard crown',[side*.70,.592,-1.94],[.18,.065,.64],black);for(const z of [-2.23,-1.65])B('Mudguard skirt',[side*.7,.48,z],[.18,.20,.08],black);beam(e,[side*.49,.43,-.98],[0,.43,-.12],.052,zinc)}
 for(const z of [-2.97,-.94]){B('End panel',[0,.82,z],[1.16,.55,.025]);for(const y of [.67,.82,.98])B('Pressed profile',[0,y,z+(z< -2?-.018:.018)],[1.16,.035,.025]);B('Black band',[0,.74,z+(z< -2?-.033:.033)],[1.16,.055,.006],black)}
 const lampHousing=mat([.035,.04,.045]),redOff=mat([.29,.025,.025]),amberOff=mat([.34,.15,.025]),tailOn=mat([.80,.055,.045]),brakeOn=mat([1,.045,.025]),blinkOn=mat([1,.48,.025]);
 for(const [m,rgb,power] of [[tailOn,[1,.035,.02],.85],[brakeOn,[1,.025,.012],3.0],[blinkOn,[1,.37,.01],2.6]]){m.emissive.set(...rgb);m.emissiveIntensity=power;m.update()}
 const lamps={};for(const side of [-1,1]){const cx=side*.48;B('Rear light housing',[cx,.435,-2.995],[.216,.126,.055],lampHousing);const tail=B('Red tail and brake lens',[cx-side*.040,.435,-3.027],[.118,.096,.014],redOff),blink=B('Amber indicator lens',[cx+side*.067,.435,-3.027],[.074,.096,.014],amberOff);for(let i=0;i<5;i++)B('Lens rib',[cx-side*.04,.397+i*.019,-3.036],[.110,.002,.002],redOff);lamps[side===-1?'left':'right']={tail,blink}}
 function setLights(v){for(const [id,l] of Object.entries(lamps)){const tail=id==='left'?v.tailL:v.tailR;l.tail.render.material=v.brake?brakeOn:tail?tailOn:redOff;l.blink.render.material=v[id]?blinkOn:amberOff}}

 // Rectangular pressed-steel channel, horizontal 90 mm mounting centres, hollow cup.
 B('50 mm square draw tube',[0,.43,-.18],[.05,.05,.27]);B('Coupler pressed top',[0,.465,-.117],[.074,.021,.22],zinc);
 for(const side of [-1,1]){B('Channel flange',[side*.034,.438,-.117],[.010,.053,.22],zinc);for(const z of [-.18,-.09]){const q=part(e,'Mounting bolt','cylinder',[side*.044,.433,z],[.019,.013,.019],edge);q.setLocalEulerAngles(0,0,90)}part(e,'Socket side','sphere',[side*.028,.438,0],[.026,.066,.085],zinc)}
 part(e,'Rounded pressed crown','sphere',[0,.463,0],[.082,.047,.095],zinc);
 const lever=node(e,'Pressed steel handle',[0,.48,-.06]);beam(lever,[0,0,0],[0,.065,-.025],.024,zinc);beam(lever,[0,.065,-.025],[0,.074,-.13],.027,zinc);part(lever,'Rounded handle end','sphere',[0,.074,-.13],[.037,.026,.032],zinc);
 const indicator=B('Lock indicator',[.039,.478,-.067],[.008,.018,.035],red);
 B('Jockey cross bracket',[0,.426,-.52],[.42,.055,.055]);const jack=node(e,'48 mm jockey wheel',[.10,.43,-.51]);const clamp=part(jack,'Clamp collar','cylinder',[0,0,0],[.072,.07,.072],edge);const clampLever=node(jack,'Clamp screw',[.04,0,0]);beam(clampLever,[0,0,0],[.08,0,0],.013,zinc);part(clampLever,'Black grip','box',[.08,.035,0],[.024,.078,.028],black);
 const tube=node(jack,'Sliding tube',[0,0,0]);part(tube,'Outer tube','cylinder',[0,.08,0],[.048,.42,.048],zinc);const inner=node(tube,'Telescopic inner tube',[0,0,0]);part(inner,'Inner tube','cylinder',[0,-.16,0],[.038,.30,.038],edge);for(const x of [-.033,.033])part(inner,'Wheel fork','box',[x,-.29,.026],[.012,.16,.05],zinc);const wheel=part(inner,'200 x 50 wheel','cylinder',[0,-.33,.026],[.20,.05,.20],black);wheel.setLocalEulerAngles(0,0,90);const hub=part(inner,'Wheel hub','cylinder',[0,-.33,.026],[.11,.064,.11],edge);hub.setLocalEulerAngles(0,0,90);
 const crank=node(tube,'Crank',[0,.30,0]);beam(crank,[0,0,0],[.11,0,0],.014,zinc);part(crank,'Crank knob','cylinder',[.11,.039,0],[.035,.075,.035],black);
 function update(s){const pitch=-Math.asin(Math.max(-.15,Math.min(.15,(s.h-430)/1940))),c=Math.cos(pitch),sn=Math.sin(pitch);e.setLocalEulerAngles(pitch*180/Math.PI,0,0);e.setLocalPosition(s.x/1000,s.h/1000-.43*c,s.z/1000-.43*sn);lever.setLocalEulerAngles(-s.handle*47,0,0);indicator.render.material=s.latched?green:red;crank.setLocalEulerAngles(0,s.crank,0);clampLever.setLocalEulerAngles(s.clamp*100,0,0);tube.setLocalPosition(0,s.wheel*.21,0);inner.setLocalPosition(0,-(s.h-430)/1000*(1-.51/1.94)+s.retract*.064,0)}
 return {root:e,update,setLights}
}
