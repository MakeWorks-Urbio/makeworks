// Převod polohy scrollu na stav scény: ze kterého písmene (from), na které (to) a jak daleko (e = 0…1). −1 je úvodní mozaika.
// Přechod začíná hned, jak se opustí předchozí písmeno; `arrive` říká, v jaké části úseku je nové písmeno na místě.
export function stateAt(y, stops, pitch, arrive) {
  let i = -1;
  while (i + 1 < stops.length && stops[i + 1] - pitch < y) i++;
  if (i < 0) return { from: -1, to: -1, e: 1 };
  return { from: i - 1, to: i, e: Math.min(1, (y - (stops[i] - pitch)) / (pitch * arrive)) };
}

// Nejbližší zastávka ve směru kolečka; undefined = žádná další není a stránka se posouvá běžně.
export const nextStop = (y, points, dir) => dir > 0 ? points.find(p => p > y + 2) : y > points.at(-1) + 2 ? undefined : points.findLast(p => p < y - 2);

// Kriticky tlumená pružina: měkký rozjezd i dojezd, další cvaknutí jen plynule naváže na dosavadní rychlost.
export function spring(s, dt, w = 6.5) {
  const x = s.pos - s.to, n = (s.v + w * x) * dt, k = Math.exp(-w * dt);
  s.pos = s.to + (x + n) * k; s.v = (s.v - w * n) * k;
  if (Math.abs(s.pos - s.to) < 0.4 && Math.abs(s.v) < 8) { s.pos = s.to; s.v = 0; }
  return s;
}

// Průměrná doba snímku (s). Ojedinělé zaseknutí, třeba návrat do panelu, se nepočítá; trvalé zpomalení ano.
export function frameTime(s, real) {
  if (real < s.avg * 3 || s.last >= s.avg * 3) s.avg += (Math.min(real, s.avg * 3) - s.avg) * 0.12;
  s.last = real;
  return s.avg;
}

// Rozlišení 3D podle naměřené doby snímku (s). Když snížení nepomohlo, brzdí něco jiného (třeba 30 Hz displej) a vrací se zpět.
export function tuneRatio(q, frame) {
  if (q.locked || frame < 0.021) return false;
  if (q.before && frame < 0.037 && frame > q.before.frame * 0.93) { q.ratio = q.before.ratio; q.locked = true; return true; }
  if (q.ratio <= 0.6) { q.plain = q.locked = true; return true; } // níž už ne, zbývá vypnout stíny
  q.before = { ratio: q.ratio, frame };
  q.ratio = Math.max(0.6, q.ratio * Math.max(0.6, Math.sqrt(0.014 / frame)));
  return true;
}
