// Helpers de estilo: toon pastel + contorno fino + formas orgânicas
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const grad = (() => {
  const d = new Uint8Array([90, 170, 235, 255]);
  const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();

export const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: grad });

const lineMat = new THREE.ShaderMaterial({
  uniforms: { w: { value: 0.006 } },
  vertexShader: `uniform float w; void main(){
    vec4 mv = modelViewMatrix * vec4(position,1.0);
    vec3 n = normalize(normalMatrix * normal);
    float k = w * clamp(-mv.z, 1.0, 12.0);
    mv.xyz += n * k;
    gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `void main(){ gl_FragColor = vec4(0.17,0.13,0.11,1.0); }`,
  side: THREE.BackSide,
});

// ruído suave p/ tirar a cara de "geometria perfeita"
function wobble(g, amp, seed = 1) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = Math.sin(x * 3.1 + seed) * Math.cos(y * 2.7 + seed * 2) * Math.sin(z * 3.3 + seed * 3)
            + 0.5 * Math.sin(x * 7.3 + y * 5.1 + z * 6.7 + seed);
    p.setXYZ(i, x + n * amp, y + n * amp * 0.7, z + n * amp);
  }
  g.computeVertexNormals();
  return g;
}

function smoothNormals(g) {
  const m = mergeVertices(g.deleteAttribute('uv') || g, 1e-4);
  m.computeVertexNormals();
  return m;
}

export function obj(geo, color, { line = false, amp = 0.004, seed = Math.random() * 10 } = {}) {
  const grp = new THREE.Group();
  wobble(geo, amp, seed);
  const m = new THREE.Mesh(geo, toon(color));
  m.castShadow = m.receiveShadow = true;
  grp.add(m);
  if (line) {
    const lg = smoothNormals(geo.clone());
    grp.add(new THREE.Mesh(lg, lineMat));
  }
  grp.userData.mesh = m;
  return grp;
}

export const rbox = (w, h, d, r, color, o = {}) =>
  obj(new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2, h / 2, d / 2) * 0.999), color, o);
export const blob = (r, color, sx = 1, sy = 1, sz = 1, o = {}) => {
  const g = new THREE.SphereGeometry(r, 40, 28); g.scale(sx, sy, sz); return obj(g, color, o);
};
export const capsule = (r, len, color, o = {}) => obj(new THREE.CapsuleGeometry(r, len, 10, 24), color, o);
export const lathe = (pts, color, o = {}) =>
  obj(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 48), color, o);
export const tube = (pts, r, color, o = {}) =>
  obj(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 64, r, 12), color, o);

export const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

// interpolação suave entre keyframes [{t, v:[..]}]
export function track(keys, t) {
  if (t <= keys[0].t) return keys[0].v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t <= b.t) {
      let u = (t - a.t) / (b.t - a.t); u = u * u * (3 - 2 * u);
      return a.v.map((x, j) => x + (b.v[j] - x) * u);
    }
  }
  return keys[keys.length - 1].v;
}

export function makeStage(canvas, W = 720, H = 1280) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false); renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f3e9dc');
  scene.add(new THREE.HemisphereLight('#fff8ee', '#c9b8a6', 1.7));
  const sun = new THREE.DirectionalLight('#fff3e0', 1.5); sun.position.set(3, 6, 5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -0.0008;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 });
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 30);

  // pós-processo: SSAA 2x + contorno por borda (profundidade + normal)
  const SS = 2;
  const mk = () => new THREE.WebGLRenderTarget(W * SS, H * SS, { type: THREE.HalfFloatType });
  const colorRT = mk(); colorRT.depthTexture = new THREE.DepthTexture(W * SS, H * SS);
  const normRT = new THREE.WebGLRenderTarget(W * SS, H * SS);
  const normMat = new THREE.MeshNormalMaterial();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { tC: { value: colorRT.texture }, tD: { value: colorRT.depthTexture }, tN: { value: normRT.texture },
      px: { value: new THREE.Vector2(1 / (W * SS), 1 / (H * SS)) }, near: { value: 0.05 }, far: { value: 30 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }',
    fragmentShader: `uniform sampler2D tC,tD,tN; uniform vec2 px; uniform float near,far; varying vec2 v;
      float ld(vec2 u){ float z = texture2D(tD,u).x*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
      vec3 nn(vec2 u){ return texture2D(tN,u).xyz*2.-1.; }
      void main(){
        vec4 c = texture2D(tC,v);
        float d0 = ld(v); vec3 n0 = nn(v);
        float de = 0., ne = 0.;
        for(int i=0;i<4;i++){
          vec2 o = (i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1))*px*1.3;
          de = max(de, abs(ld(v+o)-d0)/d0);
          ne = max(ne, 1.-dot(n0, nn(v+o)));
        }
        float e = max(smoothstep(0.012,0.035,de), smoothstep(0.12,0.35,ne));
        gl_FragColor = vec4(mix(c.rgb, vec3(0.20,0.15,0.13), e*0.92), 1.);
      }`,
    depthTest: false, depthWrite: false,
  }));
  const qScene = new THREE.Scene(); qScene.add(quad);
  const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const outRT = mk();
  outRT.texture.generateMipmaps = false; outRT.texture.minFilter = THREE.LinearFilter;
  const down = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { t: { value: outRT.texture }, px: { value: new THREE.Vector2(1 / (W * SS), 1 / (H * SS)) } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }',
    fragmentShader: `uniform sampler2D t; uniform vec2 px; varying vec2 v; void main(){
      vec4 s = texture2D(t,v+px*vec2(-.5,-.5))+texture2D(t,v+px*vec2(.5,-.5))+texture2D(t,v+px*vec2(-.5,.5))+texture2D(t,v+px*vec2(.5,.5));
      gl_FragColor = linearToOutputTexel(s*0.25); }`, depthTest: false, depthWrite: false,
  }));
  const dScene = new THREE.Scene(); dScene.add(down);
  const render = () => {
    renderer.setRenderTarget(colorRT); renderer.render(scene, camera);
    const bg = scene.background; scene.overrideMaterial = normMat; scene.background = new THREE.Color(0.5, 0.5, 1);
    renderer.setRenderTarget(normRT); renderer.render(scene, camera);
    scene.overrideMaterial = null; scene.background = bg;
    renderer.setRenderTarget(outRT); renderer.render(qScene, qCam);
    renderer.setRenderTarget(null); renderer.render(dScene, qCam);
  };
  return { THREE, renderer, scene, camera, render };
}
