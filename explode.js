import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 휴롬 온유 · 구조 3D — 찬 바람 없는 기화식 타워 Ø25×72cm. 단위 1 = 10cm
// 칸(아래→위): 받침 0~6(마른 칸: 220V 입력 · 12V 전원부 · 펌프 · UV-C · 넘어짐 스위치) · 물그릇 서랍 6~24(5.5L, 뒤 기둥 5cm 자리 뺌, 앞으로 당겨 뺌 · 위가 열린 그릇)
//   · 막힌 판 24~26 · 흡입 띠 26~36(둘레 슬릿 + 안쪽 PTC 히터 고리 300W · 마른 칸) · 린넨 칸 36~62(겉은 막힘) · 머리 62~72(팬 · 기판 · 윗면 검정 그릴)
// 바람: 흡입 슬릿 → 히터 → 겉벽과 린넨 사이 → 린넨을 밖에서 안으로 → 굴뚝 → 팬 → 윗면 그릴로 위로
// 물: 서랍을 앞으로 당겨 주전자로 붓거나 싱크대에서 채움(몸통에 붓는 구멍 · 관 없음) / 서랍 뒤 연결구 → 받침 펌프(UV-C) → 뒤 기둥 관 → 린넨 위 물 고리 → 린넨 → 물받이 깔때기 가운데 → 열린 서랍에 바로 떨어짐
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
const DECK = 0.6, TANK = 2.4, PLATE = 2.6, LIN0 = 3.6, HB = 6.2, TOP = 7.2;
const COL = [0, -1.12];               // 뒤 기둥(관 2개 + 12V 선, 칸막이로 나눔)
const PUMP = [0.25, -1.0];            // 펌프는 뒤 기둥 아래(서랍 옆 막힌 벽 안, 마른 칸)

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

// ③ 몸통(고정): 받침 마른 칸 · 막힌 판 · 흡입 띠 + PTC 히터 고리 · 린넨 칸 겉벽 · 뒤 기둥(서랍 뒤 마른 칸)
part('③ 몸통 · 받침 · 히터', '행주로 닦기', 0, 0, 0, 3.0, g => {
  const deck = cyl(R, R, DECK, M.tw, 96); deck.position.y = DECK / 2; g.add(deck);
  const ring = cyl(R + 0.01, R + 0.01, 0.08, M.black, 96, true); ring.position.y = 0.04; g.add(ring);   // 검정 받침 테
  const pump = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.2), M.pump); pump.position.set(PUMP[0], DECK + 0.25, PUMP[1]); g.add(pump);
  const uv = cyl(0.035, 0.035, 0.3, M.uv, 16); uv.rotation.z = Math.PI / 2; uv.position.set(0.2, TANK - 0.06, 0.2);   // UV-C(선택): 막힌 판 아래에서 서랍 물 쪽으로 g.add(uv);
  const psu = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.3), M.dark); psu.position.set(-0.45, 0.3, -0.6); g.add(psu);   // 220V 입력 · 12V 전원부 · 넘어짐 스위치
  const back = new THREE.Mesh(new THREE.CylinderGeometry(R, R, TANK - DECK, 64, 1, true, Math.PI / 2, Math.PI), M.tw); back.position.y = (TANK + DECK) / 2; g.add(back);   // 서랍 칸 뒤쪽 벽
  const plate = cyl(R, R, PLATE - TANK, M.tw, 96); plate.position.y = (PLATE + TANK) / 2; g.add(plate);   // 막힌 판(물 ↔ 히터 칸)
  const band = cyl(R, R, LIN0 - PLATE, M.slit, 128, true); band.position.y = (LIN0 + PLATE) / 2; g.add(band);   // 흡입 띠 10cm
  const guard = cyl(R - 0.06, R - 0.06, LIN0 - PLATE - 0.1, M.mesh, 48, true); guard.position.y = (LIN0 + PLATE) / 2; g.add(guard);   // 안쪽 먼지망 · 손가락 막이
  [3.0, 3.25].forEach(y => { const ptc = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.06, 10, 96), M.ptc); ptc.rotation.x = Math.PI / 2; ptc.position.y = y; g.add(ptc); });   // PTC 히터 고리 300W
  const wall = cyl(R, R, HB - LIN0, M.tw, 96, true); wall.position.y = (HB + LIN0) / 2; g.add(wall);   // 린넨 칸 겉벽(막힘)
  const logo = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.005, R + 0.005, 0.25, 96, 1, true, -0.4, 0.8), M.logo); logo.position.y = LIN0 + 0.4; g.add(logo);
  const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, TANK - DECK, 0.5), M.pp); col.position.set(COL[0], (TANK + DECK) / 2, -0.98); g.add(col);   // 뒤 기둥 아래(서랍 옆 5cm, 펌프)
  const duct = new THREE.Mesh(new THREE.BoxGeometry(0.34, HB - TANK, 0.13), M.pp); duct.position.set(COL[0], (HB + TANK) / 2, -1.16); g.add(duct);   // 위로는 겉벽 안쪽 1.3cm 통로(관 · 12V 선) — 린넨 · 바람 고리를 막지 않음
  const tubeA = cyl(0.03, 0.03, HB - 0.2 - DECK, M.pipe, 12); tubeA.position.set(COL[0] - 0.09, (HB - 0.2 + DECK) / 2, COL[1]); g.add(tubeA);   // 펌프 → 물 고리
  const drain = cyl(0.06, 0.06, LIN0 - TANK - 0.1, M.pipe, 16); drain.position.set(0, (LIN0 + TANK) / 2 - 0.05, 0); g.add(drain);   // 깔때기 가운데 물이 막힌 판을 지나 열린 서랍에 바로 떨어지는 짧은 구멍
  const jack = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.1), M.dark); jack.position.set(0, DECK + 0.1, -1.02); g.add(jack);   // 서랍 뒤 연결구 받이(펌프 쪽)
  const pin = cyl(0.05, 0.05, 0.05, M.dark, 12); pin.position.set(-0.12, HB + 0.02, COL[1]); g.add(pin);   // 머리와 잇는 12V 접점
});
// 서랍 뒤쪽은 뒤 기둥(깊이 5cm) 자리만큼 잘림 → 5.5L
const drawerClip = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.72);
M.bowl.clippingPlanes = [drawerClip]; M.water.clippingPlanes = [drawerClip];
// ④ 물그릇 서랍 5.5L — 앞으로 당겨 빼고, 위가 열려 있어 주전자로 붓는다
part('④ 물그릇 서랍 5.5L', '식기세척기', DECK, 0, 0, 1.0, g => {
  const wall = cyl(1.12, 1.08, 1.8, M.bowl, 96, true); wall.position.y = 0.9; g.add(wall);
  const floor = cyl(1.08, 1.08, 0.04, M.bowl, 96); floor.position.y = 0.02; g.add(floor);
  const water = cyl(1.1, 1.07, 1.45, M.water, 96); water.position.y = 0.76; g.add(water);
  const front = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 1.8, 64, 1, true, -Math.PI / 2, Math.PI), M.tw); front.position.y = 0.9; g.add(front);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.3, 0.04), M.black); ch.position.set(0, 0.85, R + 0.005); g.add(ch);   // 앞면 검정 홈
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.04), M.win); win.position.set(0, 0.85, R + 0.02); g.add(win);   // 물 높이 창
  const seam = new THREE.Mesh(new THREE.TorusGeometry(R + 0.003, 0.008, 6, 128), M.black); seam.rotation.x = Math.PI / 2; seam.position.y = 1.8; g.add(seam);   // 서랍 윗선(이음선)
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.05), M.black); grip.position.set(0, 0.12, R); g.add(grip);   // 앞 홈 아래 손가락 홈
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.035, 8, 96), M.bowl); lip.rotation.x = Math.PI / 2; lip.position.y = 1.76; g.add(lip);   // 안쪽 턱(옮길 때 안 넘침)
  const valve = cyl(0.07, 0.07, 0.12, M.dark, 20); valve.rotation.x = Math.PI / 2; valve.position.set(0, 0.1, -1.1); g.add(valve);   // 뒤 연결구(빼면 저절로 닫힘)
  const fl = cyl(0.07, 0.07, 0.15, M.tw, 24); fl.position.set(0, 1.45, 1.0); g.add(fl);   // 뜨개
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.8), M.bowl.clone()); backWall.material.clippingPlanes = []; backWall.material.side = THREE.DoubleSide; backWall.position.set(0, 0.9, -0.72); g.add(backWall);   // 잘린 뒤 벽
});
const drawerPart = parts[parts.length - 1]; drawerPart.dz = 2.6;
// ② 린넨 원통 26cm + 맨 위 물 고리
part('② 린넨 26cm(벗겨 세탁기) · 물 고리', '세탁기', LIN0, 1.4, 3.0, 1.3, g => {
  const lin = pleated(0.95, HB - LIN0 - 0.1, 0.1, 56, M.linen); lin.position.y = (HB - LIN0 - 0.1) / 2; g.add(lin);
  const drip = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.05, 8, 96), M.pipe); drip.rotation.x = Math.PI / 2; drip.position.y = HB - LIN0 - 0.08; g.add(drip);
});
// ② 굴뚝 + 물받이 깔때기
part('② 린넨 카트리지 뼈대(굴뚝 · 물받이)', '식기세척기', LIN0, 1.2, -3.0, 1.3, g => {
  const chim = cyl(0.42, 0.42, HB - LIN0, M.pp, 64, true); chim.position.y = (HB - LIN0) / 2; g.add(chim);
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.5, 0.18, 96, 1, true), M.pp); tray.position.y = -0.05; g.add(tray);
  const lid = new THREE.Mesh(new THREE.RingGeometry(0.42, 1.0, 96), M.pp); lid.rotation.x = -Math.PI / 2; lid.position.y = HB - LIN0 - 0.01; g.add(lid);   // 린넨 위 덮개(바람이 린넨을 피해 가지 않게)
});
// ① 머리: 스모크 막힌 세로 골 · 팬 · 기판 · 윗면 검정 그릴
part('① 머리 · 팬 · 윗면 그릴', '행주로 닦기', HB, 2.0, 0, 0.6, g => {
  const band = cyl(R, R, 1.0, M.smoke, 128, true); band.position.y = 0.5; g.add(band);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.015, 0.16), M.dark); b.rotation.y = i * Math.PI * 2 / 9; b.position.y = 0.45; b.translateX(0.45); g.add(b); }
  const motor = cyl(0.2, 0.2, 0.2, M.dark, 32); motor.position.y = 0.45; g.add(motor);
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.3), M.pump); pcb.position.set(-0.85, 0.5, -0.35); pcb.rotation.z = Math.PI / 2; g.add(pcb);
  const top = new THREE.Mesh(new THREE.CircleGeometry(R - 0.08, 96), M.grille); top.rotation.x = -Math.PI / 2; top.position.y = 1.0; g.add(top);
  const rimT = new THREE.Mesh(new THREE.RingGeometry(R - 0.08, R, 96), M.tw); rimT.rotation.x = -Math.PI / 2; rimT.position.y = 1.0; g.add(rimT);
  const btn = cyl(0.06, 0.06, 0.02, M.tw, 32); btn.position.set(0, 1.01, R - 0.04); g.add(btn);
});

// 물길 점(하늘색): 펌프 순환
const P = (x, y, z) => new THREE.Vector3(x, y, z);
const pathPump = [P(0, 0.75, -0.6), P(0, 0.4, -1.02), P(PUMP[0], 0.45, PUMP[1]), P(COL[0] - 0.09, 0.45, -1.12), P(COL[0] - 0.09, HB - 0.15, -1.12), P(0, HB - 0.15, -0.92)];
function along(pts, u) { const n = pts.length - 1, f = Math.max(0, Math.min(u * n, n - 1e-6)), i = Math.floor(f); return pts[i].clone().lerp(pts[i + 1], f - i); }
const flowDots = [];
for (let i = 0; i < 100; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), M.flow); s.userData.t = Math.random(); s.userData.k = i % 3; s.userData.a = Math.random() * Math.PI * 2; scene.add(s); flowDots.push(s); }
// 바람(파랑) · 열(빨강) 화살표
const arrowGeo = new THREE.ConeGeometry(0.08, 0.24, 12);
const airArrows = [];
for (let i = 0; i < 64; i++) { const a = new THREE.Mesh(arrowGeo, M.air); a.userData.t = Math.random(); a.userData.a = (i % 16) / 16 * Math.PI * 2; a.userData.h = 2.75 + (i % 4) * 0.22; a.userData.h2 = 4.0 + (i % 5) * 0.45; scene.add(a); airArrows.push(a); }
const hotArrows = [];
for (let i = 0; i < 24; i++) { const a = new THREE.Mesh(arrowGeo, M.hot); a.userData.t = Math.random(); a.userData.a = i / 24 * Math.PI * 2; scene.add(a); hotArrows.push(a); }

parts.forEach(p => {
  const el = document.createElement('div'); el.className = 'xv-label';
  el.innerHTML = `<b>${p.name}</b><span class="w ${p.wash === '세탁기' ? 'w2' : p.wash.startsWith('식기세척기') ? 'w1' : 'w0'}">${p.wash}</span>`;
  labelLayer.appendChild(el); p.el = el;
});

let mode = 0, k = 0;
const caps = [
  '조립된 모습. Ø25 × 72cm. 아래부터 받침 6cm(전원부 · 펌프) · 물그릇 서랍 18cm(앞면 검정 홈 속 물 높이 창) · 흡입 띠 10cm(둘레 세로 슬릿, 안쪽에 히터 고리) · 린넨 칸 26cm(겉은 막힌 웜화이트) · 머리 10cm(스모크 세로 골 · 팬). 맨 위 전체가 검정 배출 그릴입니다. 물그릇 서랍을 앞으로 당겨 주전자로 채웁니다. 몸통 옆 · 위 · 뒤에는 물 넣는 구멍이 없습니다.',
  '청소: ④ 물그릇 서랍을 앞으로 빼서 식기세척기(물을 버리고 통째로). ① 머리를 들어 올리면(12V 접점만 빠짐) ② 린넨을 위로 뽑아 세탁기, 굴뚝 · 물받이 깔때기는 식기세척기. 서랍 이음새는 뒤 연결구 하나라 빼면 저절로 닫히고, 남은 물은 깔때기 가운데서 열린 서랍에 떨어지기만 합니다. 히터 · 전원부가 있는 ③ 몸통은 떼지 않고 행주로 닦습니다.',
  '물길(하늘색): 서랍 바닥 뒤 밸브 → 뒤 기둥 펌프 → 뒤 기둥 관 → 린넨 맨 위 물 고리 → 린넨을 적시며 아래로 → 물받이 깔때기 가운데 → 열린 서랍에 바로 떨어짐(관 없음). 물은 막힌 판 위 히터 칸에 닿지 않습니다.',
  '바람길(파랑 · 빨강): 흡입 띠 슬릿으로 들어온 방 공기가 바로 안쪽 PTC 히터 고리를 지나 데워지고(빨강) → 겉벽과 린넨 사이로 올라가 → 린넨을 밖에서 안으로 뚫고 지나며 물을 머금고 → 굴뚝 → 머리 팬 → 윗면 그릴로 곧게 위로 나갑니다. 머리 스모크 골은 막혀 있어 린넨을 거치지 않은 바람이 새지 않습니다. 히터를 끄면 그대로 자연 증발 기화식입니다.',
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
  drawerClip.constant = 0.72 - drawerPart.g.position.z;
  controls.target.y = 3.6 + 1.0 * k;
  const see = mode >= 2;
  [M.tw, M.slit, M.logo, M.pp, M.bowl].forEach(m => ease(m, see ? 0.15 : 1, dt));
  ease(M.smoke, see ? 0.2 : 0.92, dt); ease(M.grille, see ? 0.3 : 1, dt); ease(M.black, see ? 0.3 : 1, dt); ease(M.mesh, see ? 0.2 : 0.55, dt);
  ease(M.linen, see ? 0.45 : 0.94, dt);
  ease(M.flow, mode === 2 ? 0.95 : 0, dt);
  flowDots.forEach(s => {
    s.userData.t = (s.userData.t + dt * 0.14) % 1; const t = s.userData.t, a = s.userData.a;
    if (t < 0.5) s.position.copy(along(pathPump, t / 0.5));
    else if (t < 0.85) { const u = (t - 0.5) / 0.35; s.position.set(Math.sin(a) * 0.93, HB - 0.2 - u * (HB - LIN0 - 0.2), Math.cos(a) * 0.93); }   // 린넨 따라 아래로
    else { const u = (t - 0.85) / 0.15; s.position.set(0, LIN0 - u * (LIN0 - TANK + 0.3), 0); }   // 깔때기 가운데 → 열린 서랍
  });
  ease(M.air, mode === 3 ? 0.85 : 0, dt); ease(M.hot, mode === 3 ? 0.9 : 0, dt);
  airArrows.forEach(ar => {
    ar.userData.t = (ar.userData.t + dt * 0.25) % 1; const t = ar.userData.t, a = ar.userData.a, h = ar.userData.h, h2 = ar.userData.h2;
    const look = (x, y, z) => { ar.lookAt(x, y, z); ar.rotateX(Math.PI / 2); };
    if (t < 0.2) { const u = t / 0.2; const r = 2.2 - u * 1.1; ar.position.set(Math.sin(a) * r, h, Math.cos(a) * r); look(0, h, 0); }                     // 흡입 슬릿으로
    else if (t < 0.4) { const u = (t - 0.2) / 0.2; const y = h + u * (h2 - h); ar.position.set(Math.sin(a) * 1.1, y, Math.cos(a) * 1.1); look(Math.sin(a) * 1.1, y + 1, Math.cos(a) * 1.1); }   // 겉벽과 린넨 사이로 위로
    else if (t < 0.55) { const u = (t - 0.4) / 0.15; const r = 1.1 - u * 0.8; ar.position.set(Math.sin(a) * r, h2, Math.cos(a) * r); look(0, h2, 0); }   // 린넨을 밖에서 안으로
    else if (t < 0.85) { const u = (t - 0.55) / 0.3; const y = h2 + u * (TOP - h2); ar.position.set(Math.sin(a) * 0.25, y, Math.cos(a) * 0.25); look(Math.sin(a) * 0.25, y + 1, Math.cos(a) * 0.25); }   // 굴뚝 → 팬
    else { const u = (t - 0.85) / 0.15; const r = 0.25 + u * 0.6, y = TOP + u * 1.2; ar.position.set(Math.sin(a) * r, y, Math.cos(a) * r); look(Math.sin(a) * r, y + 1, Math.cos(a) * r); }   // 윗면 그릴로 위로
  });
  hotArrows.forEach(ar => {   // 히터 고리에서 데워진 바람(빨강)
    ar.userData.t = (ar.userData.t + dt * 0.35) % 1; const t = ar.userData.t, a = ar.userData.a; const y = 2.9 + t * 1.0;
    ar.position.set(Math.sin(a) * 1.04, y, Math.cos(a) * 1.04); ar.lookAt(Math.sin(a) * 1.04, y + 1, Math.cos(a) * 1.04); ar.rotateX(Math.PI / 2);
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
