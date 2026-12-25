import * as T from "three";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Keep the column as a permanent reference for the moving wheel.
export function steeringDisplay(car: T.Group, slot: HTMLElement, refresh: () => void) {
  const column = new T.Group();
  column.position.set(0, 0.738, 0.19);
  column.rotation.set(-0.56, Math.PI, 0, "YXZ");
  car.add(column);
  const display = new T.Scene();
  const camera = new T.PerspectiveCamera();
  const relative = new T.Matrix4();
  const viewport = new T.Vector2();
  const front = new T.Quaternion();
  const shade = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.MeshBasicMaterial({ color: 0x1e2226, transparent: true, depthTest: false, depthWrite: false }),
  );
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  flat.position.z = 1;
  const key = new T.DirectionalLight(0xfff7ee, 2.4);
  key.position.set(-2, 4, 5);
  const rim = new T.DirectionalLight(0xdbeaff, 3);
  rim.position.set(3, 2, -2);
  display.add(key, rim, new T.HemisphereLight(0xffffff, 0xaab1bd, 1.7));
  let wheel: T.Group | undefined;
  let closed = false;
  const release = (group: T.Group) => {
    group.removeFromParent();
    const maps = new Set<T.Texture>();
    group.traverse(node => {
      if (!(node instanceof T.Mesh)) return;
      node.geometry.dispose();
      for (const material of [node.material].flat()) {
        for (const value of Object.values(material)) {
          if (value instanceof T.Texture) maps.add(value);
        }
        material.dispose();
      }
    });
    for (const map of maps) {
      map.dispose();
      if (typeof ImageBitmap !== "undefined" && map.image instanceof ImageBitmap) map.image.close();
    }
  };
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/steering.glb").then(({scene}) => {
    if (closed) return release(scene);
    // Export is Y-up, front +Z. Keep the shaft behind the faceplate.
    const bounds = new T.Box3().setFromObject(scene, true);
    const center = bounds.getCenter(new T.Vector3());
    const scale = 0.31 / (bounds.max.x - bounds.min.x);
    scene.scale.multiplyScalar(scale);
    scene.position.set(-center.x, -center.y, -bounds.max.z).multiplyScalar(scale);
    wheel = new T.Group();
    wheel.add(scene);
    column.add(wheel);
    refresh();
  }).catch(error => console.warn("Using the steering wheel still", error));

  return {
    steer(angle: number) { column.rotation.z = angle * 3.4; },
    get ready() { return !!wheel; },
    render(renderer: T.WebGLRenderer, scene: T.Scene, view: T.PerspectiveCamera, lift: number) {
      if (!wheel || lift <= 0) {
        if (wheel && wheel.parent !== column) {
          column.add(wheel);
          wheel.position.setScalar(0);
          wheel.quaternion.identity();
          wheel.scale.setScalar(1);
        }
        renderer.render(scene, view);
        return;
      }

      // Remove the mesh before drawing the chassis. The separate depth pass
      // lets it rise clear of the halo without drawing a second wheel.
      if (wheel.parent !== display) display.add(wheel);
      view.updateMatrixWorld();
      column.updateWorldMatrix(true, false);
      relative.multiplyMatrices(view.matrixWorldInverse, column.matrixWorld);
      relative.decompose(wheel.position, wheel.quaternion, wheel.scale);
      camera.projectionMatrix.copy(view.projectionMatrix);
      camera.projectionMatrixInverse.copy(view.projectionMatrixInverse);

      // Match the original 30-degree close-up lens inside the measured slot.
      // Interpolate projected centres and apparent size, including the
      // off-axis projection used to park the car beside About.
      const rect = slot.getBoundingClientRect();
      const { x: w, y: h } = renderer.getSize(viewport);
      const m = camera.projectionMatrix.elements;
      const focal = h * m[5] / 2;
      const endDepth = 0.422 * focal * 2 * Math.tan(Math.PI / 12) / Math.max(1, rect.height);
      const startDepth = -wheel.position.z;
      const depth = 1 / ((1 - lift) / startDepth + lift / endDepth);
      const x = (rect.left * 2 + rect.width) / w - 1;
      const y = 1 - (rect.top * 2 + rect.height) / h;
      wheel.position.set(
        depth * T.MathUtils.lerp(wheel.position.x / startDepth, (x + m[8]) / m[0], lift),
        depth * T.MathUtils.lerp(wheel.position.y / startDepth, (y + m[9]) / m[5], lift),
        -depth,
      );
      wheel.quaternion.slerp(front, lift);
      if (lift < 1) renderer.render(scene, view);
      else renderer.clear();
      renderer.autoClear = false;
      try {
        shade.material.opacity = T.MathUtils.smoothstep(lift, 0.18, 1);
        renderer.render(shade, flat);
        renderer.clearDepth();
        renderer.render(display, camera);
      } finally {
        renderer.autoClear = true;
      }
    },
    dispose() {
      closed = true;
      shade.geometry.dispose();
      shade.material.dispose();
      if (wheel) release(wheel);
      column.removeFromParent();
    },
  };
}
