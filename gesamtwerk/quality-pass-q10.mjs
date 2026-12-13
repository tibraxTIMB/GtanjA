// Q2–Q11: small pure helpers shared by the actual game UI.
export function arrivalDistance(p,q,kind='stop',npc=false){const d=Math.hypot(p.x-q.x,p.z-q.z),t=Math.hypot(p.tx-q.x,p.tz-q.z);return npc?d:kind==='reverse'||kind==='fire'?t:Math.min(d,t)}
export function approachText(distance,speed,inside,ready){if(ready)return 'Klar til levering';if(inside)return Math.abs(speed)>.055?'Stopp heilt':'Kontroller leveringskrava';return distance<35?'Inn i det gule feltet':'Følg ruta'}
export function resultStats({reward=0,xp=0,steps=1,time=0,hits=0,score=null}={}){return [['Steg',steps+'/'+steps],...(score!==null?[['Poeng',score]]:[]),...(reward>0?[['Kredittar','+'+reward]]:[]),...(xp>0?[['XP','+'+xp]]:[]),...(time>0?[['Tid',Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0')]]:[]),['Treff',hits]]}
export function reportToken(existing,id,now){return typeof existing==='string'&&existing.length&&existing.length<=90?existing:('result-'+String(id||'job').replace(/[^a-z0-9_-]/gi,'').slice(0,45)+'-'+Math.floor(now).toString(36))}
export function reportCargoText(v){return v.kg>0?v.kg+' kg':v.correct+' kolli'}
export function canFinishPlay(done,p){return !!done&&Number.isFinite(p.x+p.z+p.speed)&&Math.abs(p.speed)<=.45&&!p.shoreBlocked}
export function cargoRank(o,available,station,manifest){const match=manifest.find(m=>m.id===o.id)?.station===station;return (available.has(o.id)?0:4)+(match?0:2)}
export function recoveryMessage(local,bir){return local?'Tanja: No er me laus. Hald fram!':bir?'Tanja: Ingen ledig plass her. Prøv å rygga litt langs mottaket.':'Tanja: Ingen fri plass i nærleiken. Prøv Tanja Berging.'}
export function cueMode({mission=false,discovery=false,parking=false}={}){return {marker:!mission,parking:!mission&&parking&&!discovery,route:true}}
