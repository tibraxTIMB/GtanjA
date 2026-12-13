import {readFile} from 'node:fs/promises';
const files=['load-gesture-test-11.mjs','load-stack-test-19.mjs','load-long-test-14.mjs','load-equipment-test-15.mjs','load-rig-test-16.mjs','load-stability-test-17.mjs'];
for(const name of files){let src=await readFile(new URL(name,import.meta.url),'utf8');src=src.replace(/from '\.\/(load-engine-\d+\.mjs|load-dynamics-17\.mjs|load-gesture-11\.mjs)'/g,(_,f)=>"from '"+new URL(f.startsWith('load-engine-')?'load-engine-19.mjs':f,import.meta.url).href+"'");await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))}
let final=await readFile(new URL('load-final-test-18.mjs',import.meta.url),'utf8');final=final.replace("'./load-engine-18.mjs'",JSON.stringify(new URL('load-engine-19.mjs',import.meta.url).href));await import('data:text/javascript;base64,'+Buffer.from(final).toString('base64'));await import('./load-mixed-test-19.mjs');await import('./load-matrix-test-19.mjs');await import('./load-model-test-18.mjs');

await import('./load-assist-test-20.mjs');
