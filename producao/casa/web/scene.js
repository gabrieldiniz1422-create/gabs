import * as THREE from 'three';

const W = 1080, H = 1920, RW = 0.75;
const comp = document.getElementById('comp'), cx = comp.getContext('2d');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.autoClear = false;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, W / H, 0.1, 500);

// ---------- helpers ----------
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const ease = x => { x = cl(x); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const eout = x => { x = cl(x); return 1 - Math.pow(1 - x, 3); };
const sm = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const pr = (t, a, b) => cl((t - a) / (b - a));
const bounce = x => { x = cl(x); const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; };
const backOut = x => { x = cl(x); const c = 2.0; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(21);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

let TL, S = {}, IDS = [];
const st = id => S[id].start, en = id => S[id].end;
const nx = id => { const i = IDS.indexOf(id); return i + 1 < IDS.length ? S[IDS[i + 1]].start : TL.total; };
function wt(id, frag, nth = 0) { const w = S[id].words; let c = 0;
  for (const x of w) if (x[0].toLowerCase().includes(frag)) { if (c === nth) return x[1]; c++; } return S[id].start; }
function act(t, a, b, rid) { if (t < a) return 0; const r = st(rid); if (t < r) return pr(t, a, b);
  if (t < r + RW) return pr(r, a, b) * (1 - (t - r) / RW); return 0; }
// seconds elapsed since t0, rewound at rid
function ftime(t, t0, rid) { if (t < t0) return -1; const r = st(rid); if (t < r) return t - t0;
  if (t < r + RW) return (r - t0) * (1 - (t - r) / RW); return -1; }
const REW = ['why', 'imp1', 'arg1', 'est1', 'ver1'];
function rewindP(t) { for (const id of REW) { const r = st(id); if (t >= r && t < r + RW) return (t - r) / RW; } return -1; }
function curId(t) { let id = IDS[0]; for (const i of IDS) if (S[i].start <= t) id = i; return id; }

function mat(c, o = {}) { return new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o }); }
function mesh(g, m, sh = true) { const me = new THREE.Mesh(g, m); me.castShadow = sh; me.receiveShadow = true; return me; }
function box(w, h, d, m) { return mesh(new THREE.BoxGeometry(w, h, d), m); }
function add(o, p = scene) { p.add(o); return o; }

// ---------- sky / lights ----------
{ const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#4aa8f2'); gr.addColorStop(.6, '#9dd6fb'); gr.addColorStop(1, '#e3f5ff');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; scene.background = tx; }
scene.fog = new THREE.Fog(0xcdeafc, 45, 130);
const hemi = add(new THREE.HemisphereLight(0xeef8ff, 0x6a8a4c, 1.6));
const sun = new THREE.DirectionalLight(0xfff0d8, 2.5); sun.position.set(-14, 26, 20); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = .02; add(sun);

// ---------- ground ----------
const grassM = mat(0x8fd163), front = add(new THREE.Group());
const softM = mat(0xc08c58, { transparent: true }), firmM = mat(0x7d5232, { transparent: true }), skinM = mat(0x8fd163, { transparent: true });
{ const g = box(120, .2, 80, grassM); g.position.set(0, -.1, -36.6); add(g); // behind z<3.4
  const sk = box(16, .12, 9.4, skinM); sk.position.set(0, -.06, -1.3); add(sk);
  const so = box(16, 1.88, 9.4, softM); so.position.set(0, -1.06, -1.3); add(so);
  const fi = box(16, 3.5, 9.4, firmM); fi.position.set(0, -3.75, -1.3); add(fi);
  { const bk = mat(0x6a4528); const b1 = box(16, 5.6, .2, bk); b1.position.set(0, -2.8, -6.1); add(b1); for (const s of [-1, 1]) { const b2 = box(.2, 5.6, 9.4, bk); b2.position.set(s * 8.1, -2.8, -1.3); add(b2); } const b3 = box(16, .2, 9.4, bk); b3.position.set(0, -5.6, -1.3); add(b3); }
  for (const s of [-1, 1]) { const g2 = box(52, .2, 9.4, grassM); g2.position.set(s * 34, -.1, -1.3); add(g2); }
  // speckles in soft soil (front face)
  const spM = mat(0x9a6a3c);
  for (let i = 0; i < 70; i++) { const p = box(.12 + R() * .15, .08, .02, spM); p.castShadow = false; p.position.set(-7.8 + R() * 15.6, -.25 - R() * 1.6, 3.41); add(p); }
  const rkM = mat(0x5d3c24); for (let i = 0; i < 40; i++) { const p = box(.2 + R() * .25, .14, .02, rkM); p.castShadow = false; p.position.set(-7.8 + R() * 15.6, -2.2 - R() * 3, 3.41); add(p); }
  // front: yard, sidewalk, street
  const fy = box(120, .2, 40, grassM); fy.position.set(0, -.1, 23.4); front.add(fy);
  const sw = box(120, .26, 2.2, mat(0xd8d4cc)); sw.position.set(0, -.07, 6.6); front.add(sw);
  const rd = box(120, .22, 5, mat(0x555a63)); rd.position.set(0, -.08, 10.3); front.add(rd);
  for (let x = -40; x < 40; x += 3) { const l = box(1.4, .02, .16, mat(0xffffff)); l.castShadow = false; l.position.set(x, .04, 10.3); front.add(l); }
  const path = box(1.2, .22, 2.2, mat(0xcfc8bb)); path.position.set(-2, -.08, 4.5); front.add(path);
}
function tree(x, z, s = 1, grp = scene) { const t = new THREE.Group();
  const tr = mesh(new THREE.CylinderGeometry(.16, .22, 1.3, 6), mat(0x7a4b2a)); tr.position.y = .65; t.add(tr);
  const cols = [0x4fae45, 0x5cc04f, 0x3f9a3c];
  const c = mesh(new THREE.IcosahedronGeometry(1.1, 0), mat(cols[(R() * 3) | 0])); c.position.y = 1.9; t.add(c);
  t.position.set(x, 0, z); t.scale.setScalar(s); t.rotation.y = R() * 6; grp.add(t); }
function simpleHouse(x, z, w, d, h, wallC, roofC, grp = scene, rot = 0) { const g = new THREE.Group();
  const b = box(w, h, d, mat(wallC)); b.position.y = h / 2; g.add(b);
  const shape = new THREE.Shape(); shape.moveTo(-d / 2 - .3, 0); shape.lineTo(d / 2 + .3, 0); shape.lineTo(0, h * .55); shape.closePath();
  const rg = new THREE.ExtrudeGeometry(shape, { depth: w + .4, bevelEnabled: false }); rg.translate(0, 0, -(w + .4) / 2);
  const r = mesh(rg, mat(roofC)); r.rotation.y = Math.PI / 2; r.position.y = h; g.add(r);
  const dr = box(.8, 1.5, .05, mat(0x8a5a3a)); dr.position.set(-w / 4, .75, d / 2 + .03); g.add(dr);
  const wi = box(1, .8, .05, mat(0x9fd8ff)); wi.position.set(w / 4, 1.6, d / 2 + .03); g.add(wi);
  g.position.set(x, 0, z); g.rotation.y = rot; grp.add(g); return g; }
simpleHouse(-16, -1, 6, 5, 3, 0xf2d88a, 0x2f6fb5);
simpleHouse(-6, -16, 7, 5, 3.2, 0xb9e0f0, 0xc0503a);
simpleHouse(8, -17, 6, 5, 3, 0xf0b7a0, 0x6b4a3a);
simpleHouse(-22, -14, 6, 5, 3, 0xe0e7c8, 0xc0503a);
simpleHouse(10, 16, 7, 5, 3, 0xcfe3b0, 0xc0503a, front, Math.PI);
simpleHouse(-6, 16, 6, 5, 3, 0xf4d6a6, 0x2f6fb5, front, Math.PI);
for (const [x, z, s] of [[-10, -4, 1], [-10.5, 2, .9], [9.5, -6, 1.1], [-3, -9, 1], [4, -10, .9], [21, -6, 1], [-26, 2, 1.2], [20, 5, 1], [-14, 5, .9], [14, -12, 1]]) tree(x, z, s, z > 3.4 ? front : scene);
// old neighbour house (for "é por isso que")
const OLD = { x: 15.5, z: -.5 }; const oldCracks = [];
{ const g = new THREE.Group(); g.position.set(OLD.x, 0, OLD.z); add(g);
  const wM = mat(0xddd3bb); const w = 6, d = 4, h = 3;
  const b = box(w, h, d, wM); b.position.y = h / 2; g.add(b);
  const shape = new THREE.Shape(); shape.moveTo(-d / 2 - .3, 0); shape.lineTo(d / 2 + .3, 0); shape.lineTo(0, 1.6); shape.closePath();
  const rg = new THREE.ExtrudeGeometry(shape, { depth: w + .4, bevelEnabled: false }); rg.translate(0, 0, -(w + .4) / 2);
  const r = mesh(rg, mat(0x9b5a45)); r.rotation.y = Math.PI / 2; r.position.y = h; g.add(r);
  for (const [y0, y1, o] of [[0, .55, .85], [.55, .8, .45], [.8, .95, .2]]) { const s = new THREE.Mesh(new THREE.BoxGeometry(w + .02, y1 - y0, d + .02), new THREE.MeshLambertMaterial({ color: 0x4b5240, transparent: true, opacity: o, depthWrite: false })); s.position.y = (y0 + y1) / 2; g.add(s); }
  const win = box(1.4, 1.1, .06, mat(0x8fc9ea)); win.position.set(.1, 1.75, d / 2 + .02); g.add(win);
  const fr = mat(0xffffff); for (const [ww, hh, x, y] of [[1.6, .1, .1, 2.35], [1.6, .1, .1, 1.15], [.1, 1.3, -.7, 1.75], [.1, 1.3, .9, 1.75]]) { const f = box(ww, hh, .08, fr); f.position.set(x, y, d / 2 + .04); g.add(f); }
  const dr = box(.9, 1.8, .06, mat(0x7a5235)); dr.position.set(-1.8, .9, d / 2 + .02); g.add(dr);
  const ck = mat(0x222222); const zig = (pts) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; const L = Math.hypot(x1 - x0, y1 - y0);
    const sg = box(L + .04, .075, .02, ck); sg.castShadow = false; sg.position.set((x0 + x1) / 2, (y0 + y1) / 2, d / 2 + .1); sg.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(sg); oldCracks.push(sg); } };
  zig([[.9, 2.35], [1.15, 2.5], [1.25, 2.72], [1.5, 2.8], [1.62, 2.98]]); zig([[-.7, 1.15], [-.92, 1.0], [-1.0, .78], [-1.22, .66], [-1.3, .42]]);
  zig([[.9, 1.15], [1.1, 1.0], [1.18, .8]]);
  const cm = mat(0x2a2a2a); const crack = (x, y, ang, n) => { let px = x, py = y; for (let i = 0; i < n; i++) { const l = .22 + R() * .12, a = ang + (R() - .5) * .9;
    const s = box(l, .07, .02, cm); s.castShadow = false; s.position.set(px + Math.cos(a) * l / 2, py + Math.sin(a) * l / 2, d / 2 + .05); s.rotation.z = a; g.add(s); px += Math.cos(a) * l; py += Math.sin(a) * l; } };
  
}

// ---------- the house ----------
const houseG = add(new THREE.Group());   // pivot at origin (bottom centre)
const BR = { l: .5, h: .25, t: .25 }, ROWS = 12;
const DOOR = [-2.6, -1.4, 0, 8], WIN = [1, 2.6, 4, 8];
function buildBricks(running) {
  const list = [];
  const walls = [ { ax: 'x', a: -4, b: 4, c: 2.875, front: 1 }, { ax: 'x', a: -4, b: 4, c: -2.875 },
    { ax: 'z', a: -2.75, b: 2.75, c: -3.875 }, { ax: 'z', a: -2.75, b: 2.75, c: 3.875 } ];
  for (const w of walls) for (let r = 0; r < ROWS; r++) {
    const off = running && r % 2 ? BR.l / 2 : 0; let segs = []; let x = w.a;
    if (off) { segs.push([x, x + off]); x += off; }
    while (x < w.b - 1e-6) { segs.push([x, Math.min(x + BR.l, w.b)]); x += BR.l; }
    if (w.front) { const out = []; for (const [s0, s1] of segs) { let pieces = [[s0, s1]];
        for (const O of [DOOR, WIN]) { if (r < O[2] || r > O[3]) continue; const np = [];
          for (const [p0, p1] of pieces) { if (p1 <= O[0] || p0 >= O[1]) { np.push([p0, p1]); continue; } if (O[0] - p0 > .06) np.push([p0, O[0]]); if (p1 - O[1] > .06) np.push([O[1], p1]); }
          pieces = np; } out.push(...pieces); } segs = out; }
    for (const [s0, s1] of segs) { const L = s1 - s0, m = (s0 + s1) / 2;
      const pos = w.ax === 'x' ? V3(m, r * BR.h + BR.h / 2, w.c) : V3(w.c, r * BR.h + BR.h / 2, m);
      const above = w.front && r >= 9 && s1 > WIN[0] && s0 < WIN[1];
      const vRow = w.front && (r === 9 || r === 3) && s1 > .6 && s0 < 3.0;
      const corner = Math.abs(Math.abs(w.ax === 'x' ? m : pos.x) - 3.8) < .35 && (w.ax === 'x' ? true : Math.abs(m) > 2.5) && Math.abs(Math.abs(w.ax === 'x' ? pos.x : m)) > 3.4;
      list.push({ pos, L, ax: w.ax, row: r, front: !!w.front, above, vRow, tint: .85 + R() * .3, r: [R(), R(), R(), R()] }); } }
  return list; }
const brickM = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true });
function brickMesh(list) { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), brickM, list.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; houseG.add(im); return im; }
const stackL = buildBricks(false), runL = buildBricks(true);
const stackIM = brickMesh(stackL), runIM = brickMesh(runL);
const mortarM = mat(0x9c9890, { transparent: true });
const mortar = new THREE.Group(); houseG.add(mortar);
for (const [w, d, x, z] of [[7.9, .17, 0, 2.875], [7.9, .17, 0, -2.875], [.17, 5.6, -3.875, 0], [.17, 5.6, 3.875, 0]]) { const m = box(w, 2.98, d, mortarM); m.position.set(x, 1.49, z); m.castShadow = false; mortar.add(m); }
const brickBase = new THREE.Color(0xc4643c), moldC = new THREE.Color(0x3e4a2c), tmpC = new THREE.Color(), dummy = new THREE.Object3D();
// foundation
const concM = mat(0xcfd6dc), rebarM = mat(0xff6a26, { emissive: 0x8a2a00 });
const foundG = add(new THREE.Group());
for (const [w, d, x, z] of [[8.6, .7, 0, 2.875], [8.6, .7, 0, -2.875], [.7, 5.1, -3.875, 0], [.7, 5.1, 3.875, 0]]) { const g = new THREE.BoxGeometry(w, 1, d); g.translate(0, .5, 0); const m = mesh(g, concM); m.position.set(x, -2.7, z); foundG.add(m); }
const foundBars = new THREE.Group(); add(foundBars);
for (const z of [2.75, 3.0]) for (const y of [-2.4, -1.2]) { const b = mesh(new THREE.CylinderGeometry(.05, .05, 8.4, 5), rebarM, false); b.rotation.z = Math.PI / 2; b.position.set(0, y, z + .12); foundBars.add(b); }
const band = new THREE.Group(); add(band); const bandM = mat(0x1b1b1b);
const bandParts = [[8.36, .34, 0, 2.875, 'x'], [8.36, .34, 0, -2.875, 'x'], [.34, 5.4, -3.875, 0, 'z'], [.34, 5.4, 3.875, 0, 'z']].map(([w, d, x, z, ax]) => { const m = box(w, .32, d, bandM); m.position.set(x, .06, z); m.userData.ax = ax; band.add(m); return m; });
// structure: columns + beams
const struct = new THREE.Group(); houseG.add(struct); const strM = mat(0xc7c4bc, { emissive: 0x000000 });
const cols = [[-3.85, -2.85], [3.85, -2.85], [-3.85, 2.85], [3.85, 2.85]].map(([x, z]) => { const g = new THREE.BoxGeometry(.42, 1, .42); g.translate(0, .5, 0); const m = mesh(g, strM); m.position.set(x, 0, z); struct.add(m); return m; });
const beams = [[8.1, .3, 0, 2.875], [8.1, .3, 0, -2.875], [.3, 5.9, -3.875, 0], [.3, 5.9, 3.875, 0]].map(([w, d, x, z]) => { const m = box(w, .32, d, strM); m.position.set(x, 3.16, z); struct.add(m); return m; });
const verga = box(2.5, .27, .31, concM); verga.position.set(1.8, 9 * .25 + .125, 2.875); houseG.add(verga);
const contra = box(2.5, .27, .31, concM); contra.position.set(1.8, 3 * .25 + .125, 2.875); houseG.add(contra);
// heavy slab (fail) and laje
const heavy = box(8.8, .8, 6.8, mat(0x8d8a84)); add(heavy);
const laje = new THREE.Group(); houseG.add(laje);
{ const s = box(8.4, .18, 6.4, concM); laje.add(s); for (let i = -3; i <= 3; i++) { const b = box(8.2, .04, .04, rebarM); b.position.set(0, .1, i * .9); laje.add(b); const c = box(.04, .04, 6.2, rebarM); c.position.set(i * 1.2, .1, 0); laje.add(c); } }
const puddle = mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshLambertMaterial({ color: 0x5fb8f0, transparent: true, opacity: .85 }), false); puddle.rotation.x = -Math.PI / 2; houseG.add(puddle);
// trusses + roof
const woodM = mat(0xb5824c); const trusses = [];
for (const x of [-3.7, -1.25, 1.25, 3.7]) { const g = new THREE.Group(); const hw = 3.2, rh = 1.6;
  const bot = box(.14, .14, 2 * hw, woodM); g.add(bot);
  for (const s of [-1, 1]) { const L = Math.hypot(hw, rh); const r = box(.14, .14, L, woodM); r.position.set(0, rh / 2, s * hw / 2); r.rotation.x = s * Math.atan2(rh, hw); g.add(r); }
  const k = box(.12, rh, .12, woodM); k.position.y = rh / 2; g.add(k);
  for (const s of [-1, 1]) { const L = Math.hypot(hw / 2, rh / 2); const r = box(.1, .1, L, woodM); r.position.set(0, rh / 4 + .05, s * hw / 4); r.rotation.x = -s * Math.atan2(rh / 2, hw / 2); g.add(r); }
  g.position.set(x, 3.57, 0); houseG.add(g); trusses.push(g); }
const roof = new THREE.Group(); houseG.add(roof); const roofM = mat(0xc9553b), roofD = mat(0xa7432e);
for (const s of [-1, 1]) { const hw = 3.6, rh = 1.8, L = Math.hypot(hw, rh), ang = Math.atan2(rh, hw); const p = new THREE.Group();
  const pl = box(9.0, .14, L, roofM); p.add(pl); for (let k = 0; k < 6; k++) { const ln = box(9.02, .05, .06, roofD); ln.position.set(0, .09, -L / 2 + (k + .5) * L / 6); p.add(ln); }
  p.position.set(0, rh / 2, s * hw / 2); p.rotation.x = s * ang; p.userData.s = s; roof.add(p); }
// plaster + door + window
const plasterM = mat(0xf1ead8); const plaster = new THREE.Group(); houseG.add(plaster);
const PZ = 2.875, PT = .33;
for (const [x0, x1, y0, y1] of [[-4.05, -2.6, 0, 3], [-2.6, -1.4, 2.25, 3], [-1.4, 1, 0, 3], [1, 2.6, 0, 1], [1, 2.6, 2.25, 3], [2.6, 4.05, 0, 3]]) { const m = box(x1 - x0, y1 - y0, PT, plasterM); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, PZ); plaster.add(m); }
for (const [w, d, x, z] of [[8.1, PT, 0, -2.875], [PT, 5.6, -3.875, 0], [PT, 5.6, 3.875, 0]]) { const m = box(w, 3, d, plasterM); m.position.set(x, 1.5, z); plaster.add(m); }
const door = box(1.18, 2.22, .08, mat(0x8a5634)); door.position.set(-2, 1.11, 2.95); houseG.add(door);
const knob = box(.08, .08, .06, mat(0xffd34d)); knob.position.set(-1.6, 1.1, 3.0); houseG.add(knob);
const winG = new THREE.Group(); houseG.add(winG);
{ const gl = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.21, .04), new THREE.MeshLambertMaterial({ color: 0xaee0ff, transparent: true, opacity: .7 })); gl.position.set(1.8, 1.625, 2.9); winG.add(gl);
  const fM = mat(0xffffff); for (const [w, h, x, y] of [[1.7, .1, 1.8, 2.24], [1.7, .1, 1.8, 1.01], [.1, 1.3, 1.0, 1.625], [.1, 1.3, 2.6, 1.625], [.06, 1.2, 1.8, 1.625]]) { const f = box(w, h, .1, fM); f.position.set(x, y, 2.95); winG.add(f); } }
// cracks on front wall (est0)
const crackG = new THREE.Group(); houseG.add(crackG);
{ const cm = mat(0x1d1d1d); const mk = (x, y, ang, n) => { let px = x, py = y; for (let i = 0; i < n; i++) { const l = .25 + R() * .18, a = ang + (R() - .5) * 1.0;
    const s = box(l, .06, .02, cm); s.castShadow = false; s.position.set(px + Math.cos(a) * l / 2, py + Math.sin(a) * l / 2, 3.02); s.rotation.z = a; crackG.add(s); px += Math.cos(a) * l; py += Math.sin(a) * l; } };
  mk(-.4, 2.9, -1.2, 6); mk(3.4, 2.8, -2.0, 5); mk(-3.5, 2.6, -.9, 5); mk(.6, 1.6, -1.6, 4); }

// ---------- mascot ----------
function makeMascot() {
  const g = new THREE.Group(); const skin = mat(0xf2c196), ora = mat(0xff7a1a), shirt = mat(0xf7f7f7), capM = mat(0x2160d8), dark = mat(0x202020), shoe = mat(0x5a3a22);
  const body = new THREE.Group(); g.add(body);
  const torso = mesh(new THREE.CylinderGeometry(.34, .4, .82, 8), ora); torso.position.y = 1.05; body.add(torso);
  const pocket = box(.3, .2, .05, mat(0xe0650c)); pocket.position.set(0, 1.18, .37); body.add(pocket);
  const sh = mesh(new THREE.CylinderGeometry(.3, .34, .22, 8), shirt); sh.position.y = 1.55; body.add(sh);
  const head = new THREE.Group(); head.position.y = 1.98; body.add(head);
  head.add(mesh(new THREE.IcosahedronGeometry(.42, 1), skin));
  const brows = [];
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.06, 8, 6), dark, false); e.position.set(s * .15, .06, .36); head.add(e);
    const br = box(.15, .035, .03, dark); br.position.set(s * .15, .18, .38); head.add(br); brows.push(br); }
  const nose = mesh(new THREE.SphereGeometry(.075, 6, 5), mat(0xe8a77a), false); nose.position.set(0, -.02, .42); head.add(nose);
  const smile = mesh(new THREE.TorusGeometry(.11, .027, 4, 10, Math.PI), dark, false); smile.rotation.z = Math.PI; smile.position.set(0, -.12, .38); head.add(smile);
  const frown = mesh(new THREE.TorusGeometry(.1, .027, 4, 10, Math.PI), dark, false); frown.position.set(0, -.22, .38); head.add(frown);
  const oh = mesh(new THREE.TorusGeometry(.07, .03, 5, 12), dark, false); oh.position.set(0, -.17, .39); head.add(oh);
  const cap = mesh(new THREE.SphereGeometry(.44, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), capM); cap.position.y = .08; head.add(cap);
  const brim = box(.58, .05, .4, capM); brim.position.set(0, .1, .4); head.add(brim);
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .45, 1.52, 0);
    const u = mesh(new THREE.CylinderGeometry(.1, .09, .62, 6), shirt); u.position.y = -.31; a.add(u);
    const h = mesh(new THREE.IcosahedronGeometry(.12, 0), skin); h.position.y = -.66; a.add(h); body.add(a); return a; });
  const legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * .17, .66, 0);
    const u = mesh(new THREE.CylinderGeometry(.13, .12, .56, 6), ora); u.position.y = -.28; l.add(u);
    const f = box(.24, .14, .36, shoe); f.position.set(0, -.6, .06); l.add(f); body.add(l); return l; });
  const roller = new THREE.Group(); const rh = box(.05, .05, .5, mat(0x444444)); rh.position.z = .1; roller.add(rh);
  const rc = mesh(new THREE.CylinderGeometry(.1, .1, .45, 10), mat(0x1b1b1b)); rc.rotation.z = Math.PI / 2; rc.position.z = .38; roller.add(rc);
  roller.position.y = -.68; arms[1].add(roller);
  const stars = []; for (let i = 0; i < 4; i++) { const s = mesh(new THREE.OctahedronGeometry(.09, 0), mat(0xffd23f, { emissive: 0xffb000 }), false); head.add(s); stars.push(s); }
  const bubbles = []; for (let i = 0; i < 7; i++) { const b = mesh(new THREE.IcosahedronGeometry(.13 + R() * .08, 1), mat(0xffffff, { emissive: 0xbfdfff, emissiveIntensity: .3 }), false); b.position.set((R() - .5) * .6, .45 + R() * .2, (R() - .5) * .5); head.add(b); bubbles.push(b); }
  g.scale.setScalar(.95);
  g.userData = { body, head, arms, legs, smile, frown, oh, brows, roller, rc, stars, bubbles }; return g; }
const hero = makeMascot(); add(hero);

// ---------- arrows & particles ----------
function arrow(color, len = 1.4) { const g = new THREE.Group(); const m = mat(color, { emissive: color, emissiveIntensity: .45 });
  const s = box(len * .62, .2, .2, m); s.castShadow = false; s.position.x = len * .31; g.add(s);
  const h = mesh(new THREE.ConeGeometry(.3, len * .4, 4), m, false); h.rotation.z = -Math.PI / 2; h.position.x = len * .82; g.add(h); add(g); return g; }
const downA = [-3, 0, 3].map(() => arrow(0xe53935, 1.6));
const spreadA = [0, 1, 2, 3].map(() => arrow(0xe53935, 1.2));
const flowA = [0, 1, 2, 3].map(() => arrow(0x1e88e5, 1.4));
function pool(n, geo, m) { const im = new THREE.InstancedMesh(geo, m, n); im.frustumCulled = false; add(im); im.userData.n = n; return im; }
function hideAll(im) { dummy.position.set(0, 0, 0); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(0); dummy.updateMatrix(); for (let i = 0; i < im.userData.n; i++) im.setMatrixAt(i, dummy.matrix); }
const waterP = pool(90, new THREE.IcosahedronGeometry(.07, 0), mat(0x48a8f0, { emissive: 0x1a5fa0 }));
const rainP = pool(700, new THREE.BoxGeometry(.03, .6, .03), new THREE.MeshBasicMaterial({ color: 0xdbefff, transparent: true, opacity: .7 }));
const dripP = pool(12, new THREE.IcosahedronGeometry(.08, 0), mat(0x6fc0ff, { emissive: 0x2f7fd0 }));
const dustP = pool(80, new THREE.IcosahedronGeometry(.18, 0), new THREE.MeshLambertMaterial({ color: 0xd8c4a0, transparent: true, opacity: .8 }));
const confP = pool(500, new THREE.PlaneGeometry(.2, .13), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
{ const cs = [0xff7a1a, 0x2160d8, 0xffd23f, 0xe53935, 0x43a047, 0xffffff]; const c = new THREE.Color(); for (let i = 0; i < 500; i++) { c.setHex(cs[i % 6]); confP.setColorAt(i, c); } }
const PR = Array.from({ length: 900 }, () => [R(), R(), R(), R(), R()]);

// ---------- coffee split-screen scene ----------
const cScene = new THREE.Scene(); cScene.background = new THREE.Color(0xfbe9d0);
const cCam = new THREE.PerspectiveCamera(40, W / (H / 2), .1, 50); cCam.position.set(0, 1.4, 5.2); cCam.lookAt(0, .9, 0);
cScene.add(new THREE.HemisphereLight(0xffffff, 0xc8a27a, 1.8)); { const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(-3, 5, 4); cScene.add(d); }
const table = box(8, .2, 4, mat(0xc99a68)); table.position.y = -.1; cScene.add(table);
const cup = new THREE.Group(); cScene.add(cup);
{ const c = mesh(new THREE.CylinderGeometry(.75, .62, 1.1, 18, 1, true), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide })); c.position.y = .55; cup.add(c);
  const bt = mesh(new THREE.CylinderGeometry(.62, .62, .06, 18), mat(0xffffff)); bt.position.y = .03; cup.add(bt);
  const cof = mesh(new THREE.CylinderGeometry(.72, .72, .05, 18), mat(0x4a2a14)); cof.position.y = .9; cup.add(cof);
  const hd = mesh(new THREE.TorusGeometry(.3, .07, 6, 12), mat(0xffffff)); hd.position.set(.85, .55, 0); hd.rotation.z = Math.PI / 2; cup.add(hd); }
const bread = new THREE.Group(); cScene.add(bread);
{ const b = box(.95, 1.5, .3, mat(0xf2d49a)); b.position.y = .75; bread.add(b);
  const cr = box(1.05, .12, .32, mat(0xb9793c)); cr.position.y = 1.52; bread.add(cr); }
const wetG = new THREE.BoxGeometry(.97, 1, .32); wetG.translate(0, .5, 0); const wet = mesh(wetG, mat(0x7a4a22)); bread.add(wet);
bread.position.set(0, .55, 0); bread.rotation.z = .15;

// ---------- camera shots ----------
const SH = {
  hook1: { p: [-6.5, 2.6, 8.5], l: [-3, 1.2, 1], p2: [-10, 6.5, 15.5], l2: [0, 1.8, 0] },
  hook2: { p: [-2, 4, 17], l: [0, 1.1, 0], p2: [-1, 3.4, 14.5], l2: [0, 1, 0] },
  why: { p: [0, .6, 17.5], l: [0, -.7, 0], p2: [0, .3, 15], l2: [0, -.9, 0], cut: 1, sec: 1 },
  fun1: { p: [-4, 1.8, 20], l: [0, -1.6, 0], p2: [-3, 1.2, 17.5], l2: [0, -1.7, 0], cut: 1, sec: 1 },
  fun2: { p: [-3.5, 1.8, 12.5], l: [0, .3, 0], p2: [-6, 4.2, 15], l2: [0, 1, 0], sec: 1 },
  imp0: { p: [-1.2, .5, 8.5], l: [0, -.1, 2.9], p2: [.4, .35, 7.4], l2: [.4, 0, 2.9], cut: 1, sec: 1 },
  imp1: { p: [-7, 3.2, 11], l: [-1, .4, 3], p2: [5, 3.2, 10.5], l2: [2.5, .4, 3], cut: 1 },
  imp2: { p: [5, 3.2, 10.5], l: [2.5, .4, 3], p2: [6.5, 3.4, 11], l2: [1.5, .8, 3] },
  imp3: { p: [19.5, 2.4, 14], l: [14.8, 1, 1.5], p2: [19, 2.1, 12.6], l2: [14.8, .9, 1.5], cut: 1 },
  arg0: { p: [-6, 4.2, 12], l: [0, 1.3, 2], p2: [-7.5, 5, 14], l2: [0, .9, 3], cut: 1 },
  arg1: { p: [-6.8, 2.3, 6.6], l: [-3.9, 1.4, 2.9], p2: [-6, 1.7, 5.6], l2: [-3.9, 1.2, 2.9], cut: 1 },
  arg2: { p: [-6, 1.7, 5.6], l: [-3.9, 1.2, 2.9], p2: [-8.5, 3.2, 9.5], l2: [-2, 1.4, 1] },
  est0: { p: [-9, 6.5, 15], l: [0, 2.6, 0], p2: [-7, 5, 12.5], l2: [0, 2, 0], cut: 1 },
  est1: { p: [-11, 7.5, 13], l: [0, 1.8, 0], p2: [-8, 8, 15], l2: [0, 1.6, 0] },
  est2: { p: [-8, 8, 15], l: [0, 1.6, 0], p2: [-10, 6, 14], l2: [0, 1.8, 0] },
  ver0: { p: [3.2, 2.6, 9.8], l: [1.8, 1.7, 3], p2: [2.7, 2.2, 8.6], l2: [1.8, 1.5, 3], cut: 1 },
  ver1: { p: [4.6, 2.4, 8.2], l: [1.8, 1.6, 3], p2: [1.8, 1.9, 7.4], l2: [1.8, 1.6, 3] },
  ver2: { p: [1.8, 1.9, 7.4], l: [1.8, 1.6, 3], p2: [0, 2.4, 8.8], l2: [1.5, 1.6, 3] },
  ver3: { p: [15, 2.2, 6.6], l: [15.6, 1.8, 1.5], p2: [15.3, 2.1, 5.4], l2: [15.6, 1.8, 1.5], cut: 1 },
  laj0: { p: [-2.5, 9.5, 7.5], l: [0, .6, 0], p2: [-1.3, 7.8, 6], l2: [0, .8, 0], cut: 1 },
  laj1: { p: [-9, 8, 14], l: [0, 2.6, 0], p2: [-7, 7, 12], l2: [0, 3, 0] },
  laj2: { p: [-7, 7, 12], l: [0, 3, 0], p2: [-9, 6, 13], l2: [0, 3, 0] },
  tes0: { p: [-1.6, 2.3, 6.2], l: [0, 1.6, 0], p2: [-.8, 2, 4.9], l2: [0, 1.6, 0], cut: 1 },
  tes1: { p: [-10, 7, 15], l: [0, 3.6, 0], p2: [-12, 9, 13], l2: [0, 3.9, 0], cut: 1 },
  tes2: { p: [-12, 9, 13], l: [0, 3.9, 0], p2: [-10, 6.5, 15], l2: [0, 3.5, 0] },
  fin0: { p: [-12, 6, 18], l: [0, 1.6, 0], p2: [8, 6, 19], l2: [0, 1.8, 0] },
  fin1: { orbit: 1, cut: 1 },
};
function shotPose(id, t) { const s = SH[id], a = st(id), b = nx(id), u = ease(pr(t, a, b));
  if (s.orbit) { const ang = lerp(-.9, .5, pr(t, a, TL.audioEnd)); return { p: V3(Math.sin(ang) * 17, 6.5, Math.cos(ang) * 17), l: V3(0, 2.2, 0) }; }
  return { p: V3(...s.p).lerp(V3(...s.p2), u), l: V3(...s.l).lerp(V3(...s.l2), u) }; }

// ---------- mascot staging ----------
// [x, z, rotY, pose, face]
const STAGE = {
  hook1: [-5.2, 3.9, .9, 'stack', 'smile'], hook2: [-5.2, 3.9, .3, 'tilt', 'oh'], why: [-5.6, 4.1, .5, 'point', 'frown'],
  fun1: [-5.6, 4.2, .4, 'up', 'oh'], fun2: [-5.6, 4.2, .4, 'thumbs', 'smile'],
  imp0: [-1.5, 3.75, 0, 'nose', 'frown'], imp1: [0, 3.5, -1.2, 'paint', 'smile'], imp2: [3.4, 3.6, -.3, 'thumbs', 'smile'],
  imp3: [13.6, 3.4, .6, 'point', 'smile'], arg0: [0, 2.2, 0, 'push', 'smile'], arg1: [-1.6, 4.3, -.5, 'thumbs', 'smile'], arg2: [-1.6, 4.3, -.5, 'thumbs', 'smile'],
  est0: [-5.6, 4.4, .5, 'shock', 'oh'], est1: [-5.6, 4.4, .5, 'point', 'smile'], est2: [-5.6, 4.4, .5, 'thumbs', 'smile'],
  ver0: [3.5, 3.7, -.5, 'idle', 'smile'], ver1: [3.3, 3.7, -.4, 'thumbs', 'smile'], ver2: [3.3, 3.7, -.4, 'thumbs', 'smile'],
  ver3: [13.2, 2.5, 1.2, 'point', 'smile'], laj0: [0, 0, .3, 'wash', 'frown'], laj1: [0, 0, .3, 'up', 'smile'], laj2: [0, 0, .3, 'up', 'smile'],
  tes0: [0, 0, .25, 'idle', 'frown'], tes1: [-5.6, 4.3, .5, 'point', 'smile'], tes2: [-5.6, 4.3, .5, 'thumbs', 'smile'],
  fin0: [0, 3.55, -1.2, 'paint', 'smile'], fin1: [0, 5.2, 0, 'jump', 'smile'],
};

// ---------- per-frame ----------
let ST = {};
function state(t) { const s = {}; ST = s;
  s.build = pr(t, .15, 1.9);                                   // rows appear in hook1
  s.roofHook = bounce(pr(t, wt('hook1', 'telhado') - .2, wt('hook1', 'telhado') + .6));
  s.sink = act(t, st('hook2') - .2, st('hook2') + 1.3, 'why');
  s.sink2 = t >= st('why') + RW && t < st('fun1') ? ease(pr(t, wt('why', 'peso'), en('why'))) : 0;
  s.lift = t >= st('fun1') && t < st('imp0') ? ease(pr(t, st('fun1'), st('fun1') + .9)) * (1 - ease(pr(t, st('fun2') - .2, st('fun2') + .7))) : 0;
  s.found = ease(pr(t, wt('fun1', 'enche') - .2, wt('fun1', 'concreto') + .6));
  s.xray = Math.max(sm(st('why') + .8, st('why') + 1.3, t) * (1 - sm(en('fun2') + .2, en('fun2') + .5, t)), sm(st('imp0') - .1, st('imp0') + .3, t) * (1 - sm(en('imp0'), en('imp0') + .3, t)));
  s.water = t >= st('imp0') && t < st('imp3') ? pr(t, st('imp0') + .2, st('imp0') + 2.5) : 0;
  s.mold = act(t, st('imp0') + 1.0, en('imp0'), 'imp1');
  s.band = pr(t, st('imp1') + RW + .2, wt('imp1', 'atravessa'));
  s.split = t >= wt('imp0', 'café') - .1 && t < en('imp0') + .1;
  s.coffee = pr(t, wt('imp0', 'café'), en('imp0'));
  s.topple = ftime(t, wt('arg0', 'empurrão') - .15, 'arg1');
  s.running = t >= st('arg1') + RW * .6;
  s.rebuild = pr(t, st('arg1') + RW, st('arg1') + RW + 1.6);
  s.heavy = act(t, st('est0'), wt('est0', 'pesado') + .2, 'est1');
  s.crack = act(t, wt('est0', 'racha') - .15, wt('est0', 'racha') + .2, 'est1');
  s.cols = ease(pr(t, wt('est1', 'colunas') - .1, wt('est1', 'colunas') + .8));
  s.beams = ease(pr(t, wt('est1', 'vigas') - .1, wt('est1', 'vigas') + .6));
  s.ghost = sm(wt('est1', 'esqueleto') - .4, wt('est1', 'esqueleto'), t) * (1 - sm(en('est2') - .3, en('est2') + .2, t));
  s.fall = ftime(t, wt('ver0', 'despencam') - .35, 'ver1');
  s.verga = backOut(pr(t, wt('ver1', 'cima') - .1, wt('ver1', 'cima') + .3));
  s.contra = backOut(pr(t, wt('ver1', 'embaixo') - .1, wt('ver1', 'embaixo') + .3));
  s.rain = sm(st('laj0') - .3, st('laj0') + .2, t) * (1 - sm(wt('tes1', 'escorrer'), en('tes1') + .5, t));
  s.laje = bounce(pr(t, wt('laj1', 'teto') - .1, wt('laj1', 'teto') + .7));
  s.puddle = ease(pr(t, st('tes0'), st('tes0') + 1.2)) * (t < st('tes1') + .8 ? 1 : 1 - pr(t, st('tes1') + .8, st('tes1') + 1.4));
  s.wallX = sm(st('tes0') - .1, st('tes0') + .3, t) * (1 - sm(en('tes0'), en('tes0') + .25, t));
  s.truss = [0, 1, 2, 3].map(k => backOut(pr(t, wt('tes1', 'triângulos') - .2 + k * .18, wt('tes1', 'triângulos') + .15 + k * .18)));
  s.roof = ease(pr(t, wt('tes1', 'telhas') - .2, wt('tes1', 'telhas') + .7));
  s.plaster = ease(pr(t, wt('fin0', 'massa') - .2, wt('fin0', 'massa') + .6));
  s.door = backOut(pr(t, wt('fin0', 'porta') - .1, wt('fin0', 'porta') + .25));
  s.win = backOut(pr(t, wt('fin0', 'janela') - .1, wt('fin0', 'janela') + .25));
  s.paint = ease(pr(t, wt('fin0', 'pinta') - .1, wt('fin0', 'pinta') + .6));
  return s; }

function updBricks(t, s) {
  const useRun = s.running; stackIM.visible = !useRun; runIM.visible = useRun;
  const L = useRun ? runL : stackL, im = useRun ? runIM : stackIM;
  const showRows = t < st('hook2') ? s.build * ROWS : useRun ? (t < st('arg1') + RW + 1.7 ? s.rebuild * ROWS : ROWS) : ROWS;
  const shake = s.crack > 0 ? .02 : 0, gap = useRun ? .9 : 1;
  for (let i = 0; i < L.length; i++) { const b = L[i]; let vis = b.row < showRows;
    let { x, y, z } = b.pos; let rx = 0, ry = 0, rz = 0;
    if (b.above && s.fall >= 0) { const d = Math.max(0, s.fall - (11 - b.row) * .02 - b.r[0] * .06); const tl = Math.sqrt(Math.max(0, y - .13) / 4.9);
      const dd = Math.min(d, tl); y = Math.max(.13, y - 4.9 * dd * dd); z += 1.2 * dd + .2 * b.r[1] * dd; x += (b.r[2] - .5) * 1.2 * dd; rx = 5 * dd * (b.r[3] - .3); rz = 3 * dd * (b.r[0] - .5); }
    if (b.front && !useRun && s.topple >= 0) { const d = Math.max(0, s.topple - (ROWS - 1 - b.row) * .025 - b.r[0] * .08); const vy = 1 + b.r[1] * 2, vz = 2.5 + b.r[2] * 2.5;
      const tl = (vy + Math.sqrt(vy * vy + 2 * 9.8 * Math.max(0, y - .13))) / 9.8; const dd = Math.min(d, tl);
      y = Math.max(.13, y + vy * dd - 4.9 * dd * dd); z += vz * dd; x += (b.r[3] - .5) * 2 * dd; rx = 6 * dd * (b.r[0] + .3); rz = 4 * dd * (b.r[1] - .5); }
    if (b.vRow && ((b.row === 9 && s.verga > .5) || (b.row === 3 && s.contra > .5))) vis = false;
    if (shake) { x += (Math.sin(t * 90 + i) * shake); }
    dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, rz);
    if (vis) dummy.scale.set(b.ax === 'x' ? b.L * (b.L > .3 ? (useRun ? .94 : .985) : .9) : BR.t, BR.h * (useRun ? .86 : .97), b.ax === 'x' ? BR.t : b.L * (b.L > .3 ? (useRun ? .94 : .985) : .9));
    else dummy.scale.setScalar(0);
    dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
    const m = s.mold * cl(1 - (b.pos.y - .1) / 1.2) * (s.band >= 1 && t > st('imp1') + RW ? 0 : 1);
    tmpC.copy(brickBase).multiplyScalar(b.tint).lerp(moldC, cl(m)); im.setColorAt(i, tmpC); }
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
  mortar.visible = useRun; mortar.children.forEach(m => { m.scale.y = Math.max(.001, useRun ? (t < st('arg1') + RW + 1.7 ? s.rebuild : 1) : 0); m.position.y = 1.49 * m.scale.y; });
}

function setHero(t, s, id) {
  const u = hero.userData; let st_ = STAGE[id] || STAGE.hook1; let [x, z, ry, pose, face] = st_;
  if (id === 'imp1') { x = lerp(-3.6, 3.4, pr(t, st('imp1') + RW + .2, wt('imp1', 'atravessa'))); }
  if (id === 'fin0') { x = lerp(-3.6, 3.4, pr(t, wt('fin0', 'massa') - .2, wt('fin0', 'pinta') + .8)); }
  if (id === 'ver0' && s.fall > .3) { pose = 'shock'; face = 'oh'; }
  if (id === 'arg0' && s.topple > .2) { pose = 'shock'; face = 'oh'; }
  if (id === 'tes0') { face = t > st('tes0') + 1 ? 'frown' : 'oh'; }
  let y = 0; if (id === 'fin1' || t >= TL.audioEnd) { y = Math.abs(Math.sin(t * 6.5)) * .55; }
  if (t >= TL.audioEnd) { pose = 'wave'; y = 0; x = 0; z = 5.2; }
  hero.position.set(x, y, z); hero.rotation.set(0, ry, 0);
  if (pose === 'tilt') { hero.rotation.z = -.16 * s.sink * 1.3; }
  // face
  u.smile.visible = face === 'smile'; u.frown.visible = face === 'frown'; u.oh.visible = face === 'oh';
  u.brows.forEach((b, i) => { const sg = i ? 1 : -1; b.rotation.z = face === 'frown' ? sg * .35 : face === 'oh' ? -sg * .25 : 0; b.position.y = face === 'oh' ? .22 : .18; });
  // reset
  u.arms.forEach(a => a.rotation.set(0, 0, 0)); u.legs.forEach(l => l.rotation.set(0, 0, 0)); u.head.rotation.set(0, 0, 0); u.body.rotation.set(0, 0, 0);
  u.roller.visible = pose === 'paint'; u.rc.material = pose === 'paint' && id === 'fin0' ? plasterM : bandM;
  u.stars.forEach((st2, k) => { st2.visible = pose === 'dizzy'; const a = t * 5 + k * Math.PI / 2; st2.position.set(Math.cos(a) * .5, .55, Math.sin(a) * .5); st2.rotation.y = t * 6; });
  u.bubbles.forEach((b, k) => b.visible = id === 'laj0' && t > st('laj0') + .6);
  const [aL, aR] = u.arms, ph = t * 9;
  aL.rotation.z = -.1; aR.rotation.z = .1;
  switch (pose) {
    case 'stack': aL.rotation.x = aR.rotation.x = -1.2 + .35 * Math.sin(ph); break;
    case 'point': aR.rotation.x = -1.5; aR.rotation.z = .2; break;
    case 'up': u.head.rotation.x = -.55; aL.rotation.z = -.5; aR.rotation.z = .5; break;
    case 'thumbs': aR.rotation.z = 2.5 + .1 * Math.sin(t * 8); break;
    case 'nose': aR.rotation.x = -2.5; aR.rotation.z = -.35; aL.rotation.z = -.7 + .2 * Math.sin(t * 6); break;
    case 'paint': aR.rotation.x = -1.3 + .25 * Math.sin(t * 10); aR.rotation.z = .25; u.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 10 + i * Math.PI) * .4); break;
    case 'push': aL.rotation.x = aR.rotation.x = -1.55; u.body.rotation.x = .2; break;
    case 'shock': aL.rotation.z = -2.75; aR.rotation.z = 2.75; break;
    case 'wash': aL.rotation.z = -2.8 + .25 * Math.sin(t * 14); aR.rotation.z = 2.8 - .25 * Math.sin(t * 14); break;
    case 'dizzy': u.body.rotation.z = .12 * Math.sin(t * 6); aL.rotation.z = -.6; aR.rotation.z = .6; break;
    case 'jump': aL.rotation.z = -2.6 - .2 * Math.sin(t * 13); aR.rotation.z = 2.6 + .2 * Math.sin(t * 13); break;
    case 'wave': aR.rotation.z = 2.4 + .45 * Math.sin(t * 10); break;
    case 'tilt': aL.rotation.z = -.9; aR.rotation.z = .9; break;
    default: aL.rotation.z = -.12; aR.rotation.z = .12; }
}

function update(t) {
  const s = state(t), id = curId(t);
  // house group transform
  const tilt = -.16 * s.sink - .07 * s.sink2, drop = -.75 * s.sink - .35 * s.sink2;
  houseG.position.set(0, drop + s.lift * 9, 0); houseG.rotation.z = tilt;
  updBricks(t, s);
  brickM.opacity = 1 - .8 * Math.max(s.ghost, s.wallX); brickM.depthWrite = brickM.opacity > .95; mortarM.opacity = brickM.opacity; mortarM.depthWrite = brickM.depthWrite;
  softM.opacity = firmM.opacity = skinM.opacity = 1 - .76 * s.xray;
  oldCracks.forEach(c => c.visible = t > st('ver0'));
  foundG.visible = s.found > 0; foundG.children.forEach(m => m.scale.y = Math.max(.001, 2.7 * s.found));
  foundBars.visible = s.found > .05 && s.found < 1 && t < st('fun2');
  band.visible = s.band > 0; bandParts.forEach((m, k) => { const p = cl(s.band * 4 - [0, 2, 3, 1][k]); m.scale.set(m.userData.ax === 'x' ? Math.max(p, .001) : 1, 1, m.userData.ax === 'z' ? Math.max(p, .001) : 1);
    if (m.userData.ax === 'x') m.position.x = -4.18 * (1 - p); });
  // roof in hook / tes
  const hookRoof = t < st('fun1') + .9; const roofOn = hookRoof ? s.roofHook : s.roof;
  roof.visible = roofOn > 0.01; roof.position.y = hookRoof ? 3 + (1 - s.roofHook) * 6 : 3.57 + (1 - s.roof) * 5;
  trusses.forEach((g, k) => { g.visible = !hookRoof && s.truss[k] > .01; g.scale.setScalar(Math.max(s.truss[k], .001)); });
  heavy.visible = s.heavy > 0; heavy.position.set(0, 3.4 + (1 - bounce(s.heavy)) * 9 - (s.crack > 0 ? .06 : 0), 0);
  crackG.visible = s.crack > 0; crackG.scale.set(1, 1, 1); crackG.children.forEach(c => c.scale.setScalar(Math.max(s.crack, .001)));
  struct.visible = s.cols > 0; cols.forEach(c => c.scale.y = Math.max(3.32 * s.cols, .001)); beams.forEach(b => { b.visible = s.beams > .01; b.scale.setScalar(Math.max(s.beams, .001)); });
  strM.emissive.setRGB(.45 * s.ghost, .18 * s.ghost, 0);
  verga.visible = s.verga > .01; verga.scale.setScalar(Math.max(s.verga, .001)); contra.visible = s.contra > .01; contra.scale.setScalar(Math.max(s.contra, .001));
  const hl = (t > st('ver1') && t < en('ver2')) ? .5 + .5 * Math.sin(t * 9) : 0; concM.emissive.setRGB(.35 * hl, .15 * hl, 0);
  laje.visible = s.laje > 0.01 && t > st('laj0'); laje.position.y = 3.41 + (1 - s.laje) * 7;
  puddle.visible = s.puddle > .01; puddle.scale.setScalar(.2 + 2.2 * s.puddle); puddle.position.set(.3, 3.515, -.2);
  plaster.visible = s.plaster > .01; plaster.children.forEach(m => { m.scale.y = Math.max(s.plaster, .001); });
  plasterM.color.setHex(0xf1ead8).lerp(new THREE.Color(0xffc94d), s.paint);
  door.visible = knob.visible = s.door > .01; door.scale.setScalar(Math.max(s.door, .001));
  winG.visible = s.win > .01; winG.scale.set(1, 1, 1); winG.children.forEach(c => c.scale.setScalar(Math.max(cl(s.win, 0, 1.2), .001)));
  // terrain cut
  front.visible = !SH[id].sec;
  // mascot
  setHero(t, s, id);
  // arrows
  downA.forEach((a, k) => { a.visible = t > st('why') + 1.6 && t < st('fun1'); a.rotation.set(0, 0, -Math.PI / 2); a.position.set(-3 + k * 3, 4.6 + .25 * Math.sin(t * 8 + k) + houseG.position.y, 3.3); });
  spreadA.forEach((a, k) => { a.visible = t > wt('fun1', 'espalhar') - .1 && t < en('fun2'); const sg = k % 2 ? 1 : -1, x0 = k < 2 ? -3.875 : 3.875;
    a.rotation.set(0, 0, sg > 0 ? 0 : Math.PI); a.position.set(x0 + sg * (.45 + .15 * Math.sin(t * 8)), -2.5, 3.3); a.scale.setScalar(.8); });
  flowA.forEach((a, k) => { a.visible = t > wt('tes1', 'escorrer') - .3 && t < en('tes2'); const sg = k % 2 ? 1 : -1; const ph = (t * .8 + k * .3) % 1;
    a.rotation.set(0, sg > 0 ? -Math.PI / 2 : Math.PI / 2, 0); a.rotateZ(-Math.atan2(1.8, 3.6)); a.position.set(k < 2 ? -2 : 2, 5.2 - ph * 1.6, sg * (.4 + ph * 3.0)); });
  // particles
  [waterP, rainP, dripP, dustP, confP].forEach(hideAll);
  if (s.water > 0) { const blocked = t > st('imp1') + RW && s.band >= .99;
    for (let i = 0; i < 90; i++) { const r = PR[i], ph = (t * .45 + r[0]) % 1; const top = blocked ? -.12 : (t < st('imp1') ? -.4 + 1.6 * s.water : -.12);
      const y = lerp(-2.2, top, ph); dummy.position.set(-3.8 + r[1] * 7.6, y, 3.16 + r[2] * .12); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(t < st('imp3') ? 1 : 0); dummy.updateMatrix(); waterP.setMatrixAt(i, dummy.matrix); } }
  if (s.rain > 0) for (let i = 0; i < 700; i++) { const r = PR[i]; dummy.position.set(-7 + r[0] * 14, 14 - ((r[1] * 14 + t * 18) % 14), -5 + r[2] * 10);
    dummy.rotation.set(0, 0, .08); dummy.scale.setScalar(s.rain * (s.laje > .9 && Math.abs(dummy.position.x) < 4.3 && Math.abs(dummy.position.z) < 3.3 && dummy.position.y < 3.5 ? 0 : 1)); dummy.updateMatrix(); rainP.setMatrixAt(i, dummy.matrix); }
  if (t > st('tes0') + .5 && t < st('tes1')) for (let i = 0; i < 12; i++) { const ph = (t * 1.1 + i / 12) % 1; dummy.position.set(.1 + (i % 3) * .05, 3.3 - ph * 1.0, .05);
    dummy.scale.setScalar(i % 4 === 0 ? 1 : 0); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); dripP.setMatrixAt(i, dummy.matrix); }
  if (s.sink > 0 && t < st('why')) { const age = t - st('hook2') + .2; for (let i = 0; i < 80; i++) { const r = PR[i + 100], a = r[0] * 6.28;
    dummy.position.set(Math.cos(a) * (4.5 + age * r[1] * 2), .2 + age * r[2] * 1.2, Math.sin(a) * (3.5 + age * r[1] * 2)); dummy.scale.setScalar(Math.max(0, 1 - age / 2) * (.6 + r[3]));
    dummy.updateMatrix(); dustP.setMatrixAt(i, dummy.matrix); } }
  if (t >= st('fin1')) { const age = t - st('fin1'); for (let i = 0; i < 500; i++) { const r = PR[i + 200];
    dummy.position.set(-8 + r[0] * 16 + Math.sin(age * 2 + r[3] * 6) * .5, 12 - age * (1.8 + r[1] * 1.4) - r[2] * 4, -4 + r[4] * 11);
    dummy.rotation.set(age * (3 + r[3] * 4), age * 2 + r[0] * 6, r[1] * 6); dummy.scale.setScalar(1.6); dummy.updateMatrix(); confP.setMatrixAt(i, dummy.matrix); } }
  [waterP, rainP, dripP, dustP, confP].forEach(p => p.instanceMatrix.needsUpdate = true);
  sun.intensity = 2.5 - 1.4 * s.rain; hemi.intensity = 1.6 - .5 * s.rain;
  // coffee
  bread.position.y = 1.9 - .9 * ease(pr(s.coffee, 0, .25)); wet.scale.y = Math.max(.001, .05 + 1.0 * ease(pr(s.coffee, .2, 1)));
  // camera
  let pose;
  if (t >= TL.audioEnd) pose = { p: V3(0, 2.6, 10.5), l: V3(0, 1.7, 5) };
  else { pose = shotPose(id, t); const i = IDS.indexOf(id), t0 = st(id);
    if (i > 0 && !SH[id].cut && t - t0 < .7) { const pp = shotPose(IDS[i - 1], t); const u = ease((t - t0) / .7); pose = { p: pp.p.lerp(pose.p, u), l: pp.l.lerp(pose.l, u) }; } }
  let shake = 0; const imp = [[st('hook2') + .3, .18], [wt('arg0', 'empurrão') + .3, .12], [wt('est0', 'pesado') + .2, .25], [wt('ver0', 'despencam') + .1, .12], [wt('laj1', 'teto') + .5, .15]];
  for (const [ti, a] of imp) if (t >= ti && t < ti + .6 && rewindP(t) < 0) shake += a * Math.exp(-(t - ti) * 6);
  camera.position.copy(pose.p).add(V3(Math.sin(t * 61) * shake, Math.cos(t * 53) * shake, 0)); camera.lookAt(pose.l);
  return s;
}

// ---------- 2D overlay ----------
const ORANGE = '#FF8A1F', NAVY = '#14213D';
function strokeText(txt, x, y, font, fill, stroke, lw, rot = 0, sc = 1, shadow = 0) {
  cx.save(); cx.translate(x, y); cx.rotate(rot); cx.scale(sc, sc); cx.font = font; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  if (shadow) { cx.fillStyle = stroke; cx.strokeStyle = stroke; cx.lineWidth = lw; cx.strokeText(txt, 0, shadow); cx.fillText(txt, 0, shadow); }
  cx.strokeStyle = stroke; cx.lineWidth = lw; cx.strokeText(txt, 0, 0); cx.fillStyle = fill; cx.fillText(txt, 0, 0); cx.restore(); }
function bigLabel(txt, t0, t, y = H * .19, t1 = 1e9) {
  if (t < t0 || t > t1) return; const sc = backOut(pr(t, t0, t0 + .3)) * (1 - eout(pr(t, t1 - .15, t1)));
  cx.font = '400 124px "Lilita One"'; const words = txt.split(' '); let lines = [txt];
  if (words.length > 1 && cx.measureText(txt).width > W * .84) { let best = null; for (let k = 1; k < words.length; k++) { const l1 = words.slice(0, k).join(' '), l2 = words.slice(k).join(' ');
    const m = Math.max(cx.measureText(l1).width, cx.measureText(l2).width); if (!best || m < best[0]) best = [m, [l1, l2]]; } lines = best[1]; }
  let fs = 124; cx.font = `400 ${fs}px "Lilita One"`; const mw = Math.max(...lines.map(l => cx.measureText(l).width)); if (mw > W * .86) fs = Math.floor(fs * W * .86 / mw);
  lines.forEach((l, k) => strokeText(l, W / 2, y + k * fs - (lines.length - 1) * fs * .5, `400 ${fs}px "Lilita One"`, ORANGE, NAVY, 20, -.06, sc, 11)); }
function pill(txt, color, t0, t1, t, slot) {
  if (t < t0 || t > t1) return; const a = backOut(pr(t, t0, t0 + .25)) * (1 - pr(t, t1 - .15, t1));
  cx.save(); cx.font = '800 46px Poppins'; const tw = cx.measureText(txt).width; const w = tw + 110, h = 86; const x = W / 2, y = H * .31 + slot * 104;
  cx.translate(x, y); cx.scale(a, a); cx.shadowColor = 'rgba(0,0,0,.25)'; cx.shadowOffsetY = 6;
  cx.fillStyle = '#fff'; cx.beginPath(); cx.roundRect(-w / 2, -h / 2, w, h, h / 2); cx.fill(); cx.shadowColor = 'transparent';
  cx.lineWidth = 7; cx.strokeStyle = color; cx.stroke();
  cx.fillStyle = color; cx.beginPath(); cx.arc(-w / 2 + 44, 0, 14, 0, 7); cx.fill();
  cx.fillStyle = '#16202e'; cx.textBaseline = 'middle'; cx.textAlign = 'left'; cx.fillText(txt, -w / 2 + 74, 3); cx.restore(); }
function caption(t, y) {
  for (const id of IDS) { const s = S[id]; const end = nx(id); if (t < s.start || t >= end) continue;
    const ws = s.words; let k = -1; for (let i = 0; i < ws.length; i++) if (ws[i][1] <= t + .02) k = i;
    if (k < 0 || t > s.end + .15) return;
    let w = ws[k][0].replace(/[.,!?"]/g, ''); w = w.charAt(0).toUpperCase() + w.slice(1);
    const terms = s.term ? s.term.toLowerCase().split(' ') : []; const ci = ws.findIndex(x => /chama/.test(x[0]));
    const hl = terms.includes(ws[k][0].toLowerCase().replace(/[.,!?]/g, '')) && ci >= 0 && k > ci;
    const sc = 1 + .16 * (1 - eout(pr(t, ws[k][1], ws[k][1] + .1)));
    cx.font = '900 84px Poppins'; let fs = 84; const mw = cx.measureText(w).width; if (mw > W * .9) fs = Math.floor(84 * W * .9 / mw);
    strokeText(w, W / 2, y, `900 ${fs}px Poppins`, hl ? ORANGE : '#ffffff', '#0d0d0d', 15, 0, sc, 7); return; } }
function overlay(t, s) {
  if (s.rain > 0) { cx.fillStyle = `rgba(40,60,90,${.15 * s.rain})`; cx.fillRect(0, 0, W, H); }
  if (s.split) { cx.fillStyle = '#fff'; cx.fillRect(0, H / 2 - 5, W, 10); pill('CAFÉ SUBINDO NO PÃO', '#8a5a2b', wt('imp0', 'café') + .2, en('imp0') + .1, t, 0); }
  const P = [
    ['TERRA FOFA', '#FF8A1F', st('why') + 1.3, en('why') + .1, 0], ['TERRA FIRME', '#43A047', st('why') + 2.0, en('why') + .1, 1],
    ['CONCRETO + FERRO', '#14213D', wt('fun1', 'concreto'), en('fun1') + .1, 0],
    ['ÁGUA SUBINDO', '#1E88E5', st('imp0') + .5, wt('imp0', 'café') - .1, 0],
    ['BLOQUEIA A ÁGUA', '#43A047', wt('imp1', 'atravessa') - .2, en('imp1') + .1, 0],
    ['FILEIRAS DESENCONTRADAS', '#43A047', wt('arg1', 'fileiras'), en('arg1') + .1, 0],
    ['ESQUELETO', '#FF8A1F', wt('est1', 'esqueleto') - .1, en('est1') + .1, 0],
    ['EM CIMA: VERGA', '#14213D', wt('ver1', 'cima'), en('ver1') + .1, 0], ['EMBAIXO: CONTRAVERGA', '#14213D', wt('ver1', 'embaixo'), en('ver1') + .1, 1],
    ['ÁGUA ESCORRE', '#1E88E5', wt('tes1', 'escorrer') - .1, en('tes1') + .1, 0],
    ['REBOCO', '#14213D', wt('fin0', 'massa'), en('fin0') + .1, 0], ['PORTA E JANELA', '#2160D8', wt('fin0', 'porta'), en('fin0') + .1, 1], ['PINTURA', '#FF8A1F', wt('fin0', 'pinta'), en('fin0') + .1, 2],
  ];
  for (const p of P) pill(p[0], p[1], p[2], p[3], t, p[4]);
  for (const k of IDS) { const s2 = S[k]; if (!s2.label) continue; const ci = s2.words.findIndex(x => /chama/.test(x[0]));
    const t0 = s2.words[ci + 1][1]; const t1 = Math.min(en(k) + .35, nx(k) + .05); if (t >= t0 && t <= t1) { bigLabel(s2.label, t0, t, H * .19, t1); break; } }
  const fails = [[st('hook2') + 1.0, st('why')], [wt('arg0', 'empurrão') + .7, st('arg1')]];
  for (const [a, b] of fails) if (t >= a && t < b) { const sc = backOut(pr(t, a, a + .25)); cx.save(); cx.translate(W / 2, H * .42); cx.scale(sc, sc); cx.lineCap = 'round';
    for (const [lw, c] of [[74, '#fff'], [48, '#E53935']]) { cx.lineWidth = lw; cx.strokeStyle = c; cx.beginPath(); cx.moveTo(-150, -150); cx.lineTo(150, 150); cx.moveTo(150, -150); cx.lineTo(-150, 150); cx.stroke(); } cx.restore(); }
  if (t >= st('fin1') && t < TL.audioEnd) bigLabel('CASA', st('fin1'), t, H * .17);
  if (t >= TL.audioEnd) { bigLabel('@gabbs3d', TL.audioEnd, t, H * .2); const a = backOut(pr(t, TL.audioEnd + .3, TL.audioEnd + .6));
    strokeText('Como construir tudo', W / 2, H * .3, '800 58px Poppins', '#fff', NAVY, 14, 0, a, 6); }
  const rp = rewindP(t); if (rp >= 0) { cx.fillStyle = 'rgba(30,50,90,.22)'; cx.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const y = ((i * 97 + t * 3100) % H); cx.fillStyle = `rgba(255,255,255,${.25 + .2 * (i % 3) / 2})`; cx.fillRect(0, y, W, 3 + (i % 4) * 2); }
    cx.save(); cx.translate(78, 120); cx.fillStyle = '#fff'; cx.strokeStyle = '#111'; cx.lineWidth = 6; cx.lineJoin = 'round';
    for (const dx of [0, 46]) { cx.beginPath(); cx.moveTo(dx + 46, -32); cx.lineTo(dx, 0); cx.lineTo(dx + 46, 32); cx.closePath(); cx.stroke(); cx.fill(); } cx.restore(); }
  caption(t, s.split ? H * .46 : H * .685);
  cx.save(); cx.font = '700 30px Poppins'; cx.textAlign = 'right'; cx.fillStyle = 'rgba(255,255,255,.85)'; cx.shadowColor = 'rgba(0,0,0,.5)'; cx.shadowBlur = 6;
  cx.fillText('@gabbs3d', W - 36, H - 170); cx.restore();
}

window.frame = (t) => { const s = update(t);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.clear();
  if (s.split) { camera.aspect = W / (H / 2); camera.updateProjectionMatrix();
    renderer.setScissorTest(true); renderer.setScissor(0, H / 2, W, H / 2); renderer.setViewport(0, H / 2, W, H / 2); renderer.render(scene, camera);
    renderer.setScissor(0, 0, W, H / 2); renderer.setViewport(0, 0, W, H / 2); renderer.render(cScene, cCam); renderer.setScissorTest(false); }
  else { camera.aspect = W / H; camera.updateProjectionMatrix(); renderer.render(scene, camera); }
  cx.drawImage(renderer.domElement, 0, 0); overlay(t, s); return comp.toDataURL('image/jpeg', .9); };
window.ready = (async () => {
  TL = await (await fetch('timeline.json')).json(); TL.s.forEach(s => { S[s.id] = s; IDS.push(s.id); });
  const fonts = [['Poppins', 'node_modules/@fontsource/poppins/files/poppins-latin-900-normal.woff2', '900'],
    ['Poppins', 'node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', '800'],
    ['Poppins', 'node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2', '700'],
    ['Lilita One', 'node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2', '400']];
  for (const [f, u, w] of fonts) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  return TL.total; })();
