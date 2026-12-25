import * as T from "three";
import { field } from "./field";

export function airflow() {
  const { vertices, phase, steps } = field(96);
  const indices = [];
  for (let i = 0; i < phase.length; i++)
    if (i % (steps + 1)) indices.push(i - 1, i);

  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(vertices, 3));
  geometry.setAttribute("phase", new T.BufferAttribute(phase, 1));
  geometry.setIndex(indices);

  const pointer = new T.Vector2();
  const target = new T.Vector2();
  let strength = 0;
  const uniforms = {
    elapsed: { value: 0 },
    alpha: { value: 0 },
    aspect: { value: 1 },
    cursor: { value: pointer },
    bend: { value: 0 },
  };
  const lines = new T.LineSegments(
    geometry,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      vertexShader: `
        attribute float phase;
        uniform vec2 cursor;
        uniform float aspect, bend;
        varying float along, seed, taper;
        void main() {
          vec4 clip = projectionMatrix * modelViewMatrix * vec4(position,1.);
          vec2 p = clip.xy / max(.001, clip.w);
          vec2 d = (p - cursor) * vec2(aspect,1.);
          float local = exp(-dot(d,d)*32.);
          clip.xy += (p - cursor) * local * bend * .48 * clip.w;
          gl_Position = clip;
          along = position.z;
          seed = phase;
          taper = smoothstep(-.58,-.28,p.y) * (1.-smoothstep(.07,.27,p.y))
            * (1.-smoothstep(4.,6.,along)) * smoothstep(-8.,-4.,along);
        }`,
      fragmentShader: `
        uniform float elapsed, alpha;
        varying float along, seed, taper;
        void main() {
          float wave = fract(along * .17 + elapsed * (.48 + .19*seed) + seed);
          float glint = 1.-smoothstep(0.,.1,abs(wave-.5));
          vec3 ink = mix(vec3(1.), vec3(.063,.098,.116), step(.68,seed));
          gl_FragColor = vec4(mix(ink,vec3(1.),glint), alpha*taper*(.28+.43*glint));
          #include <colorspace_fragment>
        }`,
    }),
  );
  return {
    lines,
    move(event: PointerEvent) {
      // A touch drag steers the airflow without intercepting native scroll.
      target.set(
        (2 * event.clientX) / innerWidth - 1,
        1 - (2 * event.clientY) / innerHeight,
      );
      if (strength < 0.01) pointer.copy(target);
      strength = 1;
    },
    leave() {
      strength = 0;
    },
    density(count: number) {
      geometry.setDrawRange(0, 2 * steps * count);
    },
    update(delta: number, aspect: number, opacity: number) {
      const ease = 1 - Math.exp(-delta * 12);
      pointer.lerp(target, ease);
      uniforms.bend.value += (strength - uniforms.bend.value) * ease;
      strength *= Math.exp(-delta * 2.1);
      uniforms.elapsed.value += delta;
      uniforms.aspect.value = aspect;
      uniforms.alpha.value = opacity;
    },
  };
}
