// PLAYER FIRST: a single situation-dependent prompt. Game speed is m/s.
export function playerPhase({active=true,hasJob=false,distance=Infinity,speed=0,ready=false,parking=false,manual=false}={}){
 if(!active||!hasJob)return 'idle';
 if(ready)return 'ready';
 if(manual&&distance<18&&Math.abs(speed)<.45)return 'interact';
 if(distance<24)return parking?'park':'arrive';
 return 'drive';
}
export function parkingInstruction(p,q,ready){
 if(ready)return '✓ Korrekt parkert';
 if(!q?.parking)return 'Stopp ved målet';
 if(Math.abs(p.speed)>.45)return 'Brems og stopp i feltet';
 const b=q.parking,c=Math.cos(b.yaw),s=Math.sin(b.yaw),inside=(x,z)=>{const dx=x-q.x,dz=z-q.z;return Math.abs(c*dx-s*dz)<=b.width/2-1.1&&Math.abs(s*dx+c*dz)<=b.length/2-2.3};
 if(!inside(p.x,p.z))return 'Plasser bilen i feltet';
 if(!inside(p.tx,p.tz))return 'Få Tanja inn i feltet';
 return 'Rett opp bil og Tanja';
}

export function arrivalFraming(distance,speed,eligible=true){
 if(!eligible||!Number.isFinite(distance))return 0;
 const t=Math.max(0,Math.min(1,(36-distance)/24)),v=Math.max(0,Math.min(1,(5-Math.abs(speed))/3));
 return t*t*(3-2*t)*v;
}
// Extract a few spaced chevrons from the actual route, never a straight shortcut.
export function routeChevrons(route,spacing=8,max=6){
 const points=route?.points??[],out=[];let traveled=0,next=spacing;
 for(let i=1;i<points.length&&out.length<max;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);if(L<.001)continue;
 while(next<=traveled+L&&out.length<max){const t=(next-traveled)/L;out.push({x:a.x+dx*t,z:a.z+dz*t,yaw:Math.atan2(dx,dz)});next+=spacing}traveled+=L}
 return out;
}
export function phaseSound(previous,next){return next==='ready'&&previous!=='ready'?'ready':next==='park'&&previous!=='park'&&previous!=='ready'?'arrival':null}

export function nextPlayerAction({ready=false,atHome=false,busy=false,accepted=false,local=false,stopped=false}={}){
 if(busy)return {label:'Hald fram med oppdraget',action:'drive'};
 if(!ready)return atHome?{label:'Klargjer Tanja',action:'hitch'}:{label:'Finn SafeHouse',action:'home'};
 if(accepted)return local&&stopped?{label:'Start valt oppdrag',action:'accepted'}:{label:'Følg ruta til oppdraget',action:'route'};
 return {label:'Finn eit oppdrag',action:'jobs'};
}
export const featureGuide=Object.freeze([
 ['Oppdrag','Finn hovudoppdrag, sideoppdrag og kappløp. Vel ei jobb og følg ruta.','jobs'],
 ['Kart og parkering','Trykk på minikartet for å velja reisemål. P viser parkeringssona.','map'],
 ['Ryggjeøving (BTAU)','Øv på rygging utan å mista aktivt oppdrag eller last.','btau'],
 ['Load Master','Øv på å lasta og sikra Tanja. Oppdragslast blir handtert i sjølve oppdraget.','load'],
 ['Garasje og tilkopling','Kopla til og frå på SafeHouse. Bruk TanjaPhone for oppgraderingar.','home'],
 ['Kamera','Vel høgt oversyn, nærbilete eller førarplass.','camera'],
 ['Radio','Vel radiokanal eller legg inn din eigen temasong.','radio'],
 ['Køyring','Fram og bakover fungerer som pedalar; brems før du skiftar retning.','controls']
]);

export function firstDriveHint({distance=0,goalDistance=Infinity,atGoal=false,stuckSeconds=0}={}){
 if(atGoal)return 'Stopp heilt. Trykk Start når knappen kjem fram.';
 if(goalDistance<24)return 'Tanja: Slepp gassen og stopp ved målet.';
 if(stuckSeconds>18)return 'Tanja: Trykk på minikartet om du har køyrt deg vill.';
 if(distance<6)return 'Hald inne FRAM og bruk rattet.';
 if(distance<30)return 'Følg dei blå pilene. BAKOVER bremsar når du køyrer fram.';
 return 'Følg ruta til den første jobben.';
}
export function nearestDiscovery(targets,player,radius=55){
 let best=null,dist=radius;
 for(const t of targets){if(!t||!t.facilityId||t.facilityId==='home'||t.landmark)continue;const d=Math.hypot(player.x-t.x,player.z-t.z);if(d<dist){dist=d;best=t}}
 return best;
}
