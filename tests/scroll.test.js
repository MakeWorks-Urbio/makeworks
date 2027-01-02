import test from 'node:test';
import assert from 'node:assert/strict';
import { frameTime, nextStop, spring, stateAt, tuneRatio } from '../src/js/scroll.js';

const pitch = 600, stops = Array.from({ length: 9 }, (_, i) => (i + 1) * pitch);

test('každé písmeno je na svém místě přesně na začátku své sekce', () => {
  assert.deepEqual(stateAt(0, stops, pitch, 0.92), { from: -1, to: -1, e: 1 });
  stops.forEach((s, i) => assert.deepEqual(stateAt(s, stops, pitch, 0.92), { from: i - 1, to: i, e: 1 }));
});

test('scroll nemá hluché místo: malý posun z klidu hned spustí další přechod', () => {
  for (let i = 0; i < 8; i++) {
    const s = stateAt(stops[i] + 30, stops, pitch, 0.92);
    assert.equal(s.to, i + 1);
    assert.ok(s.e > 0.05 && s.e < 0.1);
  }
});

test('cvaknutí kolečka vede vždy na sousední zastávku, za poslední se posouvá běžně', () => {
  const points = [0, ...stops, 6300];
  assert.equal(nextStop(0, points, 1), 600);
  assert.equal(nextStop(600, points, 1), 1200);
  assert.equal(nextStop(700, points, -1), 600);
  assert.equal(nextStop(6300, points, -1), 5400);
  assert.equal(nextStop(6300, points, 1), undefined);
  assert.equal(nextStop(7000, points, -1), undefined);
  assert.equal(nextStop(0, points, -1), undefined);
});

test('pohyb po cvaknutí se měkce rozjede, nepřejede cíl a do sekundy a půl dojede', () => {
  const s = { pos: 0, v: 0, to: 480 }, path = [];
  for (let t = 0; t < 1.5; t += 1 / 60) path.push(spring(s, 1 / 60).pos);
  assert.ok(path[0] < 10);
  assert.ok(path.every((p, i) => p <= 480 && (!i || p >= path[i - 1])));
  assert.equal(s.pos, 480);
});

test('pomalá grafika sníží rozlišení, 30Hz displej ho dostane zpět', () => {
  const weak = { ratio: 1 };
  assert.equal(tuneRatio(weak, 0.016), false);
  assert.equal(tuneRatio(weak, 0.033), true);
  assert.ok(weak.ratio < 0.7 && weak.ratio >= 0.6);
  const hz30 = { ratio: 1 };
  tuneRatio(hz30, 0.033); tuneRatio(hz30, 0.033);
  assert.equal(hz30.ratio, 1);
  assert.equal(tuneRatio(hz30, 0.033), false);
});

test('když nestačí ani nejnižší rozlišení, vypnou se stíny', () => {
  const q = { ratio: 1 };
  tuneRatio(q, 0.2); tuneRatio(q, 0.2);
  assert.equal(q.ratio, 0.6);
  assert.equal(q.plain, true);
  assert.equal(tuneRatio(q, 0.05), false);
});

test('zaseknutí po nečinnosti rozlišení nesníží, trvale pomalá grafika ano', () => {
  const run = list => { const s = { avg: 1 / 60, last: 0 }, q = { ratio: 1 }; for (const f of list) tuneRatio(q, frameTime(s, f)); return q.ratio; };
  const ok = Array(60).fill(1 / 60);
  for (const stall of [0.1, 0.9, 3600]) assert.equal(run([...ok, stall, ...ok, stall, ...ok]), 1);
  for (const weak of [0.033, 0.05, 0.2, 1]) { // tady už rozhoduje průměr, ne jednotlivé snímky
    const s = { avg: 1 / 60, last: 0 };
    for (let i = 0; i < 40; i++) frameTime(s, weak);
    assert.ok(tuneRatio({ ratio: 1 }, s.avg), `${weak} s`);
  }
});
