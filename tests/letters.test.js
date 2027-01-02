import test from 'node:test';
import assert from 'node:assert/strict';
import { LETTERS } from '../src/js/letters.js';

const ctx = new Proxy({}, { get: () => () => {}, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const machine = key => LETTERS.find(([k]) => k === key)[1]({});

// stroj po `start` sekundách běhu, energie po najetí myší doznívá jako v main.js
function play(m, start, onFrame) {
  for (let f = 0, t = start, e = 0.3; f < 60; f++, t += 1 / 60, e *= 0.92) { m.update(t, 1 / 60, e); onFrame(); }
}

test('kontrolky serveru po hodinách běhu nezačnou zběsile blikat', () => {
  const m = machine('E'), leds = [];
  m.group.traverse(o => { if (o.material?.isMeshBasicMaterial) leds.push(o.material); });
  assert.equal(leds.length, 27);
  let prev = null, flips = 0;
  play(m, 4 * 3600, () => {
    const now = leds.map(l => l.color.getHex());
    if (prev) flips += now.filter((c, i) => c !== prev[i]).length;
    prev = now;
  });
  assert.ok(flips < 27 * 4, `${flips} přepnutí za sekundu`);
});

test('barevníky tiskového stroje se po hodinách běhu hýbou plynule', () => {
  const m = machine('R'), inks = m.group.children.filter(o => o.position.x === -1.07);
  assert.equal(inks.length, 4);
  let prev = null, jump = 0;
  play(m, 4 * 3600, () => {
    const now = inks.map(k => k.position.z);
    if (prev) jump = Math.max(jump, ...now.map((z, i) => Math.abs(z - prev[i])));
    prev = now;
  });
  assert.ok(jump < 0.01, `skok ${jump}`);
});
