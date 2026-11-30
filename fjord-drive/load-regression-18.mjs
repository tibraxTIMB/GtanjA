import {readFile} from 'node:fs/promises';
const files=['load-gesture-test-11.mjs','load-stack-test-12.mjs','load-long-test-14.mjs','load-equipment-test-15.mjs','load-rig-test-16.mjs','load-stability-test-17.mjs'];
for(const name of files){let src=await readFile(new URL(name,import.meta.url),'utf8');src=src.replace(/from '\.\/(load-engine-\d+\.mjs|load-dynamics-17\.mjs|load-gesture-11\.mjs)'/g,(_,f)=>"from '"+new URL(f.startsWith('load-engine-')?'load-engine-18.mjs':f,import.meta.url).href+"'");await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))}
await import('./load-final-test-18.mjs');await import('./load-model-test-18.mjs');
