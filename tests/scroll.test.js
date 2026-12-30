import test from 'node:test';
import assert from 'node:assert/strict';
import { stateAt } from '../src/js/scroll.js';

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
