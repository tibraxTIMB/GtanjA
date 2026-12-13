export const scope='gtanja.release.gesamtwerk:';
const keys=storage=>Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(Boolean);
export function productionKeys(storage){return keys(storage).filter(k=>k.startsWith('gtanja.')&&!k.includes(':')&&!k.startsWith('gtanja.load.draft.v1.'));}
export function copyProduction(storage){
 const original=productionKeys(storage);const target=keys(storage).filter(k=>k.startsWith(scope));
 if(target.length)return {status:'occupied',copied:0};
 const written=[];try{for(const k of original){const v=storage.getItem(k);if(v!==null){storage.setItem(scope+k,v);written.push(scope+k);}}return {status:'ok',copied:written.length};}catch(e){for(const k of written)storage.removeItem(k);return {status:'error',copied:0};}
}
