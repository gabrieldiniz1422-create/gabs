import * as THREE from 'three';

const W = 1080, H = 1920, RW = 0.75;
const comp = document.getElementById('comp'), cx = comp.getContext('2d');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, W / H, 0.1, 500);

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
const backOut = x => { x = cl(x); const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(11);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

let TL, S = {}, IDS = [];
const st = id => S[id].start, en = id => S[id].end;
const nx = id => { const i = IDS.indexOf(id); return i + 1 < IDS.length ? S[IDS[i + 1]].start : TL.total; };
function wt(id, frag, nth = 0) { const w = S[id].words; let c = 0;
  for (const x of w) if (x[0].toLowerCase().includes(frag)) { if (c === nth) return x[1]; c++; } return S[id].start; }
// action that runs a..b, holds, then rewinds during [start(rid), +RW]
function act(t, a, b, rid) { if (t < a) return 0; const r = st(rid); if (t < r) return pr(t, a, b);
  if (t < r + RW) return pr(r, a, b) * (1 - (t - r) / RW); return 0; }
const REW = ['why', 'vig1', 'fun2', 'dil2', 'dre1', 'gab1', 'bar1'];
function rewindP(t) { for (const id of REW) { const r = st(id); if (t >= r && t < r + RW) return (t - r) / RW; } return -1; }

function mat(c, o = {}) { return new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o }); }
function mesh(g, m, sh = true) { const me = new THREE.Mesh(g, m); me.castShadow = sh; me.receiveShadow = true; return me; }
function box(w, h, d, m, seg) { return mesh(new THREE.BoxGeometry(w, h, d, ...(seg || [])), m); }

// ---------- sky / lights ----------
{ const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3d9ff0'); gr.addColorStop(.55, '#8fd0fb'); gr.addColorStop(1, '#d9f2ff');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; scene.background = tx; }
scene.fog = new THREE.Fog(0xbfe6fb, 70, 190);
const hemi = new THREE.HemisphereLight(0xe8f6ff, 0x5d7f45, 1.7); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1dc, 2.4); sun.position.set(-22, 40, 28); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 120 });
sun.shadow.bias = -0.0006; scene.add(sun);

// ---------- terrain ----------
const grassM = mat(0x86cf5c), dirtM = mat(0xa0703f), rockBM = mat(0x77706a), roadM = mat(0x51565e), lineM = mat(0xffffff);
const sandM = mat(0xdcbc7e, { transparent: true }), rockM = mat(0x837a70, { transparent: true });
const waterM = new THREE.MeshLambertMaterial({ color: 0x2f9be0, transparent: true, opacity: .62, depthWrite: false });
const front = new THREE.Group(); scene.add(front);
function terrainChunk(z0, z1, grp) {
  const d = z1 - z0, zc = (z0 + z1) / 2;
  for (const s of [-1, 1]) {
    const g = box(28, .5, d, grassM); g.position.set(s * 26, 1.75, zc); grp.add(g);
    const di = box(28, 9.5, d, dirtM); di.position.set(s * 26, -3.25, zc); grp.add(di);
    const r = box(28, 6, d, rockBM); r.position.set(s * 26, -11, zc); grp.add(r);
  }
  const sa = box(24, 4, d, sandM); sa.position.set(0, -6, zc); grp.add(sa);
  const ro = box(24, 6, d, rockM); ro.position.set(0, -11, zc); grp.add(ro);
  const wa = new THREE.Mesh(new THREE.BoxGeometry(24, 3.7, d), waterM); wa.position.set(0, -2.15, zc); wa.renderOrder = 2; grp.add(wa);
}
terrainChunk(-80, 8, scene); terrainChunk(8, 45, front);
for (const s of [-1, 1]) { const r = box(24, .52, 5, roadM); r.position.set(s * 28, 2.24, 0); scene.add(r);
  for (let x = 17; x < 40; x += 3) { const l = box(1.4, .02, .18, lineM, null); l.castShadow = false; l.position.set(s * x, 2.51, 0); scene.add(l); } }
// water surface streaks
const streaks = [];
for (let i = 0; i < 40; i++) { const m = box(.08 + R() * .1, .02, 1.2 + R() * 2, mat(0xd8f2ff), null); m.castShadow = false;
  m.userData = { x: -11 + R() * 22, o: R() * 120, sp: 2 + R() * 2 }; m.position.y = -.28; scene.add(m); streaks.push(m); }
// trees, hills, clouds
function tree(x, z, s = 1, grp = scene) { const t = new THREE.Group();
  const tr = mesh(new THREE.CylinderGeometry(.18, .25, 1.4, 6), mat(0x7a4b2a)); tr.position.y = .7; t.add(tr);
  const cols = [0x4fae45, 0x5cc04f, 0x3f9a3c];
  const c = mesh(new THREE.IcosahedronGeometry(1.2, 0), mat(cols[(R() * 3) | 0])); c.position.y = 2.1; t.add(c);
  t.position.set(x, 2, z); t.scale.setScalar(s); t.rotation.y = R() * 6; grp.add(t); }
for (let i = 0; i < 70; i++) { const s = R() < .5 ? -1 : 1, x = s * (14.5 + R() * 25), z = -70 + R() * 110;
  if (Math.abs(z) < 4.5 || (z > 3 && z < 9 && Math.abs(x) < 22)) continue; tree(x, z, .8 + R() * .7, z > 8 ? front : scene); }
const hillC = [0x6dbd4f, 0x5fae46, 0x7cc95a];
for (let i = 0; i < 14; i++) { const h = mesh(new THREE.IcosahedronGeometry(1, 1), mat(hillC[i % 3]), false);
  h.scale.set(18 + R() * 20, 8 + R() * 10, 12); h.position.set(-110 + i * 17 + R() * 6, -2, -95 - R() * 20); scene.add(h); }
const clouds = [];
for (let i = 0; i < 12; i++) { const c = new THREE.Group(), n = 3 + (R() * 3 | 0);
  for (let j = 0; j < n; j++) { const p = mesh(new THREE.IcosahedronGeometry(1.6 + R() * 1.2, 0), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: .25 }), false);
    p.position.set(j * 1.8 - n, R() * .8, R()); c.add(p); }
  c.position.set(-60 + R() * 120, 24 + R() * 14, -60 + R() * 50); c.userData.sp = .3 + R() * .5; scene.add(c); clouds.push(c); }

// ---------- bridge deck ----------
const woodC = new THREE.Color(0xae7a44), concC = new THREE.Color(0xc4c1b8), hotC = new THREE.Color(0xe8714a);
const deckM = mat(0xae7a44, { transparent: true });
const deckG = new THREE.BoxGeometry(1, 1, 1, 96, 1, 10); const deck0 = deckG.attributes.position.array.slice();
const deck = mesh(deckG, deckM); scene.add(deck);
let ST = {};
function A(x) { return Math.abs(x) < 12 ? Math.sin(Math.PI * (x + 12) / 24) : 0; }
function B(x) { return Math.abs(x) < 12 ? Math.abs(Math.sin(Math.PI * x / 6)) : 0; }
function RS(x) { return 1 - sm(6, 12, Math.abs(x)); }
function D(x) { return -ST.sagA * A(x) - ST.sagB * B(x) * Math.exp(-Math.pow((x - ST.bc) / 3.5, 2)) + ST.g * 4 * RS(x) + ST.drop; }
const deckTop = x => 2.5 + D(x);
const slope = x => Math.atan2(deckTop(x + .6) - deckTop(x - .6), 1.2);
function updDeck() { const p = deckG.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) { const x0 = deck0[i] * 32, y0 = deck0[i + 1], z0 = deck0[i + 2] * 5;
    const x = x0 * (1 + ST.expand); let y = 2.5 - ST.th / 2 + y0 * ST.th + D(x0);
    if (y0 > 0) y += ST.crown * (1 - Math.pow(2 * z0 / 5, 2));
    p[i] = x; p[i + 1] = y; p[i + 2] = z0; }
  deckG.attributes.position.needsUpdate = true; deckG.computeBoundingSphere(); }
// rebar
const bars = new THREE.Group(); scene.add(bars);
for (const z of [-1.4, 0, 1.4]) { const b = mesh(new THREE.CylinderGeometry(.11, .11, 31.6, 6), mat(0xff5a1f, { emissive: 0xb02a00 }), false); b.rotation.z = Math.PI / 2; b.position.set(0, 1.86, z); bars.add(b); }
// cracks
function crackSet(x, y, z, rot, grp) { const g = new THREE.Group(); const m = mat(0x1a1a1a);
  let px = 0, py = 0; for (let i = 0; i < 5; i++) { const l = .25 + R() * .3, a = rot + (R() - .5) * 1.3;
    const s = box(l, .07, .07, m); s.position.set(px + Math.cos(a) * l / 2, py + Math.sin(a) * l / 2, 0); s.rotation.z = a; g.add(s);
    px += Math.cos(a) * l; py += Math.sin(a) * l; } g.position.set(x, y, z); grp.add(g); return g; }
const crackV = crackSet(-3.4, 2.25, 2.56, Math.PI / 2, scene);
const heatCracks = [crackSet(-12.6, 2.52, -1, 0, scene), crackSet(-12.2, 2.52, 1, .3, scene), crackSet(12.4, 2.52, 0, 2.6, scene), crackSet(12.1, 2.52, -1.4, 3, scene)];
heatCracks.forEach(c => c.rotation.x = -Math.PI / 2);
// joints (comb)
const steelM = mat(0x9aa6b2, { emissive: 0x1a2028 });
const joints = [-12, 12].map(x => { const g = new THREE.Group(); const a = new THREE.Group(), b = new THREE.Group();
  a.add(box(.4, .1, 4.8, steelM)); b.add(box(.4, .1, 4.8, steelM)); a.children[0].position.x = -.55; b.children[0].position.x = .55;
  for (let i = 0; i < 9; i++) { const z = -2.1 + i * .525;
    const ta = box(.75, .1, .22, steelM); ta.position.set(-.05, 0, z); a.add(ta);
    const tb = box(.75, .1, .22, steelM); tb.position.set(.05, 0, z + .26); if (z + .26 < 2.3) b.add(tb); }
  const gap = box(.9, .03, 4.8, mat(0x141414)); g.add(a, b, gap); g.userData = { a, b }; g.position.x = x; scene.add(g); return g; });
// pillars + piles
const pilM = mat(0xcfccc3), pileM = mat(0x9d9990);
const PX = [-6, 0, 6];
const pillars = PX.map(x => { const grp = new THREE.Group(); const g = new THREE.BoxGeometry(1.3, 1, 3.6); g.translate(0, .5, 0);
  const m = mesh(g, pilM); grp.add(m);
  const piles = new THREE.Group(); const cap = box(2.8, .6, 4.4, pileM); cap.position.y = -.3; piles.add(cap);
  for (const [dx, dz] of [[-.8, -1.4], [.8, -1.4], [-.8, 1.4], [.8, 1.4]]) { const pg = new THREE.CylinderGeometry(.28, .28, 1, 8); pg.translate(0, -.5, 0);
    const p = mesh(pg, pileM); p.position.set(dx, -.6, dz); p.userData.pile = 1; piles.add(p); }
  grp.add(piles); grp.position.set(x, -4, 0); scene.add(grp);
  const bear = box(1.2, .38, 3, mat(0x262626)); scene.add(bear);
  return { grp, m, piles, bear, x }; });
const scourRing = mesh(new THREE.CircleGeometry(1, 20), mat(0x8a6236), false); scourRing.rotation.x = -Math.PI / 2; scourRing.position.set(0, -3.97, 0); scene.add(scourRing);
// barriers (New Jersey)
const barM = mat(0xdedbd2);
const barriers = [-1, 1].map(s => { const g = new THREE.BoxGeometry(1, 1, 1, 96, 1, 1); const o = g.attributes.position.array.slice();
  const m = mesh(g, barM); scene.add(m); return { m, g, o, s }; });
function updBarrier(b, h) { const p = b.g.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) { const x = b.o[i] * 32, y0 = b.o[i + 1] + .5, z0 = b.o[i + 2];
    const w = y0 > 0 ? .26 : .62; p[i] = x; p[i + 1] = deckTop(x) + y0 * .95 * h; p[i + 2] = b.s * (2.5 - .62 / 2) + z0 * w + (y0 > 0 ? b.s * .18 : 0); }
  b.g.attributes.position.needsUpdate = true; b.g.computeBoundingSphere(); }
// guardrail posts + rails
const railM = mat(0x2f6fd6);
const rails = [-1, 1].map(s => { const g = new THREE.BoxGeometry(1, 1, 1, 96, 1, 1); const o = g.attributes.position.array.slice(); const m = mesh(g, railM); scene.add(m); return { m, g, o, s }; });
const posts = []; for (const s of [-1, 1]) for (let x = -15; x <= 15; x += 1.5) { const p = box(.1, 1, .1, railM); scene.add(p); posts.push({ p, x, s }); }
function updRail(r, h) { const p = r.g.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) { const x = r.o[i] * 32; p[i] = x; p[i + 1] = deckTop(x) + .95 + .55 * h + r.o[i + 1] * .12; p[i + 2] = r.s * 2.33 + r.o[i + 2] * .12; }
  r.g.attributes.position.needsUpdate = true; r.g.computeBoundingSphere(); }
// lamps
const lamps = [[-10, -1], [-3.5, 1], [3.5, -1], [10, 1]].map(([x, s]) => { const g = new THREE.Group(); const m = mat(0x3b4552);
  const pole = box(.14, 3.6, .14, m); pole.position.y = 1.8; g.add(pole);
  const arm = box(.1, .1, 1.1, m); arm.position.set(0, 3.55, -s * .5); g.add(arm);
  const head = box(.5, .18, .35, mat(0xfff3b0, { emissive: 0xffe27a, emissiveIntensity: 1.2 })); head.position.set(0, 3.45, -s * 1.0); g.add(head);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0xffe9a0, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.set(2.2, 2.2, 1); glow.position.copy(head.position); g.add(glow); scene.add(g); return { g, x, s }; });
// drain pipes
const pipes = []; for (const x of [-9, -3, 3, 9]) for (const s of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(.13, .13, .9, 8), mat(0x3d434a)); scene.add(p); pipes.push({ p, x, s }); }
const puddle = mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshLambertMaterial({ color: 0x5fb8f0, transparent: true, opacity: .8 }), false);
puddle.rotation.x = -Math.PI / 2; scene.add(puddle);

// ---------- characters & vehicles ----------
function makeMascot(seated) {
  const g = new THREE.Group(); const skin = mat(0xf2c196), ora = mat(0xff7a1a), shirt = mat(0xf7f7f7), capM = mat(0x2160d8), dark = mat(0x202020), shoe = mat(0x5a3a22);
  const torso = mesh(new THREE.CylinderGeometry(.34, .4, .82, 8), ora); torso.position.y = 1.05; g.add(torso);
  const pocket = box(.3, .2, .05, mat(0xe0650c)); pocket.position.set(0, 1.18, .36); g.add(pocket);
  const sh = mesh(new THREE.CylinderGeometry(.3, .34, .22, 8), shirt); sh.position.y = 1.55; g.add(sh);
  const head = new THREE.Group(); head.position.y = 1.98; g.add(head);
  head.add(mesh(new THREE.IcosahedronGeometry(.4, 1), skin));
  for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(.055, 8, 6), dark, false); e.position.set(s * .14, .06, .35); head.add(e);
    const br = box(.14, .03, .03, dark); br.position.set(s * .14, .17, .36); br.rotation.z = -s * .15; head.add(br); }
  const nose = mesh(new THREE.SphereGeometry(.07, 6, 5), mat(0xe8a77a), false); nose.position.set(0, -.02, .4); head.add(nose);
  const mouth = mesh(new THREE.TorusGeometry(.1, .025, 4, 10, Math.PI), dark, false); mouth.rotation.z = Math.PI; mouth.position.set(0, -.13, .36); head.add(mouth);
  const cap = mesh(new THREE.SphereGeometry(.42, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), capM); cap.position.y = .08; head.add(cap);
  const brim = box(.56, .05, .38, capM); brim.position.set(0, .1, .38); head.add(brim);
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .44, 1.52, 0);
    const u = mesh(new THREE.CylinderGeometry(.1, .09, .62, 6), shirt); u.position.y = -.31; a.add(u);
    const h = mesh(new THREE.IcosahedronGeometry(.12, 0), skin); h.position.y = -.66; a.add(h); a.rotation.z = s * .12; g.add(a); return a; });
  let legs = [];
  if (!seated) legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * .17, .66, 0);
    const u = mesh(new THREE.CylinderGeometry(.13, .12, .56, 6), ora); u.position.y = -.28; l.add(u);
    const f = box(.24, .14, .36, shoe); f.position.set(0, -.6, .06); l.add(f); g.add(l); return l; });
  g.userData = { arms, legs, head, mouth }; return g;
}
function makeCar(color) {
  const g = new THREE.Group(); const m = mat(color);
  const body = box(2.7, .55, 1.6, m); body.position.y = .62; g.add(body);
  const hood = box(.9, .2, 1.5, m); hood.position.set(.85, .98, 0); g.add(hood);
  const ws = box(.08, .45, 1.4, new THREE.MeshLambertMaterial({ color: 0xbfe8ff, transparent: true, opacity: .6 })); ws.position.set(.38, 1.15, 0); ws.rotation.z = .35; g.add(ws);
  for (const s of [-1, 1]) { const l = box(.06, .14, .26, mat(0xfff6c0, { emissive: 0xffe680 })); l.position.set(1.36, .7, s * .52); g.add(l); }
  const wheels = [];
  for (const [x, z] of [[-.85, -.78], [.85, -.78], [-.85, .78], [.85, .78]]) { const w = mesh(new THREE.CylinderGeometry(.34, .34, .26, 10), mat(0x1d1d1d)); w.rotation.x = Math.PI / 2; w.position.set(x, .34, z); g.add(w); wheels.push(w); }
  const mas = makeMascot(true); mas.scale.setScalar(.72); mas.rotation.y = Math.PI / 2; mas.position.set(-.35, .1, 0); g.add(mas);
  g.userData = { wheels, mas }; scene.add(g); return g;
}
function makeTruck() { const g = new THREE.Group();
  const cab = box(1.6, 1.6, 2, mat(0x2a6fd1)); cab.position.set(2.3, 1.15, 0); g.add(cab);
  const win = box(.05, .6, 1.7, mat(0x9fd8ff)); win.position.set(3.11, 1.45, 0); g.add(win);
  const tr = box(4.4, 2.2, 2.1, mat(0xe9e4da)); tr.position.set(-.8, 1.55, 0); g.add(tr);
  const stripe = box(4.42, .3, 2.12, mat(0xff7a1a)); stripe.position.set(-.8, 1.2, 0); g.add(stripe);
  for (const x of [-2.4, -1.4, 2.3]) for (const z of [-.95, .95]) { const w = mesh(new THREE.CylinderGeometry(.42, .42, .3, 10), mat(0x1d1d1d)); w.rotation.x = Math.PI / 2; w.position.set(x, .42, z); g.add(w); }
  scene.add(g); return g; }
function makeBoat() { const g = new THREE.Group();
  const hull = box(2.3, 1.1, 5.2, mat(0xf4f4f4)); hull.position.y = -.45; g.add(hull);
  const strp = box(2.32, .22, 5.22, mat(0xd83a2e)); strp.position.y = -.25; g.add(strp);
  const bow = mesh(new THREE.ConeGeometry(1.15, 1.6, 4), mat(0xf4f4f4)); bow.rotation.set(Math.PI / 2, Math.PI / 4, 0); bow.scale.set(1, 1, .7); bow.position.set(0, -.45, 3.3); g.add(bow);
  const cabin = box(1.5, .9, 1.6, mat(0x7cc4ef)); cabin.position.set(0, .45, -1.2); g.add(cabin);
  const mast = new THREE.Group(); mast.position.set(0, .1, .8); g.add(mast);
  const mp = mesh(new THREE.CylinderGeometry(.09, .11, 4.6, 6), mat(0x7a4b2a)); mp.position.y = 2.3; mast.add(mp);
  const fl = box(.04, .5, .8, mat(0xffb020)); fl.position.set(0, 4.3, -.42); mast.add(fl);
  g.userData.mast = mast; scene.add(g); return g; }
const car = makeCar(0xe8392f), truck = makeTruck(), boat = makeBoat();
const hero = makeMascot(false); scene.add(hero);
function arrow(color, len = 1.6) { const g = new THREE.Group(); const m = mat(color, { emissive: color, emissiveIntensity: .45 });
  const s = box(len * .62, .24, .24, m, null); s.castShadow = false; s.position.x = len * .31; g.add(s);
  const h = mesh(new THREE.ConeGeometry(.36, len * .4, 4), m, false); h.rotation.z = -Math.PI / 2; h.position.x = len * .82; g.add(h); scene.add(g); return g; }
const weightArrows = [arrow(0xe53935, 1.7), arrow(0xe53935, 1.7), arrow(0xe53935, 1.7)];
const vArrows = { topL: arrow(0xe53935, 1.5), topR: arrow(0xe53935, 1.5), botL: arrow(0x1e88e5, 1.5), botR: arrow(0x1e88e5, 1.5) };
const heatArrows = [arrow(0xe53935, 2.4), arrow(0xe53935, 2.4)];
const flowArrows = []; for (let i = 0; i < 8; i++) flowArrows.push(arrow(0x1e88e5, 1.6));
const drainArrows = [arrow(0x1e88e5, 1.4), arrow(0x1e88e5, 1.4), arrow(0x1e88e5, 1.4), arrow(0x1e88e5, 1.4)];
const pushArrow = arrow(0x43a047, 1.6);

// ---------- instanced particles ----------
const dummy = new THREE.Object3D();
function pool(n, geo, m) { const im = new THREE.InstancedMesh(geo, m, n); im.frustumCulled = false; scene.add(im); im.userData.n = n; return im; }
function hideAll(im) { dummy.scale.setScalar(0); dummy.updateMatrix(); for (let i = 0; i < im.userData.n; i++) im.setMatrixAt(i, dummy.matrix); }
const splashP = pool(120, new THREE.IcosahedronGeometry(.16, 0), mat(0xe6f7ff, { emissive: 0x6fc3ff, emissiveIntensity: .4 }));
const rainP = pool(700, new THREE.BoxGeometry(.035, .7, .035), new THREE.MeshBasicMaterial({ color: 0xdbefff, transparent: true, opacity: .7 }));
const dripP = pool(48, new THREE.IcosahedronGeometry(.09, 0), mat(0x7cc8ff, { emissive: 0x2f7fd0 }));
const sandP = pool(90, new THREE.BoxGeometry(.13, .13, .13), mat(0xe0c07f));
const debrisP = pool(60, new THREE.BoxGeometry(.18, .18, .18), mat(0x9b978f));
const confP = pool(500, new THREE.PlaneGeometry(.22, .14), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
{ const cols = [0xff7a1a, 0x2160d8, 0xffd23f, 0xe53935, 0x43a047, 0xffffff]; const c = new THREE.Color();
  for (let i = 0; i < 500; i++) { c.setHex(cols[i % 6]); confP.setColorAt(i, c); } }
const PR = Array.from({ length: 800 }, () => [R(), R(), R(), R(), R()]);
function splash(slot, age, x, y, z, n = 40) {
  for (let i = 0; i < n; i++) { const k = slot * 40 + i, r = PR[k];
    if (age < 0 || age > 1.3) { dummy.scale.setScalar(0); }
    else { const a = r[0] * Math.PI * 2, sp = 1.5 + r[1] * 3, vy = 4 + r[2] * 6;
      dummy.position.set(x + Math.cos(a) * sp * age, y + vy * age - 9.8 * age * age, z + Math.sin(a) * sp * age);
      dummy.scale.setScalar((1 - age / 1.3) * (.6 + r[3])); }
    dummy.updateMatrix(); splashP.setMatrixAt(k, dummy.matrix); } }

// ---------- camera shots ----------
const SH = {
  hook1: { p: [-24, 13, 27], l: [-2, 1, 0], p2: [-19, 10, 23], l2: [-4, 2, 0] },
  hook2: { p: [-9, 5.5, 15], l: [-1, 2.5, 0], p2: [4, 5, 16], l2: [5, 1.5, 0] },
  why: { p: [-2, 4.2, 12], l: [0, 1.8, 0], p2: [-1.5, 3.8, 10], l2: [0, 1.6, 0], cut: 1 },
  pil1: { p: [-15, 6, 19], l: [-1, -.5, 0], p2: [-13, 7, 20], l2: [0, .5, 0] },
  pil2: { p: [-3.5, 1.5, 9.5], l: [-6, .2, 0], p2: [-4, 1, 8], l2: [-6, 0, 0] },
  pil3: { p: [-22, 26, 30], l: [0, 0, -2], p2: [12, 24, 32], l2: [0, 0, -2] },
  vig0: { p: [-15, 4, 14], l: [-5, 1.8, 0], p2: [-8, 3.2, 11], l2: [-3, 1.6, 0] },
  vig1: { p: [-3.5, 3.0, 10], l: [-1.5, 1.9, 0], p2: [0, 2.8, 9], l2: [0, 1.9, 0], cut: 1 },
  vig2: { p: [0, 2.8, 9], l: [0, 2, 0], p2: [2.5, 3.2, 10.5], l2: [1, 2, 0] },
  fun0: { p: [0, -1.2, 16], l: [0, -3, 0], p2: [0, -1.6, 12.5], l2: [0, -3.2, 0], cut: 1, sec: 1 },
  fun1: { p: [0, 2.5, 24], l: [0, -.5, 0], p2: [0, 3.2, 26], l2: [0, -.5, 0], sec: 1 },
  fun2: { p: [0, -3.5, 30], l: [0, -6.5, 0], p2: [0, -4.5, 25], l2: [0, -7, 0], cut: 1, sec: 1 },
  fun3: { p: [-3.5, -5, 19], l: [-6, -7.5, 0], p2: [-2.5, -4.5, 17], l2: [-6, -7, 0], sec: 1 },
  dil0: { p: [-22, 11, 23], l: [0, 2, 0], p2: [-18, 9, 21], l2: [0, 2, 0], cut: 1 },
  dil1: { p: [17, 5, 10], l: [12, 2.4, 0], p2: [15.5, 4.2, 8], l2: [12, 2.4, 0] },
  dil2: { p: [-14.5, 7.5, 5.5], l: [-12, 2.5, .3], p2: [-14, 6.8, 5], l2: [-12, 2.5, .3], cut: 1 },
  dil3: { p: [-14, 6.8, 5], l: [-12, 2.5, .3], p2: [-13.6, 6.4, 4.8], l2: [-12, 2.5, .3] },
  dil4: { follow: 'car' },
  dre0: { p: [-12, 7, 14], l: [0, 2.5, 0], p2: [-7, 6, 12], l2: [2, 2.5, 0] },
  dre1: { p: [-3.5, 6.5, 7], l: [0, 2.4, 0], p2: [-2.5, 5.5, 6], l2: [0, 2.4, 0], cut: 1 },
  dre2: { p: [3, .8, 9], l: [0, 1.2, 0], p2: [1, .9, 8], l2: [-1, 1.2, 0] },
  dre3: { p: [5, .2, 7], l: [0, 1.8, -1], p2: [-3, .2, 7], l2: [-1, 1.8, -1] },
  gab0: { p: [13, 7, -18], l: [-1, 2.5, -4], p2: [11, 6, -15], l2: [-2, 2.5, -3], cut: 1 },
  gab1: { p: [-21, 9, 25], l: [0, 3, 0], p2: [-17, 10, 23], l2: [0, 3.5, 0] },
  gab2: { p: [15, 6, 20], l: [-3, 3, 2], p2: [12, 7, 22], l2: [-3, 3.5, 2] },
  bar0: { p: [-13, 12, 15], l: [-3, 5, 2], p2: [-8, 11, 15], l2: [-1, 3.5, 2] },
  bar1: { p: [-5.5, 7.9, -.6], l: [-2, 6.9, 2.2], p2: [-4.5, 7.7, -.4], l2: [0, 6.9, 2.2], cut: 1 },
  bar2: { p: [-12, 11, 13], l: [-3, 6, 1], p2: [-4, 11, 14], l2: [3, 6, 1] },
  fin0: { p: [-3.6, 4.5, 6.8], l: [-6, 5.4, 1], p2: [-16, 12, 19], l2: [0, 6, 0] },
  fin1: { follow: 'hero' },
  fin2: { orbit: 1 },
  fin3: { p: [0, 9.4, 7.2], l: [0, 8.1, .6], p2: [0, 9.2, 6.4], l2: [0, 8.1, .6], cut: 1 },
};
const carPos = V3(), heroPos = V3();
function shotPose(id, t) { const s = SH[id], a = st(id), b = nx(id), u = ease(pr(t, a, b));
  if (s.follow === 'car') return { p: V3(carPos.x - 2.5, 4, 9), l: V3(carPos.x + 1, 2.8, 0) };
  if (s.follow === 'hero') return { p: V3(heroPos.x - 5, heroPos.y + 3, 9), l: V3(heroPos.x + 1.5, heroPos.y + 1.2, 0) };
  if (s.orbit) { const ang = lerp(-0.8, 0.8, u); return { p: V3(Math.sin(ang) * 30, 15, Math.cos(ang) * 30), l: V3(0, 4, 0) }; }
  return { p: V3(...s.p).lerp(V3(...s.p2), u), l: V3(...s.l).lerp(V3(...s.l2), u) }; }
function curId(t) { let id = IDS[0]; for (const i of IDS) if (S[i].start <= t) id = i; return id; }

// ---------- state & frame ----------
function frameState(t) {
  const s = {}; ST = s; s.sagA = 0; s.sagB = 0; s.bc = 0; s.g = 0; s.drop = 0;
  // hook: plank drop
  s.drop = 10 * (1 - bounce(pr(t, .25, 1.3)));
  // car on plank & launch
  const L0 = st('hook2') + .35, why = st('why');
  const carGo = st('hook2') - 2.3;
  let dt = 0; if (t >= L0) { const dtEnd = Math.min(why - L0, 1.6); dt = t < why ? Math.min(t - L0, 1.6) : t < why + RW ? dtEnd * (1 - (t - why) / RW) : 0; }
  s.dt = dt; s.L0 = L0;
  const cm = ease(pr(t, st('vig1') + .85, st('vig1') + 1.8));
  s.th = lerp(.3, .85, cm); s.cm = cm;
  // sagA
  if (t < st('pil1')) { if (dt > 0) s.sagA = 1.4 * Math.cos(dt * 11) * Math.exp(-3 * dt); else { const cxp = lerp(-24, 0, ease(pr(t, carGo, st('hook2') + .3))); s.sagA = 1.4 * Math.exp(-Math.pow(cxp / 7, 2)) * (t >= carGo ? 1 : 0); } }
  s.pilR = PX.map((_, k) => ease(pr(t, st('pil1') + .4 + .35 * k, st('pil1') + 1.4 + .35 * k)));
  if (t >= st('pil1') && t < st('pil2')) s.sagA = 1.4 * (1 - s.pilR[2]);
  s.collapse = act(t, st('fun1') + .2, st('fun1') + 1.5, 'fun2');
  s.sagA += 2.4 * s.collapse;
  // truck
  s.truckP = act(t, st('vig0'), st('vig0') + 2.3, 'vig1');
  s.sagB = .9 * sm(.6, 1, s.truckP); s.bc = -3;
  s.crack = act(t, st('vig0') + 2.45, st('vig0') + 2.7, 'vig1');
  s.xd = sm(st('vig1') + 1.6, st('vig1') + 2.1, t) * (1 - sm(en('vig2'), en('vig2') + .5, t));
  s.scour = act(t, st('fun0') + .8, st('fun1') + .5, 'fun2');
  s.pile = ease(pr(t, st('fun2') + .9, st('fun2') + 2.6));
  s.xray = sm(st('fun2') + .2, st('fun2') + .8, t) * (1 - sm(en('fun3'), en('fun3') + .4, t));
  s.heat = act(t, st('dil0') + .3, en('dil0'), 'dil2');
  s.hcrack = act(t, st('dil1') + .5, st('dil1') + .8, 'dil2');
  s.expand = .012 * s.heat;
  s.joint = backOut(pr(t, st('dil2') + .8, st('dil2') + 1.3));
  s.crown = .22 * ease(pr(t, st('dre1') + .9, st('dre1') + 1.8));
  s.pipe = backOut(pr(t, st('dre1') + 1.8, st('dre1') + 2.4));
  s.rain = sm(st('dre0') - .4, st('dre0') + .4, t) * (1 - sm(en('dre3'), en('dre3') + .6, t));
  s.puddle = act(t, st('dre0') + .3, st('dre0') + 1.8, 'dre1');
  s.boatP = act(t, st('gab0'), st('gab0') + 2.3, 'gab1');
  s.g = ease(pr(t, st('gab1') + .9, st('gab1') + 2.7));
  s.bar = ease(pr(t, st('bar1') + .8, st('bar1') + 1.8));
  s.bear = backOut(pr(t, wt('fin0', 'borracha') - .1, wt('fin0', 'borracha') + .3));
  s.guard = ease(pr(t, wt('fin0', 'guarda') - .1, wt('fin0', 'guarda') + .6));
  s.lamp = backOut(pr(t, wt('fin0', 'postes') - .1, wt('fin0', 'postes') + .35));
  return s;
}

function setCar(t, s) {
  let vis = false, x = -24, y = 2.5, z = 0, ry = 0, rz = 0, rx = 0, spin = 0;
  const carGo = st('hook2') - 2.3;
  if (t < st('pil2') + 0 && t < st('vig0')) {
    vis = true;
    if (s.dt > 0) { x = 6 * s.dt; y = (2.5 - 1.4) + 9 * s.dt - 10 * s.dt * s.dt; rz = -2.6 * s.dt; if (y < -3) y = -3; }
    else if (t >= st('why')) { x = 0; }
    else { x = lerp(-24, 0, ease(pr(t, carGo, st('hook2') + .3))); }
    if (s.dt === 0) y = deckTop(x);
  }
  if (t >= st('pil2') && t < st('vig0')) { vis = true; x = lerp(0, 32, ease(pr(t, st('pil2') + .3, st('pil3') + 1.5))); y = deckTop(x); rz = 0; }
  if (t >= st('dil4') && t < st('dre0')) { vis = true; const w1 = wt('dil4', 'tuc', 0), w2 = wt('dil4', 'tuc', 1);
    if (t < w1) x = lerp(-26, -12, pr(t, st('dil4'), w1)); else if (t < w2) x = lerp(-12, 12, pr(t, w1, w2)); else x = 12 + (t - w2) * 24 / (w2 - w1);
    y = deckTop(x) + .35 * Math.exp(-Math.pow((t - w1) / .07, 2)) + .35 * Math.exp(-Math.pow((t - w2) / .07, 2)); }
  if (t >= st('dre0') && t < st('dre1') + RW) { const p = act(t, st('dre0'), st('dre0') + 3.4, 'dre1'); vis = p > 0;
    x = p < .5 ? lerp(-26, 0, p / .5) : lerp(0, 6, (p - .5) / .5); z = 1.4 * sm(.5, 1, p); spin = 9.4 * sm(.5, 1, p); y = deckTop(x); }
  if (t >= st('bar0') && t < st('bar1') + RW) { const p = act(t, st('bar0'), st('bar0') + 2.6, 'bar1'); vis = p > 0;
    x = lerp(-26, -2, Math.min(p / .75, 1)); z = 4 * sm(.58, .86, p); spin = .55 * sm(.5, .7, p); y = deckTop(x);
    if (p > .8) { const d = (p - .8) * 2.6; y -= 12 * d * d; rx = .9 * sm(.8, 1, p); }
    s.barSplash = p > .965 ? (p - .965) * 2.6 : -1; }
  if (t >= st('bar2') - .2 && t < st('fin0')) { const p = pr(t, st('bar2') - .2, st('bar2') + 2.9); vis = p > 0 && p < 1;
    x = lerp(-26, 28, p); z = 1.45 * sm(.33, .47, p) * (1 - sm(.52, .7, p)); spin = .4 * sm(.3, .45, p) - .8 * sm(.47, .58, p) + .4 * sm(.6, .75, p); y = deckTop(x); s.hitT = p; }
  car.visible = vis; if (!vis) return;
  car.position.set(x, y, z); car.rotation.set(rx, spin, rz + (s.dt > 0 ? 0 : slope(x)));
  car.userData.wheels.forEach(w => w.rotation.y = -x * 2);
  carPos.set(x, y, z);
  const ma = car.userData.mas; ma.userData.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * (s.dt > .05 || (s.barSplash !== undefined && x > -3 && z > 1) ? 2.6 + .3 * Math.sin(t * 30) : .9 + .15 * Math.sin(t * 6)));
}

function setHero(t, s) {
  const u = hero.userData; let x = -18, z = 4.4, y = 2, vis = t >= st('vig0') && t < st('dil4') || t >= st('fin1');
  if (t >= st('dil4') && t < st('fin1')) vis = false;
  let walk = 0, armsUp = 0, wave = 0, react = 0;
  if (t >= st('fun1') && t < st('fun2')) react = 1;
  if (t >= st('dil1') && t < st('dil2')) react = 1;
  if (t >= st('fin1')) { const p = pr(t, st('fin1'), st('fin2') - .1); x = lerp(-18, 0, p); z = lerp(4.4, .6, sm(0, .25, p)); y = Math.abs(x) > 16 && z > 2.6 ? 2 : deckTop(x); walk = p < 1 ? 1 : 0; }
  if (t >= st('fin2')) { x = 0; z = .6; y = deckTop(0) + Math.abs(Math.sin((t - st('fin2')) * 7)) * .7; armsUp = 1; walk = 0; }
  if (t >= st('fin3')) { y = deckTop(0); armsUp = 0; wave = 1; }
  hero.visible = vis; hero.position.set(x, y, z); heroPos.set(x, y, z);
  hero.rotation.y = walk ? Math.PI / 2 - .3 : 0;
  const ph = t * 11;
  u.legs.forEach((l, i) => l.rotation.x = walk ? Math.sin(ph + i * Math.PI) * .7 : 0);
  u.arms.forEach((a, i) => { const sg = i ? 1 : -1;
    if (react) { a.rotation.z = sg * 2.7; a.rotation.x = 0; }
    else if (armsUp) { a.rotation.z = sg * (2.6 + .25 * Math.sin(t * 14)); a.rotation.x = 0; }
    else if (wave && i === 1) { a.rotation.z = 2.5 + .45 * Math.sin(t * 10); }
    else { a.rotation.z = sg * .12; a.rotation.x = walk ? Math.sin(ph + i * Math.PI + Math.PI) * .6 : 0; } });
  u.head.rotation.y = walk ? -.9 : 0;
}

function update(t) {
  const s = frameState(t); const id = curId(t);
  // deck
  updDeck();
  const dc = woodC.clone().lerp(concC, s.cm).lerp(hotC, s.heat * .65); deckM.color.copy(dc);
  deckM.opacity = 1 - .62 * s.xd; deckM.depthWrite = s.xd < .05;
  deck.position.y = 0;
  bars.visible = s.cm > .95 && s.xd > .02;
  crackV.visible = s.crack > 0; crackV.scale.setScalar(s.crack);
  heatCracks.forEach(c => { c.visible = s.hcrack > 0; c.scale.setScalar(s.hcrack * 1.4); c.position.y = deckTop(c.position.x) + .03; });
  joints.forEach((j, i) => { j.visible = s.joint > .01; j.scale.set(s.joint, 1, s.joint); j.position.y = deckTop(j.position.x) + .04;
    const o = .08 * Math.sin(t * 3); j.userData.a.position.x = -o; j.userData.b.position.x = o; });
  // pillars
  pillars.forEach((P, k) => { const outer = k !== 1; const top = 2.5 - s.th - (s.bear > 0 ? .38 * cl(s.bear) : 0) + (outer ? s.g * 4 : 0);
    let h = (top + 4) * s.pilR[k]; let vis = s.pilR[k] > .001;
    if (!outer) { h *= (1 - s.g); vis = vis && s.g < .99; }
    P.grp.visible = vis; P.m.scale.y = Math.max(h, .001);
    P.grp.rotation.z = k === 1 ? -.33 * s.collapse : 0; P.grp.position.y = -4 - (k === 1 ? 1.2 * s.collapse : 0);
    P.piles.visible = s.pile > 0; P.piles.children.forEach(c => { if (c.userData.pile) c.scale.y = 7 * s.pile; });
    P.piles.scale.set(1, 1, 1);
    P.bear.visible = s.bear > 0.01 && vis; P.bear.scale.setScalar(Math.max(cl(s.bear, 0, 1.3), .001)); P.bear.position.set(P.x, top + .19, 0); });
  sandM.opacity = rockM.opacity = 1 - .7 * s.xray;
  scourRing.visible = s.scour > 0; scourRing.scale.setScalar(.2 + 2.6 * s.scour);
  // barriers / rails / lamps / pipes
  barriers.forEach(b => { b.m.visible = s.bar > .01; updBarrier(b, s.bar); });
  const barTop = s.bar * .95;
  rails.forEach(r => { r.m.visible = s.guard > .01; updRail(r, s.guard); r.m.position.y = barTop - .95; });
  posts.forEach(({ p, x, s: sg }) => { p.visible = s.guard > .01; p.scale.y = .62 * s.guard + .001; p.position.set(x, deckTop(x) + barTop + .31 * s.guard, sg * 2.33); });
  lamps.forEach(L => { L.g.visible = s.lamp > .01; L.g.scale.setScalar(Math.max(s.lamp, .001)); L.g.position.set(L.x, deckTop(L.x) + barTop, L.s * 2.35); });
  pipes.forEach(P => { P.p.visible = s.pipe > .01; P.p.scale.setScalar(Math.max(s.pipe, .001)); P.p.position.set(P.x, deckTop(P.x) - s.th - .3, P.s * 2.25); });
  puddle.visible = s.puddle > 0; puddle.scale.setScalar(.2 + 2.2 * s.puddle); puddle.position.set(0, deckTop(0) + .03, 0);
  // terrain cutaway
  front.visible = !SH[id].sec;
  streaks.forEach(m => { const d = m.userData; m.position.x = d.x; m.position.z = ((d.o + t * d.sp) % 120) - 80; });
  clouds.forEach(c => c.position.x = ((c.position.x + 60 + c.userData.sp / 30) % 140) - 60);
  // vehicles
  setCar(t, s);
  truck.visible = s.truckP > 0; { const tx = lerp(-30, -3, eout(s.truckP)); truck.position.set(tx, deckTop(tx), 0); truck.rotation.z = slope(tx); }
  boat.visible = t >= st('gab0') - .2 && t < st('bar0');
  { let bz; const ps = s.boatP; if (t < st('gab1') + RW) bz = lerp(-42, -3.4, eout(ps)); else bz = lerp(-42, 45, pr(t, st('gab1') + 2.7, en('gab2') + 1.2));
    boat.position.set(-3, Math.sin(t * 2) * .06, bz); boat.userData.mast.rotation.x = -.55 * sm(.93, 1, ps); }
  setHero(t, s);
  // arrows
  const why = st('why');
  weightArrows.forEach((a, i) => { a.visible = t > why + RW && t < st('pil1') + .6; a.rotation.z = -Math.PI / 2;
    a.position.set(-1.2 + i * 1.2, deckTop(0) + 3.6 + .25 * Math.sin(t * 8 + i), .9); });
  const vOn = s.xd > .5 && t > st('vig1') + 2.1;
  const ty = deckTop(0);
  vArrows.topL.visible = vArrows.topR.visible = vArrows.botL.visible = vArrows.botR.visible = vOn;
  const pul = .25 * Math.sin(t * 7);
  vArrows.topL.position.set(-3.3 + pul, ty + .6, 2.7); vArrows.topL.rotation.set(0, 0, 0);
  vArrows.topR.position.set(1.9 - pul, ty + .6, 2.7); vArrows.topR.rotation.set(0, 0, Math.PI);
  vArrows.botL.position.set(-.9 - pul, ty - s.th - .45, 2.7); vArrows.botL.rotation.set(0, 0, Math.PI);
  vArrows.botR.position.set(-.5 + pul, ty - s.th - .45, 2.7); vArrows.botR.rotation.set(0, 0, 0);
  heatArrows.forEach((a, i) => { a.visible = s.heat > .3; const sg = i ? 1 : -1; a.rotation.set(0, 0, i ? 0 : Math.PI);
    a.position.set(sg * (12.5 + .4 * Math.sin(t * 8)), deckTop(12) + 1.2, 1); a.scale.setScalar(s.heat); });
  const fOn = t >= st('fun0') && t < st('fun2');
  flowArrows.forEach((a, i) => { a.visible = fOn; const zz = ((t * 4 + i * 3.1) % 14) - 8; a.rotation.set(0, -Math.PI / 2, 0);
    a.position.set(i % 2 ? 2.2 + (i % 3) * .6 : -2.2 - (i % 3) * .6, -1.5 - (i % 4) * .55, zz); });
  const dOn = t > st('dre1') + 1.4 && t < en('dre2') + .3;
  drainArrows.forEach((a, i) => { a.visible = dOn; const sg = i % 2 ? 1 : -1; a.rotation.set(0, sg * Math.PI / 2, 0); a.rotation.y = sg > 0 ? -Math.PI / 2 : Math.PI / 2;
    const ph = ((t * 1.5 + i * .25) % 1); a.position.set(i < 2 ? -1.2 : 1.2, deckTop(0) + s.crown + .2, sg * (.3 + ph * 1.1)); a.scale.setScalar(.8); });
  pushArrow.visible = t > st('bar1') + 2.2 && t < st('bar2');
  pushArrow.position.set(-3, deckTop(-3) + .35 + .1 * Math.sin(t * 8), 1.2); pushArrow.rotation.set(0, Math.PI / 2, 0);
  // particles
  hideAll(splashP); hideAll(rainP); hideAll(dripP); hideAll(sandP); hideAll(debrisP); hideAll(confP);
  if (s.dt > 1.0) splash(0, s.dt - 1.03, 6.2, -.3, 0);
  if (s.barSplash !== undefined && s.barSplash >= 0) splash(1, s.barSplash, -2, -.3, 4.5);
  if (s.collapse > .5) splash(2, (s.collapse - .5) * 1.3 * 1.2, 0, -.3, 0);
  if (s.rain > 0) for (let i = 0; i < 700; i++) { const r = PR[i]; dummy.position.set(-22 + r[0] * 44, 30 - ((r[1] * 30 + t * 26) % 30), -14 + r[2] * 30);
    dummy.scale.setScalar(s.rain); dummy.rotation.set(0, 0, .12); dummy.updateMatrix(); rainP.setMatrixAt(i, dummy.matrix); }
  if (s.pipe > .5 && t < st('gab1')) for (let i = 0; i < 48; i++) { const P = pipes[i % 8], age = ((t * .9 + PR[i][0]) % 1);
    dummy.position.set(P.x, deckTop(P.x) - s.th - .8 - age * age * 4, P.s * 2.25); dummy.scale.setScalar(1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); dripP.setMatrixAt(i, dummy.matrix); }
  if (s.scour > 0) for (let i = 0; i < 90; i++) { const r = PR[i + 100], a = r[0] * 6.28 + t * (2 + r[1] * 2), rad = .9 + r[2] * 1.6 * s.scour;
    dummy.position.set(Math.cos(a) * rad, -3.9 + ((r[3] + t * .6) % 1) * 1.6 * s.scour, Math.sin(a) * rad); dummy.scale.setScalar(s.scour); dummy.rotation.set(a, a, 0); dummy.updateMatrix(); sandP.setMatrixAt(i, dummy.matrix); }
  if (s.hcrack > 0) { const age = (t - (st('dil1') + .5)); if (t < st('dil2')) for (let i = 0; i < 60; i++) { const r = PR[i + 300], sg = i % 2 ? 1 : -1;
    dummy.position.set(sg * (12.3 + r[0] * 1.5 * age), 2.6 + (3 + r[1] * 3) * age - 9.8 * age * age, -2 + r[2] * 4); dummy.scale.setScalar(age < 1.2 ? 1 : 0); dummy.rotation.set(age * 5, r[3] * 5, 0); dummy.updateMatrix(); debrisP.setMatrixAt(i, dummy.matrix); } }
  if (t >= st('fin2')) { const age = t - st('fin2'); for (let i = 0; i < 500; i++) { const r = PR[i + 100];
    dummy.position.set(-10 + r[0] * 20 + Math.sin(age * 2 + r[3] * 6) * .6, 16 - age * (2.2 + r[1] * 1.5) - r[2] * 4, -6 + r[4] * 12);
    dummy.rotation.set(age * (3 + r[3] * 4), age * 2 + r[0] * 6, r[1] * 6); dummy.scale.setScalar(1.6); dummy.updateMatrix(); confP.setMatrixAt(i, dummy.matrix); } }
  [splashP, rainP, dripP, sandP, debrisP, confP].forEach(p => p.instanceMatrix.needsUpdate = true);
  // lighting mood
  const dim = s.rain; sun.intensity = 2.4 - 1.5 * dim + .4 * s.heat; hemi.intensity = 1.7 - .6 * dim;
  // camera
  let pose = shotPose(id, t); const i = IDS.indexOf(id), t0 = st(id);
  if (i > 0 && !SH[id].cut && t - t0 < .8) { const pp = shotPose(IDS[i - 1], t); const u = ease((t - t0) / .8); pose = { p: pp.p.lerp(pose.p, u), l: pp.l.lerp(pose.l, u) }; }
  let shake = 0; const imp = [[st('hook2') + .35 + 1.03, .25], [st('vig0') + 2.45, .2], [st('fun1') + .9, .35], [st('dil1') + .5, .25], [st('gab0') + 2.1, .3], [st('bar0') + 2.5, .2], [st('bar2') + .2 + 2.9 * .47, .15]];
  for (const [ti, a] of imp) if (t >= ti && t < ti + .6 && rewindP(t) < 0) shake += a * Math.exp(-(t - ti) * 6);
  camera.position.copy(pose.p).add(V3(Math.sin(t * 61) * shake, Math.cos(t * 53) * shake, 0)); camera.lookAt(pose.l);
  // rewind tint
  return s;
}

// ---------- 2D overlay ----------
const ORANGE = '#FF8A1F', NAVY = '#14213D';
function proj(v) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
function strokeText(txt, x, y, font, fill, stroke, lw, rot = 0, sc = 1, shadow = 0) {
  cx.save(); cx.translate(x, y); cx.rotate(rot); cx.scale(sc, sc); cx.font = font; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  if (shadow) { cx.fillStyle = stroke; cx.strokeStyle = stroke; cx.lineWidth = lw; cx.strokeText(txt, 0, shadow); cx.fillText(txt, 0, shadow); }
  cx.strokeStyle = stroke; cx.lineWidth = lw; cx.strokeText(txt, 0, 0); cx.fillStyle = fill; cx.fillText(txt, 0, 0); cx.restore(); }
function bigLabel(txt, t0, t, y = H * .2) {
  if (t < t0) return; const a = pr(t, t0, t0 + .32); const sc = backOut(a);
  cx.font = '400 128px "Lilita One"'; const words = txt.split(' '); let lines = [txt];
  if (cx.measureText(txt).width > W * .84) { let best = null; for (let k = 1; k < words.length; k++) { const l1 = words.slice(0, k).join(' '), l2 = words.slice(k).join(' ');
    const m = Math.max(cx.measureText(l1).width, cx.measureText(l2).width); if (!best || m < best[0]) best = [m, [l1, l2]]; } lines = best[1]; }
  let fs = 128; cx.font = `400 ${fs}px "Lilita One"`; const mw = Math.max(...lines.map(l => cx.measureText(l).width)); if (mw > W * .86) fs = Math.floor(fs * W * .86 / mw);
  lines.forEach((l, k) => strokeText(l, W / 2, y + k * fs * 1.0 - (lines.length - 1) * fs * .5, `400 ${fs}px "Lilita One"`, ORANGE, NAVY, 20, -.07, sc, 12));
}
function pill(txt, color, t0, t1, t, slot) {
  if (t < t0 || t > t1) return; const a = backOut(pr(t, t0, t0 + .25)) * (1 - pr(t, t1 - .15, t1));
  cx.save(); cx.font = '800 38px Poppins'; const tw = cx.measureText(txt).width; const w = tw + 96, h = 72; const x = W / 2, y = H * .33 + slot * 92;
  cx.translate(x, y); cx.scale(a, a); cx.shadowColor = 'rgba(0,0,0,.25)'; cx.shadowOffsetY = 6;
  cx.fillStyle = '#fff'; cx.beginPath(); cx.roundRect(-w / 2, -h / 2, w, h, h / 2); cx.fill(); cx.shadowColor = 'transparent';
  cx.lineWidth = 6; cx.strokeStyle = color; cx.stroke();
  cx.fillStyle = color; cx.beginPath(); cx.arc(-w / 2 + 38, 0, 12, 0, 7); cx.fill();
  cx.fillStyle = '#16202e'; cx.textBaseline = 'middle'; cx.textAlign = 'left'; cx.fillText(txt, -w / 2 + 64, 2); cx.restore(); }
function caption(t) {
  for (const id of IDS) { const s = S[id]; const end = nx(id); if (t < s.start || t >= end) continue;
    const ws = s.words; let k = -1; for (let i = 0; i < ws.length; i++) if (ws[i][1] <= t + .02) k = i;
    if (k < 0 || t > s.end + .12) return;
    let w = ws[k][0].replace(/[.,!?]/g, ''); w = w.charAt(0).toUpperCase() + w.slice(1);
    const terms = s.term ? s.term.toLowerCase().split(' ') : [];
    const ci = s.words.findIndex(x => /chama|comenta/.test(x[0]));
    const hl = terms.includes(ws[k][0].toLowerCase().replace(/[.,!?]/g, '')) && (ci < 0 || k > ci);
    const sc = 1 + .16 * (1 - eout(pr(t, ws[k][1], ws[k][1] + .1)));
    cx.font = '900 84px Poppins'; let fs = 84; const mw = cx.measureText(w).width; if (mw > W * .9) fs = Math.floor(84 * W * .9 / mw);
    strokeText(w, W / 2, H * .685, `900 ${fs}px Poppins`, hl ? ORANGE : '#ffffff', '#0d0d0d', 15, 0, sc, 7);
    return; } }
function overlay(t, s) {
  const id = curId(t);
  // warm tint / rain tint
  if (s.heat > 0) { cx.fillStyle = `rgba(255,120,40,${.13 * s.heat})`; cx.fillRect(0, 0, W, H);
    const sx = W * .78, sy = H * .13; cx.save(); cx.translate(sx, sy); cx.rotate(t * .8); cx.fillStyle = '#FFD23F'; cx.strokeStyle = '#E8901A'; cx.lineWidth = 8;
    for (let i = 0; i < 12; i++) { cx.rotate(Math.PI / 6); cx.fillRect(95, -9, 50 + 10 * Math.sin(t * 6 + i), 18); }
    cx.beginPath(); cx.arc(0, 0, 80, 0, 7); cx.fill(); cx.stroke(); cx.restore(); }
  if (s.rain > 0) { cx.fillStyle = `rgba(40,60,90,${.18 * s.rain})`; cx.fillRect(0, 0, W, H); }
  // pills
  const P = [
    ['SEM APOIO NO MEIO', '#E53935', st('why') + .9, en('why') + .2, 0],
    ['RACHOU!', '#E53935', st('vig0') + 2.5, st('vig1'), 0],
    ['EM CIMA: APERTA', '#E53935', st('vig1') + 2.2, en('vig2') + .2, 0],
    ['EMBAIXO: ESTICA', '#1E88E5', st('vig1') + 2.6, en('vig2') + .2, 1],
    ['CORRENTEZA', '#1E88E5', st('fun0') + .3, st('fun1') + .3, 0],
    ['EROSÃO', '#E53935', st('fun0') + 1.6, st('fun1') + .3, 1],
    ['AREIA FOFA', '#FF8A1F', st('fun2') + 1.0, en('fun3') + .2, 0],
    ['SOLO FIRME', '#43A047', st('fun2') + 1.8, en('fun3') + .2, 1],
    ['CALOR: A PONTE CRESCE', '#E53935', st('dil0') + .8, st('dil2'), 0],
    ['FRIO: ABRE  •  CALOR: FECHA', '#43A047', st('dil2') + 1.6, en('dil3') + .2, 0],
    ['ÁGUA EMPOÇADA', '#E53935', st('dre0') + 1.0, st('dre1'), 0],
    ['MEIO MAIS ALTO', '#43A047', st('dre1') + 1.2, st('dre2'), 0],
    ['MASTRO ALTO DEMAIS', '#E53935', st('gab0') + .8, st('gab1'), 0],
    ['VÃO MAIS ALTO', '#43A047', st('gab1') + 1.6, st('gab2'), 0],
    ['BASE INCLINADA', '#43A047', st('bar1') + 2.0, st('bar2'), 0],
    ['APOIO DE BORRACHA', '#14213D', wt('fin0', 'borracha'), en('fin0') + .2, 0],
    ['GUARDA-CORPO', '#2160D8', wt('fin0', 'guarda'), en('fin0') + .2, 1],
    ['ILUMINAÇÃO', '#FF8A1F', wt('fin0', 'postes'), en('fin0') + .2, 2],
  ];
  for (const p of P) pill(p[0], p[1], p[2], p[3], t, p[4]);
  // big term labels
  for (const k of IDS) { const s2 = S[k]; if (!s2.label) continue; const ci = s2.words.findIndex(x => /chama/.test(x[0]));
    const t0 = ci >= 0 && ci + 1 < s2.words.length ? s2.words[ci + 1][1] : s2.start; if (t >= t0 && t < Math.min(nx(k) + 1.3, en(k) + 2.2) && k !== 'fin3') { bigLabel(s2.label, t0, t); break; } }
  // TUC
  for (const k of [0, 1]) { const w = wt('dil4', 'tuc', k); if (t >= w && t < w + .55) { const [x, y] = proj(carPos.clone().add(V3(0, 2.4, 0)));
    strokeText('TUC!', x + (k ? 60 : -60), y, '400 120px "Lilita One"', '#fff', ORANGE, 18, k ? .15 : -.15, backOut(pr(t, w, w + .2)), 8); } }
  // red X on fails
  const fails = [[st('gab0') + 2.1, st('gab1')], [st('hook2') + 1.4, st('why')], [st('fun1') + 1.3, st('fun2')]];
  for (const [a, b] of fails) if (t >= a && t < b) { const sc = backOut(pr(t, a, a + .25)); cx.save(); cx.translate(W / 2, H * .45); cx.scale(sc, sc); cx.lineCap = 'round';
    for (const [lw, c] of [[78, '#fff'], [50, '#E53935']]) { cx.lineWidth = lw; cx.strokeStyle = c; cx.beginPath(); cx.moveTo(-170, -170); cx.lineTo(170, 170); cx.moveTo(170, -170); cx.lineTo(-170, 170); cx.stroke(); } cx.restore(); }
  // ending
  if (t >= st('fin2') && t < st('fin3')) bigLabel('PONTE', st('fin2'), t, H * .17);
  if (t >= st('fin3')) { bigLabel('COMENTA "PONTE"', st('fin3') + .1, t, H * .16);
    const a = backOut(pr(t, st('fin3') + .5, st('fin3') + .8)); strokeText('Peça por Peça', W / 2, H * .27, '800 62px Poppins', '#fff', NAVY, 14, 0, a, 6); }
  // rewind
  const rp = rewindP(t); if (rp >= 0) { cx.fillStyle = 'rgba(30,50,90,.22)'; cx.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const y = ((i * 97 + t * 3100) % H); cx.fillStyle = `rgba(255,255,255,${.25 + .2 * (i % 3) / 2})`; cx.fillRect(0, y, W, 3 + (i % 4) * 2); }
    cx.save(); cx.translate(78, 120); cx.fillStyle = '#fff'; cx.strokeStyle = '#111'; cx.lineWidth = 6; cx.lineJoin = 'round';
    for (const dx of [0, 46]) { cx.beginPath(); cx.moveTo(dx + 46, -32); cx.lineTo(dx, 0); cx.lineTo(dx + 46, 32); cx.closePath(); cx.stroke(); cx.fill(); } cx.restore(); }
  caption(t);
  cx.save(); cx.font = '700 30px Poppins'; cx.textAlign = 'right'; cx.fillStyle = 'rgba(255,255,255,.85)'; cx.shadowColor = 'rgba(0,0,0,.5)'; cx.shadowBlur = 6;
  cx.fillText('@pecaporpeca', W - 36, H - 170); cx.restore();
}

window.frame = (t) => { const s = update(t); renderer.render(scene, camera);
  cx.drawImage(renderer.domElement, 0, 0); overlay(t, s); return comp.toDataURL('image/jpeg', .9); };
window.ready = (async () => {
  TL = await (await fetch('timeline.json')).json(); TL.s.forEach(s => { S[s.id] = s; IDS.push(s.id); });
  const fonts = [['Poppins', 'node_modules/@fontsource/poppins/files/poppins-latin-900-normal.woff2', '900'],
    ['Poppins', 'node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2', '800'],
    ['Poppins', 'node_modules/@fontsource/poppins/files/poppins-latin-700-normal.woff2', '700'],
    ['Lilita One', 'node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2', '400']];
  for (const [f, u, w] of fonts) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  return TL.total; })();
