import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, TYPES, kelvin, spectral, summarise, observe, LOGIN } from '../src/engine.js';
import { card } from '../src/card.js';
import { sky, place } from '../src/sky.js';

import SAMPLES from '../src/samples.js';
import FAMOUS from '../src/famous.js';

test('every type is reachable and renders a safe card', () => {
  assert.deepEqual(Object.keys(SAMPLES).sort(), Object.keys(TYPES).sort());
  for (const [type, s] of Object.entries(SAMPLES)) {
    assert.equal(classify(s), type);
    const svg = card(observe(s));
    assert.doesNotMatch(svg, /undefined|NaN|<script|https?:\/\/(?!www\.w3\.org)/);
    assert.ok(svg.length < 40000, `${type} card is ${svg.length} bytes`);
  }
});
test('known accounts land where they should', () => {
  const t = Object.fromEntries(FAMOUS.map(f => [f.login, classify(f)]));
  assert.equal(t.torvalds, 'blackhole'); assert.equal(t.antirez, 'supernova'); assert.equal(t.octocat, 'neutron'); assert.equal(t.tj, 'redsuper'); assert.equal(t.shrijeetdev, 'sunlike');
});
test('red stars are red and blue stars are blue', () => {
  for (const f of [...FAMOUS, ...Object.values(SAMPLES)]) { const o = observe(f); if (/^Blue/.test(o.name)) assert.ok(o.rgb[2] > o.rgb[0], o.login); if (/^Red/.test(o.name)) assert.ok(o.rgb[0] > o.rgb[2] * 2, o.login); }
});
test('temperature is monotonic and the Sun is G2V', () => {
  let last = 0;
  for (let r = 0; r < 120; r += 0.1) { const k = kelvin(r); assert.ok(k >= last); last = k; }
  assert.equal(spectral(5772, 10), 'G2V');
});
test('rate uses the real span when the event page is full', () => {
  const now = Date.now(), ev = Array.from({ length: 100 }, (_, i) => ({ created_at: new Date(now - i * 36e5 * 0.48).toISOString() }));
  const s = summarise({ login: 'a', id: 1, followers: 0, created_at: '2015-01-01' }, [], ev, now);
  assert.ok(s.rate > 45 && s.rate < 55, s.rate);
  assert.equal(s.idleDays, 0);
});
test('login check rejects anything that is not a GitHub username', () => {
  for (const ok of ['a', 'torvalds', 'a--b', 'a-', 'a_corp']) assert.match(ok, LOGIN);
  for (const bad of ['', '-a', 'a b', '<svg>', '../x', 'a"b', 'x'.repeat(60), 'dependabot[bot]']) assert.doesNotMatch(bad, LOGIN);
});
test('sky holds from 0 to 2000 visitors and stays in frame', () => {
  for (const n of [0, 1, 8, 2000]) {
    const svg = sky(Array.from({ length: n + 1 }, (_, i) => ({ login: 'u' + i, id: i * 7919 + 1, type: 'sunlike', kelvin: 5772 })));
    assert.doesNotMatch(svg, /undefined|NaN/);
    assert.ok(svg.length < 600000, svg.length);
  }
  for (let i = 0; i < 2000; i++) { const [x, y] = place(i * 31, i); assert.ok(x > 20 && x < 900 && y > 15 && y < 375, [x, y].join()); }
});
