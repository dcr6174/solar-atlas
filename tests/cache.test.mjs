import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('activation retains the current shell and unrelated caches on the same origin', async () => {
  const source = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const current = source.match(/const CACHE='([^']+)'/)[1];
  const removed = [];
  let activate;
  runInNewContext(source, {
    self: {
      addEventListener(type, listener) { if (type === 'activate') activate = listener; },
      clients: { claim() {} },
    },
    caches: {
      keys: async () => [current, 'solar-atlas-v1', 'solar-atlas-photos', 'another-app'],
      delete: async key => removed.push(key),
    },
  });
  let done;
  activate({ waitUntil(promise) { done = promise; } });
  await done;
  assert.deepEqual(removed, ['solar-atlas-v1']);
});
