import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** Compact pit equipment, oriented along the car's direction of travel. */
export function addPit(
  scene: T.Scene,
  curve: T.CatmullRomCurve3,
  stop: number,
  index: number,
  title: string,
): void {
  const pieces: T.BufferGeometry[] = [];
  const add = (
    geometry: T.BufferGeometry,
    color: number,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) => {
    geometry.rotateX(rx);
    geometry.rotateY(ry);
    geometry.rotateZ(rz);
    geometry.translate(x, y, z);
    const c = new T.Color(color);
    const colors = new Float32Array(
      geometry.getAttribute("position").count * 3,
    );
    for (let i = 0; i < colors.length; i += 3) {
      colors[i] = c.r;
      colors[i + 1] = c.g;
      colors[i + 2] = c.b;
    }
    geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
    // All primitives use the same attributes and non-indexed layout for batching.
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    if (flat !== geometry) geometry.dispose();
    flat.deleteAttribute("uv");
    pieces.push(flat);
  };
  const box = (
    w: number,
    h: number,
    d: number,
    color: number,
    x: number,
    y: number,
    z: number,
    rz = 0,
  ) => add(new T.BoxGeometry(w, h, d), color, x, y, z, 0, 0, rz);
  const white = 0xe8e9e3,
    yellow = 0xf2c200,
    dark = 0x23272a,
    metal = 0x8c9390;
  // Open stall outline: no paint crosses the red racing trace at x = 1.53.
  box(0.065, 0.009, 5.8, white, 1.87, -0.015, 0);
  for (const [x, width] of [
    [-0.22, 3.3],
    [1.78, 0.18],
  ])
    box(width, 0.009, 0.065, white, x, -0.015, 2.9);
  // Four short marks sit just outside the tyres, keeping the centre unobstructed.
  for (const x of [-1.34, 1.34])
    for (const z of [-1.6, 1.6]) box(0.15, 0.012, 0.65, yellow, x, -0.012, z);

  // Spare slicks are horizontal stacks beyond the car envelope; each has a hub.
  for (const side of [-1, 1]) {
    const x = side * 3.05;
    for (let i = 0; i < 2; i++) {
      const y = 0.17 + i * 0.31;
      add(new T.CylinderGeometry(0.43, 0.43, 0.3, 16), dark, x, y, -1.85);
      add(
        new T.CylinderGeometry(0.21, 0.21, 0.012, 12),
        metal,
        x,
        y + 0.156,
        -1.85,
      );
      add(
        new T.CylinderGeometry(0.075, 0.075, 0.015, 10),
        0x363b3d,
        x,
        y + 0.164,
        -1.85,
      );
    }
  }
  // Toolbox and jack sit off the driving line, with a compact service silhouette.
  box(0.7, 0.67, 0.48, 0x393f40, -3.05, 0.32, 1.65);
  box(0.73, 0.065, 0.5, yellow, -3.05, 0.68, 1.65);
  for (const y of [0.19, 0.37, 0.55])
    box(0.49, 0.025, 0.012, metal, -3.05, y, 1.9);
  box(0.58, 0.08, 0.3, dark, 2.95, 0.06, 1.45);
  box(0.08, 0.78, 0.08, metal, 3.13, 0.43, 1.45, -0.28);
  box(0.32, 0.055, 0.06, yellow, 3.24, 0.82, 1.45);

  // Numbered, two-sided seven-segment placard avoids textures and font assets.
  box(0.07, 1.15, 0.07, metal, -3.2, 0.55, 2.55);
  box(0.65, 0.48, 0.07, yellow, -3.2, 1.18, 2.55);
  const digits = String(index + 1).slice(-2);
  const segments: Record<string, number[]> = {
    "0": [0, 1, 2, 4, 5, 6],
    "1": [2, 5],
    "2": [0, 2, 3, 4, 6],
    "3": [0, 2, 3, 5, 6],
    "4": [1, 2, 3, 5],
    "5": [0, 1, 3, 5, 6],
    "6": [0, 1, 3, 4, 5, 6],
    "7": [0, 2, 5],
    "8": [0, 1, 2, 3, 4, 5, 6],
    "9": [0, 1, 2, 3, 5, 6],
  };
  const layout = [
    [0, 0.15, 0.15, 0.025],
    [-0.075, 0.075, 0.025, 0.15],
    [0.075, 0.075, 0.025, 0.15],
    [0, 0, 0.15, 0.025],
    [-0.075, -0.075, 0.025, 0.15],
    [0.075, -0.075, 0.025, 0.15],
    [0, -0.15, 0.15, 0.025],
  ];
  [...digits].forEach((digit, i) => {
    const dx = (i - (digits.length - 1) / 2) * 0.25;
    for (const segment of segments[digit] ?? []) {
      const [sx, sy, w, h] = layout[segment];
      for (const face of [-1, 1])
        box(w, h, 0.008, dark, -3.2 + dx + sx, 1.18 + sy, 2.55 + face * 0.039);
    }
  });
  const geometry = mergeGeometries(pieces);
  for (const piece of pieces) piece.dispose();
  if (!geometry) return;
  const mesh = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }),
  );
  const point = curve.getPointAt(stop);
  const tangent = curve.getTangentAt(stop);
  mesh.position.set(point.x, 0, point.z);
  mesh.rotation.y = Math.atan2(tangent.x, tangent.z);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  scene.add(mesh);

  // Lettering is paint on the tarmac, with a transparent, lightly worn surface.
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 320;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.fillStyle = "#e8e9e3";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "900 245px 'Arial Narrow', Arial, sans-serif";
  context.fillText(title.toUpperCase(), 1024, 164, 1920);
  // Small gaps and deterministic flecks reveal the surface beneath the ink.
  context.globalCompositeOperation = "destination-out";
  for (let x = 155; x < 1900; x += 147) {
    context.fillRect(x, 143, 10, 33);
  }
  let seed = 541;
  for (let i = 0; i < 1800; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const x = seed % canvas.width;
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const y = seed % canvas.height;
    context.fillRect(x, y, 2 + (seed % 5), 1 + (seed % 2));
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  const paintMaterial = new T.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  paintMaterial.addEventListener("dispose", () => texture.dispose());
  const paintGeometry = new T.PlaneGeometry(5.6, 0.85);
  // Texture right is local -Z and its top is local -X.
  paintGeometry.rotateX(-Math.PI / 2);
  paintGeometry.rotateY(Math.PI / 2);
  paintGeometry.translate(-1.9, -0.008, 0);
  const paint = new T.Mesh(paintGeometry, paintMaterial);
  paint.position.copy(mesh.position);
  paint.rotation.y = mesh.rotation.y;
  scene.add(paint);
}
