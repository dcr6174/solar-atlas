import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

test('preview serves the manifest, planet textures and demo with browser media types', { timeout: 15000 }, async t => {
  const script = fileURLToPath(new URL('../tools/serve.mjs', import.meta.url));
  const child = spawn(process.execPath, [script], {
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  t.after(() => child.kill());
  const [started] = await once(child.stdout, 'data');
  const port = started.toString().match(/localhost:(\d+)/)?.[1];
  assert.ok(Number(port) > 0, 'expected the allocated preview port');
  for (const [name, type] of [
    ['media/demo.webm', 'video/webm'],
    ['manifest.webmanifest', 'application/manifest+json'],
    ['assets/1k_earth_daymap.webp', 'image/webp'],
  ]) {
    const response = await fetch('http://127.0.0.1:' + port + '/' + name, { method: 'HEAD' });
    assert.equal(response.status, 200, name);
    assert.equal(response.headers.get('content-type'), type, name);
  }
});
