// Q12–Q21: independent, testable policies for game flow.
export function finalStation(stations,delivery,plan){const id=delivery?.delivered?.at(-1)?.station??plan?.at(-1)?.station;return stations.find(s=>s.id===id)??null}
export function canSortAt({inside,carPublic,trailerPublic,stopped,roadReady}){return !!(inside&&carPublic&&trailerPublic&&stopped&&roadReady)}
export function deliveryChoice(items){return items.find(e=>e.visible&&e.correct)??items.find(e=>e.visible&&!e.cargo)??null}
export function holdAction({held,armed,paused,visible,kind,speed,dist}){return !!(held&&armed&&!paused&&visible&&['fire','wash'].includes(kind)&&Math.abs(speed)<=.45&&dist<10)}
export function resumableFree(job,profile,stable){return !profile&&(!job||!stable(job))}
export function waypointKey(q){return q?String(q.id??q.label??'')+':'+Math.round(q.x*10)+':'+Math.round(q.z*10)+':'+(q.playPoint?'play':'road'):''}
export function markerVisible(distance){return Number.isFinite(distance)&&distance<=180}
export function briefLine(step,goal){const t=String(step?.text??'').trim(),g=String(goal??'').trim();return !g||t.toLowerCase().includes(g.toLowerCase())?t:t+' · '+g}
export function progressCaption(index,count){return 'Steg '+Math.min(count,Math.max(1,index+1))+'/'+count}
export function validCeremony(q){return !!q&&typeof q.title==='string'&&q.title.length<=160&&typeof q.line==='string'&&q.line.length<=500&&['steps','score','reward','xp','time','hits','stars'].every(k=>q[k]==null||Number.isFinite(q[k])&&q[k]>=0)&&Number.isInteger(q.steps)&&q.steps>=1&&q.steps<=40}
