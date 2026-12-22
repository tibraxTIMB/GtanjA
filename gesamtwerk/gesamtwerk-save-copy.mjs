export const scope='gtanja.release.gesamtwerk:';
const keys=storage=>Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(Boolean);
const settings=new Set(['gtanja.visual.quality','gtanja.cockpit09','gtanja.lightning.sensitivity']);
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export function productionKeys(storage){return keys(storage).filter(k=>k.startsWith('gtanja.')&&!k.includes(':')&&!k.startsWith('gtanja.load.draft.v1.'));}
function validSession(raw){
 try{const s=JSON.parse(raw);return s?.version===1&&record(s.progress)&&record(s.npc)&&Number.isFinite(s.progress.credits)&&s.progress.credits>=0&&Number.isFinite(s.npc.xp)&&s.npc.xp>=0;}catch{return false;}
}
// Never overwrite existing destination keys. Settings alone do not block progress import.
export function copyProduction(storage){
 const written=[];
 try{
  const original=productionKeys(storage),target=keys(storage).filter(k=>k.startsWith(scope));
  if(target.some(k=>!settings.has(k.slice(scope.length))))return {status:'occupied',copied:0};
  const pending=[];
  for(const k of original){const v=storage.getItem(k);if(v===null||storage.getItem(scope+k)!==null)continue;
   if(k==='gtanja.citysession.v1'&&!validSession(v))return {status:'invalid',copied:0,key:k};
   pending.push([scope+k,v]);
  }
  for(const [k,v] of pending){storage.setItem(k,v);written.push(k);}
  return {status:'ok',copied:written.length};
 }catch(e){for(const k of written){try{storage.removeItem(k)}catch{}}return {status:'error',copied:0};}
}
