// Run the actual entry module against a minimal browser surface. An opted-out
// page must stop before creating a canvas or importing any scene code.
import assert from "node:assert/strict";
globalThis.window = new EventTarget();
globalThis.location = { hash: "" };
const original = Object.getOwnPropertyDescriptor(globalThis, "navigator");
try {
  for (const [reduce, saveData, noGL, hash = ""] of [
    [true, false, false],
    [false, true, false],
    [true, true, false],
    [false, false, true],
    [false, false, true, "#about"],
    [false, false, true, "#contact"],
  ]) {
    location.hash = hash;
    globalThis.innerHeight = 844;
    let top = 0;
    const motion = {
      hidden: true,
      setAttribute(key, value) {
        this[key] = value;
      },
    };
    let canvases = 0,
      requests = 0;
    globalThis.document = Object.assign(new EventTarget(), {
      readyState: "complete",
      querySelector(selector) {
        if (selector === "#about")
          return { getBoundingClientRect: () => ({ top }) };
        return selector === "#motion" ? motion : null;
      },
      createElement() {
        canvases++;
        return {
          getContext() {
            return null;
          },
        };
      },
    });
    globalThis.matchMedia = () =>
      Object.assign(new EventTarget(), { matches: reduce });
    globalThis.requestAnimationFrame = (callback) => callback();
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { connection: { saveData } },
    });
    globalThis.fetch = () => {
      requests++;
      throw new Error("Unexpected request");
    };
    await import(
      `../src/main.ts?reduce=${reduce}&data=${saveData}&noGL=${noGL}&target=${hash}`
    );
    if (hash) {
      assert.equal(canvases, 0);
      top = innerHeight;
      window.dispatchEvent(new Event("scroll"));
      window.dispatchEvent(new Event("scroll"));
    }
    assert.equal(motion["aria-pressed"], "false");
    assert.equal(motion.hidden, false);
    assert.equal(canvases, Number(noGL));
    assert.equal(requests, 0);
  }
} finally {
  if (original) Object.defineProperty(globalThis, "navigator", original);
}
console.log(
  "Motion, data saver and unavailable WebGL paths made zero fetches.",
);
