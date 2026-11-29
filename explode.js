import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 휴롬 린넨 가습기 · 구조 3D — 세 덩어리(위 물통 · 가운데 린넨 원통+물길 고리 · 아래 본체)
// 단위 1 = 10cm. 바깥 Ø22 × 높이 약 46cm. 물은 위 뚜껑을 열고 붓는다 → 뜨개 밸브 → 물길 고리(30mL) → 린넨 윗단
const canvas = document.getElementById('xv-canvas');
const labelLayer = document.getElementById('xv-labels');
const btns = [...document.querySelectorAll('.xv-btn')];
const cap = document.getElementById('xv-cap');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight(0xffffff, 0xe8e0d4, 0.9));
const sun = new THREE.DirectionalLight(0xfffaf2, 1.4); sun.position.set(-3, 9, 6); scene.add(sun);
const rim = new THREE.DirectionalLight(0xffffff, 0.8); rim.position.set(2, 4, -7); scene.add(rim);
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 6; controls.maxDistance = 22;

const M = {
  white: new THREE.MeshPhysicalMaterial({ color: 0xf5f4f1, roughness: 0.45, clearcoat: 0.3, transparent: true }),
  pp: new THREE.MeshStandardMaterial({ color: 0xfbfbfa, roughness: 0.55, transparent: true }),
  grille: new THREE.MeshStandardMaterial({ color: 0x4a4c50, roughness: 0.7, transparent: true }),
  tank: new THREE.MeshPhysicalMaterial({ color: 0xeef6fb, roughness: 0.05, transmission: 0.9, thickness: 0.05, transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x7fbdf0, roughness: 0.2, transparent: true, opacity: 0.38, depthWrite: false }),
  linen: new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.95, transparent: true, opacity: 0.93, side: THREE.DoubleSide, emissive: 0xffd9a0, emissiveIntensity: 0.12 }),
  float: new THREE.MeshStandardMaterial({ color: 0xf2c94c, roughness: 0.5, transparent: true }),
  uv: new THREE.MeshStandardMaterial({ color: 0x8a5cff, emissive: 0x8a5cff, emissiveIntensity: 1.4, transparent: true }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2e3034, roughness: 0.6, transparent: true }),
  led: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d8, emissiveIntensity: 1.2, transparent: true }),
  flow: new THREE.MeshBasicMaterial({ color: 0x2f86ea, transparent: true, opacity: 0 }),
  air: new THREE.MeshBasicMaterial({ color: 0x9fd3f7, transparent: true, opacity: 0 }),
};

const parts = [];   // { g, y0, dy, label, wash }
function part(name, wash, y0, dy, build, dx = 0) {
  const g = new THREE.Group(); build(g); g.position.y = y0; scene.add(g);
  const p = { name, wash, g, y0, dy, dx }; parts.push(p); return p;
}
const cyl = (r1, r2, h, mat, seg = 64, open = false) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg, 1, open), mat);

// 아래: 본체(팬 · 모터 · 기판 · 센서, 물 닿는 곳 없음)
part('본체 · 팬 · 온습도 센서', '행주로 닦기', 0, 0, g => {
  const b = cyl(1.1, 1.12, 0.8, M.white); b.position.y = 0.4; g.add(b);
  const gr = cyl(0.95, 0.95, 0.02, M.grille); gr.position.y = 0.81; g.add(gr);
  for (let i = 0; i < 7; i++) { const blade = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 0.16), M.dark); blade.rotation.y = i * Math.PI * 2 / 7; blade.position.y = 0.83; blade.translateX(0.4); g.add(blade); }
  const btn = cyl(0.09, 0.09, 0.03, M.led, 32); btn.rotation.x = Math.PI / 2; btn.position.set(0, 0.45, 1.115); g.add(btn);
  for (let i = 0; i < 24; i++) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.02), M.grille); const a = i / 24 * Math.PI * 2 + 0.6; v.position.set(Math.sin(a) * 1.115, 0.18, Math.cos(a) * 1.115); v.rotation.y = a; if (Math.abs(Math.sin(a/2)) > 0.12) g.add(v); }
});
// 물받이(얕은 접시)
part('물받이 접시', '식기세척기', 0.85, 0.35, g => {
  const d = cyl(1.06, 1.0, 0.12, M.pp); d.position.y = 0.06; g.add(d);
  const hole = cyl(0.5, 0.5, 0.13, M.grille); hole.position.y = 0.065; g.add(hole);   // 가운데는 바람이 올라가는 구멍
});
// 가운데: 틀 + 린넨 원통
const frame = part('린넨 틀(갈비살 16개)', '식기세척기', 1.0, 0.75, g => {
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const r = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.9, 0.04), M.pp); r.position.set(Math.sin(a), 0.95, Math.cos(a)); g.add(r); }
  [0.02, 1.88].forEach(y => { const t = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.03, 8, 64), M.pp); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); });
  const glow = new THREE.PointLight(0xffd6a0, 0.0, 3); glow.position.y = 0.9; g.add(glow); g.userData.glow = glow;
});
part('린넨 원통(2장 교대)', '세탁기', 1.0, 0.75, g => {
  const l = cyl(1.04, 1.04, 1.9, M.linen, 96, true); l.position.y = 0.95; g.add(l);
}, -2.7);
// 물길 고리 + 뜨개 밸브
part('물길 고리 30mL + 뜨개 밸브', '식기세척기', 2.92, 1.25, g => {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.07, 12, 64), M.pp); ring.rotation.x = Math.PI / 2; ring.position.y = 0.06; g.add(ring);
  const plate = cyl(1.06, 1.06, 0.04, M.pp); plate.position.y = 0.14; g.add(plate);
  for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.04, 0.06), M.pp); s.rotation.y = i * Math.PI / 4; s.position.y = 0.09; g.add(s); }
  const cup = cyl(0.28, 0.25, 0.22, M.pp, 32, true); cup.position.y = 0.2; g.add(cup);
  const fl = cyl(0.18, 0.18, 0.12, M.float, 32); fl.position.y = 0.2; g.add(fl);
});
// 위: 물통(뚜껑 열고 붓기) + UV-C
part('물통 4L · UV-C LED', '식기세척기', 3.1, 1.75, g => {
  const t = cyl(1.06, 1.06, 1.35, M.tank, 96, true); t.position.y = 0.675; g.add(t);
  const bot = cyl(1.06, 1.06, 0.04, M.tank); bot.position.y = 0.02; g.add(bot);
  const w = cyl(1.0, 1.0, 0.85, M.water); w.position.y = 0.47; g.add(w);
  const uv = cyl(0.07, 0.07, 0.03, M.uv, 24); uv.position.set(0.6, 0.06, 0); g.add(uv);
  const valve = cyl(0.12, 0.12, 0.1, M.dark, 24); valve.position.y = -0.02; g.add(valve);
});
part('뚜껑(열고 대충 붓기)', '식기세척기', 4.47, 2.35, g => {
  const l = cyl(1.08, 1.08, 0.1, M.white); l.position.y = 0.05; g.add(l);
  const k = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.025, 8, 64), M.grille); k.rotation.x = Math.PI / 2; k.position.y = 0.105; g.add(k);
});

// 물길: 물통 → 밸브 → 고리 → 린넨 → 접시
const flowDots = [];
for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), M.flow); s.userData.t = Math.random(); s.userData.a = Math.random() * Math.PI * 2; scene.add(s); flowDots.push(s); }
// 바람길: 본체 옆 흡입 → 원통 안 위로 → 린넨 통과해 바깥으로
const airArrows = [];
const arrowGeo = new THREE.ConeGeometry(0.09, 0.26, 12);
for (let i = 0; i < 48; i++) { const a = new THREE.Mesh(arrowGeo, M.air); a.userData.t = Math.random(); a.userData.a = (i % 12) / 12 * Math.PI * 2; a.userData.h = 1.3 + (i % 4) * 0.4; scene.add(a); airArrows.push(a); }

// 이름표
parts.forEach(p => {
  const el = document.createElement('div'); el.className = 'xv-label';
  el.innerHTML = `<b>${p.name}</b><span class="w ${p.wash === '세탁기' ? 'w2' : p.wash === '식기세척기' ? 'w1' : 'w0'}">${p.wash}</span>`;
  labelLayer.appendChild(el); p.el = el;
});

let mode = 0, k = 0;   // 0 조립 · 1 분해 · 2 물길 · 3 바람길
const caps = [
  '조립된 모습. 위에서 뚜껑을 열고 물을 붓고, 버튼 하나로 켭니다. 안쪽 불빛이 린넨을 은은하게 비춥니다.',
  '세 덩어리로 나뉩니다. 물 닿는 부품 5개는 식기세척기, 린넨은 세탁기, 본체는 물이 닿지 않아 행주로 닦습니다.',
  '물길: 물통 → 뜨개 밸브 → 물길 고리(30mL) → 린넨 윗단 → 모세관으로 아래까지 퍼짐 → 남는 물만 접시로. 펌프 · 관이 없습니다.',
  '바람길: 본체 옆으로 들어온 바람이 원통 안을 타고 올라가 젖은 린넨을 지나 바깥으로 나옵니다. 하얀 김이 없는 기화식입니다.',
];
function setMode(m) { mode = m; btns.forEach((b, i) => b.classList.toggle('on', i === m)); cap.textContent = caps[m]; }
btns.forEach((b, i) => b.addEventListener('click', () => setMode(i)));
setMode(0);

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
camera.position.set(8.5, 6.2, 12.5); controls.target.set(0, 2.6, 0);
const v = new THREE.Vector3();
let last = performance.now();
function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  resize();
  const kt = mode === 1 ? 1 : 0; k += (kt - k) * Math.min(1, dt * 4);
  parts.forEach(p => { p.g.position.y = p.y0 + p.dy * k; p.g.position.x = p.dx * k; });
  const glow = frame.g.userData.glow; glow.intensity = mode === 0 ? 2.2 : 0.6;
  controls.target.y = 2.6 + 0.9 * k; controls.target.x = -1.0 * k;
  const lo = mode >= 2 ? 0.3 : 0.93; M.linen.opacity += (lo - M.linen.opacity) * Math.min(1, dt * 5);
  const to = mode >= 2 ? 0.2 : 0.45; M.tank.opacity += (to - M.tank.opacity) * Math.min(1, dt * 5);
  // 물길
  const fo = mode === 2 ? 0.9 : 0; M.flow.opacity += (fo - M.flow.opacity) * Math.min(1, dt * 5);
  flowDots.forEach(s => {
    s.userData.t = (s.userData.t + dt * 0.18) % 1; const t = s.userData.t, a = s.userData.a;
    if (t < 0.15) { s.position.set(0, 3.4 - t / 0.15 * 0.3, 0); }                                   // 물통 바닥 → 밸브
    else if (t < 0.3) { const u = (t - 0.15) / 0.15; s.position.set(Math.sin(a) * u, 3.05, Math.cos(a) * u); }   // 밸브 → 고리
    else if (t < 0.9) { const u = (t - 0.3) / 0.6; s.position.set(Math.sin(a) * 1.04, 2.95 - u * 1.95, Math.cos(a) * 1.04); }  // 린넨 따라 아래로
    else { const u = (t - 0.9) / 0.1; s.position.set(Math.sin(a) * (1.04 - u * 0.1), 0.95, Math.cos(a) * (1.04 - u * 0.1)); }
  });
  // 바람길
  const ao = mode === 3 ? 0.85 : 0; M.air.opacity += (ao - M.air.opacity) * Math.min(1, dt * 5);
  airArrows.forEach(ar => {
    ar.userData.t = (ar.userData.t + dt * 0.35) % 1; const t = ar.userData.t, a = ar.userData.a, h = ar.userData.h;
    if (t < 0.25) { const u = t / 0.25; const r = 1.4 - u * 0.9; ar.position.set(Math.sin(a) * r, 0.2 + u * 0.3, Math.cos(a) * r); ar.lookAt(0, 0.5, 0); ar.rotateX(Math.PI / 2); }
    else if (t < 0.6) { const u = (t - 0.25) / 0.35; ar.position.set(Math.sin(a) * 0.4, 0.6 + u * (h - 0.6), Math.cos(a) * 0.4); ar.rotation.set(0, 0, 0); }
    else { const u = (t - 0.6) / 0.4; const r = 0.4 + u * 1.3; ar.position.set(Math.sin(a) * r, h, Math.cos(a) * r); ar.lookAt(Math.sin(a) * 5, h, Math.cos(a) * 5); ar.rotateX(Math.PI / 2); }
  });
  controls.update();
  renderer.render(scene, camera);
  // 이름표: 분해일 때만
  const w = canvas.clientWidth, hh = canvas.clientHeight;
  parts.forEach((p, i) => {
    v.set(p.g.position.x + (p.dx < 0 ? -1.15 : 1.15), p.g.position.y + 0.3, 0).applyMatrix4(scene.matrixWorld).project(camera);
    p.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w + (p.dx < 0 ? -14 : 14)}px, ${(-v.y * 0.5 + 0.5) * hh - 12}px)` + (p.dx < 0 ? ' translateX(-100%)' : '');
    p.el.style.opacity = k > 0.6 ? 1 : 0;
  });
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
