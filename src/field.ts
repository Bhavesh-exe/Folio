// Decorative paths in car coordinates. Seeded prefixes let quality changes
// remove strands without moving the remaining ones.
export function field(count: number, seed = 2718) {
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const bell = (v: number) => Math.exp(-v * v);
  const steps = 96;
  const vertices = new Float32Array(count * (steps + 1) * 3);
  const phase = new Float32Array(count * (steps + 1));
  let index = 0;
  for (let line = 0; line < count; line++) {
    const across = (random() - 0.5) * 3.8;
    const height = 0.12 + random() * 1.35;
    const start = random();
    const side = Math.sign(across);
    const x = Math.abs(across);
    for (let j = 0; j <= steps; j++) {
      const z = 6 - (j * 14) / steps;
      const nose = bell((z - 1.65) / 1.15);
      const cockpit = bell((z + 0.63) / 1.48);
      const wing = bell((z + 2.18) / 0.64);
      const tyres = bell((Math.abs(z) - (z > 0 ? 1.38 : 1.65)) / 0.78);
      const wake = Math.min(1, Math.max(0, (-z - 2) / 4));
      const outer = Math.min(1, Math.max(0, (x - 0.51) / 0.26));
      const bypass = outer * (1 - Math.min(1, height / 1.45));
      const drift = 0.095 * Math.sin(z * 2.1 + start * 6.28) * wake;
      const split = (0.48 * tyres + 0.3 * cockpit + 0.18 * nose) * bypass;
      const lift =
        (0.5 * nose + 1.07 * cockpit + 0.67 * wing) * (1 - outer) +
        outer * (0.34 * tyres + 0.22 * wing);
      vertices[index * 3] = across * (1 + wake * 0.29) + side * split + drift;
      vertices[index * 3 + 1] =
        height + lift * (1 - height * 0.53) + drift * 0.65;
      vertices[index * 3 + 2] = z;
      phase[index++] = start;
    }
  }
  return { vertices, phase, steps };
}
