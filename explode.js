import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 휴롬 린넨 가습기 · 구조 3D — 타워형 Ø25×60cm(아래 물그릇 · 주름 린넨 원통 · 위 타워 몸체 · 가운데 붓는 관)
// 단위 1 = 10cm. 물그릇 4L(Ø23 · 깊이 12cm) → 린넨 아랫단이 그릇 바닥 홈까지 닿아 모세관으로 22cm까지 빨아올림
// 바람: 옆면 작은 구멍 → 린넨을 뚫고 안으로 → 팬 → 바람 굴뚝 → 윗면 날개 고리. 움직이는 부품은 팬 하나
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
controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 7; controls.maxDistance = 28;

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

// 겉판 작은 구멍 · 윗띠 음각 — 같은 흰색 위에 그림자만
function holeTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#f6f5f2'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#aaa59c';
  for (let j = 0; j < 32; j++) for (let i = 0; i < 64; i++) { x.beginPath(); x.arc(i * 16 + (j % 2 ? 8 : 0) + 4, j * 16 + 8, 3.2, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 4); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function logoTex() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#f6f5f2'; x.fillRect(0, 0, 2048, 128);
  x.font = '700 54px Pretendard, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#ffffff'; x.fillText('H U R O M', 1536, 66); x.fillStyle = '#c4bfb6'; x.fillText('H U R O M', 1535, 64);   // 같은 색 음각
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
M.shell = new THREE.MeshStandardMaterial({ map: holeTex(), roughness: 0.6, transparent: true, side: THREE.DoubleSide });
M.collar = new THREE.MeshStandardMaterial({ map: logoTex(), roughness: 0.55, transparent: true });
M.tw = new THREE.MeshStandardMaterial({ color: 0xf6f5f2, roughness: 0.55, transparent: true });
M.mag = new THREE.MeshStandardMaterial({ color: 0x8c9096, metalness: 0.8, roughness: 0.3, transparent: true });

const parts = [];   // { g, y0, dy, dx, dz, ly, name, wash }
const MAG_Y = [0.5, 1.9, 3.3, 4.7];   // 자석 높이(좌우 4개씩)
function part(name, wash, y0, dy, dx, ly, build) {
  const g = new THREE.Group(); build(g); g.position.y = y0; scene.add(g);
  const p = { name, wash, g, y0, dy, dx, dz: 0, ly }; parts.push(p); return p;
}
const cyl = (r1, r2, h, mat, seg = 64, open = false) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg, 1, open), mat);

// 주름 린넨: 원통 둘레를 40번 접은 모양(같은 크기에서 젖는 면적 약 3배)
function pleated(r, h, depth, n, mat) {
  const geo = new THREE.CylinderGeometry(r, r, h, n * 8, 1, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i); const a = Math.atan2(x, z);
    const tri = Math.abs(((a / (Math.PI * 2)) * n % 1 + 1) % 1 - 0.5) * 2;
    const rr = r - depth * tri; pos.setX(i, Math.sin(a) * rr); pos.setZ(i, Math.cos(a) * rr);
  }
  geo.computeVertexNormals(); return new THREE.Mesh(geo, mat);
}

// 아래: 물그릇 Ø23 · 깊이 12cm · 4L · 바닥 받침 홈
part('물그릇 4L', '식기세척기', 0, 0, 0, 0.6, g => {
  const wall = cyl(1.15, 1.12, 1.2, M.bowl, 96, true); wall.position.y = 0.6; g.add(wall);
  const floor = cyl(1.12, 1.12, 0.04, M.bowl, 96); floor.position.y = 0.02; g.add(floor);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.03, 8, 96), M.bowl); lip.rotation.x = Math.PI / 2; lip.position.y = 1.2; g.add(lip);
  const water = cyl(1.1, 1.1, 1.0, M.water, 96); water.position.y = 0.53; g.add(water);
  [0.95, 1.08].forEach(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 96), M.pp); t.rotation.x = Math.PI / 2; t.position.y = 0.06; g.add(t); });
});
// 린넨 틀(갈비살 16개)
part('린넨 틀', '식기세척기', 0.05, 0, 0, 1.6, g => {
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const r = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2.15, 0.035), M.pp); r.position.set(Math.sin(a) * 1.0, 1.075, Math.cos(a) * 1.0); g.add(r); }
  [0.02, 2.15].forEach(y => { const t = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.028, 8, 96), M.pp); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); });
});
// 주름 린넨 원통 Ø22 × 22cm(아래 10cm 물속 · 위 12cm 젖는 바람길)
part('주름 린넨 원통(2장 교대)', '세탁기', 0.05, 0, -3.4, 1.1, g => {
  const dry = pleated(1.08, 1.2, 0.07, 40, M.linen); dry.position.y = 1.6; g.add(dry);
  const wet = pleated(1.08, 1.0, 0.07, 40, M.wet); wet.position.y = 0.5; g.add(wet);
});
// 붓는 관: 윗면 뚜껑 → 가운데 → 물그릇
part('붓는 관', '식기세척기', 0, 0, 4.4, 1.0, g => {
  const tube = cyl(0.09, 0.09, 5.75, M.bowl, 32, true); tube.position.y = 3.0; g.add(tube);
  const fun = cyl(0.36, 0.09, 0.3, M.bowl, 48, true); fun.position.y = 5.95; g.add(fun);
});
// 위: 타워 몸체(기둥 4개 · 팬 · 기판 · 센서 · UV-C · 굴뚝 · 윗띠 · 날개 고리 · 뚜껑 · 버튼) — 통째로 들어 올림
part('타워 몸체 · 팬 · 센서 · UV-C', '행주로 닦기', 0, 3.4, 0, 5.6, g => {
  for (let i = 0; i < 4; i++) {   // 기둥 4개 — 좌우 기둥(이음선 자리)에 자석 4개씩
    const a = i * Math.PI / 2; const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 5.2, 0.08), M.tw);
    post.position.set(Math.sin(a) * 1.17, 2.6, Math.cos(a) * 1.17); g.add(post);
    if (i % 2) MAG_Y.forEach(y => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.16), M.mag); m.position.set(Math.sin(a) * 1.22, y, 0); g.add(m); });
  }
  const fan = cyl(1.12, 1.12, 1.2, M.tw, 96); fan.position.y = 2.8; g.add(fan);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 0.16), M.dark); b.rotation.y = i * Math.PI * 2 / 9; b.position.y = 2.18; b.translateX(0.5); g.add(b); }
  const uv = cyl(0.07, 0.07, 0.03, M.uv, 24); uv.position.set(0.75, 2.18, 0.3); g.add(uv);
  const chim = cyl(0.42, 0.42, 1.8, M.tw, 64, true); chim.position.y = 4.3; g.add(chim);
  const collar = cyl(1.25, 1.25, 0.8, M.collar, 128, true); collar.position.y = 5.6; g.add(collar);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.44, 1.12, 96), M.grille); ring.rotation.x = -Math.PI / 2; ring.position.y = 5.99; g.add(ring);
  const rim = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.25, 96), M.tw); rim.rotation.x = -Math.PI / 2; rim.position.y = 6.0; g.add(rim);
  for (let i = 0; i < 48; i++) {   // 바깥으로 기운 얇은 날개
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.025), M.tw); const a = i / 48 * Math.PI * 2;
    s.position.set(Math.cos(a) * 0.78, 6.0, -Math.sin(a) * 0.78); s.rotation.y = a; s.rotateX(0.5); g.add(s);
  }
  const lid = cyl(0.42, 0.42, 0.05, M.tw, 64); lid.position.y = 6.02; g.add(lid);
  const btn = cyl(0.06, 0.06, 0.02, M.tw, 32); btn.position.set(0, 6.02, 1.19); g.add(btn);   // 버튼 하나 · 불빛 없음
});
// 겉판 앞판 · 뒤판 — 이음선은 좌우 옆. 안쪽 가장자리 자석이 기둥 자석에 붙음(자석끼리), 당기면 떨어짐
[['겉판 앞판 · 음각 띠 · 자석', 2.6, 1.4, -Math.PI / 2], ['겉판 뒤판 · 자석', -2.6, -1.4, Math.PI / 2]].forEach(([n, dx, dz, th]) => {
  const p = part(n, '물로 헹굼', 0, 3.4, dx, 3.6, g => {
    const half = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 5.2, 64, 1, true, th, Math.PI), M.shell); half.position.y = 2.6; g.add(half);
    [th + 0.06, th + Math.PI - 0.06].forEach(a => MAG_Y.forEach(y => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.03), M.mag); m.position.set(Math.sin(a) * 1.21, y, Math.cos(a) * 1.21); m.lookAt(0, y, 0); g.add(m); }));
  });
  p.dz = dz;
});

// 물길: 윗면 뚜껑 → 붓는 관 → 물그릇 → 린넨 아랫단 → 모세관으로 22cm
const flowDots = [];
for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), M.flow); s.userData.t = Math.random(); s.userData.a = Math.random() * Math.PI * 2; scene.add(s); flowDots.push(s); }
// 바람길: 옆면 구멍 → 린넨 통과 → 팬 → 굴뚝 → 날개 고리
const airArrows = [];
const arrowGeo = new THREE.ConeGeometry(0.08, 0.24, 12);
for (let i = 0; i < 60; i++) { const a = new THREE.Mesh(arrowGeo, M.air); a.userData.t = Math.random(); a.userData.a = (i % 12) / 12 * Math.PI * 2; a.userData.h = 0.5 + (i % 5) * 0.36; scene.add(a); airArrows.push(a); }

parts.forEach(p => {
  const el = document.createElement('div'); el.className = 'xv-label';
  el.innerHTML = `<b>${p.name}</b><span class="w ${p.wash === '세탁기' ? 'w2' : p.wash === '식기세척기' ? 'w1' : 'w0'}">${p.wash}</span>`;
  labelLayer.appendChild(el); p.el = el;
});

let mode = 0, k = 0;   // 0 조립 · 1 분해 · 2 물길 · 3 바람길
const caps = [
  '조립된 모습. Ø25 × 60cm 타워. 겉은 무광 흰색 한 덩어리이고 옆면 작은 구멍 · 윗띠 음각 「HUROM」 · 윗면 날개 고리와 버튼 하나만 보입니다. 불빛은 없습니다.',
  '구멍 난 겉판은 앞판 · 뒤판 두 쪽이고, 이음선은 좌우 옆에 숨었습니다. 안쪽 자석끼리 붙어 있어 손으로 당기면 떨어지고 대면 제자리로 붙습니다(샤워기로 헹굼). 타워 몸체를 들어 올리면 아래가 열리고, 물그릇 · 린넨 틀 · 붓는 관은 식기세척기, 린넨은 세탁기에 넣습니다. 움직이는 부품은 팬 하나입니다.',
  '물길: 윗면 뚜껑으로 부은 물 → 가운데 붓는 관 → 물그릇 → 바닥 홈까지 내려온 린넨 아랫단 → 모세관으로 22cm까지 스스로 올라갑니다. 밸브 · 펌프가 없어 막힐 곳이 없습니다.',
  '바람길: 옆면 작은 구멍으로 들어온 바람이 젖은 린넨을 뚫고 안으로 지나가며 물을 머금고, 팬이 굴뚝으로 올려 윗면 날개 고리로 넓게 내보냅니다. 하얀 김이 없는 기화식입니다.',
];
function setMode(m) { mode = m; btns.forEach((b, i) => b.classList.toggle('on', i === m)); cap.textContent = caps[m]; }
btns.forEach((b, i) => b.addEventListener('click', () => setMode(i)));
setMode(0);

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
camera.position.set(12, 8, 18); controls.target.set(0, 3.0, 0);
const v = new THREE.Vector3();
let last = performance.now();
const ease = (m, to, dt) => { m.opacity += (to - m.opacity) * Math.min(1, dt * 5); };
function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  resize();
  const kt = mode === 1 ? 1 : 0; k += (kt - k) * Math.min(1, dt * 4);
  parts.forEach(p => { p.g.position.y = p.y0 + p.dy * k; p.g.position.x = p.dx * k; p.g.position.z = p.dz * k; });
  controls.target.y = 3.0 + 1.2 * k;
  const see = mode >= 2;   // 물길 · 바람길: 겉을 비춰 안을 보임
  ease(M.shell, see ? 0.12 : 1, dt); ease(M.collar, see ? 0.25 : 1, dt); ease(M.tw, see ? 0.25 : 1, dt); ease(M.grille, see ? 0.25 : 1, dt); ease(M.mag, see ? 0.2 : 1, dt);
  ease(M.linen, see ? 0.45 : 0.94, dt); M.wet.opacity = M.linen.opacity;
  ease(M.flow, mode === 2 ? 0.9 : 0, dt);
  flowDots.forEach(s => {
    s.userData.t = (s.userData.t + dt * 0.14) % 1; const t = s.userData.t, a = s.userData.a;
    if (t < 0.35) { const u = t / 0.35; s.position.set(0, 6.0 - u * 5.85, 0); }                                                            // 뚜껑 → 관 → 물그릇
    else if (t < 0.5) { const u = (t - 0.35) / 0.15; const r = 0.1 + u * 0.95; s.position.set(Math.sin(a) * r, 0.15, Math.cos(a) * r); }   // 바닥 홈으로
    else { const u = (t - 0.5) / 0.5; s.position.set(Math.sin(a) * 1.05, 0.15 + u * 2.05, Math.cos(a) * 1.05); }                           // 린넨 따라 위로
  });
  ease(M.air, mode === 3 ? 0.85 : 0, dt);
  airArrows.forEach(ar => {
    ar.userData.t = (ar.userData.t + dt * 0.3) % 1; const t = ar.userData.t, a = ar.userData.a, h = ar.userData.h;
    if (t < 0.3) { const u = t / 0.3; const r = 2.3 - u * 1.9; ar.position.set(Math.sin(a) * r, h, Math.cos(a) * r); ar.lookAt(0, h, 0); ar.rotateX(Math.PI / 2); }
    else if (t < 0.8) { const u = (t - 0.3) / 0.5; ar.position.set(Math.sin(a) * 0.28, h + u * (5.9 - h), Math.cos(a) * 0.28); ar.rotation.set(0, 0, 0); }
    else { const u = (t - 0.8) / 0.2; const r = 0.5 + u * 1.2, y = 6.0 + u * 0.8; ar.position.set(Math.sin(a) * r, y, Math.cos(a) * r); ar.lookAt(Math.sin(a) * (r + 1), y + 0.7, Math.cos(a) * (r + 1)); ar.rotateX(Math.PI / 2); }
  });
  controls.update();
  renderer.render(scene, camera);
  const w = canvas.clientWidth, hh = canvas.clientHeight;
  parts.forEach((p, i) => {
    const left = p.dx < 0;
    v.set(p.g.position.x + (left ? -1.3 : 1.35), p.g.position.y + p.ly, p.g.position.z).project(camera);
    p.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w + (left ? -14 : 14)}px, ${(-v.y * 0.5 + 0.5) * hh - 12}px)` + (left ? ' translateX(-100%)' : '');
    p.el.style.opacity = k > 0.6 ? 1 : 0;
  });
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
