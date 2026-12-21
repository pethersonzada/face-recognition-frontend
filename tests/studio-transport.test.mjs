import test from 'node:test';
import assert from 'node:assert/strict';
import { localTransport } from '../app/studio/transport.mjs';
test('browser without local motor fails closed', async () => {
  await assert.rejects(localTransport('people.list'), /indisponível/);
});
test('transport forwards only command request', async () => {
  globalThis.__TAURI__ = { core: { invoke: async (name, payload) => {
    assert.equal(name, 'studio_command');
    assert.deepEqual(payload, { request: { action: 'people.list', args: {} } });
    return {ok:true,result:[]};
  } } };
  try { assert.deepEqual(await localTransport('people.list'), []); }
  finally { delete globalThis.__TAURI__; }
});
