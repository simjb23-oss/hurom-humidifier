import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 휴롬 온유 · 구조 3D — 찬 바람 없는 기화식 타워 Ø25×72cm. 단위 1 = 10cm
// 칸(아래→위): 발 0~2 · 물그릇 서랍 2~24(6L, 앞으로 당겨 뺌 · 위가 열린 그릇 · 전기 없음) · 물받이 판 24~26(부품 없음) · 린넨 칸 26~58(겉은 막힘)
//   · 머리 모듈 58~72(흡입 띠 4 = 슬릿 + PTC 300W 고리 / 스모크 머리 10 = 팬 · 기판 · 220V 전원부 · 펌프 · UV-C / 윗면 검정 그릴)
// 바람: 머리 아래 흡입 슬릿 → 히터 → 겉벽과 린넨 사이로 내려감 → 린넨을 밖에서 안으로 → 굴뚝 → 팬 → 윗면 그릴로 위로
// 물: 서랍을 앞으로 당겨 채움 / 서랍 뒤 벽 빨대 길 → 물 위 이음구 → 뒤 통로 관 → 머리 펌프(UV-C) → 린넨 위 물 고리 → 린넨 → 물받이 가운데 구멍 → 열린 서랍
const canvas = document.getElementById('xv-canvas');
const labelLayer = document.getElementById('xv-labels');
const btns = [...document.querySelectorAll('.xv-btn')];
const cap = document.getElementById('xv-cap');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.localClippingEnabled = true;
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
controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 7; controls.maxDistance = 34;

const M = {
  tw: new THREE.MeshPhysicalMaterial({ color: 0xf4f1ea, roughness: 0.5, clearcoat: 0.2, transparent: true, side: THREE.DoubleSide }),
  pp: new THREE.MeshStandardMaterial({ color: 0xfbfbfa, roughness: 0.55, transparent: true, side: THREE.DoubleSide }),
  bowl: new THREE.MeshPhysicalMaterial({ color: 0xf7f6f3, roughness: 0.35, clearcoat: 0.4, transparent: true, side: THREE.DoubleSide }),
  black: new THREE.MeshStandardMaterial({ color: 0x1f2023, roughness: 0.6, transparent: true }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x7fbdf0, roughness: 0.2, transparent: true, opacity: 0.5, depthWrite: false }),
  linen: new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.95, transparent: true, opacity: 0.94, side: THREE.DoubleSide }),
  uv: new THREE.MeshStandardMaterial({ color: 0x8a5cff, emissive: 0x8a5cff, emissiveIntensity: 1.4, transparent: true }),
  dark: new THREE.MeshStandardMaterial({ color: 0x2e3034, roughness: 0.6, transparent: true }),
  ptc: new THREE.MeshStandardMaterial({ color: 0xd9822b, emissive: 0xff7a2a, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.4, transparent: true }),
  pump: new THREE.MeshStandardMaterial({ color: 0x3d78c8, roughness: 0.5, transparent: true }),
  pipe: new THREE.MeshStandardMaterial({ color: 0x6aa9e8, roughness: 0.4, transparent: true }),
  win: new THREE.MeshPhysicalMaterial({ color: 0x9fcdf2, roughness: 0.1, transparent: true, opacity: 0.8 }),
  mesh: new THREE.MeshStandardMaterial({ color: 0x9a968e, roughness: 0.7, transparent: true, opacity: 0.55, wireframe: true }),
  flow: new THREE.MeshBasicMaterial({ color: 0x5ab8f0, transparent: true, opacity: 0 }),
  air: new THREE.MeshBasicMaterial({ color: 0x2f6fe0, transparent: true, opacity: 0 }),
  hot: new THREE.MeshBasicMaterial({ color: 0xff5a2a, transparent: true, opacity: 0 }),
};
function tex(draw, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// 머리 = 스모크 세로 골(막힌 골 — 바람은 윗면 그릴로만)
M.smoke = new THREE.MeshPhysicalMaterial({ map: tex((x, w, h) => { x.fillStyle = '#3b3d41'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2b2e'; for (let i = 0; i < w; i += 12) x.fillRect(i, 0, 4, h); }, 2048, 128), roughness: 0.3, transparent: true, opacity: 0.92 });
// 흡입 띠 = 같은 웜화이트에 세로 슬릿(폭 3mm · 손가락이 안 들어감)
M.slit = new THREE.MeshStandardMaterial({ map: tex((x, w, h) => { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a4740'; for (let i = 0; i < w; i += 16) x.fillRect(i, 10, 6, h - 20); }, 2048, 128), roughness: 0.55, transparent: true, side: THREE.DoubleSide });
// 윗면 배출 그릴 = 검정 동심원 슬롯
M.grille = new THREE.MeshStandardMaterial({ map: tex((x, w, h) => { x.fillStyle = '#1f2023'; x.fillRect(0, 0, w, h); x.strokeStyle = '#05060a'; x.lineWidth = 7; for (let r = 40; r < 250; r += 18) { x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); } }, 512, 512), roughness: 0.6, transparent: true });
// 몸통 글자
M.logo = new THREE.MeshStandardMaterial({ map: tex((x, w, h) => { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#9a968e'; x.font = '600 60px Pretendard, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Hurom', w / 2, h / 2); }, 512, 96), roughness: 0.5, transparent: true, side: THREE.DoubleSide });

const R = 1.25;                       // 바깥 반지름 12.5cm
const FEET = 0.2, TANK = 2.4, LIN0 = 2.6, HB = 5.8, BAND = 0.4, TOP = 7.2;   // 발 0~2 · 서랍 2~24 · 물받이 판 24~26 · 린넨 26~58 · 머리 58~72(흡입 띠 4 + 스모크 10)
const LIN1 = HB;                      // 린넨 카트리지 위 끝 = 머리 아래
const DUCT = [0, -1.18];              // 몸통 뒤 통로(겉벽 안쪽 1cm): 빨아올리는 관만
const PUMP = [0.3, -0.75];            // 펌프는 머리 막힌 칸 안

const parts = [];
function part(name, wash, y0, dy, dx, ly, build) {
  const g = new THREE.Group(); build(g); g.position.y = y0; scene.add(g);
  const p = { name, wash, g, y0, dy, dx, dz: 0, ly }; parts.push(p); return p;
}
const cyl = (r1, r2, h, mat, seg = 64, open = false) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg, 1, open), mat);
function pleated(r, h, depth, n, mat) {
  const geo = new THREE.CylinderGeometry(r, r, h, n * 8, 1, true); const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), a = Math.atan2(x, z); const tri = Math.abs(((a / (Math.PI * 2)) * n % 1 + 1) % 1 - 0.5) * 2; const rr = r - depth * tri; pos.setX(i, Math.sin(a) * rr); pos.setZ(i, Math.cos(a) * rr); }
  geo.computeVertexNormals(); return new THREE.Mesh(geo, mat);
}

// ③ 몸통(고정): 발 · 서랍 칸 뒤 벽 · 물받이 판(부품 없음) · 린넨 칸 겉벽 · 뒤 통로 관 — 전기 부품 없음
part('③ 몸통 · 발 · 물받이 판', '행주로 닦기', 0, 0, 0, 3.0, g => {
  [0.4, 2.0, 3.6, 5.2].forEach(a => { const f = cyl(0.14, 0.16, FEET, M.black, 24); f.position.set(Math.sin(a) * 1.05, FEET / 2, Math.cos(a) * 1.05); g.add(f); });   // 발 2cm 네 개
  const floor = cyl(R, R, 0.04, M.tw, 96); floor.position.y = FEET; g.add(floor);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(R, R, TANK - FEET, 64, 1, true, Math.PI / 2, Math.PI), M.tw); back.position.y = (TANK + FEET) / 2; g.add(back);   // 서랍 칸 뒤쪽 벽
  const plate = cyl(R, R, LIN0 - TANK, M.tw, 96); plate.position.y = (LIN0 + TANK) / 2; g.add(plate);   // 물받이 판(가운데 구멍만)
  const wall = cyl(R, R, HB - LIN0, M.tw, 96, true); wall.position.y = (HB + LIN0) / 2; g.add(wall);   // 린넨 칸 겉벽(막힘)
  const logo = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.005, R + 0.005, 0.25, 96, 1, true, -0.4, 0.8), M.logo); logo.position.y = LIN0 + 0.4; g.add(logo);
  const duct = new THREE.Mesh(new THREE.BoxGeometry(0.3, HB - TANK + 0.1, 0.1), M.pp); duct.position.set(DUCT[0], (HB + TANK) / 2, DUCT[1]); g.add(duct);   // 뒤 통로(관만)
  const tube = cyl(0.03, 0.03, HB - TANK + 0.1, M.pipe, 12); tube.position.set(DUCT[0], (HB + TANK) / 2, DUCT[1]); g.add(tube);   // 서랍 → 머리 펌프로 빨아올리는 관
  const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.14), M.dark); nozzle.position.set(0, TANK - 0.1, -1.1); g.add(nozzle);   // 서랍 이음구 받이(물 위 · 고무링)
  const hole = cyl(0.06, 0.06, LIN0 - TANK + 0.02, M.pipe, 16); hole.position.set(0, (LIN0 + TANK) / 2, 0); g.add(hole);   // 물받이 가운데 구멍
});
// ④ 물그릇 서랍 6L — 발 위 22cm 칸 전체, 앞으로 당겨 빼고 위가 열려 있어 주전자로 붓는다. 전선 · 센서 · 밸브 없음
const SH = TANK - FEET;
part('④ 물그릇 서랍 6L', '식기세척기', FEET, 0, 0, 1.1, g => {
  const wall = cyl(1.12, 1.08, SH, M.bowl, 96, true); wall.position.y = SH / 2; g.add(wall);
  const floor = cyl(1.08, 1.08, 0.04, M.bowl, 96); floor.position.y = 0.02; g.add(floor);
  const water = cyl(1.1, 1.07, 1.75, M.water, 96); water.position.y = 0.9; g.add(water);
  const front = new THREE.Mesh(new THREE.CylinderGeometry(R, R, SH, 64, 1, true, -Math.PI / 2, Math.PI), M.tw); front.position.y = SH / 2; g.add(front);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 0.04), M.black); ch.position.set(0, 1.0, R + 0.005); g.add(ch);   // 앞면 검정 홈
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.4, 0.04), M.win); win.position.set(0, 1.0, R + 0.02); g.add(win);   // 물 높이 창
  const seam = new THREE.Mesh(new THREE.TorusGeometry(R + 0.003, 0.008, 6, 128), M.black); seam.rotation.x = Math.PI / 2; seam.position.y = SH; g.add(seam);   // 서랍 윗선(이음선)
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.05), M.black); grip.position.set(0, 0.12, R); g.add(grip);   // 앞 홈 아래 손가락 홈
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.035, 8, 96), M.bowl); lip.rotation.x = Math.PI / 2; lip.position.y = SH - 0.04; g.add(lip);   // 안쪽 턱
  const straw = new THREE.Mesh(new THREE.BoxGeometry(0.12, SH - 0.1, 0.08), M.bowl); straw.position.set(0, SH / 2, -1.0); g.add(straw);   // 뒤 벽 빨대 길(바닥에서 위까지)
  const port = cyl(0.05, 0.05, 0.1, M.dark, 16); port.rotation.x = Math.PI / 2; port.position.set(0, SH - 0.1, -1.06); g.add(port);   // 이음구: MAX 물높이보다 위 → 빼도 안 샘
  const fl = cyl(0.07, 0.07, 0.15, M.tw, 24); fl.position.set(0, 1.75, 1.0); g.add(fl);   // 뜨개(물 높이 창)
});
const drawerPart = parts[parts.length - 1]; drawerPart.dz = 2.6;
// ② 린넨 원통 32cm + 맨 위 물 고리
part('② 린넨 32cm(벗겨 세탁기) · 물 고리', '세탁기', LIN0, 1.4, 3.0, 1.6, g => {
  const lin = pleated(0.95, LIN1 - LIN0 - 0.1, 0.1, 56, M.linen); lin.position.y = (LIN1 - LIN0 - 0.1) / 2; g.add(lin);
  const drip = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.05, 8, 96), M.pipe); drip.rotation.x = Math.PI / 2; drip.position.y = LIN1 - LIN0 - 0.12; g.add(drip);
});
// ② 굴뚝(바닥 막힘) + 물받이 깔때기 + 위 덮개
part('② 린넨 카트리지 뼈대(굴뚝 · 물받이)', '식기세척기', LIN0, 1.2, -3.0, 1.6, g => {
  const chim = cyl(0.42, 0.42, LIN1 - LIN0, M.pp, 64, true); chim.position.y = (LIN1 - LIN0) / 2; g.add(chim);
  const cap0 = cyl(0.42, 0.42, 0.03, M.pp, 64); cap0.position.y = 0.15; g.add(cap0);   // 굴뚝 바닥 막힘
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.5, 0.18, 96, 1, true), M.pp); tray.position.y = 0.05; g.add(tray);
  const lid = new THREE.Mesh(new THREE.RingGeometry(0.42, 1.0, 96), M.pp); lid.rotation.x = -Math.PI / 2; lid.position.y = LIN1 - LIN0 - 0.01; g.add(lid);   // 린넨 위 덮개(데운 바람이 겉벽 틈으로 내려가게)
});
// ① 머리 모듈 58~72: 흡입 띠 4cm(슬릿 · 먼지망 · PTC 고리) + 스모크 머리 10cm(팬 · 막힌 칸: 기판 · 220V 전원부 · 펌프 · UV-C) + 윗면 그릴
part('① 머리 모듈 · 흡입 띠 · 히터 · 전기 · 펌프', '행주로 닦기', HB, 2.0, 0, 0.9, g => {
  const band = cyl(R, R, BAND, M.slit, 128, true); band.position.y = BAND / 2; g.add(band);   // 흡입 띠 4cm
  const guard = cyl(R - 0.06, R - 0.06, BAND - 0.06, M.mesh, 48, true); guard.position.y = BAND / 2; g.add(guard);   // 먼지망
  [0.13, 0.27].forEach(y => { const geo = new THREE.TorusGeometry(1.06, 0.05, 10, 96, Math.PI * 2 - 0.5); geo.rotateZ(-Math.PI / 2 + 0.25); const ptc = new THREE.Mesh(geo, M.ptc); ptc.rotation.x = Math.PI / 2; ptc.position.y = y; g.add(ptc); });   // PTC 300W C자 고리(뒤 트임: 관 · 선 통로)
  const div = new THREE.Mesh(new THREE.RingGeometry(0.42, R, 96), M.tw); div.rotation.x = -Math.PI / 2; div.position.y = BAND; g.add(div);   // 흡입 칸 ↔ 팬 칸 나누는 판
  const neck = cyl(0.42, 0.42, BAND, M.pp, 48, true); neck.position.y = BAND / 2; g.add(neck);   // 굴뚝 → 팬 목
  const head = cyl(R, R, TOP - HB - BAND, M.smoke, 128, true); head.position.y = (TOP - HB + BAND) / 2; g.add(head);
  const H0 = BAND;
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.015, 0.16), M.dark); b.rotation.y = i * Math.PI * 2 / 9; b.position.y = H0 + 0.45; b.translateX(0.45); g.add(b); }
  const motor = cyl(0.2, 0.2, 0.2, M.dark, 32); motor.position.y = H0 + 0.45; g.add(motor);
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.3), M.pump); pcb.position.set(-0.85, H0 + 0.5, -0.35); pcb.rotation.z = Math.PI / 2; g.add(pcb);   // 기판 · Wi-Fi
  const psu = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 0.3), M.dark); psu.position.set(-0.7, H0 + 0.3, 0.45); g.add(psu);   // 220V 입력 · 전원부 · 히터 제어
  const pump = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.2), M.pump); pump.position.set(PUMP[0], H0 + 0.3, PUMP[1]); g.add(pump);   // 자흡 다이어프램 펌프
  const uv = cyl(0.035, 0.035, 0.3, M.uv, 16); uv.rotation.z = Math.PI / 2; uv.position.set(0.7, H0 + 0.3, -0.55); g.add(uv);   // UV-C(선택) 물길
  const top = new THREE.Mesh(new THREE.CircleGeometry(R - 0.08, 96), M.grille); top.rotation.x = -Math.PI / 2; top.position.y = TOP - HB; g.add(top);
  const rimT = new THREE.Mesh(new THREE.RingGeometry(R - 0.08, R, 96), M.tw); rimT.rotation.x = -Math.PI / 2; rimT.position.y = TOP - HB; g.add(rimT);
  const btn = cyl(0.06, 0.06, 0.02, M.tw, 32); btn.position.set(0, TOP - HB + 0.01, R - 0.04); g.add(btn);
});

// 물길 점(하늘색): 서랍 바닥 → 뒤 벽 빨대 길 → 물 위 이음구 → 뒤 통로 관 → 머리 펌프 → 물 고리
const P = (x, y, z) => new THREE.Vector3(x, y, z);
const pathPump = [P(0, FEET + 0.1, -1.0), P(0, TANK - 0.1, -1.0), P(0, TANK - 0.1, -1.18), P(0, HB, -1.18), P(PUMP[0], HB + BAND + 0.3, PUMP[1]), P(0, HB + 0.1, -0.92), P(0, LIN1 - 0.12, -0.92)];
function along(pts, u) { const n = pts.length - 1, f = Math.max(0, Math.min(u * n, n - 1e-6)), i = Math.floor(f); return pts[i].clone().lerp(pts[i + 1], f - i); }
const flowDots = [];
for (let i = 0; i < 100; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), M.flow); s.userData.t = Math.random(); s.userData.k = i % 3; s.userData.a = Math.random() * Math.PI * 2; scene.add(s); flowDots.push(s); }
// 바람(파랑) · 열(빨강) 화살표
const arrowGeo = new THREE.ConeGeometry(0.08, 0.24, 12);
const airArrows = [];
for (let i = 0; i < 64; i++) { const a = new THREE.Mesh(arrowGeo, M.air); a.userData.t = Math.random(); a.userData.a = (i % 16) / 16 * Math.PI * 2; a.userData.h = HB + 0.08 + (i % 4) * 0.08; a.userData.h2 = 2.9 + (i % 5) * 0.6; scene.add(a); airArrows.push(a); }
const hotArrows = [];
for (let i = 0; i < 24; i++) { const a = new THREE.Mesh(arrowGeo, M.hot); a.userData.t = Math.random(); a.userData.a = i / 24 * Math.PI * 2; scene.add(a); hotArrows.push(a); }

parts.forEach(p => {
  const el = document.createElement('div'); el.className = 'xv-label';
  el.innerHTML = `<b>${p.name}</b><span class="w ${p.wash === '세탁기' ? 'w2' : p.wash.startsWith('식기세척기') ? 'w1' : 'w0'}">${p.wash}</span>`;
  labelLayer.appendChild(el); p.el = el;
});

let mode = 0, k = 0;
const caps = [
  '조립된 모습. Ø25 × 72cm. 아래부터 발 2cm · 물그릇 서랍 22cm(앞면 검정 홈 속 물 높이 창) · 물받이 판 2cm · 린넨 칸 32cm(겉은 막힌 웜화이트) · 머리 모듈 14cm(아래 4cm 흡입 슬릿 띠 + 스모크 세로 골 10cm). 맨 위 전체가 검정 배출 그릴입니다. 전기 부품은 모두 머리에 있고, 아래에는 물그릇 서랍만 있습니다.',
  '청소: ④ 물그릇 서랍을 앞으로 빼서 식기세척기(물을 버리고 통째로). ① 머리를 뒤 경첩으로 젖혀 열면(열면 모두 꺼짐 · 히터 끈 뒤 1분 잠금 · 빨아올리는 관은 경첩 축 안이라 그대로, 물 고리 위 노즐만 들림) ② 린넨 카트리지를 걸리는 것 없이 위로 뽑아 린넨은 세탁기, 굴뚝 · 물받이 깔때기는 식기세척기. 서랍 이음구는 물높이보다 위라 빼도 새지 않습니다. 전기가 없는 ③ 몸통은 떼지 않고 행주로 닦습니다.',
  '물길(하늘색): 서랍 뒤 벽 빨대 길 → 물 위 이음구 → 몸통 뒤 통로 관 → 머리 펌프(자흡 다이어프램 · UV-C) → 린넨 맨 위 물 고리 → 린넨을 적시며 아래로 → 물받이 가운데 구멍 → 열린 서랍. 물 없음 · 서랍 빠짐은 펌프가 공기를 빨 때 전류로 알아챕니다.',
  '바람길(파랑 · 빨강): 머리 아래 흡입 띠 슬릿으로 들어온 방 공기가 바로 안쪽 PTC 히터 고리를 지나 데워지고(빨강) → 칸막이 판에 막혀 겉벽과 린넨 사이로 내려가 → 린넨을 밖에서 안으로 지나며 물을 머금고 → 굴뚝 → 머리 팬 → 윗면 그릴로 곧게 위로 나갑니다. 히터를 끄면 그대로 자연 증발 기화식입니다.',
];
function setMode(m) { mode = m; btns.forEach((b, i) => b.classList.toggle('on', i === m)); cap.textContent = caps[m]; }
btns.forEach((b, i) => b.addEventListener('click', () => setMode(i)));
setMode(0);

function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
camera.position.set(14, 9.5, 22.5); controls.target.set(0, 3.6, 0);
const v = new THREE.Vector3();
let last = performance.now();
const ease = (m, to, dt) => { m.opacity += (to - m.opacity) * Math.min(1, dt * 5); };
function tick(now) {
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05)); last = now;
  resize();
  const kt = mode === 1 ? 1 : 0; k += (kt - k) * Math.min(1, dt * 4);
  parts.forEach(p => { p.g.position.y = p.y0 + p.dy * k; p.g.position.x = p.dx * k; p.g.position.z = p.dz * k; });
  controls.target.y = 3.6 + 1.0 * k;
  const see = mode >= 2;
  [M.tw, M.slit, M.logo, M.pp, M.bowl].forEach(m => ease(m, see ? 0.15 : 1, dt));
  ease(M.smoke, see ? 0.2 : 0.92, dt); ease(M.grille, see ? 0.3 : 1, dt); ease(M.black, see ? 0.3 : 1, dt); ease(M.mesh, see ? 0.2 : 0.55, dt);
  ease(M.linen, see ? 0.45 : 0.94, dt);
  ease(M.flow, mode === 2 ? 0.95 : 0, dt);
  flowDots.forEach(s => {
    s.userData.t = (s.userData.t + dt * 0.14) % 1; const t = s.userData.t, a = s.userData.a;
    if (t < 0.5) s.position.copy(along(pathPump, t / 0.5));
    else if (t < 0.85) { const u = (t - 0.5) / 0.35; s.position.set(Math.sin(a) * 0.93, LIN1 - 0.2 - u * (LIN1 - LIN0 - 0.2), Math.cos(a) * 0.93); }   // 린넨 따라 아래로
    else { const u = (t - 0.85) / 0.15; s.position.set(0, LIN0 - u * (LIN0 - 1.9), 0); }   // 깔때기 가운데 → 열린 서랍
  });
  ease(M.air, mode === 3 ? 0.85 : 0, dt); ease(M.hot, mode === 3 ? 0.9 : 0, dt);
  airArrows.forEach(ar => {
    ar.userData.t = (ar.userData.t + dt * 0.25) % 1; const t = ar.userData.t, a = ar.userData.a, h = ar.userData.h, h2 = ar.userData.h2;
    const look = (x, y, z) => { ar.lookAt(x, y, z); ar.rotateX(Math.PI / 2); };
    if (t < 0.2) { const u = t / 0.2; const r = 2.2 - u * 1.1; ar.position.set(Math.sin(a) * r, h, Math.cos(a) * r); look(0, h, 0); }                     // 흡입 슬릿으로
    else if (t < 0.4) { const u = (t - 0.2) / 0.2; const y = h + u * (h2 - h); ar.position.set(Math.sin(a) * 1.1, y, Math.cos(a) * 1.1); look(Math.sin(a) * 1.1, y - 1, Math.cos(a) * 1.1); }   // 겉벽과 린넨 사이로 내려감
    else if (t < 0.55) { const u = (t - 0.4) / 0.15; const r = 1.1 - u * 0.8; ar.position.set(Math.sin(a) * r, h2, Math.cos(a) * r); look(0, h2, 0); }   // 린넨을 밖에서 안으로
    else if (t < 0.85) { const u = (t - 0.55) / 0.3; const y = h2 + u * (TOP - h2); ar.position.set(Math.sin(a) * 0.25, y, Math.cos(a) * 0.25); look(Math.sin(a) * 0.25, y + 1, Math.cos(a) * 0.25); }   // 굴뚝 → 팬
    else { const u = (t - 0.85) / 0.15; const r = 0.25 + u * 0.6, y = TOP + u * 1.2; ar.position.set(Math.sin(a) * r, y, Math.cos(a) * r); look(Math.sin(a) * r, y + 1, Math.cos(a) * r); }   // 윗면 그릴로 위로
  });
  hotArrows.forEach(ar => {   // 히터 고리에서 데워진 바람(빨강)
    ar.userData.t = (ar.userData.t + dt * 0.35) % 1; const t = ar.userData.t, a = ar.userData.a; const y = HB + 0.2 - t * 2.2;
    ar.position.set(Math.sin(a) * 1.1, y, Math.cos(a) * 1.1); ar.lookAt(Math.sin(a) * 1.1, y - 1, Math.cos(a) * 1.1); ar.rotateX(Math.PI / 2);
  });
  controls.update();
  renderer.render(scene, camera);
  const w = canvas.clientWidth, hh = canvas.clientHeight;
  parts.forEach(p => {
    const left = p.dx < 0;
    v.set(p.g.position.x + (left ? -1.3 : 1.35), p.g.position.y + p.ly, p.g.position.z).project(camera);
    p.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w + (left ? -14 : 14)}px, ${(-v.y * 0.5 + 0.5) * hh - 12}px)` + (left ? ' translateX(-100%)' : '');
    p.el.style.opacity = k > 0.6 ? 1 : 0;
  });
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
