import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { lapNavigation } from "./navigation";
import { steeringDisplay } from "./steering";
import { tyreEffects } from "./tyres";
import { frameAbout, handoff } from "./handoff";
import { pitView } from "./brief";
import { addPit } from "./pit";
import { airflow } from "./airflow";
import { circuit, projectRoute } from "./circuit";
import { FrameQuality, pixelRatio } from "./quality";
import { tunnel } from "./tunnel";
import { frame, progressAt, smoothScroll } from "./lap";

gsap.registerPlugin(ScrollTrigger);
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
  const garage = document.querySelector<HTMLElement>("#garage")!;
  const mobileView = matchMedia("(max-width:760px), (pointer:coarse) and (max-height:760px)");
  const narrow = matchMedia("(max-width:760px)");
  const { stops, exit } = projectRoute(articles.length, length);
  const lane = work?.classList.contains("pit-lane");
  const slot = garage.querySelector<HTMLElement>(".wheel")!;
  const controls = steeringDisplay(car, slot, invalidate);
  const tyres = tyreEffects(scene, car);
  let steerAngle = 0, spinAmount = 0, wheelLift = 0, wheelOffset = 0;
  const views = stops.map((stop, index) => {
    const title = articles[index].querySelector("h2, h3")!.textContent;
    addPit(scene, curve, stop, index, title);
    const tangent = curve.getTangentAt(stop);
    return Math.atan2(tangent.x, tangent.z);
  });
  // Keep the current reading position when the optional model finishes loading.
  function setLane(active: boolean) {
    if (!lane || !work) return;
    const current = [...articles, about, garage, ...document.querySelectorAll<HTMLElement>("#academy, #contact")].findLast(element => {
      const rect = element.getBoundingClientRect();
      return rect.top < innerHeight * 0.55 && rect.bottom > 0;
    });
    const before = current?.getBoundingClientRect().top;
    work.classList.toggle("on-track", active);
    if (current && before !== undefined) {
      window.scrollBy({
        top: current.getBoundingClientRect().top - before,
        behavior: "instant",
      });
    }
  }
  // Travel stops before the reveal and resumes when the sheet clears the car.
  const distances = [
    0,
    ...stops.flatMap((stop) => [stop, stop]),
    exit,
  ];
  let anchors: number[] = [];
  let width = 0,
    height = 0,
    aboutTop = 0,
    garageTop = 0,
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
      quality.tier < 2 ||
      (target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest("input,textarea,select,[role=textbox]")))
    )
      return;
    setWet(!wet);
    invalidate();
  }
  // Double tap the car to reach the same Easter egg without a keyboard.
  let tap = 0,
    tapX = 0,
    tapY = 0;
  function onTap(event: PointerEvent) {
    if (
      event.pointerType !== "touch" ||
      !event.isPrimary ||
      quality.tier < 2 ||
      !(event.target instanceof Element) ||
      !event.target.closest("#hero") ||
      event.target.closest("a,button") ||
      event.clientY < height * 0.32 ||
      event.clientY > height * 0.76
    )
      return;
    if (
      tap &&
      event.timeStamp - tap < 380 &&
      Math.hypot(tapX - event.clientX, tapY - event.clientY) < 42
    ) {
      tap = 0;
      setWet(!wet);
      invalidate();
    } else {
      tap = event.timeStamp;
      tapX = event.clientX;
      tapY = event.clientY;
    }
  }
  function resolution() {
    if (quality.tier < 2) setWet(false);
    const tier = quality.tier;
    const mobile = phone || narrow.matches;
    flow.density([24, 48, 96][tier]);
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
    garageTop = garage.parentElement!.getBoundingClientRect().top + scrollY;
    // Measure layout coordinates, independent of the animated translation.
    const visual = slot.parentElement!;
    wheelOffset = height / 2 - visual.offsetTop - visual.offsetHeight / 2;
    anchors = [
      0,
      ...articles.flatMap((article) => {
        const top = workTop + article.offsetTop;
        if (lane) {
          return [
            top - height * 0.76,
            top + article.offsetHeight,
          ];
        }
        const stop = top - height * (narrow.matches ? 0.44 : 0.16);
        const dwell = Math.min(height * 0.15, article.offsetHeight * 0.23);
        return [stop - dwell, stop + dwell];
      }),
      lane ? aboutTop : aboutTop - height * (articles.length ? 0.25 : 0.55),
    ];
    invalidate();
  }
  const up = new T.Vector3(0, 1, 0),
    focus = new T.Vector3();
  let orbiting = false;
  function pose(y: number) {
    const transition = T.MathUtils.smoothstep(
      y,
      0,
      height * (articles.length ? 0.72 : 0.42),
    );
    const progress = progressAt(y, anchors, distances);
    const point = curve.getPointAt(progress);
    const ahead = curve.getPointAt(progress + 1 / length);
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
    spinAmount = 0;
    sun.position.copy(point).add(new T.Vector3(-4, 9, 6));
    sun.target.position.copy(point);
    const yaw = lane ? pitView(progress, stops, views) : undefined;
    frame(camera, point, ahead, width, height, transition, articles.length > 0, yaw);
    if (lane && y > aboutTop - height) {
      const { arrival, spin, zoom } = handoff(y, aboutTop, garageTop, height, mobileView.matches);
      spinAmount = spin;
      frameAbout(camera, car, width, height, arrival, spin, zoom);
    }
    steerAngle = T.MathUtils.clamp(turn + 0.38 * Math.sin(Math.PI * spinAmount), -0.42, 0.42);
    for (const pivot of steering) pivot.rotation.y = steerAngle;
    controls.steer(steerAngle);
    // A slow change of viewing angle makes the stationary tunnel study
    // legible on touch screens. Fade it out before the lap begins.
    orbiting = transition < 1;
    if (orbiting) {
      const angle = 0.115 * Math.sin(age * 0.62) * (1 - transition);
      camera.position.sub(point).applyAxisAngle(up, angle).add(point);
      camera.lookAt(
        focus
          .copy(point)
          .lerp(ahead, transition * (1 - transition))
          .setY(0.52),
      );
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
    let hidden = scrollY >= aboutTop;
    if (lane && height && !closed) {
      const { carOpacity, garageOpacity, labels } = handoff(scrollY, aboutTop, garageTop, height, mobileView.matches);
      wheelLift = garageOpacity;
      garage.parentElement!.classList.toggle("live-wheel", controls.ready);
      if (garageOpacity > 0) {
        garage.style.setProperty("--labels", String(labels));
        garage.style.setProperty("--wheel-offset", wheelOffset * (1 - labels) + "px");
        garage.style.setProperty("--wheel-scale", String(0.64 + 0.36 * garageOpacity));
      }
      hidden = scrollY >= garageTop + garage.offsetHeight;
      stage.style.setProperty("--car-opacity", String(controls.ready ? 1 : carOpacity));
      garage.parentElement!.style.setProperty("--garage-opacity", String(garageOpacity));
      garage.style.setProperty("--garage-shift", garageOpacity > 0 ? Math.min(0, scrollY - garageTop) + "px" : "0px");
    }
    if (closed || document.hidden || hidden || !height || !width) {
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
      if (dirty && work && !lane && narrow.matches)
        work.style.setProperty("--clip", height * 0.42 - workTop + y + "px");

      // Start at a restored link immediately. Skip long flights on jumps
      // (Home, End, history navigation), but soften normal wheel steps.
      const target = lane ? y : Math.min(y, anchors[anchors.length - 1]);
      const travelling = work?.classList.contains("travelling");
      const nextY =
        travelling || visualY === undefined || target >= aboutTop || Math.abs(target - visualY) > height
          ? target
          : smoothScroll(visualY, target, previous ? delta : 1000 / 60);
      if (lane) {
        articles.forEach((article, index) => {
          const arrival = anchors[1 + index * 2];
          // Wait for the eased car to arrive and for the reader to scroll on.
          const reveal = !travelling && nextY >= arrival && y >= arrival + height * 0.03;
          article.classList.toggle("arrived", reveal);
        });
      }
      if (dirty || nextY !== visualY || orbiting) pose(nextY);
      const jump = visualY === undefined || Math.abs(target - visualY) > height;
      visualY = nextY;
      dirty = false;
      const dt = Math.min(delta || 1000 / 60, 80) / 1000;
      const drifting = tyres.update(dt, steerAngle, spinAmount, wet, jump);
      age += dt;
      const opacity = intensity * T.MathUtils.smoothstep(age, 0, 0.8);
      flow.update(dt, camera.aspect, opacity);
      studio.lift(opacity);
      controls.render(renderer, scene, camera, wheelLift);
      if (renderer.getContext().isContextLost()) return onLoss();
      if (!canvas.parentNode) stage.append(canvas);
      stage.dataset.mode = "scene";
      if (intensity > 0 || orbiting || drifting || visualY !== target) {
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
  window.addEventListener("pointerup", onTap);
  window.addEventListener("pointerdown", flow.move, { passive: true });
  window.addEventListener("pointermove", flow.move, { passive: true });
  document.documentElement.addEventListener("pointerleave", flow.leave);
  document.addEventListener("visibilitychange", invalidate);
  setLane(true);
  const removeNavigation = lane && work ? lapNavigation(work, () => anchors, invalidate) : undefined;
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
  observer.observe(slot);
  if (work) observer.observe(work);
  setWet(false);
  measure();
  return () => {
    closed = true;
    stop();
    removeNavigation?.();
    setLane(false);
    work?.style.removeProperty("--clip");
    if (lane) articles.forEach(article => {
      article.classList.remove("arrived");
    });
    stage.style.removeProperty("--reveal");
    garage.parentElement!.classList.remove("live-wheel");
    stage.style.removeProperty("--car-opacity");
    for (const key of ["--garage-shift", "--labels", "--wheel-offset", "--wheel-scale"]) garage.style.removeProperty(key);
    garage.parentElement!.style.removeProperty("--garage-opacity");
    scroll.kill();
    observer.disconnect();
    document.fonts.removeEventListener("loadingdone", measure);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("pointerup", onTap);
    window.removeEventListener("pointerdown", flow.move);
    window.removeEventListener("pointermove", flow.move);
    document.documentElement.removeEventListener("pointerleave", flow.leave);
    document.removeEventListener("visibilitychange", invalidate);
    canvas.removeEventListener("webglcontextlost", onLoss);
    canvas.remove();
    controls.dispose();
    tyres.dispose();
    track.dispose();
    disposeMeshes(scene);
    sun.shadow.dispose();
    renderer.dispose();
  };
}
