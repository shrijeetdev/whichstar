import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';

test('worker serves cards, caches them and rejects junk', async () => {
  const store = new Map(); let calls = 0, auth;
  globalThis.caches = { default: { match: async k => store.get(k.url)?.clone(), put: async (k, r) => void store.set(k.url, r) } };
  globalThis.fetch = async (u, o) => { calls++; auth = o.headers.authorization; const p = new URL(u).pathname; return p.startsWith('/users/ghost') ? new Response('{}', { status: 404 }) : new Response(JSON.stringify(/repos|events/.test(p) ? [] : { login: 'Alice', id: 3, followers: 2, public_repos: 0, created_at: '2019-01-01' })); };
  const get = async (p, method = 'GET') => { const w = []; const r = await worker.fetch(new Request('https://x.dev' + p, { method }), { GITHUB_TOKEN: 'secret' }, { waitUntil: q => w.push(q) }); await Promise.all(w); return r; };
  const a = await get('/Alice.svg'), body = await a.text();
  assert.equal(a.headers.get('content-type'), 'image/svg+xml; charset=utf-8'); assert.match(body, /Alice is a/); assert.doesNotMatch(body, /secret/); assert.equal(auth, 'Bearer secret');
  const n = calls; await get('/alice.svg?bust=1'); assert.equal(calls, n);
  assert.equal((await (await get('/alice.json')).json()).login, 'Alice');
  assert.equal((await get('/ghost.svg')).status, 404);
  assert.equal((await get('/a%3Cb.svg')).status, 400);
  assert.equal((await get('/alice.svg', 'POST')).status, 405);
  assert.equal((await get('/x/y')).status, 404);
  assert.equal((await get('/')).status, 302);
});
