import { readFile, stat } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import { Box3, Quaternion, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const paths = process.argv.slice(2);
if (!paths.length) paths.push("public/car-desktop.glb", "public/car-phone.glb");
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
await MeshoptDecoder.ready;
const vec = (v) => v.toArray().map((n) => Number(n.toFixed(6)));
const distance = (a, b) => Number(a.distanceTo(b).toFixed(6));
const parse = (buffer) =>
  loader.parseAsync(
    buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength,
    ),
    "",
  );

function inspect(gltf) {
  const root = gltf.scene;
  root.updateMatrixWorld(true);
  const bounds = new Box3().setFromObject(root);
  const center = bounds.getCenter(new Vector3());
  const size = bounds.getSize(new Vector3());
  const errors = [];
  let meshes = 0,
    triangles = 0;
  const materials = new Set();
  root.traverse((object) => {
    if (!object.isMesh) return;
    meshes++;
    const geometry = object.geometry;
    const count =
      geometry.index?.count ?? geometry.attributes.position?.count ?? 0;
    const instances = object.isInstancedMesh ? object.count : 1;
    triangles += (count / 3) * instances;
    for (const material of Array.isArray(object.material)
      ? object.material
      : [object.material])
      if (material) materials.add(material);
    if (!geometry.attributes.position || count % 3)
      errors.push(`${object.name}: invalid triangle geometry`);
  });
  if (bounds.isEmpty() || !size.toArray().every(Number.isFinite))
    errors.push("Invalid or empty bounds");
  if (!meshes) errors.push("No meshes found");
  const pivots = {};
  for (const suffix of ["FL", "FR", "RL", "RR"]) {
    const wheel = root.getObjectByName(`Wheel_${suffix}`);
    const steer = suffix.startsWith("F")
      ? root.getObjectByName(`Steer_${suffix}`)
      : null;
    if (!wheel) {
      errors.push(`Missing Wheel_${suffix}`);
      continue;
    }
    if (suffix.startsWith("F") && !steer)
      errors.push(`Missing Steer_${suffix}`);
    if (steer && !steer.getObjectById(wheel.id))
      errors.push(`Wheel_${suffix} is not under its steering pivot`);
    const pivot = wheel.getWorldPosition(new Vector3());
    const wheelBounds = new Box3().setFromObject(wheel);
    const wheelCenter = wheelBounds.getCenter(new Vector3());
    const wheelSize = wheelBounds.getSize(new Vector3());
    const originalWheel = wheel.quaternion.clone();
    wheel.rotateX(Math.PI / 4);
    root.updateMatrixWorld(true);
    const rollPivot = wheel.getWorldPosition(new Vector3());
    const rollCenter = new Box3().setFromObject(wheel).getCenter(new Vector3());
    wheel.quaternion.copy(originalWheel);
    root.updateMatrixWorld(true);
    const result = {
      pivot: vec(pivot),
      boundsCenter: vec(wheelCenter),
      boundsSize: vec(wheelSize),
      pivotToBoundsCenter: distance(pivot, wheelCenter),
      rollPivotDrift: distance(pivot, rollPivot),
      rollBoundsCenterDrift: distance(wheelCenter, rollCenter),
      rollAxisWorld: vec(
        new Vector3(1, 0, 0).applyQuaternion(
          wheel.getWorldQuaternion(new Quaternion()),
        ),
      ),
    };
    if (steer) {
      const originalSteer = steer.quaternion.clone();
      const steerPosition = steer.getWorldPosition(new Vector3());
      const before = wheel.getWorldPosition(new Vector3());
      const axis = new Vector3(0, 1, 0).applyQuaternion(
        steer.getWorldQuaternion(new Quaternion()),
      );
      steer.rotateY(Math.PI / 6);
      root.updateMatrixWorld(true);
      result.steering = {
        pivot: vec(steerPosition),
        axisWorld: vec(axis),
        pivotDrift: distance(
          steerPosition,
          steer.getWorldPosition(new Vector3()),
        ),
        wheelPivotMovement: distance(
          before,
          wheel.getWorldPosition(new Vector3()),
        ),
      };
      steer.quaternion.copy(originalSteer);
      root.updateMatrixWorld(true);
    }
    if (result.pivotToBoundsCenter > 0.05)
      errors.push(
        `Wheel_${suffix}: pivot is more than 5 cm from bounds center`,
      );
    if (result.rollPivotDrift > 0.00001)
      errors.push(`Wheel_${suffix}: roll pivot moved`);
    if (result.steering && result.steering.pivotDrift > 0.00001)
      errors.push(`Steer_${suffix}: steering pivot moved`);
    pivots[suffix] = result;
  }
  return {
    bounds: {
      min: vec(bounds.min),
      max: vec(bounds.max),
      center: vec(center),
      size: vec(size),
    },
    meshes,
    triangles,
    materials: materials.size,
    pivots,
    errors,
  };
}

let failed = false;
for (const path of paths) {
  try {
    const buffer = await readFile(path);
    await parse(buffer); // Warm the decoder and loader before timing.
    const start = performance.now();
    const gltf = await parse(buffer);
    const warmParseMs = Number((performance.now() - start).toFixed(3));
    const report = {
      path,
      bytes: (await stat(path)).size,
      warmParseMs,
      ...inspect(gltf),
    };
    const limit = path.endsWith("car-phone.glb") ? 40000 : 80000;
    if (report.triangles >= limit) report.errors.push("Triangle budget exceeded");
    if (report.errors.length) failed = true;
    console.log(JSON.stringify(report));
  } catch (error) {
    failed = true;
    console.log(JSON.stringify({ path, errors: [error.message] }));
  }
}
if (failed) process.exitCode = 1;
