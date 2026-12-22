import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(p);
test('SVG e marca pública coincidem', () => assert.deepEqual(read('app/icon.svg'),read('public/brand.svg')));
test('favicon contém quatro tamanhos', () => { const b=read('app/favicon.ico'); assert.equal(b.readUInt16LE(2),1); assert.equal(b.readUInt16LE(4),4); assert.deepEqual(Array.from({length:4},(_,i)=>b[6+16*i]||256).sort((a,b)=>a-b),[16,32,64,256]); });
test('dimensões dos PNGs', () => { for(const [p,w,h] of [['app/apple-icon.png',180,180],['app/opengraph-image.png',1200,630]]) {const b=read(p); assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);} });
