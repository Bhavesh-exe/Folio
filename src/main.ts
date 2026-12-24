const motion = document.querySelector<HTMLButtonElement>("#motion")!;
const preference = matchMedia("(prefers-reduced-motion: reduce)");
const stage = document.querySelector<HTMLElement>("#stage")!;
const work = document.querySelector<HTMLElement>("#work");
let dispose: (() => void) | undefined;
let generation = 0;

async function setMotion(enabled: boolean) {
  const request = ++generation;
  dispose?.();
  dispose = undefined;
  motion.setAttribute("aria-pressed", String(enabled));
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
    console.warn("Using the static view", error);
    if (request === generation) void setMotion(false);
  }
}

const connection = (
  navigator as Navigator & {
    connection?: EventTarget & { saveData?: boolean };
  }
).connection;
let requested: boolean | undefined;
function applyPreference() {
  const enabled = requested ?? (!preference.matches && !connection?.saveData);
  void setMotion(enabled);
}
function preferenceChanged() {
  // An explicit stop persists when a system preference is later relaxed.
  if (requested) requested = undefined;
  applyPreference();
}
motion.hidden = false;
motion.onclick = () => {
  requested = motion.getAttribute("aria-pressed") !== "true";
  applyPreference();
};
preference.addEventListener("change", preferenceChanged);
let saveData = connection?.saveData;
connection?.addEventListener?.("change", () => {
  if (connection.saveData === saveData) return;
  saveData = connection.saveData;
  preferenceChanged();
});
// Let the poster and HTML paint before requesting the optional scene.
function afterLoad() {
  // A visitor following a reading link can finish without downloading 3D.
  const reading = location.hash === "#about" || location.hash === "#contact";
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
    if (requested === undefined) applyPreference();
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
