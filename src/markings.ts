import * as T from "three";

/** Small, painted circuit details, sampled in the same distance coordinates as the road. */
export function addMarkings(
  scene: T.Scene,
  curve: T.CatmullRomCurve3,
  length: number,
): void {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const white = new T.Color(0xe8e9e3);
  const red = new T.Color(0xb92525);
  const dark = new T.Color(0x45494a);
  const barrier = new T.Color(0x858b88);
  const point = (distance: number, offset: number, height: number) => {
    const t = (((distance / length) % 1) + 1) % 1;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    return [p.x + tangent.z * offset, height, p.z - tangent.x * offset];
  };
  const quad = (
    a: number[],
    b: number[],
    c: number[],
    d: number[],
    color: T.Color,
  ) => {
    const base = positions.length / 3;
    for (const p of [a, b, c, d]) {
      positions.push(...p);
      colors.push(color.r, color.g, color.b);
    }
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  const strip = (
    start: number,
    end: number,
    left: number,
    right: number,
    color: T.Color,
    y = -0.008,
  ) => {
    quad(
      point(start, left, y),
      point(start, right, y),
      point(end, right, y),
      point(end, left, y),
      color,
    );
  };

  // Alternate short sections on the existing bend kerbs. Subdivision follows the
  // spline closely enough that the paint stays within the neutral backing.
  for (const [start, end, side] of [
    [0.15, 0.27, -1],
    [0.34, 0.46, -1],
    [0.55, 0.64, 1],
    [0.69, 0.79, -1],
    [0.83, 0.91, -1],
  ]) {
    const begin = start * length;
    const finish = end * length;
    const count = Math.ceil((finish - begin) / 0.7);
    for (let i = 0; i < count; i++) {
      const a = T.MathUtils.lerp(begin, finish, i / count);
      const b = T.MathUtils.lerp(begin, finish, (i + 1) / count);
      strip(a, b, side * 3.24, side * 3.54, i % 2 ? white : red);
    }
  }

  // Start boxes are staggered on the first straight and leave the red line clear.
  for (let row = 0; row < 5; row++) {
    const s = 10 + row * 2.35;
    const center = row % 2 ? -1.78 : 2.65;
    const l = center - 0.91;
    const r = center + 0.91;
    strip(s, s + 1.2, l, l + 0.055, white);
    strip(s, s + 1.2, r - 0.055, r, white);
    strip(s + 1.145, s + 1.2, l, r, white);
  }
  // A short checker band stops on either side of the continuous red trace.
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 28; col++) {
      const l = -3.5 + col * 0.25;
      const r = l + 0.25;
      if (r > 1.36 && l < 1.7) continue;
      strip(
        8.6 + row * 0.25,
        8.85 + row * 0.25,
        l,
        r,
        (row + col) % 2 ? white : dark,
      );
    }
  }
  // Braking reference ticks stay at the outside edge and carry no invented numbers.
  for (const fraction of [0.13, 0.32, 0.53, 0.67, 0.81]) {
    for (let i = 0; i < 3; i++) {
      const s = fraction * length - i * 1.2;
      strip(s, s + 0.11, 3.18, 3.58, white);
    }
  }
  // Low, separated concrete segments sit beyond the road, away from the tunnel.
  for (let s = length * 0.12; s < length * 0.92; s += 3.5) {
    for (const side of [-1, 1]) {
      const offset = side * 4.65;
      quad(
        point(s, offset, -0.06),
        point(s + 3.15, offset, -0.06),
        point(s + 3.15, offset, 0.42),
        point(s, offset, 0.42),
        barrier,
      );
      quad(
        point(s, offset, 0.42),
        point(s + 3.15, offset, 0.42),
        point(s + 3.15, offset + side * 0.18, 0.42),
        point(s, offset + side * 0.18, 0.42),
        barrier,
      );
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      side: T.DoubleSide,
    }),
  );
  mesh.receiveShadow = true;
  scene.add(mesh);
}
