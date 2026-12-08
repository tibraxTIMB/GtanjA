// Pinned engine version, independent origins; do not silently switch engine versions.
export const engineURLs=Object.freeze([
 'https://cdn.jsdelivr.net/npm/playcanvas@2.8.0/build/playcanvas.mjs',
 'https://unpkg.com/playcanvas@2.8.0/build/playcanvas.mjs'
]);
export async function loadPlayCanvas(importer=url=>import(url)){
 const failures=[];
 for(const url of engineURLs){
  try{
   const engine=await importer(url);
   if(typeof engine.Application!=='function'||typeof engine.Entity!=='function')throw Error('Ugyldig PlayCanvas-modul');
   return engine;
  }catch(error){failures.push(new URL(url).hostname+': '+(error?.message||String(error)))}
 }
 throw Error('PlayCanvas 2.8.0 kunne ikkje lastast. '+failures.join(' | '));
}
