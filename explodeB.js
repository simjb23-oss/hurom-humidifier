import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 휴롬 온유 B안 · 원판 3D — 심지 없는 기화식 + 따뜻한 바람, Ø25×64cm. 단위 1 = 10cm
// 칸(아래→위): 발 0~2 · 물그릇 서랍 2~24(6L, 앞으로 당겨 뺌 · 위가 열린 그릇 · 전기 없음) · 물받이 판 24~26(부품 없음) · 린넨 칸 26~58(겉은 막힘)
//   · 머리 모듈 58~72(흡입 띠 4 = 슬릿 + PTC 300W 고리 / 스모크 머리 10 = 팬 · 기판 · 220V 전원부 · 펌프 · UV-C / 윗면 검정 그릴)
// 바람: 머리 아래 흡입 슬릿 → 히터 → 겉벽과 린넨 사이로 내려감 → 린넨을 밖에서 안으로 → 굴뚝 → 팬 → 윗면 그릴로 위로
// 물: 서랍을 앞으로 당겨 채움 / 서랍 뒤 벽 빨대 길 → 물 위 이음구 → 뒤 통로 관 → 머리 펌프(UV-C) → 린넨 위 물 고리 → 린넨 → 물받이 가운데 구멍 → 열린 서랍
const canvas = document.getElementById('xvb-canvas');
const labelLayer = document.getElementById('xvb-labels');
const btns = [...document.querySelectorAll('.xvb-btn')];
const cap = document.getElementById('xvb-cap');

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
M.disc = new THREE.MeshPhysicalMaterial({ color: 0xf7f7f5, roughness: 0.3, clearcoat: 0.5, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
M.gear = new THREE.MeshStandardMaterial({ color: 0x5a5d63, roughness: 0.5, metalness: 0.3, transparent: true });
M.logo = new THREE.MeshStandardMaterial({ map: tex((x, w, h) => { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#9a968e'; x.font = '600 60px Pretendard, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Hurom', w / 2, h / 2); }, 512, 96), roughness: 0.5, transparent: true, side: THREE.DoubleSide });


const R = 1.25;
// 칸(아래→위): 발 0~2 · 물그릇 서랍 2~24(6L) · 막힌 판 24~26 · 원판 칸 26~48(겉벽 = 흡입 슬릿, 부품 없음)
//   · 머리 48~64: 물방울 거름망 48~50 · PTC 300W 50~53 · 감속 기어함 53~55 · 모터 하나 + 팬 55~60 · 기판 · 전원부 · 펌프 · 윗면 그릴 64
// 바람: 원판 칸 슬릿 → 원판 사이를 밖에서 안으로(물기를 머금음) → 가운데 기둥 → 거름망 → 히터(데움) → 팬 → 윗면 그릴
// 물: 서랍 뒤 빨대 길 → 몸통 뒤 관 → 머리 펌프 → 원판 묶음 맨 위 물 접시 → 바깥으로 흐르는 판 · 안으로 흐르는 판을 번갈아 → 막힌 판 가운데 구멍 → 서랍
const FEET = 0.2, TANK = 2.4, D0 = 2.6, D1 = 4.8, FIL = 5.0, HEAT = 5.3, GEAR = 5.5, TOP = 6.4;
const PUMP = [0.55, -0.6], DUCT = [0, -1.18];
const NDISC = 10, DY = (D1 - D0 - 0.4) / (NDISC - 1);
const parts = [];
function part(name, wash, y0, dy, dx, ly, build) {
  const g = new THREE.Group(); build(g); g.position.y = y0; scene.add(g);
  const p = { name, wash, g, y0, dy, dx, dz: 0, ly }; parts.push(p); return p;
}
const cyl = (r1, r2, h, mat, seg = 64, open = false) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg, 1, open), mat);

// ③ 몸통(고정): 발 · 서랍 칸 뒤 벽 · 막힌 판 · 원판 칸 슬릿 겉벽 · 뒤 관 — 전기 부품 없음
part('③ 몸통 · 발 · 막힌 판 · 흡입 슬릿', '행주로 닦기', 0, 0, 0, 3.0, g => {
  [0.4, 2.0, 3.6, 5.2].forEach(a => { const f = cyl(0.14, 0.16, FEET, M.black, 24); f.position.set(Math.sin(a) * 1.05, FEET / 2, Math.cos(a) * 1.05); g.add(f); });
  const floor = cyl(R, R, 0.04, M.tw, 96); floor.position.y = FEET; g.add(floor);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(R, R, TANK - FEET, 64, 1, true, Math.PI / 2, Math.PI), M.tw); back.position.y = (TANK + FEET) / 2; g.add(back);
  const plate = cyl(R, R, D0 - TANK, M.tw, 96); plate.position.y = (D0 + TANK) / 2; g.add(plate);   // 막힌 판(가운데 구멍만)
  const wall = cyl(R, R, D1 - D0, M.slit, 128, true); wall.position.y = (D1 + D0) / 2; g.add(wall);   // 원판 칸 겉벽 = 세로 슬릿 3mm
  const logo = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.005, R + 0.005, 0.2, 96, 1, true, -0.4, 0.8), M.logo); logo.position.y = (D0 + TANK) / 2; g.add(logo);
  const tube = cyl(0.03, 0.03, D1 - TANK + 0.1, M.pipe, 12); tube.position.set(DUCT[0], (D1 + TANK) / 2, DUCT[1]); g.add(tube);   // 서랍 → 머리 펌프 관(뒤 벽 안)
  const hole = cyl(0.06, 0.06, D0 - TANK + 0.02, M.pipe, 16); hole.position.set(0, (D0 + TANK) / 2, 0); g.add(hole);
});
// ④ 물그릇 서랍 6L — A안과 같음
const SH = TANK - FEET;
part('④ 물그릇 서랍 6L', '식기세척기', FEET, 0, 0, 1.1, g => {
  const wall = cyl(1.12, 1.08, SH, M.bowl, 96, true); wall.position.y = SH / 2; g.add(wall);
  const floor = cyl(1.08, 1.08, 0.04, M.bowl, 96); floor.position.y = 0.02; g.add(floor);
  const water = cyl(1.1, 1.07, 1.75, M.water, 96); water.position.y = 0.9; g.add(water);
  const front = new THREE.Mesh(new THREE.CylinderGeometry(R, R, SH, 64, 1, true, -Math.PI / 2, Math.PI), M.tw); front.position.y = SH / 2; g.add(front);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 0.04), M.black); ch.position.set(0, 1.0, R + 0.005); g.add(ch);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.4, 0.04), M.win); win.position.set(0, 1.0, R + 0.02); g.add(win);
  const seam = new THREE.Mesh(new THREE.TorusGeometry(R + 0.003, 0.008, 6, 128), M.black); seam.rotation.x = Math.PI / 2; seam.position.y = SH; g.add(seam);
  const straw = new THREE.Mesh(new THREE.BoxGeometry(0.12, SH - 0.1, 0.08), M.bowl); straw.position.set(0, SH / 2, -1.0); g.add(straw);
  const port = cyl(0.05, 0.05, 0.1, M.dark, 16); port.rotation.x = Math.PI / 2; port.position.set(0, SH - 0.1, -1.06); g.add(port);
});
parts[parts.length - 1].dz = 2.6;
// ② 원판 묶음 — 세로 축에 얕은 고깔 원판 10장(바깥으로 흐르는 판 · 안으로 흐르는 판 번갈아) · 맨 위 물 접시 · 위 육각 이음. 통째로 식기세척기
let stack;
part('② 원판 묶음(통째로 식기세척기)', '식기세척기', D0, 2.6, 3.0, 1.2, g => {
  stack = new THREE.Group(); g.add(stack);
  const shaft = cyl(0.05, 0.05, D1 - D0, M.pp, 16); shaft.position.y = (D1 - D0) / 2; stack.add(shaft);
  for (let i = 0; i < NDISC; i++) {
    const y = 0.2 + i * DY, out = i % 2 === 1;   // 위에서부터 바깥 → 안 → 바깥 …
    const d = new THREE.Mesh(new THREE.CylinderGeometry(out ? 0.36 : 1.02, out ? 1.02 : 0.36, 0.09, 96, 1, true), M.disc); d.position.y = y; stack.add(d);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(out ? 1.02 : 0.36, 0.012, 6, 96), M.disc); rim.rotation.x = Math.PI / 2; rim.position.y = y - 0.045; stack.add(rim);
    for (let s = 0; s < 4; s++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.03), M.pp); sp.rotation.y = s * Math.PI / 2; sp.position.y = y; sp.translateX(0.2); stack.add(sp); }   // 가운데 바퀴살(바람이 지나는 가운데 기둥)
  }
  const cap = new THREE.Mesh(new THREE.RingGeometry(0.36, 1.18, 96), M.disc); cap.rotation.x = -Math.PI / 2; cap.position.y = D1 - D0 - 0.08; stack.add(cap);   // 맨 위 막힌 판(바람이 원판 사이로만 가게)
  const dish = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 64), M.pipe); dish.rotation.x = Math.PI / 2; dish.position.y = D1 - D0 - 0.14; stack.add(dish);   // 물 접시
  const hex = cyl(0.1, 0.1, 0.1, M.dark, 6); hex.position.y = D1 - D0 - 0.02; g.add(hex);   // 육각 이음(들어 올리면 빠짐)
});
// ① 머리 48~64: 거름망 · PTC 300W · 감속 기어함 · 모터 하나(위 팬 · 아래 축) · 기판 · 전원부 · 펌프 · 윗면 그릴
part('① 머리 · 거름망 · 히터 · 모터 하나 · 전기 · 펌프', '행주로 닦기', D1, 2.4, 0, 0.9, g => {
  const shell = cyl(R, R, TOP - D1, M.smoke, 128, true); shell.position.y = (TOP - D1) / 2; g.add(shell);
  const fil = new THREE.Mesh(new THREE.CircleGeometry(0.55, 48), M.mesh); fil.rotation.x = -Math.PI / 2; fil.position.y = FIL - D1 - 0.1; g.add(fil);   // 물방울 거름망
  const duct = cyl(0.55, 0.55, HEAT - D1, M.pp, 48, true); duct.position.y = (HEAT - D1) / 2; g.add(duct);   // 가운데 바람 통
  [0.27, 0.37, 0.47].forEach(y => { const c = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 64), M.ptc); c.rotation.x = Math.PI / 2; c.position.y = y; g.add(c); });   // PTC 300W(원판 뒤)
  const gear = cyl(0.2, 0.2, GEAR - HEAT, M.gear, 32); gear.position.y = (GEAR + HEAT) / 2 - D1; g.add(gear);   // 막힌 감속 기어함 1:300~500
  const sh = cyl(0.03, 0.03, GEAR - D1, M.gear, 12); sh.position.y = (GEAR - D1) / 2; g.add(sh);   // 아래로 내린 축 → 육각 이음
  const motor = cyl(0.2, 0.2, 0.22, M.dark, 32); motor.position.y = GEAR - D1 + 0.12; g.add(motor);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 0.16), M.dark); b.rotation.y = i * Math.PI * 2 / 9; b.position.y = GEAR - D1 + 0.32; b.translateX(0.48); g.add(b); }   // 축류 팬
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.3), M.pump); pcb.position.set(-0.85, 0.9, -0.35); pcb.rotation.z = Math.PI / 2; g.add(pcb);
  const psu = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 0.3), M.dark); psu.position.set(-0.8, 0.6, 0.45); g.add(psu);
  const pump = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.2), M.pump); pump.position.set(PUMP[0], 0.6, PUMP[1]); g.add(pump);
  const top = new THREE.Mesh(new THREE.CircleGeometry(R - 0.08, 96), M.grille); top.rotation.x = -Math.PI / 2; top.position.y = TOP - D1; g.add(top);
  const rimT = new THREE.Mesh(new THREE.RingGeometry(R - 0.08, R, 96), M.tw); rimT.rotation.x = -Math.PI / 2; rimT.position.y = TOP - D1; g.add(rimT);
});

const P = (x, y, z) => new THREE.Vector3(x, y, z);
const pathPump = [P(0, FEET + 0.1, -1.0), P(0, TANK - 0.1, -1.0), P(0, TANK - 0.1, -1.18), P(0, D1 + 0.4, -1.18), P(PUMP[0], D1 + 0.6, PUMP[1]), P(0.55, D1 + 0.1, -0.1), P(0.55, D1 - 0.14, 0)];
function along(pts, u) { const n = pts.length - 1, f = Math.max(0, Math.min(u * n, n - 1e-6)), i = Math.floor(f); return pts[i].clone().lerp(pts[i + 1], f - i); }
// 원판 따라 지그재그(위에서부터: 안 → 밖, 밖 → 안 …)
const zig = [P(0.55, D1 - 0.2, 0)];
for (let i = NDISC - 1; i >= 0; i--) { const y = D0 + 0.2 + i * DY, out = i % 2 === 1; zig.push(P(out ? 0.45 : 0.95, y + 0.03, 0), P(out ? 0.98 : 0.4, y - 0.03, 0)); }
zig.push(P(0.15, D0, 0), P(0, TANK - 0.2, 0));
const flowDots = [];
for (let i = 0; i < 110; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), M.flow); s.userData.t = Math.random(); s.userData.a = Math.random() * Math.PI * 2; scene.add(s); flowDots.push(s); }
const arrowGeo = new THREE.ConeGeometry(0.08, 0.24, 12);
const airArrows = [];
for (let i = 0; i < 60; i++) { const a = new THREE.Mesh(arrowGeo, M.air); a.userData.t = Math.random(); a.userData.a = (i % 12) / 12 * Math.PI * 2; a.userData.h = D0 + 0.3 + (i % 5) * 0.4; scene.add(a); airArrows.push(a); }
const hotArrows = [];
for (let i = 0; i < 24; i++) { const a = new THREE.Mesh(arrowGeo, M.hot); a.userData.t = Math.random(); a.userData.a = i / 24 * Math.PI * 2; scene.add(a); hotArrows.push(a); }

parts.forEach(p => {
  const el = document.createElement('div'); el.className = 'xv-label';
  el.innerHTML = `<b>${p.name}</b><span class="w ${p.wash.startsWith('식기세척기') ? 'w1' : 'w0'}">${p.wash}</span>`;
  labelLayer.appendChild(el); p.el = el;
});

let mode = 0, k = 0;
const caps = [
  '조립된 모습. Ø25 × 64cm. 아래부터 발 2cm · 물그릇 서랍 22cm · 막힌 판 2cm · 원판 칸 22cm(겉은 세로 슬릿, 안에 원판 10장) · 스모크 머리 16cm. 맨 위 전체가 검정 배출 그릴입니다. 전기 부품은 모두 머리에 있고, 아래 48cm에는 부품도 전선도 없습니다.',
  '청소: ④ 물그릇 서랍을 앞으로 빼서 식기세척기. ① 머리를 뒤 경첩으로 젖혀 열면(열면 모두 꺼짐 · 히터 끈 뒤 1분 잠금) 축이 육각 이음에서 빠지고, ② 원판 묶음을 위로 들어 통째로 식기세척기에 넣습니다. 세탁기는 쓰지 않습니다. ③ 몸통은 행주로 닦습니다.',
  '물길(하늘색): 서랍 뒤 빨대 길 → 몸통 뒤 관 → 머리 펌프 → 원판 묶음 맨 위 물 접시 → 바깥으로 흐르는 판과 안으로 흐르는 판을 번갈아 지나며 원판 면 전체에 얇은 물막 → 막힌 판 가운데 구멍 → 서랍. 원판은 천천히 돌아 물막을 고르게 폅니다. 펌프는 가끔만 돕니다.',
  '바람길(파랑 → 빨강): 원판 칸 둘레 슬릿으로 들어온 방 공기가 원판 사이를 밖에서 안으로 지나며 물기를 머금고(파랑) → 가운데 기둥으로 올라 → 물방울 거름망 → PTC 300W 히터에서 데워져(빨강) → 팬 → 윗면 그릴로 위로 나갑니다. 히터가 증발 뒤에 있어 바람이 실내보다 약 7~8°C 따뜻하게 나옵니다.',
];
function setMode(m) { mode = m; btns.forEach((b, i) => b.classList.toggle('on', i === m)); cap.textContent = caps[m]; }
btns.forEach((b, i) => b.addEventListener('click', () => setMode(i)));
setMode(0);

function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); return true; }
camera.position.set(13, 9, 21); controls.target.set(0, 3.2, 0);
const v = new THREE.Vector3();
let last = performance.now();
const ease = (m, to, dt) => { m.opacity += (to - m.opacity) * Math.min(1, dt * 5); };
function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.05)); last = now;
  if (!resize()) return;
  const kt = mode === 1 ? 1 : 0; k += (kt - k) * Math.min(1, dt * 4);
  parts.forEach(p => { p.g.position.y = p.y0 + p.dy * k; p.g.position.x = p.dx * k; p.g.position.z = p.dz * k; });
  stack.rotation.y += dt * 0.5 * (1 - k);   // 원판은 천천히 돈다
  controls.target.y = 3.2 + 1.0 * k;
  const see = mode >= 2;
  [M.tw, M.slit, M.logo, M.pp, M.bowl].forEach(m => ease(m, see ? 0.15 : 1, dt));
  ease(M.smoke, see ? 0.2 : 0.92, dt); ease(M.grille, see ? 0.3 : 1, dt); ease(M.black, see ? 0.3 : 1, dt); ease(M.mesh, see ? 0.3 : 0.55, dt);
  ease(M.disc, see ? 0.45 : 0.95, dt);
  ease(M.flow, mode === 2 ? 0.95 : 0, dt);
  flowDots.forEach(s => {
    s.userData.t = (s.userData.t + dt * 0.08) % 1; const t = s.userData.t, a = s.userData.a;
    if (t < 0.3) s.position.copy(along(pathPump, t / 0.3));
    else { const p = along(zig, (t - 0.3) / 0.7); const r = Math.hypot(p.x, p.z); s.position.set(Math.sin(a) * r, p.y, Math.cos(a) * r); }
  });
  ease(M.air, mode === 3 ? 0.85 : 0, dt); ease(M.hot, mode === 3 ? 0.9 : 0, dt);
  airArrows.forEach(ar => {
    ar.userData.t = (ar.userData.t + dt * 0.25) % 1; const t = ar.userData.t, a = ar.userData.a, h = ar.userData.h;
    const look = (x, y, z) => { ar.lookAt(x, y, z); ar.rotateX(Math.PI / 2); };
    if (t < 0.55) { const u = t / 0.55; const r = 2.0 - u * 1.75; ar.position.set(Math.sin(a) * r, h, Math.cos(a) * r); look(0, h, 0); }   // 슬릿 → 원판 사이 → 가운데
    else { const u = (t - 0.55) / 0.45; const y = h + u * (FIL - h); ar.position.set(Math.sin(a) * 0.2, y, Math.cos(a) * 0.2); look(Math.sin(a) * 0.2, y + 1, Math.cos(a) * 0.2); }   // 가운데 기둥 → 거름망
  });
  hotArrows.forEach(ar => {   // 히터 뒤 따뜻한 바람 → 팬 → 그릴
    ar.userData.t = (ar.userData.t + dt * 0.3) % 1; const t = ar.userData.t, a = ar.userData.a; const y = FIL + t * (TOP + 1.2 - FIL); const r = 0.3 + Math.max(0, y - TOP) * 0.5;
    ar.position.set(Math.sin(a) * r, y, Math.cos(a) * r); ar.lookAt(Math.sin(a) * r, y + 1, Math.cos(a) * r); ar.rotateX(Math.PI / 2);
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
}
requestAnimationFrame(tick);
