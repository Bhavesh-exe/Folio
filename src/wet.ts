import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

// A single planar pass for the tunnel and track. Distortion stays fixed to
// world coordinates so the puddles don't move with the camera.
export function wetSurface(road: T.BufferGeometry) {
  const source = road.getAttribute("position");
  const vertices: number[] = [];
  for (let i = 0; i < source.count; i++)
    vertices.push(source.getX(i), -source.getZ(i), 0);
  const n = source.count;
  vertices.push(
    -5.5,
    -8,
    0.024,
    5.5,
    -8,
    0.024,
    5.5,
    14,
    0.024,
    -5.5,
    14,
    0.024,
  );
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setIndex([...road.index!.array, n, n + 1, n + 2, n, n + 2, n + 3]);
  const mirror = new Reflector(geometry, {
    textureWidth: 768,
    textureHeight: 480,
    multisample: 0,
    shader: {
      uniforms: {
        tDiffuse: { value: null },
        color: { value: null },
        textureMatrix: { value: null },
      },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 projected;
        varying vec3 world;
        void main(){
          world=(modelMatrix*vec4(position,1.)).xyz;
          projected=textureMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        varying vec4 projected;
        varying vec3 world;
        float hash(vec2 p) {
          vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        float noise(vec2 p) {
          vec2 i=floor(p), f=fract(p);
          f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                     mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
        }
        void main(){
          vec2 p=world.xz;
          float patchiness=.64*noise(p*vec2(.94,.55))+.26*noise(p*2.3)+.10*noise(p*8.);
          float pool=smoothstep(.42,.65,patchiness);
          vec2 ripple=vec2(noise(p*vec2(6.,19.)),noise(p*vec2(13.,27.)+4.))-.5;
          vec2 uv=projected.xy/projected.w+ripple*mix(.026,.005,pool);
          vec2 blur=vec2(.001,.003)*mix(2.5,.6,pool);
          vec3 reflected=.5*texture2D(tDiffuse,uv).rgb+
            .25*(texture2D(tDiffuse,uv+blur).rgb+texture2D(tDiffuse,uv-blur).rgb);
          float grazing=1.-abs(normalize(cameraPosition-world).y);
          float opacity=(.07+.32*pool+.42*pow(grazing,3.))*
            (1.-smoothstep(23.,55.,distance(cameraPosition,world)));
          gl_FragColor=vec4(reflected*vec3(.78,.88,.98),opacity);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
  });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = -0.023;
  mirror.getRenderTarget().texture.type = T.UnsignedByteType;
  const material = mirror.material as T.ShaderMaterial;
  material.transparent = true;
  material.depthWrite = false;
  material.side = T.DoubleSide;
  material.forceSinglePass = true;
  return mirror;
}
