// Fictional BIR personnel. Walk only within assigned work zones.
export const staff=[
 {id:'berit',name:'BIR-Berit',role:'Kundevegleiar',route:[[-388,-44],[-388,-49],[-388,-44]],lines:['Velkomen! Køyr mot klokka rundt hallen.','Gratisdelen er på andre sida av hallen.','Stopp ved rett mottak, og hald køyrebanen fri.']},
 {id:'kari',name:'Kjellfrid',role:'Gjenbruk',route:[[-409,-119],[-415,-119],[-421,-119]],lines:['Har du noko andre kan få bruk for?','Gjenstandar til ombruk skal vera heile og brukbare.']},
 {id:'roger',name:'Roger',role:'Farleg avfall og EE',route:[[-428,-119],[-435,-119],[-441,-119]],lines:['Batteri, måling og kjemikaliar skal sorterast her.','Elektrisk utstyr har eige mottak.']},
 {id:'peder',name:'Papp-Peder',role:'Plast og papir',route:[[-455,-119],[-462,-119],[-469,-119]],lines:['Rein plastemballasje for seg.','Papp og papir skal ikkje i restavfallet.']},
 {id:'arne',name:'Container-Arne',role:'Sorteringskontroll',route:[[-477,-63],[-470,-63],[-463,-63]],lines:['Stein i steincontaineren, trevirke for seg.','Impregnert trevirke har eigen container.']},
 {id:'sissel',name:'Sorterings-Sissel',role:'Restavfall og hageavfall',route:[[-432,-63],[-423,-63],[-412,-63]],lines:['Store gjenstandar har eige mottak.','Hageavfall til slutt – så er du klar for porten.']}
];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function nearestStaff(people,p,radius=9){let best=null,d=radius;for(const n of people){const q=distance(n,p);if(q<d){best=n;d=q}}return best}
export function staffMessage(n,station){return station?'Neste mottak: '+station.label+'. Følg pilene rundt hallen.':n.lines[n.dialog++%n.lines.length]}
export function createBirStaff(pc,root,height){
 const people=[],deg=180/Math.PI;
 function mat(rgb){const m=new pc.StandardMaterial();m.diffuse.set(...rgb);m.update();return m}
 const hi=mat([.96,.57,.06]),lime=mat([.68,.82,.12]),reflect=mat([.78,.81,.79]),navy=mat([.08,.13,.19]),boot=mat([.06,.07,.08]),skin=[mat([.72,.48,.33]),mat([.90,.66,.49]),mat([.47,.30,.20])],helmet=mat([.95,.91,.76]),hair=mat([.25,.17,.12]);
 function part(parent,name,type,position,scale,material){const e=new pc.Entity(name);e.addComponent('render',{type});e.render.material=material;e.setLocalScale(...scale);e.setLocalPosition(...position);parent.addChild(e);return e}
 function pivot(parent,name,pos){const e=new pc.Entity(name);e.setLocalPosition(...pos);parent.addChild(e);return e}
 for(const [i,s] of staff.entries()){const entity=new pc.Entity(s.name);root.addChild(entity);const jacket=i%2?lime:hi;
 part(entity,'Jacket','box',[0,1.28,0],[.46,.58,.28],jacket);part(entity,'Waist','box',[0,.94,0],[.43,.15,.26],navy);part(entity,'Reflective waist','box',[0,1.10,0],[.47,.075,.29],reflect);
 for(const side of [-1,1])part(entity,'Reflective stripe','box',[side*.13,1.38,.15],[.055,.35,.025],reflect);
 part(entity,'Head','sphere',[0,1.72,0],[.24,.28,.24],skin[i%3]);part(entity,'Helmet','sphere',[0,1.85,0],[.30,.14,.31],helmet);part(entity,'Helmet brim','box',[0,1.80,.025],[.31,.035,.34],helmet);
 const arms=[],legs=[];for(const side of [-1,1]){const arm=pivot(entity,'Arm',[side*.28,1.49,0]);part(arm,'Sleeve','box',[0,-.16,0],[.13,.34,.15],jacket);part(arm,'Glove','box',[0,-.38,0],[.12,.13,.13],boot);arms.push(arm);const leg=pivot(entity,'Leg',[side*.12,.89,0]);part(leg,'Trouser','box',[0,-.34,0],[.18,.70,.18],navy);part(leg,'Boot','box',[0,-.75,.045],[.20,.18,.30],boot);legs.push(leg)}
 const [x,z]=s.route[0];entity.setPosition(x,height(x,z)+.2,z);people.push({...s,entity,arms,legs,x,z,index:1,dir:1,wait:i*.45,phase:0,dialog:0,warning:0});}
 function step(dt,p){dt=Math.min(.1,Math.max(0,dt));for(const n of people){n.warning=Math.max(0,n.warning-dt);const near=Math.min(distance(n,p),Math.hypot(n.x-p.tx,n.z-p.tz));let moving=false;if(near<4){n.entity.setEulerAngles(0,Math.atan2(p.x-n.x,p.z-n.z)*deg,0)}else if(n.wait>0)n.wait-=dt;else{const [x,z]=n.route[n.index],dx=x-n.x,dz=z-n.z,d=Math.hypot(dx,dz);if(d<.10){if(n.index===n.route.length-1)n.dir=-1;else if(n.index===0)n.dir=1;n.index+=n.dir;n.wait=1.5+(n.dialog%3)*.4}else{const v=Math.min(d,.85*dt);n.x+=dx/d*v;n.z+=dz/d*v;n.entity.setEulerAngles(0,Math.atan2(dx,dz)*deg,0);moving=true}}
 n.phase+=dt*(moving?7:2);const stride=moving?Math.sin(n.phase)*27:0;for(let i=0;i<2;i++){n.arms[i].setLocalEulerAngles((i?1:-1)*stride,0,0);n.legs[i].setLocalEulerAngles((i?-1:1)*stride,0,0)}n.entity.setPosition(n.x,height(n.x,n.z)+.2,n.z)}}
 return {people,step,nearest:p=>nearestStaff(people,p),obstacles:(x,z)=>people.filter(n=>Math.hypot(x-n.x,z-n.z)<8).map(n=>({x:n.x,z:n.z,hx:.24,hz:.24}))};
}
