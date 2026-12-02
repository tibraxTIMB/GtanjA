// Fictional town plan, all units in metres. Existing road network remains intact.
const specs=[
 ['home','Tanja sin heimebase',-95,-240,44,40,-95,-215,'heim','Klargjer Tanja','BIR'],
 ['fuel','Bensinstasjonen',-247,-29,42,46,-247,0,'fuel','Fyll tanken',''],
 ['build','Byggjevarehuset',-247,100,54,44,-247,135,'lager','Hent byggjevarer','Tanja sin heimebase'],
 ['trailer','Tilhengjarsenteret',-440,39,58,60,-440,0,'trailer','Lever tilhengjarutstyr','Tanja sin heimebase'],
 ['wash','Bil- og hengarvask',-193,-27,38,42,-193,0,'wash','Vask bil og Tanja',''],
 ['repair','Bilverkstaden',-480,102,52,48,-480,135,'repair','Utbetra slitasje',''],
 ['garden','Hagesenteret',-190,-212,46,48,-190,-180,'garden','Hent hageutstyr','Tanja sin heimebase'],
 ['cafe','Vaffelstova',208,-23,30,30,208,0,'cafe','Vaffelærend','Idrettsplass'],
 ['police','Politistasjonen',110,39,38,48,110,0,'police','Trafikkoppdrag','Sentrum'],
 ['fire','Brannstasjonen',-76,36,40,48,-76,0,'fire','Lever utstyr','Industriparken'],
 ['bus','Bussterminalen',260,102,60,48,260,135,'bus','Terminalærend','Sentrum'],
 ['camp','Campingplassen',230,172,68,52,230,135,'camp','Lever campingutstyr','Hamna'],
 ['slip','Båtslippet',354,-145,30,34,325,-145,'slip','Båtutstyr til verkstaden','Bilverkstaden'],
 ['hall','Rådhuset',276,27,36,34,276,0,'hall','Synfaring','Helsesenter'],
 ['contract','Entreprenørfirmaet',-535,98,44,48,-535,135,'contract','Køyr byggjeavfall','BIR'],
 ['saw','Sagbruket',-247,168,54,48,-247,135,'saw','Køyr trevirke','BIR'],
 ['furniture','Møbelbutikken',220,38,35,34,220,0,'shop','Møbellevering','Tanja sin heimebase'],
 ['reuse','Ombruksbutikken',270,-35,34,42,270,0,'shop','Lever til ombruk','BIR'],
 ['post','Postterminalen',-410,104,44,44,-410,135,'lager','Køyr post','Sentrum'],
 ['golf','Golfklubben',665,169,44,36,665,125,'golf','Lever golfutstyr','Byggjevarehuset']
];
export const facilities=specs.map(([id,label,x,z,w,d,ax,az,kind,action,goal])=>{const L=Math.hypot(ax-x,az-z),fx=(ax-x)/L,fz=(az-z)/L;return {id,label,x,z,w,d,ax,az,fx,fz,L,kind,action,goal,worldW:Math.abs(fz)*w+Math.abs(fx)*d,worldD:Math.abs(fx)*w+Math.abs(fz)*d,stop:{x:x+fx*(d/2-7),z:z+fz*(d/2-7)}}});
export function local(s,x,z){return [(x-s.x)*s.fz-(z-s.z)*s.fx,(x-s.x)*s.fx+(z-s.z)*s.fz]}
export function world(s,u,v){return [s.x+u*s.fz+v*s.fx,s.z-u*s.fx+v*s.fz]}
export function onLot(s,x,z,r=0){const [u,v]=local(s,x,z);return Math.abs(u)<=s.w/2+r&&Math.abs(v)<=s.d/2+r}
export function onAccess(s,x,z,r=0){const [u,v]=local(s,x,z);return Math.abs(u)<=5.8+r&&v>=s.d/2-2-r&&v<=s.L+r}
export const reserved=(x,z,r=0)=>facilities.some(s=>onLot(s,x,z,r+1)||onAccess(s,x,z,r+1));
export const facilityRoad=(x,z)=>facilities.some(s=>onLot(s,x,z)||onAccess(s,x,z));
export const shopSites=[{id:'strap',label:'StropShop',kind:'strap',action:'Sjå stropper',stop:{x:-455,z:16}},{id:'pimp',label:'PimpMyTrailer',kind:'pimp',action:'Bygg om Tanja',stop:{x:-425,z:16}}];
export const facilityTargets=[...facilities,...shopSites].map(s=>({...s.stop,label:s.label,facilityId:s.id,...(s.id==='golf'?{z:159,parking:{width:6,length:14,yaw:0}}:{})}));
export function makeFacilityGrade(net){const rows=facilities.map(s=>({...s,y:net.height(s.ax,s.az)}));return (x,z,y)=>{for(const s of rows){if(Math.abs(x-s.x)>s.worldW/2+24||Math.abs(z-s.z)>s.worldD/2+24)continue;const [u,v]=local(s,x,z),e=Math.max(Math.abs(u)-s.w/2,Math.abs(v)-s.d/2);if(onAccess(s,x,z,1))return s.y;if(e>8)continue;const t=Math.max(0,Math.min(1,e/8)),a=1-t*t*(3-2*t);y+=(s.y-y)*a}return y}}
export function nearestFacility(x,z){let best=null,d=9;for(const s of [...facilities,...shopSites]){const q=Math.hypot(x-s.stop.x,z-s.stop.z);if(q<d){best=s;d=q}}return best}
