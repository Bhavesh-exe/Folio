import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { airflow } from "./airflow";
import { circuit } from "./circuit";
import { FrameQuality, pixelRatio } from "./quality";
import { tunnel } from "./tunnel";
import { frame, progressAt, smoothScroll } from "./lap";

gsap.registerPlugin(ScrollTrigger);
const white = 0xfafaf7;

function box(
  parent: T.Object3D,
  color: number,
  size: number[],
  position: number[],
) {
  const mesh = new T.Mesh(
    new T.BoxGeometry(...size),
    new T.MeshStandardMaterial({ color }),
  );
  mesh.position.fromArray(position);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Keep one model choice across resizes and preference changes.
const phone = matchMedia(
  "(max-width:760px), (pointer:coarse) and (max-height:760px)",
).matches;
const carUrl = phone ? "/car-phone.glb" : "/car-desktop.glb";
let modelBytes: Promise<ArrayBuffer> | undefined;

export async function loadCar() {
  modelBytes ??= fetch(carUrl)
    .then((response) => {
      if (!response.ok) throw new Error("Car request failed");
      return response.arrayBuffer();
    })
    .catch((error) => {
      modelBytes = undefined;
      throw error;
    });
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const pending = modelBytes;
  const { scene } = await loader
    .parseAsync(await pending, "")
    .catch((error) => {
      // Do not pin a corrupt 200 response across explicit retries.
      if (modelBytes === pending) modelBytes = undefined;
      throw error;
    });
  scene.traverse((object) => {
    if (object instanceof T.Mesh)
      object.castShadow = object.receiveShadow = true;
  });
  return scene;
}

export function disposeMeshes(root: T.Object3D) {
  root.traverse((object) => {
    if (object instanceof T.Mesh || object instanceof T.LineSegments) {
      object.geometry.dispose();
      object.material.dispose();
    }
  });
}

export function mount(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  car: T.Group,
  onLoss: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.debug.onShaderError = () => {
    throw new Error("Scene shader failed to link");
  };
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color(0xe4e6e4);
  scene.fog = new T.Fog(0xe4e6e4, 28, 64);
  const camera = new T.PerspectiveCamera(36, 1, 0.05, 220);
  const wheels = ["FL", "FR", "RL", "RR"].map((id) =>
    car.getObjectByName("Wheel_" + id)!,
  );
  const steering = ["FL", "FR"].map((id) =>
    car.getObjectByName("Steer_" + id)!,
  );
  scene.add(car, new T.HemisphereLight(0xffffff, 0xdde1e5, 1.95));
  const sun = new T.DirectionalLight(0xfffdfa, 2.05);
  sun.castShadow = true;
  const shadowSize = phone ? 768 : 1024;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  sun.shadow.normalBias = 0.012;
  scene.add(sun, sun.target);
  const track = circuit(scene);
  const { curve, length } = track;
  const studio = tunnel(scene);
  const flow = airflow();
  car.add(flow.lines);
  const quality = new FrameQuality();
  const work = document.querySelector<HTMLElement>("#work");
  const articles = [...document.querySelectorAll("article")];
  const about = document.querySelector<HTMLElement>("#about")!;
  const narrow = matchMedia("(max-width:760px)");
  const stops = articles.map(
    (_, i) => 0.19 + (0.68 * i) / Math.max(1, articles.length - 1),
  );
  const markers = stops.map((stop) => {
    const marker = box(scene, 0xf2c200, [0.65, 0.045, 2], [0, 0, 0]);
    marker.position.copy(curve.getPointAt(stop));
    const tangent = curve.getTangentAt(stop);
    marker.position.addScaledVector(
      new T.Vector3(tangent.z, 0, -tangent.x),
      3.5,
    );
    marker.rotation.y = Math.atan2(tangent.x, tangent.z);
    return marker;
  });

  const distances = [0, ...stops, articles.length ? 0.94 : 25 / length];
  let anchors: number[] = [];
  let width = 0,
    height = 0,
    aboutTop = 0,
    workTop = 0;
  let visualY: number | undefined;
  let dirty = true,
    closed = false,
    wet = false;
  let pending = 0,
    previous = 0,
    age = 0,
    intensity = 0;
  function setWet(next: boolean) {
    wet = next;
    canvas.dataset.surface = wet ? "wet" : "dry";
    track.setWet(wet);
    studio.setWet(wet);
    sun.color.setHex(wet ? 0xd4e2f2 : 0xfffdfa);
    sun.intensity = wet ? 1.7 : 2.05;
  }
  function onKey(event: KeyboardEvent) {
    const target = event.target;
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.repeat ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      event.shiftKey ||
      event.key.toLowerCase() !== "r" ||
      phone ||
      quality.tier < 2 ||
      narrow.matches ||
      (target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest("input,textarea,select,[role=textbox]")))
    )
      return;
    setWet(!wet);
    invalidate();
  }
  function resolution() {
    if (quality.tier < 2 || narrow.matches) setWet(false);
    const tier = quality.tier;
    const mobile = phone || narrow.matches;
    flow.density(mobile ? [8, 16, 32][tier] : [24, 48, 96][tier]);
    renderer.setDrawingBufferSize(
      width,
      height,
      pixelRatio(width, height, devicePixelRatio, mobile, tier),
    );
  }
  let density = 0;
  function measure() {
    if (closed) return;
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (w !== width || h !== height || density !== devicePixelRatio) {
      density = devicePixelRatio;
      width = w;
      height = h;
      resolution();
    }
    workTop = (work?.getBoundingClientRect().top ?? 0) + scrollY;
    aboutTop = about.getBoundingClientRect().top + scrollY;
    anchors = [
      0,
      ...articles.map(
        (a) =>
          a.getBoundingClientRect().top +
          scrollY -
          height * (narrow.matches ? 0.38 : 0.16),
      ),
      aboutTop - height * (articles.length ? 0.25 : 0.55),
    ];
    invalidate();
  }
  const up = new T.Vector3(0, 1, 0),
    focus = new T.Vector3();
  let orbiting = false;
  function pose(y: number) {
    const mobile = narrow.matches;
    const transition = T.MathUtils.smoothstep(
      y,
      0,
      height * (articles.length ? (mobile ? 0.53 : 0.72) : 0.42),
    );
    const progress = progressAt(y, anchors, distances);
    markers.forEach((marker, index) => {
      const active = Math.abs(progress - stops[index]) < 0.04;
      marker.material.color.setHex(active ? 0xf2c200 : white);
    });
    const point = curve.getPointAt(progress);
    const ahead = curve.getPointAt(progress + 0.006);
    car.position.copy(point);
    car.lookAt(ahead);
    // Sample direction change over the 3.03 m wheelbase. Absolute distance
    // keeps the wheels in phase when jumping to anchors or scrolling back.
    const heading = curve.getTangentAt(progress);
    const next = curve.getTangentAt(progress + 3.03 / length);
    const turn = Math.atan2(
      heading.z * next.x - heading.x * next.z,
      heading.dot(next),
    );
    for (const wheel of wheels) wheel.rotation.x = (progress * length) / 0.36;
    for (const pivot of steering)
      pivot.rotation.y = T.MathUtils.clamp(turn, -0.42, 0.42);
    sun.position.copy(point).add(new T.Vector3(-4, 9, 6));
    sun.target.position.copy(point);
    frame(camera, point, ahead, width, height, transition, articles.length > 0);
    // A slow change of viewing angle makes the stationary tunnel study
    // legible on touch screens. Fade it out before the lap begins.
    orbiting = (mobile || phone) && transition < 1;
    if (orbiting) {
      const angle = 0.115 * Math.sin(age * 0.62) * (1 - transition);
      camera.position.sub(point).applyAxisAngle(up, angle).add(point);
      camera.lookAt(focus.copy(point).lerp(ahead, transition).setY(0.52));
    }
    intensity = 1 - T.MathUtils.smoothstep(progress * length, 1, 8);
    flow.lines.visible = intensity > 0;
    stage.style.setProperty("--reveal", String(transition));
    if (dirty || y !== visualY) renderer.shadowMap.needsUpdate = true;
  }

  function stop() {
    cancelAnimationFrame(pending);
    pending = previous = 0;
    quality.resetSamples();
  }
  function invalidate() {
    dirty = true;
    if (closed || document.hidden || scrollY >= aboutTop || !height || !width) {
      visualY = undefined;
      stop();
      return;
    }
    if (!pending) pending = requestAnimationFrame(render);
  }
  function render(now: number) {
    pending = 0;
    if (closed) return;
    try {
      const delta = previous ? now - previous : 0;
      if (previous) {
        const result = quality.sample(delta);
        if (result === "fallback") return onLoss();
        if (result === "change") resolution();
      }
      const y = Math.max(0, scrollY);
      // The mobile cutout belongs to the document, so never ease its edge.
      if (dirty && work && narrow.matches)
        work.style.setProperty("--clip", height * 0.23 - workTop + y + "px");

      // Start at a restored link immediately. Skip long flights on jumps
      // (Home, End, history navigation), but soften normal wheel steps.
      const target = Math.min(y, anchors[anchors.length - 1]);
      const nextY =
        visualY === undefined || Math.abs(target - visualY) > height
          ? target
          : smoothScroll(visualY, target, previous ? delta : 1000 / 60);
      if (dirty || nextY !== visualY || orbiting) pose(nextY);
      visualY = nextY;
      dirty = false;
      const dt = Math.min(delta, 80) / 1000;
      age += dt;
      const opacity = intensity * T.MathUtils.smoothstep(age, 0, 0.8);
      flow.update(dt, camera.aspect, opacity);
      studio.lift(opacity);
      renderer.render(scene, camera);
      if (renderer.getContext().isContextLost()) return onLoss();
      if (!canvas.parentNode) {
        stage.append(canvas);
        stage.dataset.mode = "scene";
      }
      if (intensity > 0 || orbiting || visualY !== target) {
        previous = now;
        pending = requestAnimationFrame(render);
      } else stop();
    } catch (error) {
      console.warn("Scene unavailable", error);
      onLoss();
    }
  }
  canvas.addEventListener("webglcontextlost", onLoss);
  window.addEventListener("keydown", onKey);
  window.addEventListener("pointermove", flow.move, { passive: true });
  document.documentElement.addEventListener("pointerleave", flow.leave);
  document.addEventListener("visibilitychange", invalidate);
  const scroll = ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: invalidate,
    onRefresh: measure,
  });
  const observer = new ResizeObserver(measure);
  document.fonts.addEventListener("loadingdone", measure);
  observer.observe(document.body);
  observer.observe(stage);
  if (work) observer.observe(work);
  setWet(false);
  measure();
  return () => {
    closed = true;
    stop();
    work?.style.removeProperty("--clip");
    stage.style.removeProperty("--reveal");
    scroll.kill();
    observer.disconnect();
    document.fonts.removeEventListener("loadingdone", measure);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("pointermove", flow.move);
    document.documentElement.removeEventListener("pointerleave", flow.leave);
    document.removeEventListener("visibilitychange", invalidate);
    canvas.removeEventListener("webglcontextlost", onLoss);
    canvas.remove();
    track.dispose();
    disposeMeshes(scene);
    sun.shadow.dispose();
    renderer.dispose();
  };
}
