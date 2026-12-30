// Převod polohy scrollu na stav scény: ze kterého písmene (from), na které (to) a jak daleko (e = 0…1). −1 je úvodní mozaika.
// Přechod začíná hned, jak se opustí předchozí písmeno; `arrive` říká, v jaké části úseku je nové písmeno na místě.
export function stateAt(y, stops, pitch, arrive) {
  let i = -1;
  while (i + 1 < stops.length && stops[i + 1] - pitch < y) i++;
  if (i < 0) return { from: -1, to: -1, e: 1 };
  return { from: i - 1, to: i, e: Math.min(1, (y - (stops[i] - pitch)) / (pitch * arrive)) };
}
