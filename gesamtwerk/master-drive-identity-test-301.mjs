import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import original from './tanja-diploma-logo-221.mjs';
const page=await readFile(new URL('./weltbau.html',import.meta.url),'utf8');
const match=page.match(/<img id="titleTanjaLogo"[^>]*src="([^"]+)"/);
assert(match,'Original Tanja title emblem missing');assert.equal(match[1],original,'Title emblem diverges from original diploma resource');
console.log('A04 original Tanja logo exact byte-source identity PASS');
