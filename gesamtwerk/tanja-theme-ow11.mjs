// Theme recordings may be distributed with the game when rights are cleared,
// or imported privately on the current device. Do not fall back to synthetic vocals.
export const themeTitle='Tanja – Dronninga av vegen';
export const themeVersions=Object.freeze([['country','Country'],['rock','Rock'],['dance','Eurodance'],['dansband','Dansband'],['balkan','Balkan brass'],['akustisk','Akustisk']].map(([id,label])=>Object.freeze({id,label})));
export const bundledThemes=Object.freeze([{id:'dance',url:new URL('./dronninga.mp3',import.meta.url).href,artist:'Tanja · Juleutgåva 2026',license:'',source:'',licenseUrl:''}]); // {id,url,artist,source,license,licenseUrl}
import {audioDbNames} from './audio-scope-01.mjs';
function database(){return new Promise((resolve,reject)=>{const r=indexedDB.open(audioDbNames(globalThis.location?.search).theme,1);r.onupgradeneeded=()=>r.result.createObjectStore('recordings');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function transaction(mode,run){const db=await database();return new Promise((resolve,reject)=>{const t=db.transaction('recordings',mode),r=run(t.objectStore('recordings'));t.oncomplete=()=>{db.close();resolve(r.result)};t.onabort=t.onerror=()=>{db.close();reject(t.error??r.error)}})}
export async function listThemes(){const local=await transaction('readonly',s=>s.getAll());return local.filter(x=>themeVersions.some(v=>v.id===x.id)&&x.blob instanceof Blob)}
export async function storeTheme(id,file){if(!themeVersions.some(v=>v.id===id)||!(file instanceof Blob)||!file.size||file.size>35*1024*1024||!(/^(audio\/|application\/ogg)/i.test(file.type)||/\.(mp3|ogg|wav|m4a|aac|flac|opus)$/i.test(file.name??'')))throw Error('Vel ei lydfil på maks 35 MB.');await transaction('readwrite',s=>s.put({id,blob:file,name:file.name??'Innspeling'},id))}
export function deleteTheme(id){return transaction('readwrite',s=>s.delete(id))}
