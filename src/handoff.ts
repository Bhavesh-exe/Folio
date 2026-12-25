import * as T from "three";

const ease = T.MathUtils.smoothstep;

// The car's local +Z is its nose. Roll from the lateral pit view into
// a plan view with +Z down, then turn the car underneath the camera.
export function frameAbout(
  camera: T.PerspectiveCamera, car: T.Group, width: number, height: number,
  arrival: number, spin: number, zoom: number,
) {
  const center = car.position.clone().setY(0.52);
  const overhead = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0));
  const heading = car.rotation.y;
  overhead.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), heading));
  camera.quaternion.slerp(overhead, arrival);
  car.rotateY(Math.PI * spin);
  // After the half turn local +Z points up-screen. Rise behind the
  // driver-facing controls and tighten the lens without passing the halo.
  center.lerp(new T.Vector3(0, 0.738, 0.19).applyQuaternion(car.quaternion).add(car.position), zoom);
  camera.rotateX(0.38 * zoom);
  const distance = T.MathUtils.lerp(camera.position.distanceTo(center), 11.5, arrival);
  camera.position.set(0, 0, distance * Math.pow(1.18 / distance, zoom))
    .applyQuaternion(camera.quaternion).add(center);
  const aspect = width / height;
  const parkedZoom = Math.min(1, aspect * (width <= 760 ? 1.05 : 1.36));
  camera.zoom = T.MathUtils.lerp(camera.zoom, parkedZoom, arrival) * (1 + 0.95 * zoom);
  const shift = (width <= 760 ? 0.28 : 0.25) * arrival * (1 - ease(spin, 0, 0.85));
  camera.setViewOffset(width, height, -shift * width, 0, width, height);
}

export function handoff(y: number, about: number, garage: number, height: number, mobile: boolean) {
  const remaining = (garage - y) / height;
  // Lift the steering mesh as the lens closes in, before revealing labels.
  const lift = 1 - ease(remaining, mobile ? 0.09 : 0.20, mobile ? 0.30 : 0.60);
  return {
    arrival: ease(y, about - height * 0.97, about),
    spin: mobile ? 0 : 1 - ease(remaining, 0.94, 1.72),
    zoom: mobile ? 0 : 1 - ease(remaining, 0.32, 0.94),
    carOpacity: 1 - lift,
    garageOpacity: lift,
    labels: 1 - ease(remaining, 0, mobile ? 0.10 : 0.22),
  };
}
