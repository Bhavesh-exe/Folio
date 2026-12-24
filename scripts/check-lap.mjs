import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { field } from "../src/field.ts";
import { circuit } from "../src/circuit.ts";
import { tunnel } from "../src/tunnel.ts";
import { frame, progressAt } from "../src/lap.ts";

const sparse = field(32);
const full = field(96);
assert.deepEqual(
  full.vertices.slice(0, sparse.vertices.length),
  sparse.vertices,
);
assert.ok(full.vertices.every(Number.isFinite));
assert.notDeepEqual(field(32, 2719).vertices, sparse.vertices);
const scene = new T.Scene();
const track = circuit(scene);
const { curve, length } = track;
const road = scene.children[0].material;
const dry = [road.color.getHex(), road.roughness];
const markings = scene.children.find((m) => m.geometry.getAttribute("color"));
assert(markings && markings.geometry.index.count > 300);
assert(markings.geometry.attributes.position.array.every(Number.isFinite));
const dryCount = scene.children.length;
track.setWet(true);
track.setWet(true);
assert.equal(scene.children.length, dryCount + 1);
const mirror = scene.children.find((m) => m.isReflector);
assert(mirror && mirror.material.transparent);
let freed = false;
mirror.getRenderTarget().addEventListener("dispose", () => {
  freed = true;
});
assert.ok(road.roughness < dry[1]);
track.setWet(false);
assert(freed);
assert.equal(scene.children.length, dryCount);
assert.deepEqual([road.color.getHex(), road.roughness], dry);
assert.ok(curve.getPointAt(0).distanceTo(curve.getPointAt(1)) < 1e-6);
const red = scene.children.find((m) => m.material.color.getHex() === 0xd62828);
const studio = tunnel(scene);
const trace = scene.children.find((m) => m.morphTargetInfluences?.length);
for (const amount of [0, 0.5, 1]) {
  studio.lift(amount);
  for (const i of [0, 1]) {
    const a = trace.getVertexPosition(
      trace.geometry.attributes.position.count - 2 + i,
      new T.Vector3(),
    );
    const b = red.getVertexPosition(i, new T.Vector3());
    assert.ok(a.distanceTo(b) < 1e-5, "Red strip must meet the circuit");
    const rear = trace.getVertexPosition(i, new T.Vector3());
    const last = red.getVertexPosition(
      red.geometry.attributes.position.count - 2 + i,
      new T.Vector3(),
    );
    assert.ok(rear.distanceTo(last) < 1e-5, "Red strip must join at the rear");
  }
}
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
for (const [w, h] of [
  [320, 640],
  [390, 844],
  [360, 900],
  [768, 1024],
  [1440, 900],
  [844, 390],
]) {
  const mobile = w <= 760;
  const { scene: car } = await loader.parseAsync(
    readFileSync(mobile ? "public/car-phone.glb" : "public/car-desktop.glb")
      .buffer,
    "",
  );
  const cam = new T.PerspectiveCamera(36, w / h, 0.05, 220);
  const point = new T.Vector3();
  const matrix = new T.Matrix4();
  for (const count of [0, 1, 3, 6]) {
    const anchors = [
      0,
      ...Array.from({ length: count }, (_, i) => h * (1.1 + i)),
      (count ? count + 0.75 : 0.45) * h,
    ];
    const distances = [
      0,
      ...Array.from(
        { length: count },
        (_, i) => 0.19 + (0.68 * i) / Math.max(1, count - 1),
      ),
      count ? 0.94 : 25 / length,
    ];
    const sample = (i) => {
      const y = (i / 100) * anchors.at(-1);
      const t = T.MathUtils.smoothstep(
        y,
        0,
        h * (count ? (mobile ? 0.53 : 0.72) : 0.42),
      );
      const p = progressAt(y, anchors, distances);
      const pos = curve.getPointAt(p),
        ahead = curve.getPointAt(p + 0.006);
      car.position.copy(pos);
      car.lookAt(ahead);
      car.updateMatrixWorld();
      frame(cam, pos, ahead, w, h, t, count > 0);
      cam.updateMatrixWorld();
      const center = point.copy(pos).project(cam);
      assert.ok(Math.abs(center.x) < 1 && Math.abs(center.y) < 1);
      if (!count && i % 2 === 0) {
        // Project the real model through the whole exit, including the side view.
        car.traverse((mesh) => {
          if (!mesh.isMesh) return;
          const vertices = mesh.geometry.attributes.position;
          matrix
            .multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
            .multiply(mesh.matrixWorld);
          for (let j = 0; j < vertices.count; j++) {
            point.fromBufferAttribute(vertices, j).applyMatrix4(matrix);
            assert.ok(
              Math.abs(point.x) < 0.99 && Math.abs(point.y) < 0.99,
              `Car cropped at ${w}×${h}, sample ${i}, NDC (${point.x}, ${point.y})`,
            );
          }
        });
      }
      return [
        ...cam.matrixWorld.elements,
        ...cam.projectionMatrix.elements,
        ...car.matrixWorld.elements,
      ];
    };
    const poses = Array.from({ length: 101 }, (_, i) => sample(i));
    for (let i = 100; i >= 0; i--) assert.deepEqual(sample(i), poses[i]);
  }
  console.log(w, h, "camera, crop and reverse pass");
}
track.dispose();
