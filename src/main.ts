import { setupTrail } from "./trail.ts";

setupTrail();
const preference = matchMedia("(prefers-reduced-motion: reduce)");
const stage = document.querySelector<HTMLElement>("#stage")!;
const work = document.querySelector<HTMLElement>("#work");
const intro = document.querySelector<HTMLElement>(".intro");
if (intro) {
  const fadeIntro = () => {
    intro.style.setProperty("--intro-opacity", String(Math.max(0, 1 - scrollY / 100)));
  };
  window.addEventListener("scroll", fadeIntro, { passive: true });
  fadeIntro();
}
let dispose: (() => void) | undefined;
let generation = 0;

async function setMotion(enabled: boolean) {
  const request = ++generation;
  dispose?.();
  dispose = undefined;
  stage.dataset.mode = preference.matches ? "still" : "flow";
  if (!enabled) return;
  try {
    const canvas = document.createElement("canvas");
    if (!canvas.getContext("webgl2", { alpha: true, antialias: true })) {
      return void setMotion(false);
    }
    const { mount, loadCar, disposeMeshes } = await import("./scene");
    if (request !== generation) return;
    const car = await loadCar();
    if (request !== generation) return disposeMeshes(car);
    dispose = mount(stage, canvas, car, () => setMotion(false));
  } catch (error) {
    console.warn("Using the lightweight view", error);
    if (request === generation) void setMotion(false);
  }
}

const connection = (
  navigator as Navigator & {
    connection?: EventTarget & { saveData?: boolean };
  }
).connection;
// A click during the first model download can otherwise jump to static
// content just before the driving distances are inserted into the page.
let finishStartup!: () => void;
const startup = new Promise<void>(resolve => { finishStartup = resolve; });
let starting = true;
if (work?.classList.contains("pit-lane")) {
  document.querySelector("header nav")?.addEventListener("click", async event => {
    if (!starting || preference.matches || connection?.saveData ||
        !(event instanceof MouseEvent) || !event.isTrusted || event.defaultPrevented ||
        event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    event.preventDefault();
    const cancel = new AbortController();
    for (const name of ["pointerdown", "keydown", "wheel", "touchstart", "popstate"]) {
      window.addEventListener(name, () => cancel.abort(), { signal: cancel.signal, passive: true });
    }
    // Bound the wait on slow connections. Replay through the mounted nav
    // handler if available, or let the native link handle the fallback.
    await Promise.race([startup, new Promise(resolve => setTimeout(resolve, 900))]);
    if (cancel.signal.aborted) return;
    cancel.abort();
    link.click();
  });
}
let ready = false;
function applyPreference() {
  if (ready) void setMotion(!preference.matches && !connection?.saveData).finally(() => {
    starting = false;
    finishStartup();
  });
}
preference.addEventListener("change", applyPreference);
let saveData = connection?.saveData;
connection?.addEventListener?.("change", () => {
  if (connection.saveData === saveData) return;
  saveData = connection.saveData;
  applyPreference();
});
// Let the poster and HTML paint before requesting the optional scene.
function afterLoad() {
  // A visitor following a reading link can finish without downloading 3D.
  const reading = ["#about", "#garage", "#academy", "#contact"].includes(location.hash);
  function startWhenVisible() {
    if (document.hidden) return;
    if (
      reading &&
      document.querySelector("#about")!.getBoundingClientRect().top <
        innerHeight / 2
    )
      return;
    document.removeEventListener("visibilitychange", startWhenVisible);
    window.removeEventListener("scroll", startWhenVisible);
    ready = true;
    applyPreference();
  }
  document.addEventListener("visibilitychange", startWhenVisible);
  if (reading)
    window.addEventListener("scroll", startWhenVisible, { passive: true });
  requestAnimationFrame(startWhenVisible);
}
if (document.readyState === "complete") afterLoad();
else window.addEventListener("load", afterLoad, { once: true });

const controls = work?.querySelector(":scope > fieldset");
if (work && controls) {
  work.classList.add("interactive");
  const headings = [...work.querySelectorAll("h3")];
  controls.addEventListener("change", (event) => {
    const selected = event.target as HTMLInputElement;
    const edge = controls.getBoundingClientRect().bottom + 40;
    const active = headings.findLast(
      (heading) => heading.getBoundingClientRect().top <= edge,
    );
    const before = active?.getBoundingClientRect().top;
    work.dataset.depth = selected.value;
    work
      .querySelectorAll<HTMLDetailsElement>("details.technical")
      .forEach((details) => (details.open = selected.value === "hard"));
    if (active && before !== undefined)
      window.scrollBy({
        top: active.getBoundingClientRect().top - before,
        behavior: "instant",
      });
  });
}
