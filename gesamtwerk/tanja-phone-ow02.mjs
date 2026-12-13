// Persistent phone state; mission definitions remain in the canonical campaign/jobs registry.
export const category=d=>d?.story?'main':d?.category==='activity'?'activity':'side';
export const categoryLabel=d=>({main:'◆ Hovudoppdrag',side:'? Sideoppdrag',activity:'⚑ Aktivitet'})[category(d)];
export function readPhone(storage){try{const p=JSON.parse(storage.getItem('gtanja.phone.v1')||'{}');return {read:Array.isArray(p.read)?p.read:[],accepted:typeof p.accepted==='string'?p.accepted:null,declined:Array.isArray(p.declined)?p.declined:[]}}catch{return {read:[],accepted:null,declined:[]}}}
export function savePhone(storage,p){try{storage.setItem('gtanja.phone.v1',JSON.stringify(p));return true}catch{return false}}
export function offers({next,jobs,dispatch,live,progress,declined=[]}){const available=[next,dispatch,live,...jobs.filter(d=>d.id!=='elk-sign'&&(d.race||d.worldPlay||!progress.completed?.[d.id]))].filter(d=>d&&(d.story||!declined.includes(d.id)));return [...new Map(available.map(d=>[d.id,d])).values()]}
export function markRead(p,id){return {...p,read:[...new Set([...p.read,id])]}}
export function chooseOffer(p,d){return {...markRead(p,d.id),accepted:d.id,declined:p.declined.filter(id=>id!==d.id)}}
export function declineOffer(p,d){return d.story?markRead(p,d.id):{...markRead(p,d.id),accepted:p.accepted===d.id?null:p.accepted,declined:[...new Set([...p.declined,d.id])]}}
export function sender(d){return d.character??(d.race?({'race:fjord':'Gunnar Gaupen','race:harbour':'Tommy Tysse','race:tredal':'Trine Tredal'}[d.id]??'Trailer Racing'):d.unit?'Fjordbyen trafikksentral':d.steps?.[0]?.[0]??'Fjordbyen')}
export function message(d){return d.reason??(d.race?'Tom hengar, full konsentrasjon. Klar for ein sprint?':d.story?'Kom innom. Me har ei sak som må løysast.':d.steps?.[0]?.[1]??'Har du tid til eit oppdrag?')}
