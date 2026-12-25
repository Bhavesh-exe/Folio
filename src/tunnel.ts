import * as T from "three";

export function tunnel(scene: T.Scene) {
  // One-sided walls keep the same open view from an elevated or portrait camera.
  const concrete = new T.MeshStandardMaterial({
    color: 0xc9ccc8,
    roughness: 0.88,
  });
  const floor = new T.MeshStandardMaterial({
    color: 0xd5d7d5,
    roughness: 0.84,
  });
  const light = new T.MeshBasicMaterial({ color: 0xfafaf7 });
  const joint = new T.MeshStandardMaterial({ color: 0x999f9d });
  function panel(
    material: T.Material,
    width: number,
    height: number,
    x: number,
    y: number,
    z: number,
    side = 0,
  ) {
    const plane = new T.Mesh(new T.PlaneGeometry(width, height), material);
    plane.position.set(x, y, z);
    if (side) plane.rotation.y = (-side * Math.PI) / 2;
    else plane.rotation.x = -Math.PI / 2;
    plane.receiveShadow = true;
    scene.add(plane);
    return plane;
  }
  panel(concrete, 180, 240, 0, -0.06, 30);
  panel(floor, 11, 22, 0, 0, -3);
  for (const side of [-1, 1]) {
    panel(concrete, 22, 4.4, side * 5.5, 2.2, -3, side);
    panel(light, 22, 0.16, side * 5.48, 1.72, -3, side);
    panel(joint, 22, 0.09, side * 5.48, 0.05, -3, side);
    panel(light, 0.08, 22, side * 2.6, 0.002, -3);
    for (let z = -12; z < 8; z += 4) {
      panel(joint, 0.022, 4.4, side * 5.49, 2.2, z, side);
      panel(joint, 2.6, 0.016, side * 4.18, 0.002, z);
    }
  }
  // A single deforming strip meets the start of the circuit marking at z=8.
  // Both endpoints stay fixed when the middle lifts from the floor.
  const strip = new T.PlaneGeometry(0.105, 22, 1, 112);
  strip.rotateX(-Math.PI / 2);
  strip.translate(1.53, 0.008, -3);
  const raised = strip.attributes.position.clone();
  for (let i = 0; i < raised.count; i++) {
    const z = raised.getZ(i);
    const lift =
      Math.exp(-((z + 0.6) ** 2) / 6) *
      (1 - T.MathUtils.smoothstep(Math.abs(z), 4, 7));
    raised.setY(i, 0.008 + 0.26 * lift);
    raised.setX(i, raised.getX(i) + 0.085 * lift);
  }
  strip.morphAttributes.position = [raised];
  const trace = new T.Mesh(
    strip,
    new T.MeshStandardMaterial({ color: 0xd62828, side: T.DoubleSide }),
  );
  scene.add(trace);
  return {
    lift(amount: number) {
      trace.morphTargetInfluences![0] = amount;
    },
    setWet(wet: boolean) {
      floor.roughness = wet ? 0.46 : 0.84;
      floor.color.setHex(wet ? 0xbac4c8 : 0xd5d7d5);
    },
  };
}
