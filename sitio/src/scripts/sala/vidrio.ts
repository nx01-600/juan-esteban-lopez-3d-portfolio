import { Color, PlaneGeometry, UniformsUtils, type Mesh, type ShaderMaterial } from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

const shader = {
  name: 'Vidrio',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vMundo;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vec4 m = modelMatrix * vec4(position, 1.0);
      vMundo = m.xyz;
      gl_Position = projectionMatrix * viewMatrix * m;
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    varying vec4 vUv;
    varying vec3 vMundo;
    void main() {
      vec3 ojo = normalize(cameraPosition - vMundo);
      float f = 0.05 + 0.95 * pow(1.0 - clamp(ojo.y, 0.0, 1.0), 3.2);
      vec3 r = texture2DProj(tDiffuse, vUv).rgb;
      gl_FragColor = vec4(mix(color, r, clamp(f * 1.15, 0.0, 0.9)), 0.7 + 0.3 * f);
      #include <colorspace_fragment>
    }`,
};

/** Tapa de vidrio de la mesa, con reflejo real de la sala. */
export function crearVidrio(ancho: number, alto: number): Mesh {
  const r = new Reflector(new PlaneGeometry(0.8, 1.8), {
    textureWidth: ancho, textureHeight: alto, clipBias: 0.001, multisample: 2, color: new Color('#0b1210').getHex(),
    shader: { ...shader, uniforms: UniformsUtils.clone(shader.uniforms) },
  });
  const m = r.material as ShaderMaterial;
  m.transparent = true;
  m.toneMapped = false;
  r.rotation.x = -Math.PI / 2;
  r.position.set(-0.62, 0.7502, 1.48);
  r.renderOrder = 1;
  return r;
}
