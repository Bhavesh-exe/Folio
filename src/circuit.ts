import { addMarkings } from "./markings.ts";
import { wetSurface } from "./wet.ts";
import * as T from "three";

// Keep the project drive on the forward section of the circuit. The return
// loop closes the mesh beyond the camera's route, after the About handoff.
export function projectRoute(count: number, length: number) {
  const stops = Array.from({ length: count }, (_, i) =>
    (28 + 48 * i / Math.max(1, count - 1)) / length,
  );
  return { stops, exit: count ? stops[count - 1] + 10 / length : 25 / length };
}

export function circuit(scene: T.Scene) {
  const points = [
    [0, 0],
    [0, 14],
    [0, 26],
    [0, 32],
    [-1, 40],
    [-3.4, 48],
    [-5.8, 56],
    [-8.2, 64],
    [-9.2, 72],
    [-9.2, 80],
    [-9.2, 94],
    [-15, 109],
    [-37, 116],
    [-55, 97],
    [-53, 52],
    [-39, 22],
    [-43, -8],
    [-24, -31],
    [-5, -29],
    [0, -18],
  ];
  const curve = new T.CatmullRomCurve3(
    points.map(([x, z]) => new T.Vector3(x, 0, z)),
    true,
  );
  curve.arcLengthDivisions = 1200;
  const length = curve.getLength();

  // A small deterministic, repeating aggregate map avoids an external asset and
  // keeps both transfer and GPU memory costs low.
  const pixels = new Uint8Array(128 * 128 * 4);
  let seed = 1947;
  for (let i = 0; i < pixels.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const value = 232 + (seed >>> 28);
    pixels[i] = pixels[i + 1] = pixels[i + 2] = value;
    pixels[i + 3] = 255;
  }
  const aggregate = new T.DataTexture(pixels, 128, 128, T.RGBAFormat);
  aggregate.wrapS = aggregate.wrapT = T.RepeatWrapping;
  aggregate.colorSpace = T.SRGBColorSpace;
  // Filter the fine grain as the road moves through the camera's view.
  aggregate.generateMipmaps = true;
  aggregate.minFilter = T.LinearMipmapLinearFilter;
  aggregate.magFilter = T.LinearFilter;
  aggregate.needsUpdate = true;
  const asphalt = new T.MeshStandardMaterial({
    color: 0x45494a,
    map: aggregate,
    roughness: 0.94,
    side: T.DoubleSide,
  });

  // Build a ribbon in distance coordinates so the loop joins smoothly and
  // texture and markings retain consistent dimensions around each bend.
  function ribbon(
    width: number,
    offset: number,
    elevation: number,
    material: T.MeshStandardMaterial,
    start = 0,
    end = 1,
  ) {
    const vertices: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const steps = Math.max(1, Math.ceil((end - start) * 480));
    for (let i = 0; i <= steps; i++) {
      const t = T.MathUtils.lerp(start, end, i / steps);
      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      // The interrupted racing line straightens to meet the physical strip
      // at the rear of the tunnel. Keep the asphalt and edges on the spline.
      const join =
        end < 1 ? T.MathUtils.smoothstep(t, end - 6 / length, end) : 0;
      for (const [j, dx] of [
        offset - width / 2,
        offset + width / 2,
      ].entries()) {
        vertices.push(
          T.MathUtils.lerp(point.x + tangent.z * dx, dx, join),
          elevation,
          point.z - tangent.x * dx * (1 - join),
        );
        uvs.push((j * width) / 4, (t * length) / 4);
      }
      const j = i * 2;
      if (i) indices.push(j - 2, j, j - 1, j - 1, j, j + 1);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(vertices, 3),
    );
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry, material);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return geometry;
  }
  const road = ribbon(8, 0, -0.025, asphalt);
  const edge = new T.MeshStandardMaterial({
    color: 0xfafaf7,
    side: T.DoubleSide,
  });
  for (const side of [-1, 1]) ribbon(0.15, side * 3.72, -0.015, edge);

  // Quiet, neutral kerbs sit inside the edge marks on the principal bends.
  // Each colour is batched into a single geometry by merging its strip data.
  const kerbPositions: number[] = [];
  const kerbIndices: number[] = [];
  const appendKerb = (start: number, end: number, side: number) => {
    const steps = Math.ceil((end - start) * 480);
    const base = kerbPositions.length / 3;
    for (let i = 0; i <= steps; i++) {
      const t = T.MathUtils.lerp(start, end, i / steps);
      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      for (const dx of [side * 3.22, side * 3.56]) {
        kerbPositions.push(
          point.x + tangent.z * dx,
          -0.012,
          point.z - tangent.x * dx,
        );
      }
      const j = base + i * 2;
      if (i) kerbIndices.push(j - 2, j, j - 1, j - 1, j, j + 1);
    }
  };
  // Paint and backing use the same distances along the inside of each bend.
  const kerbRuns = [
    [32, 45, -1],
    [60, 73, 1],
    [97, 121, -1],
    [138, 160, -1],
  ];
  for (const [start, end, side] of kerbRuns)
    appendKerb(start / length, end / length, side);
  const kerbGeometry = new T.BufferGeometry();
  kerbGeometry.setAttribute(
    "position",
    new T.Float32BufferAttribute(kerbPositions, 3),
  );
  kerbGeometry.setIndex(kerbIndices);
  kerbGeometry.computeVertexNormals();
  const kerbs = new T.Mesh(
    kerbGeometry,
    new T.MeshStandardMaterial({
      color: 0x9a9e99,
      roughness: 0.95,
      side: T.DoubleSide,
    }),
  );
  kerbs.receiveShadow = true;
  scene.add(kerbs);

  // Find the crossings on the first and last straight, rather than approximating
  // them by whole mesh segments. The red line is absent inside the tunnel.
  function crossing(targetZ: number, lo: number, hi: number) {
    const increasing = curve.getPointAt(hi).z > curve.getPointAt(lo).z;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      const below = curve.getPointAt(mid).z < targetZ;
      if (below === increasing) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }
  const start = crossing(8, 0, 0.1);
  const end = crossing(-14, 0.9, 1);
  ribbon(
    0.105,
    1.53,
    0.008,
    new T.MeshStandardMaterial({
      color: 0xd62828,
      side: T.DoubleSide,
    }),
    start,
    end,
  );

  addMarkings(scene, curve, length, kerbRuns);
  let reflection: ReturnType<typeof wetSurface> | undefined;
  function clearReflection() {
    if (!reflection) return;
    scene.remove(reflection);
    reflection.geometry.dispose();
    reflection.dispose();
    reflection = undefined;
  }
  return {
    curve,
    length,
    setWet(wet: boolean) {
      if (wet && !reflection) {
        reflection = wetSurface(road);
        scene.add(reflection);
      }
      if (!wet) clearReflection();
      edge.roughness = wet ? 0.32 : 1;
      asphalt.roughness = wet ? 0.29 : 0.94;
      asphalt.color.setHex(wet ? 0x242c33 : 0x45494a);
    },
    dispose() {
      clearReflection();
      aggregate.dispose();
    },
  };
}
