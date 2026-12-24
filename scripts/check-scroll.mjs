import assert from "node:assert/strict";
import { progressAt, smoothScroll } from "../src/lap.ts";

const near = (actual, expected, tolerance, message) =>
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${message}: ${actual} vs ${expected}`,
  );

function advance(start, target, hz, seconds) {
  let value = start;
  for (let i = 0; i < Math.round(hz * seconds); i++) {
    const next = smoothScroll(value, target, 1000 / hz);
    assert.ok(
      next >= Math.min(value, target) && next <= Math.max(value, target),
      "motion must approach without overshoot",
    );
    value = next;
  }
  return value;
}

// Compare before the snap threshold, so differing frame rates cannot hide drift.
for (const seconds of [0.05, 0.1, 0.2]) {
  const reference = advance(0, 100, 60, seconds);
  for (const hz of [30, 120]) {
    // Use durations that contain whole frames at each rate.
    if (Number.isInteger(hz * seconds))
      near(
        advance(0, 100, hz, seconds),
        reference,
        1e-9,
        `frame-rate independence at ${seconds}s`,
      );
  }
}
for (const hz of [30, 60, 120]) {
  assert.equal(
    advance(0, 100, hz, 1),
    100,
    `exact settle within one second at ${hz} Hz`,
  );
  assert.equal(advance(100, 100, hz, 1), 100, "settled value must not drift");
  let value = advance(0, 100, hz, 0.2);
  for (let i = 0; i < hz; i++) {
    const next = smoothScroll(value, 0, 1000 / hz);
    assert.ok(
      next <= value && next >= 0,
      "reversal must approach the new target monotonically",
    );
    value = next;
  }
  assert.equal(value, 0, "reversal settles exactly");
}

const plans = [
  { anchors: [0, 130, 970, 1250], distances: [0, 0.2, 0.65, 1] },
  { anchors: [20, 80, 540, 2100, 2300], distances: [0, 0.08, 0.4, 0.82, 1] },
  {
    anchors: [100, 340, 410, 1300, 3600, 4000],
    distances: [0, 0.1, 0.33, 0.55, 0.9, 1],
  },
];
for (const { anchors, distances } of plans) {
  assert.equal(
    progressAt(anchors[0] - 100, anchors, distances),
    distances[0],
    "clamp before first anchor",
  );
  assert.equal(
    progressAt(anchors.at(-1) + 100, anchors, distances),
    distances.at(-1),
    "clamp after last anchor",
  );
  anchors.forEach((anchor, i) =>
    near(
      progressAt(anchor, anchors, distances),
      distances[i],
      1e-12,
      "exact stop",
    ),
  );
  let previous = distances[0];
  for (let i = 0; i <= 4000; i++) {
    const y = anchors[0] + ((anchors.at(-1) - anchors[0]) * i) / 4000;
    const value = progressAt(y, anchors, distances);
    assert.ok(value >= previous - 1e-12, "progress must remain monotone");
    assert.ok(
      value >= distances[0] && value <= distances.at(-1),
      "progress must remain bounded",
    );
    previous = value;
  }
  for (let i = 1; i < anchors.length - 1; i++) {
    const h =
      Math.min(anchors[i] - anchors[i - 1], anchors[i + 1] - anchors[i]) * 1e-4;
    const center = progressAt(anchors[i], anchors, distances);
    const left = (center - progressAt(anchors[i] - h, anchors, distances)) / h;
    const right = (progressAt(anchors[i] + h, anchors, distances) - center) / h;
    near(
      left,
      right,
      Math.max(1e-7, Math.abs(left) * 0.01, Math.abs(right) * 0.01),
      "slope must be continuous at interior anchor",
    );
  }
}
console.log("Scroll easing and anchor interpolation checks passed.");
