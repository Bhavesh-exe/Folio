import * as T from "three";

// All effects live in world space, so they remain on the road as the car moves.
export function tyreEffects(scene: T.Scene, car: T.Group) {
  const markCount = 256, puffCount = 64;
  const positions = new Float32Array(markCount * 18);
  const uv = new Float32Array(markCount * 12);
  const opacity = new Float32Array(markCount * 6);
  const markLife = new Float32Array(markCount);
  const markStrength = new Float32Array(markCount);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
  geometry.setAttribute("aOpacity", new T.BufferAttribute(opacity, 1).setUsage(T.DynamicDrawUsage));
  for (let i = 0; i < markCount; i++) uv.set([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1], i * 12);
  const markMaterial = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `attribute float aOpacity; varying float vOpacity; varying vec2 vUv;
      void main(){vOpacity=aOpacity;vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying float vOpacity; varying vec2 vUv;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){float edge=smoothstep(0.,.18,vUv.x)*(1.-smoothstep(.82,1.,vUv.x));
      float grain=mix(.45,1.,hash(floor(vUv*vec2(24.,32.))));
      gl_FragColor=vec4(.045,.047,.046,vOpacity*edge*grain);}`,
  });
  const marks = new T.Mesh(geometry, markMaterial);
  marks.frustumCulled = false;
  marks.renderOrder = 2;
  scene.add(marks);

  const puffPositions = new Float32Array(puffCount * 3);
  const puffAlpha = new Float32Array(puffCount);
  const puffSize = new Float32Array(puffCount);
  const puffLife = new Float32Array(puffCount);
  const puffDuration = new Float32Array(puffCount);
  const puffStrength = new Float32Array(puffCount);
  const puffVelocity = new Float32Array(puffCount * 3);
  const puffGeometry = new T.BufferGeometry();
  puffGeometry.setAttribute("position", new T.BufferAttribute(puffPositions, 3).setUsage(T.DynamicDrawUsage));
  puffGeometry.setAttribute("aOpacity", new T.BufferAttribute(puffAlpha, 1).setUsage(T.DynamicDrawUsage));
  puffGeometry.setAttribute("aSize", new T.BufferAttribute(puffSize, 1).setUsage(T.DynamicDrawUsage));
  const puffMaterial = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { viewportHeight: { value: 800 } },
    vertexShader: `uniform float viewportHeight; attribute float aOpacity; attribute float aSize; varying float vOpacity;
      void main(){vOpacity=aOpacity;vec4 p=modelViewMatrix*vec4(position,1.);
      gl_PointSize=aSize*projectionMatrix[1][1]*viewportHeight*.5/max(.1,-p.z);gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying float vOpacity;
      float hash(vec2 p) {return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float puffNoise(vec2 p) {
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float wisps=puffNoise(p*3.)*.65+puffNoise(p*7.)*.35;
        float a=1.-smoothstep(.05,1.,length(p)+.28*(wisps-.5));
        gl_FragColor=vec4(.78,.79,.8,vOpacity*a*a*(.48+wisps));
      }`,
  });
  const smoke = new T.Points(puffGeometry, puffMaterial);
  const bufferSize = new T.Vector2();
  smoke.onBeforeRender = renderer => {
    puffMaterial.uniforms.viewportHeight.value = renderer.getDrawingBufferSize(bufferSize).y;
  };
  smoke.frustumCulled = false;
  smoke.renderOrder = 3;
  scene.add(smoke);

  const previous = [new T.Vector3(), new T.Vector3()];
  const current = [new T.Vector3(), new T.Vector3()];
  const local = [new T.Vector3(-0.864, 0, -1.65), new T.Vector3(0.864, 0, -1.65)];
  let ready = false, markCursor = 0, puffCursor = 0, smokeDebt = 0;
  let lastSpin = 0;
  const start = new T.Vector3(), end = new T.Vector3();

  function addMark(a: T.Vector3, b: T.Vector3, strength: number) {
    const dx = b.x - a.x, dz = b.z - a.z, length = Math.hypot(dx, dz);
    if (length < 0.002) return;
    const x = -dz / length * 0.095, z = dx / length * 0.095;
    const i = markCursor++ % markCount;
    positions.set([
      a.x-x, -0.018, a.z-z, a.x+x, -0.018, a.z+z, b.x-x, -0.018, b.z-z,
      b.x-x, -0.018, b.z-z, a.x+x, -0.018, a.z+z, b.x+x, -0.018, b.z+z,
    ], i * 18);
    markLife[i] = 7;
    markStrength[i] = strength;
  }
  function addPuff(at: T.Vector3, dx: number, dz: number, strength: number) {
    const i = puffCursor++ % puffCount, j = i * 3;
    puffPositions.set([at.x, 0.04, at.z], j);
    puffVelocity.set([-dx * 0.12 + (Math.random() - 0.5) * 0.16, 0.25 + Math.random() * 0.12, -dz * 0.12 + (Math.random() - 0.5) * 0.16], j);
    puffDuration[i] = 1.2 + Math.random() * 0.6;
    puffLife[i] = puffDuration[i];
    puffStrength[i] = strength;
    puffAlpha[i] = 0;
  }

  return {
    update(dt: number, turn: number, spin: number, wet: boolean, jump: boolean) {
      dt = Math.max(0, Math.min(Number.isFinite(dt) ? dt : 0, 0.1));
      car.updateWorldMatrix(true, false);
      for (let side = 0; side < 2; side++) current[side].copy(local[side]).applyMatrix4(car.matrixWorld);
      const moved = ready ? Math.max(current[0].distanceTo(previous[0]), current[1].distanceTo(previous[1])) : 0;
      const spinning = ready && Math.abs(spin - lastSpin) > 0.0001;
      // Large discontinuities and the first frame reset the contact history.
      const valid = ready && !jump && dt > 0 && moved < 3;
      // Curvature and actual travel both matter. A near-stationary steering
      // adjustment should never leave a burnout on the road.
      const speed = valid ? moved / dt : 0;
      const load = T.MathUtils.smoothstep(Math.abs(turn), 0.006, 0.135);
      const strength = Math.min(1, load + (spinning ? 0.5 : 0)) *
        T.MathUtils.smoothstep(speed, 0.05, spinning ? 2.2 : 5);
      if (jump) {
        markLife.fill(0);
        opacity.fill(0);
        puffLife.fill(0);
        puffAlpha.fill(0);
      }
      if (valid && moved > 0.003 && strength > 0.02) {
        const count = Math.min(12, Math.max(1, Math.ceil(moved / 0.18)));
        for (let side = 0; side < 2; side++) {
          for (let n = 0; n < count; n++) {
            start.lerpVectors(previous[side], current[side], n / count);
            end.lerpVectors(previous[side], current[side], (n + 1) / count);
            addMark(start, end, strength * (wet ? 0.15 : 0.42));
          }
        }
        smokeDebt += moved * strength * (wet ? 1 : 6);
        while (smokeDebt >= 1) {
          smokeDebt--;
          const side = puffCursor % 2;
          addPuff(current[side], (current[side].x - previous[side].x) / dt, (current[side].z - previous[side].z) / dt, strength * (wet ? 0.35 : 1));
        }
      } else if (!valid || strength <= 0.02) smokeDebt = 0;
      previous[0].copy(current[0]); previous[1].copy(current[1]);
      lastSpin = spin; ready = true;
      let rubberActive = false, smokeActive = false;
      for (let i = 0; i < markCount; i++) {
        if (markLife[i] > 0) {
          markLife[i] = Math.max(0, markLife[i] - dt);
          opacity.fill(markStrength[i] * Math.min(1, markLife[i] / 2), i * 6, i * 6 + 6);
          rubberActive ||= markLife[i] > 0;
        }
      }
      for (let i = 0; i < puffCount; i++) {
        if (puffLife[i] > 0) {
          puffLife[i] = Math.max(0, puffLife[i] - dt);
          const age = 1 - puffLife[i] / puffDuration[i], j = i * 3;
          puffPositions[j] += puffVelocity[j] * dt;
          puffPositions[j + 1] += puffVelocity[j + 1] * dt;
          puffPositions[j + 2] += puffVelocity[j + 2] * dt;
          puffSize[i] = 0.32 + age * 0.65;
          puffAlpha[i] = puffStrength[i] * 0.28 * Math.sin(Math.PI * age);
          smokeActive ||= puffLife[i] > 0;
        }
      }
      if (!rubberActive && !smokeActive) {
        marks.visible = smoke.visible = false;
        return false;
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.aOpacity.needsUpdate = true;
      puffGeometry.attributes.position.needsUpdate = true;
      puffGeometry.attributes.aOpacity.needsUpdate = true;
      puffGeometry.attributes.aSize.needsUpdate = true;
      marks.visible = rubberActive;
      smoke.visible = smokeActive;
      return rubberActive || smokeActive;
    },
    dispose() {
      scene.remove(marks, smoke);
      geometry.dispose(); markMaterial.dispose();
      puffGeometry.dispose(); puffMaterial.dispose();
    },
  };
}
