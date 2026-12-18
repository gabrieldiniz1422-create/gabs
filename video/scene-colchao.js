import * as THREE from 'three';
import { makeStage, rbox, blob, capsule, lathe, tube, at, track } from './lib.js';

const sm = (a, b, t) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
const win = (t, a, b, f = 0.4) => sm(a, a + f, t) * (1 - sm(b - f, b, t)); // 0→1→0
const pop = (t, a) => { const u = Math.min(1, Math.max(0, (t - a) / 0.45)); return u <= 0 ? 0.001 : 1 + Math.sin(u * Math.PI) * 0.25 * (1 - u) - (1 - u) * (1 - u) * 0.999; };

export function build(canvas) {
  const S = makeStage(canvas);
  const { scene, camera } = S;
  scene.background = new THREE.Color('#f6eadb');

  // ---------- quarto ----------
  for (let i = 0; i < 16; i++) {
    const c = ['#e6cba6', '#dfc29c', '#ecd5b2'][i % 3];
    scene.add(at(rbox(0.36, 0.05, 7, 0.02, c, { amp: 0.006 }), -2.8 + i * 0.37, -0.025, 0.5));
  }
  const backWall = rbox(7, 3.4, 0.12, 0.03, '#f2c9b4', { amp: 0.004 });
  scene.add(at(backWall, 0, 1.7, -1.66));
  const backMat = backWall.userData.mesh.material, wallWarm = new THREE.Color('#f2c9b4'), wallCold = new THREE.Color('#8fc0ea');
  scene.add(at(rbox(0.12, 3.4, 7, 0.03, '#b7d6c8', { amp: 0.004 }), -2.95, 1.7, 1.5));
  scene.add(at(rbox(7, 0.12, 0.05, 0.02, '#fbf4ea'), 0, 0.06, -1.58));

  // janela
  const w = new THREE.Group();
  w.add(rbox(1.0, 1.1, 0.08, 0.05, '#fbf4ea'));
  w.add(at(rbox(0.86, 0.96, 0.03, 0.03, '#cfe7f3'), 0, 0, 0.04));
  w.add(at(rbox(0.04, 0.96, 0.05, 0.02, '#fbf4ea'), 0, 0, 0.05));
  scene.add(at(w, 1.85, 1.7, -1.58));
  for (let i = 0; i < 5; i++) scene.add(at(capsule(0.06, 1.15, '#a9cfe0', { amp: 0.012 }), 1.25 + i * 0.07, 1.68, -1.48));
  // quadro
  const fr = new THREE.Group();
  fr.add(rbox(0.55, 0.42, 0.04, 0.03, '#fbf4ea'));
  fr.add(at(blob(0.12, '#f4cf6b', 1, 1, 0.15), -0.08, 0.02, 0.03));
  fr.add(at(blob(0.16, '#9fc6a0', 1.4, 0.5, 0.15), 0.06, -0.09, 0.03));
  scene.add(at(fr, -1.75, 1.85, -1.58));

  // criado-mudo + abajur
  const ns = new THREE.Group();
  ns.add(at(rbox(0.5, 0.5, 0.42, 0.06, '#d9a37c'), 0, 0.25, 0));
  ns.add(at(capsule(0.02, 0.12, '#8a5a3c'), 0, 0.33, 0.22));
  ns.add(at(lathe([[0, 0], [0.09, 0], [0.07, 0.04], [0.025, 0.07], [0.02, 0.3], [0, 0.3]], '#fbf4ea'), 0, 0.5, 0));
  ns.add(at(lathe([[0, 0], [0.17, 0], [0.11, 0.2], [0, 0.2]], '#f4cf6b'), 0, 0.74, 0));
  scene.add(at(ns, -1.35, 0, -1.25));
  // tapete orgânico
  const rug = blob(0.5, '#e7a993', 1.3, 0.02, 0.8, { amp: 0.02 });
  scene.add(at(rug, 1.45, 0.0, -0.2));
  // planta
  const pl = new THREE.Group();
  pl.add(lathe([[0, 0], [0.13, 0], [0.17, 0.3], [0.18, 0.32], [0, 0.32]], '#d98e6a'));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    pl.add(tube([[0, 0.28, 0], [Math.cos(a) * 0.14, 0.6, Math.sin(a) * 0.14], [Math.cos(a) * 0.3, 0.75 + (i % 3) * 0.08, Math.sin(a) * 0.3]], 0.025, '#7fb77e'));
  }
  scene.add(at(pl, 2.3, 0, -0.9));

  // ar-condicionado
  const ac = new THREE.Group();
  ac.add(rbox(1.0, 0.32, 0.24, 0.08, '#fdfaf4'));
  const flap = new THREE.Group();
  flap.add(at(rbox(0.9, 0.025, 0.1, 0.012, '#e7e1d7'), 0, 0, 0.05));
  ac.add(at(flap, 0, -0.15, 0.1));
  ac.add(at(blob(0.015, '#7fd18b'), 0.4, 0.07, 0.125));
  scene.add(at(ac, 0, 2.45, -1.5));

  // ---------- manchas ----------
  const mkSpots = (n, R, seed, vertical) => {
    const g = new THREE.Group(), arr = [];
    for (let i = 0; i < n; i++) {
      const a = Math.sin(i * 12.9 + seed) * 43758.5 % 1, b = Math.sin(i * 78.2 + seed) * 12345.6 % 1;
      const r = (vertical ? 0.015 : 0.03) + Math.abs(a) * (vertical ? 0.035 : 0.06);
      const s = blob(r, i % 3 ? '#3b3833' : '#4d5a3f', 1.2, vertical ? 1 : 0.08, vertical ? 0.03 : 1, { amp: 0.004 });
      const x = a * R, y = b * R * (vertical ? 0.6 : 1);
      vertical ? s.position.set(x, y, 0) : s.position.set(x, 0.006, y);
      s.userData.d = Math.abs(b) * 0.6; arr.push(s); g.add(s);
    }
    g.userData.arr = arr; return g;
  };
  const floorSpots = mkSpots(34, 0.75, 1.3, false); scene.add(at(floorSpots, 0, 0, -0.6));
  const wallSpots = mkSpots(26, 0.6, 7.7, true); scene.add(at(wallSpots, 0, 0.95, -1.59));

  // ---------- cama ----------
  const bedRoot = new THREE.Group(); scene.add(bedRoot);
  const frame = new THREE.Group(); bedRoot.add(frame);
  frame.add(at(rbox(1.56, 0.12, 2.06, 0.05, '#c98f66', { amp: 0.006 }), 0, -0.1, 0));
  for (let i = 0; i < 9; i++) frame.add(at(rbox(1.42, 0.03, 0.12, 0.012, '#e2b48a'), 0, -0.03, -0.9 + i * 0.225));
  for (const [x, z] of [[-0.7, -0.95], [0.7, -0.95], [-0.7, 0.95], [0.7, 0.95]]) frame.add(at(capsule(0.045, 0.22, '#a9714d'), x, -0.24, z));
  frame.add(at(rbox(1.62, 0.95, 0.09, 0.08, '#c98f66', { amp: 0.008 }), 0, 0.12, -1.04));
  frame.add(at(rbox(1.4, 0.6, 0.04, 0.12, '#e7b996', { amp: 0.01 }), 0, 0.2, -0.99));

  const tilt = new THREE.Group(); tilt.position.x = 0.7; bedRoot.add(tilt);
  const mat = new THREE.Group(); mat.position.set(-0.7, 0.12, 0); tilt.add(mat);
  const mattress = rbox(1.4, 0.24, 1.95, 0.1, '#f8f4ee', { amp: 0.01 });
  mat.add(mattress);
  const mMat = mattress.userData.mesh.material;
  mat.add(at(rbox(1.36, 0.03, 0.05, 0.015, '#9cc3dd'), 0, 0.03, 0.97)); // faixa (mostra o lado do pé)
  const dent = blob(0.3, '#d9d1c4', 0.8, 0.04, 1.6, { amp: 0.01 }); mat.add(at(dent, -0.32, 0.118, -0.25));
  const pillow = blob(0.3, '#fdfaf4', 1.5, 0.35, 0.8, { amp: 0.02 }); tilt.add(at(pillow, -1.02, 0.33, -0.72));
  const pillow2 = blob(0.3, '#f6e3a3', 1.5, 0.35, 0.8, { amp: 0.02 }); tilt.add(at(pillow2, -0.38, 0.33, -0.72));
  const blanket = rbox(1.48, 0.12, 1.25, 0.06, '#8fbcd6', { amp: 0.025 }); tilt.add(at(blanket, -0.7, 0.29, 0.35));
  const fold = capsule(0.07, 1.36, '#fdfaf4', { amp: 0.01 }); fold.rotation.z = Math.PI / 2; tilt.add(at(fold, -0.7, 0.34, -0.25));

  // pessoa
  const person = new THREE.Group(); tilt.add(at(person, -1.0, 0.3, -0.15));
  const torso = new THREE.Group(); person.add(torso);
  const body = capsule(0.17, 0.35, '#f08a7a', { amp: 0.01 }); torso.add(at(body, 0, 0.3, 0));
  const head = new THREE.Group(); torso.add(at(head, 0, 0.74, 0));
  head.add(blob(0.17, '#f2c6a2', 1, 1.05, 0.95, { amp: 0.006 }));
  head.add(at(blob(0.18, '#4a3326', 1.02, 0.75, 1.0, { amp: 0.01 }), 0, 0.06, -0.03));
  head.add(at(blob(0.02, '#2b211b'), -0.06, 0.0, 0.155));
  head.add(at(blob(0.02, '#2b211b'), 0.06, 0.0, 0.155));
  head.add(at(blob(0.025, '#e9a58a'), 0, -0.04, 0.17));
  const legs = blob(0.2, '#8fbcd6', 1.1, 0.5, 2.4, { amp: 0.03 }); person.add(at(legs, 0, 0.02, 0.55));

  // gotas / ar
  const drops = []; for (let i = 0; i < 14; i++) { const d = blob(0.03, '#69b3e0', 0.8, 1.3, 0.8); drops.push(d); scene.add(d); }
  const wallDrops = []; for (let i = 0; i < 18; i++) { const d = blob(0.022, '#7cc0e6', 0.8, 1.3, 0.5); wallDrops.push(d); scene.add(d); }
  const air = []; for (let i = 0; i < 16; i++) { const a = capsule(0.012, 0.22, '#ffffff'); air.push(a); scene.add(a); }

  const BZ = -0.57; // centro da cama encostada
  const cam = [
    { t: 0, v: [2.6, 2.6, 3.4, 0, 0.3, -0.6] },
    { t: 4.0, v: [2.2, 2.0, 2.6, 0, 0.25, -0.6] },
    { t: 6.0, v: [0.4, 2.0, 2.4, 0, 0.25, -0.6] },
    { t: 8.6, v: [0.2, 1.6, 1.7, -0.1, 0.1, -0.6] },
    { t: 9.4, v: [2.4, 1.3, 1.4, -0.2, 0.25, -0.6] },
    { t: 14.0, v: [2.2, 0.8, 1.2, -0.2, 0.15, -0.6] },
    { t: 17.2, v: [2.3, 0.7, 1.4, -0.2, 0.15, -0.6] },
    { t: 21.5, v: [2.5, 1.3, 2.8, 0, 0.3, -0.5] },
    { t: 23.8, v: [2.6, 1.7, 3.2, 0, 0.5, -0.6] },
    { t: 26.0, v: [1.6, 1.4, 1.6, -0.1, 0.8, -1.4] },
    { t: 30.0, v: [1.3, 1.1, 0.9, -0.1, 0.8, -1.5] },
    { t: 32.0, v: [2.6, 3.0, 0.4, 0, 0.3, -1.2] },
    { t: 36.8, v: [2.6, 3.0, 0.6, 0, 0.3, -1.1] },
    { t: 38.5, v: [1.8, 1.8, 2.0, -0.1, 1.4, -1.1] },
    { t: 42.8, v: [2.0, 1.6, 1.9, -0.2, 1.0, -1.0] },
    { t: 44.0, v: [2.2, 1.9, 2.8, 0.3, 1.3, -0.8] },
    { t: 48.6, v: [2.4, 2.0, 3.0, 0.3, 1.4, -0.8] },
    { t: 50.0, v: [0.0, 4.6, 0.2, 0.0, 0.0, -0.5] },
    { t: 60.6, v: [0.0, 4.4, 0.25, 0.0, 0.0, -0.5] },
    { t: 62.0, v: [2.4, 2.3, 3.2, 0, 0.4, -0.5] },
    { t: 68.1, v: [2.9, 2.6, 3.8, 0, 0.4, -0.5] },
  ];

  return {
    S,
    renderAt(t) {
      const loop = t >= 68.15; // emenda no começo
      const T = loop ? (t - 68.15) * 0.5 : t;
      const v = loop ? track(cam, 0) : track(cam, t);
      camera.position.set(v[0], v[1], v[2]); camera.lookAt(v[3], v[4], v[5]);

      // altura do estrado / posição da cama
      const lift = loop ? 0 : sm(18.0, 19.4, t);
      bedRoot.position.y = lift * 0.38;
      const fs = Math.max(0.001, lift);
      frame.scale.set(1, fs, 1); frame.visible = lift > 0.01;
      const slide = loop ? 0 : sm(32.6, 33.8, t) * 0.2;
      const side = loop ? 0 : sm(43.4, 44.6, t) * 0.75;
      bedRoot.position.set(side, bedRoot.position.y, BZ + slide);
      // colchão caindo no começo
      const drop = loop ? 0 : 1 - sm(0.2, 0.9, t);
      tilt.position.y = drop * 0.8;
      // levanta o colchão (4.6–9.2)
      tilt.rotation.z = loop ? 0 : (sm(4.6, 5.6, t) - sm(8.9, 9.6, t)) * 0.75;
      // raio-x do colchão
      const xr = loop ? 0 : win(t, 9.4, 17.2, 0.5);
      mMat.transparent = xr > 0.01; mMat.opacity = 1 - xr * 0.6; mMat.depthWrite = xr < 0.01;
      // giro do colchão
      mat.rotation.y = loop ? 0 : sm(55.0, 57.6, t) * Math.PI;
      mat.position.y = 0.12 + (loop ? 0 : win(t, 54.6, 58.0, 0.5) * 0.25);
      dent.visible = !loop && t > 51.6;
      dent.scale.setScalar(Math.max(0.001, sm(51.6, 53.6, t)));

      // pessoa
      const lying = !loop && t > 9.2 && t < 49.2;
      person.visible = lying;
      const pIn = sm(9.2, 9.8, t);
      person.scale.setScalar(Math.max(0.001, pIn));
      const sit = sm(40.8, 41.6, t) * (1 - sm(43.0, 43.6, t));
      torso.rotation.x = -Math.PI / 2 + sit * (Math.PI / 2 - 0.1);
      torso.position.set(0, 0.02, 0.02);
      head.rotation.z = sit * Math.sin(t * 6) * 0.12;
      person.position.set(-1.0, 0.36, -0.15);
      torso.position.z = 0; legs.position.set(0, 0.0, 0.35);
      blanket.visible = fold.visible = !(t > 49.2 && t < 61.0) || loop;
      pillow.visible = pillow2.visible = !(t > 49.2 && t < 61.0) || loop;
      blanket.visible = blanket.visible && !(t < 9.2) ; fold.visible = blanket.visible;
      if (loop) { blanket.visible = fold.visible = false; }
      pillow.visible = pillow.visible && (t > 9.2 || false) && !loop; pillow2.visible = pillow.visible;

      // manchas do chão
      floorSpots.userData.arr.forEach(s => {
        const g = loop ? 0 : sm(5.2 + s.userData.d, 5.8 + s.userData.d, t) * (0.6 + 0.4 * sm(14.4, 16.5, t)) * (1 - sm(18.2, 18.8, t));
        s.scale.setScalar(Math.max(0.001, g));
      });
      wallSpots.userData.arr.forEach(s => {
        const g = loop ? 0 : sm(29.9 + s.userData.d, 30.5 + s.userData.d, t) * (1 - sm(34.0, 34.8, t));
        s.scale.setScalar(Math.max(0.001, g));
      });
      // parede fria
      backMat.color.copy(wallWarm).lerp(wallCold, loop ? 0 : win(t, 26.4, 31.9, 0.6) * 0.8);

      // suor descendo pelo colchão
      drops.forEach((d, i) => {
        const on = !loop && t > 9.8 && t < 17.2;
        d.visible = on; if (!on) return;
        const u = ((t - 9.8) * 0.45 + i / drops.length) % 1;
        const settled = t > 14.3;
        const y = 0.42 - u * 0.4;
        d.position.set(-0.75 + (i % 4) * 0.12 + side, settled ? Math.max(y, 0.02) : y, BZ - 0.35 + Math.floor(i / 4) * 0.25);
        d.scale.setScalar(settled && y <= 0.02 ? 1.3 : 1);
      });
      // umidade na parede fria
      wallDrops.forEach((d, i) => {
        const g = loop ? 0 : sm(27.6 + i * 0.05, 28.1 + i * 0.05, t) * (1 - sm(31.8, 32.2, t));
        d.scale.setScalar(Math.max(0.001, g));
        d.position.set(-0.7 + (i * 0.37) % 1.4, 0.6 + ((i * 0.61) % 1) * 0.9 - ((t - 27.6) * 0.03 * (i % 3)), -1.58);
      });
      // ar
      flap.rotation.x = loop ? 0 : -0.5 + sm(45.4, 46.2, t) * 1.3;
      air.forEach((a, i) => {
        let on = false, p = [0, 0, 0], dir = [1, 0, 0];
        const u = ((t * 0.7) + i / air.length) % 1;
        if (!loop && t > 19.2 && t < 23.8) { // vento por baixo do estrado
          on = true; p = [-1.2 + u * 2.4, 0.16, BZ - 0.8 + (i % 6) * 0.3]; dir = [1, 0, 0];
        } else if (!loop && t > 37.4 && t < 49.0) {
          on = true;
          if (t < 45.8) { // jato descendo no rosto
            const fx = -0.3 + side * 0;
            p = [fx + Math.sin(i) * 0.12, 2.25 - u * 1.4, -1.35 + u * 0.15]; dir = [0, 1, 0];
          } else { // jato pra cima/frente
            p = [Math.sin(i) * 0.4, 2.6 + u * 0.2, -1.3 + u * 2.4]; dir = [0, 0, 1];
          }
        }
        a.visible = on;
        if (on) {
          a.position.set(...p);
          a.rotation.set(dir[2] ? Math.PI / 2 : 0, 0, dir[0] ? Math.PI / 2 : 0);
          a.scale.setScalar(Math.sin(u * Math.PI) + 0.001);
        }
      });
      pl.rotation.z = Math.sin(t * 1.5) * 0.015;
      S.render();
    },
  };
}
