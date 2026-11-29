import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 휴롬 린넨 가습기 · 구조 3D — 낮고 넓은 심지 원통(아래 물그릇 · 가운데 주름 린넨 원통 · 위 머리)
// 단위 1 = 10cm. 바깥 Ø32 × 높이 약 32cm. 물그릇 4L(깊이 5cm) → 린넨 아랫단이 그릇 바닥 홈까지 닿아 모세관으로 빨아올림
// 바람: 둘레 전체에서 린넨을 뚫고 안으로 → 머리의 팬이 위로 빨아냄. 움직이는 부품은 팬 하나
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
  bowl: new THREE.MeshPhysicalMaterial({ color: 0xf7f6f3, roughness: 0.35, clearcoat: 0.4, transparent: true, side: THREE.DoubleSide }),
  grille: new THREE.MeshStandardMaterial({ color: 0x4a4c50, roughness: 0.7, transparent: true }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x7fbdf0, roughness: 0.2, transparent: true, opacity: 0.5, depthWrite: false }),
  linen: new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.95, transparent: true, opacity: 0.94, side: THREE.DoubleSide, emissive: 0xffd9a0, emissiveIntensity: 0.12 }),
  wet: new THREE.MeshStandardMaterial({ color: 0xb9ab92, roughness: 0.9, transparent: true, opacity: 0.94, side: THREE.DoubleSide }),
  uv: new THREE.MeshStandardMaterial({ color: 0x8a5cff, emissive: 0x8a5cff, emissiveIntensity: 1.4, transparent: true }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2e3034, roughness: 0.6, transparent: true }),
  led: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d8, emissiveIntensity: 1.2, transparent: true }),
  flow: new THREE.MeshBasicMaterial({ color: 0x2f86ea, transparent: true, opacity: 0 }),
  air: new THREE.MeshBasicMaterial({ color: 0x9fd3f7, transparent: true, opacity: 0 }),
};

const parts = [];   // { g, y0, dy, dx, name, wash }
function part(name, wash, y0, dy, build, dx = 0) {
  const g = new THREE.Group(); build(g); g.position.y = y0; scene.add(g);
  const p = { name, wash, g, y0, dy, dx }; parts.push(p); return p;
}
const cyl = (r1, r2, h, mat, seg = 64, open = false) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg, 1, open), mat);

// 주름 린넨: 원통 둘레를 48번 접은 모양(같은 크기에서 젖는 면적 약 3배)
function pleated(r, h, depth, n, mat) {
  const geo = new THREE.CylinderGeometry(r, r, h, n * 8, 1, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); const a = Math.atan2(x, z);
    const tri = Math.abs(((a / (Math.PI * 2)) * n % 1 + 1) % 1 - 0.5) * 2;   // 0~1 삼각파
    const rr = r - depth * tri; pos.setX(i, Math.sin(a) * rr); pos.setZ(i, Math.cos(a) * rr);
  }
  geo.computeVertexNormals(); return new THREE.Mesh(geo, mat);
}

// 아래: 물그릇 Ø32 · 4L · 깊이 5cm · 바닥 받침 홈(겉에서는 아래 흰 테로 보임)
part('물그릇 4L · 바닥 받침 홈', '식기세척기', 0, 0, g => {
  const wall = cyl(1.6, 1.56, 0.6, M.bowl, 96, true); wall.position.y = 0.3; g.add(wall);
  const floor = cyl(1.56, 1.56, 0.04, M.bowl, 96); floor.position.y = 0.02; g.add(floor);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.03, 8, 96), M.bowl); lip.rotation.x = Math.PI / 2; lip.position.y = 0.6; g.add(lip);
  const water = cyl(1.54, 1.54, 0.5, M.water, 96); water.position.y = 0.29; g.add(water);
  // 받침 홈: 린넨 끝단 틀이 끼워지는 원형 홈(바닥 틈으로 물이 드나듦)
  [1.4, 1.52].forEach(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 8, 96), M.pp); t.rotation.x = Math.PI / 2; t.position.y = 0.06; g.add(t); });
});
// 가운데: 린넨 틀
const frame = part('린넨 틀(갈비살 16개)', '식기세척기', 0.05, 0.9, g => {
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const r = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.9, 0.04), M.pp); r.position.set(Math.sin(a) * 1.4, 1.45, Math.cos(a) * 1.4); g.add(r); }
  [0.02, 2.88].forEach(y => { const t = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.03, 8, 96), M.pp); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); });
  const glow = new THREE.PointLight(0xffd6a0, 0.0, 3.5); glow.position.y = 1.4; g.add(glow); g.userData.glow = glow;
});
// 주름 린넨 원통 Ø29 × 29cm(아래 5cm는 물속, 가운데 18cm는 젖는 바람길, 위 6cm는 머리를 감싸는 마른 덮개)
part('주름 린넨 원통(2장 교대)', '세탁기', 0.05, 0.9, g => {
  const dry = pleated(1.46, 2.4, 0.08, 48, M.linen); dry.position.y = 0.5 + 1.2; g.add(dry);
  const wet = pleated(1.46, 0.5, 0.08, 48, M.wet); wet.position.y = 0.25; g.add(wet);
}, -3.6);
// 위: 머리(팬 · 기판 · 온습도 센서 · UV-C) — 물보다 위. 몸통은 린넨 윗단 안에 숨고 겉에는 얇은 윗테만 보임
part('머리 · 팬 · 센서 · UV-C', '행주로 닦기', 2.3, 1.6, g => {
  const b = cyl(1.3, 1.3, 0.65, M.white, 96); b.position.y = 0.325; g.add(b);
  const capR = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.58, 0.25, 96, 1, true), M.white); capR.position.y = 0.775; g.add(capR);
  const capT = new THREE.Mesh(new THREE.RingGeometry(1.36, 1.58, 96), M.white); capT.rotation.x = -Math.PI / 2; capT.position.y = 0.9; g.add(capT);
  const slit = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.36, 96), M.grille); slit.rotation.x = -Math.PI / 2; slit.position.y = 0.89; g.add(slit);   // 붓는 틈(윗테 안쪽)
  const top = cyl(1.3, 1.3, 0.02, M.white, 96); top.position.y = 0.66; g.add(top);
  const gr = cyl(1.05, 1.05, 0.02, M.grille, 96); gr.position.y = 0.675; g.add(gr);
  for (let i = 0; i < 9; i++) { const blade = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.015, 0.2), M.dark); blade.rotation.y = i * Math.PI * 2 / 9; blade.position.y = 0.69; blade.translateX(0.5); g.add(blade); }
  const hub = cyl(0.2, 0.2, 0.05, M.white, 32); hub.position.y = 0.7; g.add(hub);
  const btn = cyl(0.09, 0.09, 0.03, M.led, 32); btn.position.set(0, 0.905, 1.47); g.add(btn);   // 버튼은 윗테 윗면 하나
  const uv = cyl(0.08, 0.08, 0.03, M.uv, 24); uv.position.set(0.7, -0.01, 0.3); g.add(uv);
  const sensor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.03), M.grille); sensor.position.set(0, 0.3, -1.31); g.add(sensor);
});

// 물길: 그릇 물 → 린넨 아랫단(바닥 홈) → 모세관으로 위 18cm까지
const flowDots = [];
for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), M.flow); s.userData.t = Math.random(); s.userData.a = Math.random() * Math.PI * 2; scene.add(s); flowDots.push(s); }
// 바람길: 둘레 전체에서 린넨을 뚫고 안으로 → 가운데로 올라가 머리 위로
const airArrows = [];
const arrowGeo = new THREE.ConeGeometry(0.09, 0.26, 12);
for (let i = 0; i < 60; i++) { const a = new THREE.Mesh(arrowGeo, M.air); a.userData.t = Math.random(); a.userData.a = (i % 12) / 12 * Math.PI * 2; a.userData.h = 0.8 + (i % 5) * 0.34; scene.add(a); airArrows.push(a); }

parts.forEach(p => {
  const el = document.createElement('div'); el.className = 'xv-label';
  el.innerHTML = `<b>${p.name}</b><span class="w ${p.wash === '세탁기' ? 'w2' : p.wash === '식기세척기' ? 'w1' : 'w0'}">${p.wash}</span>`;
  labelLayer.appendChild(el); p.el = el;
});

let mode = 0, k = 0;   // 0 조립 · 1 분해 · 2 물길 · 3 바람길
const caps = [
  '조립된 모습. Ø32 × 32cm. 겉에는 린넨 원통과 위아래 얇은 흰 테만 보입니다. 윗테 안쪽 틈으로 물을 대충 붓고, 윗면 버튼 하나로 켭니다. 안쪽 불빛이 린넨 너머로 은은하게 비칩니다.',
  '세 덩어리로 나뉩니다. 물그릇 · 린넨 틀은 식기세척기, 린넨은 세탁기, 머리는 물이 닿지 않아 행주로 닦습니다. 움직이는 부품은 머리 속 팬 하나입니다.',
  '물길: 그릇에 담긴 물 → 그릇 바닥 홈까지 내려온 린넨 아랫단 → 모세관으로 바람길 18cm까지 스스로 올라갑니다. 밸브 · 구멍 · 펌프가 없어 막힐 곳이 없습니다.',
  '바람길: 원통 둘레 전체에서 들어온 바람이 젖은 린넨을 뚫고 안으로 지나가며 물을 머금고, 머리의 팬이 위로 내보냅니다. 하얀 김이 없는 기화식입니다.',
];
function setMode(m) { mode = m; btns.forEach((b, i) => b.classList.toggle('on', i === m)); cap.textContent = caps[m]; }
btns.forEach((b, i) => b.addEventListener('click', () => setMode(i)));
setMode(0);

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
camera.position.set(8.5, 6.0, 12.5); controls.target.set(0, 1.6, 0);
const v = new THREE.Vector3();
let last = performance.now();
function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  resize();
  const kt = mode === 1 ? 1 : 0; k += (kt - k) * Math.min(1, dt * 4);
  parts.forEach(p => { p.g.position.y = p.y0 + p.dy * k; p.g.position.x = p.dx * k; });
  frame.g.userData.glow.intensity = mode === 0 ? 2.4 : 0.6;
  controls.target.y = 1.6 + 0.7 * k; controls.target.x = -1.4 * k;
  const lo = mode >= 2 ? 0.3 : 0.94; M.linen.opacity += (lo - M.linen.opacity) * Math.min(1, dt * 5); M.wet.opacity = M.linen.opacity;
  // 물길
  const fo = mode === 2 ? 0.9 : 0; M.flow.opacity += (fo - M.flow.opacity) * Math.min(1, dt * 5);
  flowDots.forEach(s => {
    s.userData.t = (s.userData.t + dt * 0.16) % 1; const t = s.userData.t, a = s.userData.a;
    if (t < 0.2) { const u = t / 0.2; const r = 0.6 + u * 0.82; s.position.set(Math.sin(a) * r, 0.12, Math.cos(a) * r); }   // 그릇 물 → 바닥 홈
    else { const u = (t - 0.2) / 0.8; s.position.set(Math.sin(a) * 1.42, 0.12 + u * 2.25, Math.cos(a) * 1.42); }            // 린넨 따라 위로
  });
  // 바람길
  const ao = mode === 3 ? 0.85 : 0; M.air.opacity += (ao - M.air.opacity) * Math.min(1, dt * 5);
  airArrows.forEach(ar => {
    ar.userData.t = (ar.userData.t + dt * 0.35) % 1; const t = ar.userData.t, a = ar.userData.a, h = ar.userData.h;
    if (t < 0.4) { const u = t / 0.4; const r = 2.4 - u * 1.9; ar.position.set(Math.sin(a) * r, h, Math.cos(a) * r); ar.lookAt(0, h, 0); ar.rotateX(Math.PI / 2); }   // 바깥 → 린넨 통과 → 안
    else { const u = (t - 0.4) / 0.6; ar.position.set(Math.sin(a) * 0.5 * (1 - u * 0.4), h + u * (4.0 - h), Math.cos(a) * 0.5 * (1 - u * 0.4)); ar.rotation.set(0, 0, 0); }  // 가운데로 올라가 위로
  });
  controls.update();
  renderer.render(scene, camera);
  const w = canvas.clientWidth, hh = canvas.clientHeight;
  parts.forEach(p => {
    v.set(p.g.position.x + (p.dx < 0 ? -1.6 : 1.65), p.g.position.y + 0.3, 0).project(camera);
    p.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w + (p.dx < 0 ? -14 : 14)}px, ${(-v.y * 0.5 + 0.5) * hh - 12}px)` + (p.dx < 0 ? ' translateX(-100%)' : '');
    p.el.style.opacity = k > 0.6 ? 1 : 0;
  });
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
