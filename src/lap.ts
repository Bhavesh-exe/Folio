import * as T from "three";

// The same composition as scripts/posters.py. Keep perspective fixed for a
// given poster and adjust its crop with the viewport before the camera moves.
export function frame(
  camera: T.PerspectiveCamera,
  point: T.Vector3,
  ahead: T.Vector3,
  width: number,
  height: number,
  transition: number,
  hasWork: boolean,
  pitYaw?: number,
) {
  const aspect = width / height;
  const narrow = width <= 760;
  const phone = pitYaw === undefined && narrow && (height > 520 || aspect <= 1);
  const reference = phone ? 390 / 844 : 1.6;
  const distance = (phone ? 10.3 : 12.2) / reference;
  // Use the desktop lens and camera position throughout the planned lap.
  // Scale the field of view to contain the car on a narrow screen.
  const crop = pitYaw !== undefined
    ? Math.min(1.85 / reference, aspect * 0.94, Math.max(0.9, aspect / reference))
    : (Math.min(aspect, 1.85) / reference) * (phone && hasWork ? 1.21 : 1);
  camera.aspect = aspect;
  const trackZoom = pitYaw !== undefined ? Math.min(1.02, aspect * 1.04) : hasWork
    ? narrow
      ? Math.min(1.12, aspect * 1.32)
      : Math.min(1, aspect * 0.76)
    : narrow
      ? Math.min(1, aspect / 0.45)
      : 1;
  camera.zoom =
    T.MathUtils.lerp(crop, trackZoom, transition) *
    (phone ? 1 - 0.32 * Math.sin(Math.PI * transition) : 1);
  camera.position.set(0.81, 0.235, 0.585).multiplyScalar(distance);
  const exit = pitYaw === undefined
    ? new T.Vector3(6, narrow && !hasWork ? 21 : 14, -8)
    : new T.Vector3(6 * Math.cos(pitYaw), 16, -6 * Math.sin(pitYaw));
  // Interpolating a straight chord across the car cuts through the phone crop.
  // Follow a constant-clearance arc as the view rises over the sidepod.
  const radius = T.MathUtils.lerp(
    camera.position.length(),
    exit.length(),
    transition,
  );
  camera.position.lerp(exit, transition).setLength(radius).add(point);
  const target = point.clone().lerp(ahead, transition * (1 - transition));
  target.y = 0.52;
  camera.lookAt(target);
  const offsetX = pitYaw === undefined && hasWork && !narrow ? 0.26 : 0;
  const offsetY = pitYaw !== undefined ? 0 : hasWork ? (narrow ? 0.29 : 0) : 0.17;
  camera.setViewOffset(
    width,
    height,
    transition * offsetX * width,
    T.MathUtils.lerp(-0.065, offsetY, transition) * height,
    width,
    height,
  );
}

// Follow the browser's scroll position with the same response at any refresh
// rate. Finish exactly on target so the track can stop requesting frames.
export function smoothScroll(current: number, target: number, deltaMs: number) {
  const remaining =
    (current - target) * Math.exp(-Math.min(64, Math.max(0, deltaMs)) / 70);
  return Math.abs(remaining) < 0.05 ? target : target + remaining;
}

// Monotone cubic Hermite interpolation. The harmonic mean gives neighboring
// sections a shared speed at their join without overshooting a project stop.
export function progressAt(y: number, anchors: number[], distances: number[]) {
  const end = anchors.findIndex((value) => value > y);
  if (end < 0) return distances[distances.length - 1];
  if (!end) return distances[0];
  const start = end - 1;
  const span = anchors[end] - anchors[start];
  const t = (y - anchors[start]) / span;
  const slope = (i: number) => {
    const width = anchors[i + 1] - anchors[i];
    return width > 0 ? (distances[i + 1] - distances[i]) / width : 0;
  };
  function speed(i: number) {
    if (!i) return slope(0);
    if (i === anchors.length - 1) return 0;
    const left = slope(i - 1),
      right = slope(i);
    return left * right > 0 ? (2 * left * right) / (left + right) : 0;
  }
  return (
    T.MathUtils.lerp(distances[start], distances[end], t * t * (3 - 2 * t)) +
    span * t * (1 - t) * ((1 - t) * speed(start) - t * speed(end))
  );
}
