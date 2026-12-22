import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
for (const theme of ['claro','escuro']) {
  test('PNG oficial '+theme, () => {
    const b=fs.readFileSync('public/face_recognition_logo_'+theme+'.png');
    assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.ok(b.readUInt32BE(16)>0 && b.readUInt32BE(20)>0);
  });
}
