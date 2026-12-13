// Fictional BIR personnel. Walk only within assigned work zones.
export const staff=[
 {id:'berit',name:'BIR-Berit',role:'Kundevegleiar',route:[[-388,-44],[-388,-49],[-388,-44]],lines:['Velkomen! Køyr mot klokka rundt hallen.','Gratisdelen er på andre sida av hallen.','Stopp ved rett mottak, og hald køyrebanen fri.']},
 {id:'kari',name:'Kjellfrid',role:'Gjenbruk',route:[[-409,-119],[-415,-119],[-421,-119]],lines:['Har du noko andre kan få bruk for?','Gjenstandar til ombruk skal vera heile og brukbare.']},
 {id:'roger',name:'Roger',role:'Farleg avfall og EE',route:[[-428,-119],[-435,-119],[-441,-119]],lines:['Batteri, måling og kjemikaliar skal sorterast her.','Elektrisk utstyr har eige mottak.']},
 {id:'peder',name:'Papp-Peder',role:'Plast og papir',route:[[-455,-119],[-462,-119],[-469,-119]],lines:['Rein plastemballasje for seg.','Papp og papir skal ikkje i restavfallet.']},
 {id:'arne',name:'Container-Arne',role:'Sorteringskontroll',route:[[-477,-63],[-470,-63],[-463,-63]],lines:['Stein i steincontaineren, trevirke for seg.','Impregnert trevirke har eigen container.']},
 {id:'sissel',name:'Sorterings-Sissel',role:'Restavfall og hageavfall',route:[[-432,-63],[-423,-63],[-412,-63]],lines:['Store gjenstandar har eige mottak.','Hageavfall til slutt – så er du klar for porten.']}
];
export const townsfolk=[
{id:'gunnar',name:'Gunnar Gaupen',role:'Tilhengjarrival',kind:'rival',anchor:[-310,135],color:[.39,.25,.15],goal:'BIR',job:'Gaupen-utfordringa',lines:['Gaupen min er betre enn Tanja. Det veit alle.','Klarer du ein feilfri tur til BIR?']},
{id:'tommy',name:'Tommy Tysse',role:'Tilhengjarrival',kind:'rival',anchor:[325,-180],color:[.16,.33,.57],goal:'Industriparken',job:'Tysse-prøva',lines:['Det handlar om presisjon, ikkje skryt.','Vis meg at du kan levera utan å kræsja.']},
{id:'trine',name:'Trine Tredal',role:'Tilhengjarrival',kind:'rival',anchor:[155,135],color:[.53,.19,.21],goal:'Fjordbrua',job:'Tredal-prøva',lines:['Tanja ser fin ut. Men kan du køyra?','Ein ryddig tur tel meir enn rå fart.']},
{id:'per',name:'Pratesjuke Per',role:'Bygdeoriginal',kind:'civilian',anchor:[155,0],color:[.28,.42,.23],goal:'Hamna',job:'Bod til hamna',lines:['Du, forresten! Har eg fortalt deg om då eg lånte ein tilhengjar?','Eg skal berre fortelja ei lita historie til.','Jau, då var det vel på tide å koma seg vidare.']},
{id:'kvist',name:'Kvist-Kari',role:'Hageentusiast',kind:'civilian',anchor:[-120,-180],color:[.30,.43,.16],goal:'BIR',job:'Hageoppdraget',lines:['Greiner og kvist skal i hageavfallet.','Eg har meir kvist enn hage no.']},
{id:'bjarte',name:'Betrevitar-Bjarte',role:'Sjølvutnemnd ekspert',kind:'civilian',anchor:[-310,0],color:[.35,.35,.50],goal:'Sentrum',job:'Bjarte sitt ærend',lines:['Eg ville ha rygga heilt annleis.','Det er faktisk ein kunst å lasta ein tilhengjar.']},
{id:'sladre',name:'Sladre-Sissel',role:'Bygdenytt',kind:'civilian',anchor:[72,-65],color:[.55,.25,.45],goal:'Kyrkje',job:'Eit lite ærend',lines:['Har du høyrt kven som har fått ny tilhengjar?','Eg seier ikkje meir. I alle fall ikkje akkurat no.']},
{id:'tor',name:'Traktor-Tor',role:'Gardbrukar',kind:'civilian',anchor:[-360,590],color:[.29,.31,.19],goal:'Industriparken',job:'Gardsturen',lines:['Ein traktor hadde klart dette utan problem.','Ta ein roleg tur ned bakkane.']},
{id:'vigdis',name:'Vaffel-Vigdis',role:'Kafévert',kind:'civilian',anchor:[325,0],color:[.65,.32,.15],goal:'Idrettsplass',job:'Vaffelærend',lines:['Vaflane er nesten klare!','Kan du ta eit ærend for idrettslaget?']},
{id:'rolf',name:'Regulerings-Rolf',role:'Byplanleggjar',kind:'civilian',anchor:[72,0],color:[.25,.33,.42],goal:'Helsesenter',job:'Synfaringa',lines:['Her treng me ei samanhengande fortausløysing.','Hugs tilkomst, sikt og universell utforming.']}
];
// Locate safe walking segments next to existing roads, not inside buildings or on carriageways.
export function placeTownNpc(n,net,clear){const [x,z]=n.anchor,candidates=[];for(const path of net.paths){if(['bir','bridge','tunnel','ring','private'].includes(path.type))continue;for(let i=2;i<path.points.length-2;i++){const q=path.points[i];if(Math.hypot(q[0]-x,q[1]-z)>95)continue;const a=path.points[i-1],b=path.points[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;for(const side of [-1,1]){const offset=path.w/2+1.8,u=q[0]+side*(b[1]-a[1])/L*offset,v=q[1]-side*(b[0]-a[0])/L*offset;if(clear(u,v,.55))candidates.push({x:u,z:v,d:Math.hypot(u-x,v-z)})}}}candidates.sort((a,b)=>a.d-b.d);for(const a of candidates){for(const b of candidates){const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<3||d>11)continue;let safe=true;for(let k=0;k<=10;k++)if(!clear(a.x+(b.x-a.x)*k/10,a.z+(b.z-a.z)*k/10,.55)){safe=false;break}if(safe)return [[a.x,a.z],[b.x,b.z]]} }return candidates.length?[[candidates[0].x,candidates[0].z],[candidates[0].x,candidates[0].z]]:null}

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function nearestStaff(people,p,radius=9){let best=null,d=radius;for(const n of people){const q=distance(n,p);if(q<d){best=n;d=q}}return best}
export function staffMessage(n,station){return station&&!n.kind?'Neste mottak: '+station.label+'. Følg pilene rundt hallen.':n.lines[n.dialog++%n.lines.length]}
export function createBirStaff(pc,root,height,net,clear){
 const people=[],deg=180/Math.PI;
 function mat(rgb){const m=new pc.StandardMaterial();m.diffuse.set(...rgb);m.update();return m}
 const hi=mat([.96,.57,.06]),lime=mat([.68,.82,.12]),reflect=mat([.78,.81,.79]),navy=mat([.08,.13,.19]),boot=mat([.06,.07,.08]),skin=[mat([.72,.48,.33]),mat([.90,.66,.49]),mat([.47,.30,.20])],helmet=mat([.95,.91,.76]),hair=mat([.25,.17,.12]);
 function part(parent,name,type,position,scale,material){const e=new pc.Entity(name);e.addComponent('render',{type});e.render.material=material;e.setLocalScale(...scale);e.setLocalPosition(...position);parent.addChild(e);return e}
 function pivot(parent,name,pos){const e=new pc.Entity(name);e.setLocalPosition(...pos);parent.addChild(e);return e}
 const citizens=townsfolk.map(n=>({...n,route:placeTownNpc(n,net,clear)})).filter(n=>n.route);for(const [i,s] of [...staff,...citizens].entries()){const entity=new pc.Entity(s.name);root.addChild(entity);const jacket=s.kind?mat(s.color):i%2?lime:hi;
 part(entity,'Jacket','box',[0,1.28,0],[.46,.58,.28],jacket);part(entity,'Waist','box',[0,.94,0],[.43,.15,.26],navy);if(!s.kind)part(entity,'Reflective waist','box',[0,1.10,0],[.47,.075,.29],reflect);
 if(!s.kind)for(const side of [-1,1])part(entity,'Reflective stripe','box',[side*.13,1.38,.15],[.055,.35,.025],reflect);
 part(entity,'Head','sphere',[0,1.72,0],[.24,.28,.24],skin[i%3]);if(!s.kind){part(entity,'Helmet','sphere',[0,1.85,0],[.30,.14,.31],helmet);part(entity,'Helmet brim','box',[0,1.80,.025],[.31,.035,.34],helmet)}else{part(entity,'Hair','sphere',[0,1.83,-.02],[.25,.13,.24],hair);if(s.kind==='rival')part(entity,'Cap','box',[0,1.84,.07],[.27,.045,.31],jacket)}
 const arms=[],legs=[];for(const side of [-1,1]){const arm=pivot(entity,'Arm',[side*.28,1.49,0]);part(arm,'Sleeve','box',[0,-.16,0],[.13,.34,.15],jacket);part(arm,'Hand','box',[0,-.38,0],[.12,.13,.13],s.kind?skin[i%3]:boot);arms.push(arm);const leg=pivot(entity,'Leg',[side*.12,.89,0]);part(leg,'Trouser','box',[0,-.34,0],[.18,.70,.18],navy);part(leg,'Boot','box',[0,-.75,.045],[.20,.18,.30],boot);legs.push(leg)}
 const [x,z]=s.route[0];entity.setPosition(x,height(x,z)+.2,z);people.push({...s,entity,arms,legs,x,z,index:1,dir:1,wait:i*.45,phase:0,dialog:0,warning:0});}
 function step(dt,p){dt=Math.min(.1,Math.max(0,dt));for(const n of people){n.warning=Math.max(0,n.warning-dt);const near=Math.min(distance(n,p),Math.hypot(n.x-p.tx,n.z-p.tz));let moving=false;if(near<4){n.entity.setEulerAngles(0,Math.atan2(p.x-n.x,p.z-n.z)*deg,0)}else if(n.wait>0)n.wait-=dt;else{const [x,z]=n.route[n.index],dx=x-n.x,dz=z-n.z,d=Math.hypot(dx,dz);if(d<.10){if(n.index===n.route.length-1)n.dir=-1;else if(n.index===0)n.dir=1;n.index+=n.dir;n.wait=1.5+(n.dialog%3)*.4}else{const v=Math.min(d,(n.kind==='rival'?1.12:n.kind?.length?1.02:.85)*dt);n.x+=dx/d*v;n.z+=dz/d*v;n.entity.setEulerAngles(0,Math.atan2(dx,dz)*deg,0);moving=true}}
 n.phase+=dt*(moving?7:2);const stride=moving?Math.sin(n.phase)*27:0;for(let i=0;i<2;i++){n.arms[i].setLocalEulerAngles((i?1:-1)*stride,0,0);n.legs[i].setLocalEulerAngles((i?-1:1)*stride,0,0)}n.entity.setPosition(n.x,height(n.x,n.z)+.2,n.z);n.entity.enabled=distance(n,p)<180}}
 return {people,step,nearest:p=>nearestStaff(people,p),obstacles:(x,z)=>people.filter(n=>Math.hypot(x-n.x,z-n.z)<8).map(n=>({x:n.x,z:n.z,hx:.24,hz:.24}))};
}
