import * as THREE from 'three';
import { makeStage, rbox, blob, capsule, lathe, tube, at, track, obj } from './lib.js';

export function build(canvas) {
  const S = makeStage(canvas);
  const { scene, camera } = S;

  // piso de tábuas com variação
  const floor = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const c = ['#e2c9a6', '#dcc09b', '#e8d1b0'][i % 3];
    floor.add(at(rbox(0.36, 0.05, 6, 0.02, c, { amp: 0.006 }), -2.4 + i * 0.37, -0.025, 0));
  }
  scene.add(floor);

  // paredes
  scene.add(at(rbox(6, 3.2, 0.12, 0.03, '#a9cfc4', { amp: 0.004 }), 0, 1.6, -1.6));
  scene.add(at(rbox(0.12, 3.2, 6, 0.03, '#efc9b8', { amp: 0.004 }), -2.55, 1.6, 1.4));
  // rodapé
  scene.add(at(rbox(6, 0.12, 0.05, 0.02, '#fbf4ea'), 0, 0.06, -1.52));

  // janela na parede do fundo (à direita)
  const win = new THREE.Group();
  win.add(rbox(1.1, 1.0, 0.08, 0.04, '#fbf4ea'));
  win.add(at(rbox(0.95, 0.85, 0.03, 0.02, '#cfe8f5', { line: false }), 0, 0, 0.04));
  win.add(at(rbox(0.04, 0.85, 0.05, 0.02, '#fbf4ea'), 0, 0, 0.05));
  scene.add(at(win, 1.5, 1.8, -1.52));
  // cortina ondulada
  for (let i = 0; i < 4; i++) scene.add(at(capsule(0.07, 1.0, '#f4d27a', { amp: 0.01 }), 0.85 + i * 0.1, 1.75, -1.4));

  // geladeira
  const fr = new THREE.Group();
  fr.add(at(rbox(0.8, 1.85, 0.72, 0.12, '#f7f3ec', { amp: 0.006 }), 0, 0.93, 0));
  fr.add(at(rbox(0.78, 0.02, 0.02, 0.008, '#b9b2a8', { line: false }), 0, 1.3, 0.365));
  fr.add(at(capsule(0.025, 0.28, '#c7c0b5'), 0.3, 1.58, 0.4));
  fr.add(at(capsule(0.025, 0.5, '#c7c0b5'), 0.3, 0.9, 0.4));
  // ímãs
  fr.add(at(blob(0.04, '#f08a7a', 1, 1, 0.4), -0.15, 1.6, 0.37));
  fr.add(at(blob(0.035, '#8ac6e8', 1, 1, 0.4), -0.05, 1.5, 0.37));
  fr.add(at(rbox(0.12, 0.15, 0.01, 0.01, '#fff', {}), -0.2, 1.45, 0.37));
  for (const x of [-0.3, 0.3]) fr.add(at(blob(0.04, '#8b8278', 1, 0.6, 1), x, 0.02, 0.28));
  scene.add(at(fr, -1.2, 0, -1.2));

  // fogão
  const st = new THREE.Group();
  st.add(at(rbox(0.75, 0.88, 0.65, 0.07, '#eae3d8'), 0, 0.44, 0));
  st.add(at(rbox(0.73, 0.03, 0.63, 0.015, '#3a3532'), 0, 0.895, 0));
  for (const [x, z] of [[-0.17, -0.14], [0.17, -0.14], [-0.17, 0.14], [0.17, 0.14]]) {
    const b = obj(new THREE.TorusGeometry(0.08, 0.018, 10, 32), '#6b625c');
    b.rotation.x = Math.PI / 2; st.add(at(b, x, 0.92, z));
  }
  st.add(at(rbox(0.6, 0.45, 0.02, 0.03, '#2f2b29', {}), 0, 0.42, 0.33));
  for (let i = 0; i < 4; i++) st.add(at(blob(0.03, '#3a3532', 1, 1, 0.6), -0.24 + i * 0.16, 0.78, 0.34));
  // panela
  const pot = lathe([[0, 0], [0.14, 0], [0.155, 0.02], [0.15, 0.15], [0.16, 0.16], [0, 0.16]], '#e98c6e');
  st.add(at(pot, 0.17, 0.92, 0.14));
  scene.add(at(st, -0.2, 0, -1.25));

  // planta
  const pl = new THREE.Group();
  pl.add(lathe([[0, 0], [0.12, 0], [0.16, 0.26], [0.17, 0.28], [0, 0.28]], '#d98e6a'));
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    pl.add(tube([[0, 0.25, 0], [Math.cos(a) * 0.12, 0.5, Math.sin(a) * 0.12], [Math.cos(a) * 0.25, 0.62 + (i % 2) * 0.1, Math.sin(a) * 0.25]], 0.025, '#7fb77e'));
  }
  scene.add(at(pl, 1.7, 0, -0.9));

  // sol batendo (feixe)
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.6),
    new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.0, depthWrite: false }));
  beam.position.set(0.6, 0.012, 0.2); beam.rotation.x = -Math.PI / 2; beam.rotation.z = 0.5;
  scene.add(beam);

  const cam = [
    { t: 0, v: [1.6, 2.3, 4.2, -0.4, 0.9, -1.0] },
    { t: 3, v: [0.2, 1.7, 2.6, -0.9, 0.9, -1.2] },
    { t: 6, v: [-0.4, 1.3, 1.4, -1.2, 0.9, -1.2] },
  ];

  return {
    S,
    renderAt(t) {
      const v = track(cam, t);
      camera.position.set(v[0], v[1], v[2]);
      camera.lookAt(v[3], v[4], v[5]);
      fr.rotation.z = 0;
      beam.material.opacity = Math.min(0.35, Math.max(0, (t - 1) * 0.3));
      pl.rotation.z = Math.sin(t * 2) * 0.02;
      S.render();
    },
  };
}
