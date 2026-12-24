import assert from "node:assert/strict";
import { FrameQuality, pixelRatio } from "../src/quality.ts";

function frames(controller, delta, count) {
  const events = [];
  for (let i = 0; i < count; i++) {
    const result = controller.sample(delta);
    if (result !== "keep") events.push(result);
  }
  return events;
}

const quality = new FrameQuality();
assert.equal(quality.tier, 2);
assert.deepEqual(frames(quality, 1000 / 30, 1800), [], "30 fps is acceptable");
quality.resetSamples();
assert.deepEqual(
  frames(quality, 100, 59),
  [],
  "startup and short slow periods do not degrade",
);
assert.deepEqual(frames(quality, 100, 1), ["change"]);
assert.equal(quality.tier, 1);
assert.deepEqual(frames(quality, 100, 60), ["change"]);
assert.equal(quality.tier, 0);
assert.deepEqual(
  frames(quality, 100, 99),
  [],
  "fallback requires warm-up plus sustained severe frames",
);
assert.deepEqual(frames(quality, 100, 1), ["fallback"]);

quality.resetSamples();
assert.equal(quality.tier, 0, "reset preserves tier");
assert.deepEqual(
  frames(quality, 20, 599),
  [],
  "recovery is slower than degradation",
);
assert.deepEqual(frames(quality, 20, 1), ["change"]);
assert.equal(quality.tier, 1);
assert.deepEqual(frames(quality, 20, 600), ["change"]);
assert.equal(quality.tier, 2);

quality.resetSamples();
frames(quality, 100, 59);
assert.equal(
  quality.sample(500),
  "keep",
  "isolated stalls reset the observation",
);
assert.deepEqual(frames(quality, 100, 59), []);
assert.equal(quality.tier, 2);
for (const invalid of [0, -1, NaN, Infinity]) {
  assert.equal(quality.sample(invalid), "keep");
}
assert.deepEqual(
  frames(quality, 50, 100),
  [],
  "invalid samples restart warm-up",
);
assert.deepEqual(frames(quality, 50, 19), []);
assert.equal(quality.sample(50), "change");
const uneven = new FrameQuality();
for (let i = 0; i < 60; i++) {
  uneven.sample(20);
  uneven.sample(80);
}
assert.equal(uneven.tier, 1);
const stalled = new FrameQuality();
assert.deepEqual(frames(stalled, 300, 91), ["change", "change", "fallback"]);
console.log("Frame quality checks passed.");

for (const [width, height, phone, budget] of [
  [390, 844, true, 1350000],
  [844, 390, true, 1350000],
  [1440, 900, false, 5200000],
  [1920, 1080, false, 5200000],
]) {
  const tiers = [0, 1, 2].map((tier) =>
    pixelRatio(width, height, 3, phone, tier),
  );
  assert(tiers[0] < tiers[1] && tiers[1] < tiers[2] && tiers[2] <= 2);
  assert(width * height * tiers[2] ** 2 <= budget + 1);
  assert(pixelRatio(width, height, 1, phone, 2) <= 1);
}
