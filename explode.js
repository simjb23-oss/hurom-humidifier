import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 휴롬 린넨 가습기 · 구조 3D — 타워형 Ø25×72cm · 세 층(머리 / 가운데 린넨 칸 / 아래 받침) + 겉판(뒤판 고정 · 앞판 자석)
// 단위 1 = 10cm. 받침 마른 칸 4.5cm(펌프 · UV-C) 위에 물그릇 서랍 7L(Ø22 · 깊이 23cm, 앞으로 당겨 빼서 채움) → 그 위 두 겹 주름 린넨 30cm(물에 안 잠김)
// 물: 서랍 → 뒤 꼭지 → 받침 펌프 → X자 뒤 기둥 뒤 골 실리콘 관 → 꼭지 → 린넨 맨 위 물받이 고리 → 린넨을 타고 내려가 남은 물은 서랍으로
// 바람: 옆면 구멍(린넨 높이) → 젖은 린넨 → 굴뚝 → 머리 팬 → 윗면 날개 고리. 히터 없음 · 위에서 붓지 않음 · 머리에 물길 없음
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
controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 7; controls.maxDistance = 34;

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
  ptc: new THREE.MeshStandardMaterial({ color: 0xd9822b, emissive: 0xff8a2a, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.4, transparent: true }),
  led: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0d8, emissiveIntensity: 1.2, transparent: true }),
  pump: new THREE.MeshStandardMaterial({ color: 0x3d78c8, roughness: 0.5, transparent: true }),
  pipe: new THREE.MeshStandardMaterial({ color: 0x6aa9e8, roughness: 0.4, transparent: true }),
  pipe2: new THREE.MeshStandardMaterial({ color: 0xcfe4f8, roughness: 0.35, transparent: true, opacity: 0.9 }),
  win: new THREE.MeshPhysicalMaterial({ color: 0x9fcdf2, roughness: 0.1, transparent: true, opacity: 0.75 }),
  flow: new THREE.MeshBasicMaterial({ color: 0x2f86ea, transparent: true, opacity: 0 }),
  air: new THREE.MeshBasicMaterial({ color: 0x9fd3f7, transparent: true, opacity: 0 }),
};

// 겉판 작은 구멍 · 윗띠 음각 — 같은 흰색 위에 그림자만
function holeTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#f6f4ef'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#d6d1c7';
  for (let j = 0; j < 48; j++) for (let i = 0; i < 96; i++) { x.beginPath(); x.arc(i * 10.67 + (j % 2 ? 5.3 : 0) + 3, j * 10.67 + 5, 1.2, 0, 7); x.fill(); }   // 지름 1mm 안팎 · 촘촘히 · 위아래 고르게
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 4); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function logoTex() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#d8ccb8'; x.fillRect(0, 0, 2048, 128);   // 머리 = 무광 샌드베이지
  x.font = '700 54px Pretendard, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#e2d8ca'; x.fillText('H U R O M', 1536, 66); x.fillStyle = '#b9ad9a'; x.fillText('H U R O M', 1535, 64);   // 같은 색 음각
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
M.shell = new THREE.MeshStandardMaterial({ map: holeTex(), roughness: 0.6, transparent: true, side: THREE.DoubleSide });
M.collar = new THREE.MeshStandardMaterial({ map: logoTex(), roughness: 0.55, transparent: true });
M.tw = new THREE.MeshStandardMaterial({ color: 0xf6f5f2, roughness: 0.55, transparent: true });
M.mag = new THREE.MeshStandardMaterial({ color: 0x8c9096, metalness: 0.8, roughness: 0.3, transparent: true });

const parts = [];   // { g, y0, dy, dx, dz, ly, name, wash }
const MAG_Y = [3.1, 4.1, 5.1, 5.9];   // 자석 높이(좌우 4개씩) — 린넨 높이, 앞판 ↔ 뒤판 가장자리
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

// 세 층: ① 머리(팬 · 기판 · 날개 고리 — 물 · 히터 없음) ② 가운데 린넨 칸(린넨 틀 · 굴뚝 — 전선 · 호스 없음) ③ 아래 받침(마른 칸 속 펌프 · X자 뒤 기둥 · 뒤판 · 센서 · 바퀴) + 앞으로 빼는 물그릇 서랍
// 물그릇: 서랍을 당겨 빼서 채움(반쯤 당긴 채 주전자로 부어도 됨). 린넨(2주마다): 앞 겉판 떼기 → 머리 들기 → 린넨 틀 · 굴뚝을 앞으로 기울여 빼기
const WIRE = [0, -1.17];  // X자 뒤 기둥 x, z
const PUMP = [0.35, -0.72];   // 받침 마른 칸 속 펌프 x, z(서랍 아래 뒤쪽)
const DECK = 0.45;   // 받침 높이 4.5cm — 바퀴 · 펌프 · 선이 들어가는 마른 칸
const LIN0 = 2.85, LIN = 3.0;   // 린넨 아래 끝(물그릇 윗단 2.75 바로 위) · 높이 30cm 두 겹 — 물에 안 잠김
const HB = LIN0 + LIN + 0.35;   // 머리 아래 끝(62cm) · 머리 10cm · 전체 72cm
const ELEC = [WIRE[0], WIRE[1] + 0.07], TUBE = [WIRE[0], WIRE[1] - 0.07];   // X자 뒤 기둥: 앞 골(서랍 쪽) = 전선 · 홀 센서 / 뒤 골 = 실리콘 관
const SPOUT_Y = LIN0 + LIN + 0.22;   // 실리콘 관 끝 꼭지 높이(물받이 고리 위)
const FLOAT = [0, -0.93];   // 뜨개 길 — 서랍 뒷벽, 기둥 앞 골 바로 앞

// ③ 아래 받침: 마른 칸(펌프 · UV-C) · 숨은 미니 바퀴 4개 · X자 뒤 기둥 하나(앞 골 전선 · 센서 / 뒤 골 실리콘 관) · 서랍 레일 · 뒤 꼭지 · 습도 센서
part('③ 받침 · 펌프 · X자 기둥', '행주로 닦기', 0, 0, 0, -0.2, g => {
  const deck = cyl(1.25, 1.25, DECK, M.tw, 96); deck.position.y = DECK / 2; g.add(deck);   // 마른 칸(닫힌 통)
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.23, 0.03, 8, 96), M.tw); lip.rotation.x = Math.PI / 2; lip.position.y = DECK + 0.02; g.add(lip);   // 겉판 아랫단을 거는 홈
  const seat = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.035, 8, 96), M.tw); seat.rotation.x = Math.PI / 2; seat.position.y = LIN0 - 0.05; g.add(seat);   // 린넨 칸을 얹는 고리(뒤판 · 기둥에 붙음)
  [-1, 1].forEach(sx => { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 1.0), M.tw); rail.position.set(sx * 1.13, DECK + 0.02, 0); g.add(rail); });   // 서랍 레일
  const pump = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.2), M.pump); pump.position.set(PUMP[0], 0.2, PUMP[1]); g.add(pump);   // 작은 다이어프램 펌프 · 고무 받침(마른 칸)
  const uv = cyl(0.035, 0.035, 0.3, M.uv, 16); uv.rotation.z = Math.PI / 2; uv.position.set(PUMP[0] - 0.3, 0.2, PUMP[1] - 0.1); g.add(uv);   // 펌프 물길 속 UV-C 관
  const nip = cyl(0.03, 0.03, 0.1, M.pipe, 12); nip.rotation.x = Math.PI / 2; nip.position.set(PUMP[0], DECK + 0.06, PUMP[1] - 0.3); g.add(nip);   // 서랍 뒤 마개가 밀어 넣으면 꽂히는 꼭지 → 펌프
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.03), M.pipe); t1.position.set(PUMP[0] / 2, 0.3, (PUMP[1] + TUBE[1]) / 2); t1.rotation.y = 0.75; g.add(t1);   // 펌프 → 기둥 아래
  const tube = cyl(0.025, 0.025, SPOUT_Y - 0.3, M.pipe, 12); tube.position.set(TUBE[0], (SPOUT_Y + 0.3) / 2, TUBE[1]); g.add(tube);   // 뒤 골 속 실리콘 관
  const spout = cyl(0.025, 0.025, 0.3, M.pipe, 12); spout.rotation.x = Math.PI / 2; spout.position.set(0, SPOUT_Y, TUBE[1] + 0.2); g.add(spout);   // 꼭지 — 물받이 고리 위에 떠 있음(닿지 않음)
  const wire = new THREE.Mesh(new THREE.BoxGeometry(0.03, HB - 0.1, 0.03), M.ptc); wire.position.set(ELEC[0] - 0.03, HB / 2, ELEC[1]); g.add(wire);   // 앞 골 속 전선
  [-0.08, -0.03].forEach(dx => { const pin = cyl(0.02, 0.02, 0.03, M.mag, 12); pin.position.set(ELEC[0] + dx + 0.05, HB + 0.01, ELEC[1]); g.add(pin); });   // 머리와 잇는 전기 접점(물 이음새 없음)
  [Math.PI / 4, -Math.PI / 4].forEach(r => { const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, HB, 0.03), M.tw); blade.position.set(WIRE[0], HB / 2, WIRE[1]); blade.rotation.y = r; g.add(blade); });   // X자 뒤 기둥(하나뿐)
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; const w = cyl(0.1, 0.1, 0.06, M.dark, 24); w.rotation.z = Math.PI / 2; w.position.set(Math.sin(a) * 0.95, -0.02, Math.cos(a) * 0.95); g.add(w); }   // 숨은 미니 바퀴 4개(앞 2개 잠금)
  const hallTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.05), M.grille); hallTop.position.set(ELEC[0], DECK + 1.9, ELEC[1]); g.add(hallTop);   // 가득 참 홀 센서 — X자 기둥 앞 골
  const hall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.05), M.grille); hall.position.set(ELEC[0], DECK + 0.2, ELEC[1]); g.add(hall);   // 물 없음 홀 센서
  const rh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.04), M.grille); rh.position.set(0.5, LIN0 + 0.07, 1.0); g.add(rh);           // 습도 센서(들어오는 바깥 공기)
});
// ④ 물그릇 서랍 7L(Ø22 · 깊이 23cm) + 뜨개(속에 자석) — 앞면 · 세로 물 높이 창 · 배수 마개 · 손잡이 홈 · 뒤 실리콘 마개. 전선 · 전극 없음
part('④ 물그릇 서랍 7L · 자석 뜨개', '식기세척기', DECK, 0, 0, 1.2, g => {
  const wall = cyl(1.1, 1.06, 2.3, M.bowl, 96, true); wall.position.y = 1.15; g.add(wall);
  const floor = cyl(1.06, 1.06, 0.04, M.bowl, 96); floor.position.y = 0.02; g.add(floor);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.03, 8, 96), M.bowl); lip.rotation.x = Math.PI / 2; lip.position.y = 2.3; g.add(lip);
  const water = cyl(1.09, 1.05, 1.9, M.water, 96); water.position.y = 0.98; g.add(water);
  const front = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.3, 64, 1, true, -1.5, 3.0), M.tw); front.position.y = 1.15; g.add(front);   // 서랍 앞면(겉판과 같은 둥근 면)
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.9, 0.03), M.win); win.position.set(0.42, 1.15, 1.19); win.rotation.y = 0.34; g.add(win);   // 세로 물 높이 창
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.06), M.dark); grip.position.set(0, 2.18, 1.24); g.add(grip);   // 손잡이 홈
  const drain = cyl(0.07, 0.07, 0.08, M.pipe, 20); drain.rotation.x = Math.PI / 2; drain.position.set(0, 0.18, 1.27); g.add(drain);   // 앞 배수 마개
  const guide = cyl(0.09, 0.09, 2.25, M.pp, 24, true); guide.position.set(FLOAT[0], 1.15, FLOAT[1]); g.add(guide);   // 뜨개 길(서랍 뒷벽 홈)
  const fl = cyl(0.07, 0.07, 0.2, M.tw, 24); fl.position.set(FLOAT[0], 1.8, FLOAT[1]); g.add(fl);
  const fm = cyl(0.05, 0.05, 0.06, M.mag, 16); fm.position.set(FLOAT[0], 1.8, FLOAT[1] - 0.04); g.add(fm);
  const strip = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, 0.06, 64, 1, true, -1.3, 2.6), M.mag); strip.position.y = 2.28; g.add(strip);   // 서랍 앞면 위쪽 테 속 철판 — 앞 겉판 아랫단 자석이 붙음
  const plug = cyl(0.06, 0.06, 0.05, M.pipe, 16); plug.rotation.x = Math.PI / 2; plug.position.set(PUMP[0], 0.05, -1.0); g.add(plug);   // 뒤 실리콘 마개(당기면 닫힘)
}).dz = 2.6;
// ②-a 린넨 틀: 흰 격자 틀 + 두 겹 주름 린넨(물그릇 위 30cm, 물에 안 잠김) + 맨 위 물받이 고리 + 덮개 판
part('② 린넨 틀 · 린넨 30cm 두 겹', '식기세척기 · 린넨은 세탁기', LIN0, 1.0, -3.0, 0.5, g => {
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const r = new THREE.Mesh(new THREE.BoxGeometry(0.035, LIN + 0.1, 0.035), M.pp); r.position.set(Math.sin(a) * 1.0, LIN / 2, Math.cos(a) * 1.0); g.add(r); }
  [0, LIN / 2].forEach(y => { const t0 = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.028, 8, 96), M.pp); t0.rotation.x = Math.PI / 2; t0.position.y = y; g.add(t0); });
  const seal = new THREE.Mesh(new THREE.RingGeometry(0.5, 1.02, 96), M.pp); seal.rotation.x = -Math.PI / 2; seal.position.y = LIN + 0.05; g.add(seal);   // 덮개 판 + 고무 테
  const trough = cyl(1.02, 1.02, 0.08, M.pipe, 96, true); trough.position.y = LIN + 0.11; g.add(trough);   // 물받이 고리(바닥 작은 구멍으로 린넨 위에 고루 떨어뜨림)
  const troughIn = cyl(0.84, 0.84, 0.08, M.pipe, 96, true); troughIn.position.y = LIN + 0.11; g.add(troughIn);
  const lin = pleated(1.0, LIN, 0.12, 56, M.linen); lin.position.y = LIN / 2; g.add(lin);
  const lin2 = pleated(0.84, LIN, 0.1, 48, M.linen); lin2.position.y = LIN / 2; lin2.rotation.y = 0.03; g.add(lin2);   // 안쪽 둘째 겹
  const wet = pleated(1.005, 0.5, 0.12, 56, M.wet); wet.position.y = 0.25; g.add(wet);     // 아래쪽이 더 젖음 — 떨어지는 물은 서랍으로
});
// ②-b 굴뚝: 따로 빠지는 짧은 토막(손잡이 없음)
part('② 굴뚝', '식기세척기', LIN0 + LIN + 0.15, 2.4, -2.4, 0.4, g => {
  const chim = cyl(0.5, 0.5, 0.48, M.pp, 64, true); chim.position.y = 0.24; g.add(chim);
  const flange = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 64), M.pp); flange.rotation.x = -Math.PI / 2; flange.position.y = 0.01; g.add(flange);
});
// ① 머리 10cm: 윗띠(음각) · 팬 · 기판 · 날개 고리 · 가운데 덮개 · 버튼. 물길 · 히터 없음
part('① 머리 · 팬 · 기판', '행주로 닦기', HB, 2.2, 0, 0.7, g => {
  const collar = cyl(1.25, 1.25, 1.0, M.collar, 128, true); collar.position.y = 0.5; g.add(collar);
  const floor = new THREE.Mesh(new THREE.RingGeometry(0.5, 1.25, 96), M.tw); floor.rotation.x = Math.PI / 2; floor.position.y = 0.01; g.add(floor);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 0.16), M.dark); b.rotation.y = i * Math.PI * 2 / 9; b.position.y = 0.4; b.translateX(0.5); g.add(b); }
  const motor = cyl(0.22, 0.22, 0.2, M.dark, 32); motor.position.y = 0.5; g.add(motor);
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.3), M.pump); pcb.position.set(0, 0.15, -0.9); g.add(pcb);   // 기판(뒤쪽, 전기 접점 위)
  const top = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.25, 96), M.tw); top.rotation.x = -Math.PI / 2; top.position.y = 1.0; g.add(top);   // 윗면 테
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.44, 1.0, 96), M.grille); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.98; g.add(ring);
  for (let i = 0; i < 40; i++) {   // 바깥으로 기운 얇은 날개
    const a = i / 40 * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.025), M.tw);
    s.position.set(Math.cos(a) * 0.72, 1.0, -Math.sin(a) * 0.72); s.rotation.y = a; s.rotateX(0.5); g.add(s);
  }
  const cap = cyl(0.42, 0.42, 0.05, M.tw, 64); cap.position.y = 1.03; g.add(cap);
  const btn = cyl(0.06, 0.06, 0.02, M.tw, 32); btn.position.set(0, 1.01, 1.12); g.add(btn);           // 버튼 하나
});
// 겉판: 뒤판은 받침 · X자 기둥과 한 몸(떼지 않음) · 앞판(린넨 높이)만 자석으로 뗌 — 이음선은 좌우 옆, 앞판 자석이 뒤판 가장자리 자석에 붙음(N·S 엇갈림)
[['겉판 앞판 · 자석', 5.6, 0, -Math.PI / 2, LIN0 - 0.1], ['겉판 뒤판 · 받침과 한 몸', 0.01, 0, Math.PI / 2, DECK]].forEach(([n, dx, dz, th, y0]) => {
  const p = part('⓪ ' + n, dx < 1 ? '행주로 닦기' : '물로 헹굼', 0, dx < 1 ? 0 : 0.6, dx, dx < 1 ? 5.2 : 3.4, g => {
    const half = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, HB - y0, 64, 1, true, th, Math.PI), M.shell); half.position.y = (HB + y0) / 2; g.add(half);
    [th + 0.06, th + Math.PI - 0.06].forEach(a => MAG_Y.forEach(y => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.03), M.mag); m.position.set(Math.sin(a) * 1.21, y, Math.cos(a) * 1.21); m.lookAt(0, y, 0); g.add(m); }));
  });
  p.dz = dz;
});

// 물길: 서랍 → 뒤 꼭지 → 받침 펌프(UV-C) → X자 기둥 실리콘 관 → 꼭지 → 물받이 고리 → 린넨 따라 아래로 → 서랍으로
const flowDots = [];
for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), M.flow); s.userData.t = Math.random(); s.userData.a = Math.random() * Math.PI * 2; scene.add(s); flowDots.push(s); }
// 바람길: 옆면 구멍 → 린넨 통과 → 팬 → 굴뚝 → 날개 고리
const airArrows = [];
const arrowGeo = new THREE.ConeGeometry(0.08, 0.24, 12);
for (let i = 0; i < 60; i++) { const a = new THREE.Mesh(arrowGeo, M.air); a.userData.t = Math.random(); a.userData.a = (i % 12) / 12 * Math.PI * 2; a.userData.h = 3.05 + (i % 5) * 0.65; scene.add(a); airArrows.push(a); }

parts.forEach(p => {
  const el = document.createElement('div'); el.className = 'xv-label';
  el.innerHTML = `<b>${p.name}</b><span class="w ${p.wash === '세탁기' ? 'w2' : p.wash.startsWith('식기세척기') ? 'w1' : 'w0'}">${p.wash}</span>`;
  labelLayer.appendChild(el); p.el = el;
});

let mode = 0, k = 0;   // 0 조립 · 1 분해 · 2 물길 · 3 바람길
const caps = [
  '조립된 모습. Ø25 × 72cm 타워. 맨 아래 4.5cm 받침 위 23cm는 앞으로 당겨 빼는 물그릇 서랍이고, 앞면에 세로로 가는 물 높이 창 · 손잡이 홈 · 배수 마개가 있습니다. 공기가 들어가는 진짜 구멍은 그 위 린넨 높이에만 있습니다. 머리는 무광 샌드베이지, 몸통은 무광 웜화이트. 바람은 볼록 뚜껑 둘레의 가는 틈으로 나가고, 버튼은 받침 앞면에 하나뿐입니다. 위에서 물을 붓지 않으니 팬에 물이 들어갈 길이 없습니다.',
  '물 채우기: 서랍을 당겨 빼서 싱크대에서 채우거나, 반쯤 당긴 채 주전자로 붓습니다. 매주 물그릇: 앞 배수 마개로 물을 빼고 ④ 서랍째 식기세척기(빈 그릇 약 1kg · 자석 뜨개도 같이). 2주마다 린넨: ⓪ 앞 겉판을 당겨 뗌(자석, 물로 헹굼) → ① 머리를 들어 올림(전기 접점만 빠짐 · 물 이음새 없음) → ② 굴뚝 · 린넨 틀을 앞으로 기울여 빼서 식기세척기, 린넨은 벗겨 세탁기. 뒤판 · X자 기둥 · 펌프는 받침과 한 몸이라 떼지 않습니다. 떼어 씻는 부품에는 전선이 하나도 없습니다. 펌프 · 관 속은 한 달에 한 번 구연산 세척 모드로 씻습니다.',
  '물길: 서랍 물그릇 → 뒤 실리콘 마개 · 꼭지 → 받침 마른 칸의 작은 펌프(몇 분에 10초씩) · 물길 속 UV-C 관 → X자 뒤 기둥 뒤 골의 실리콘 관(전선 · 홀 센서는 맞은편 앞 골) → 꼭지 → 린넨 맨 위 물받이 고리 → 두 겹 린넨 30cm를 타고 내려가며 적시고 남은 물은 아래 서랍으로 떨어집니다. 린넨은 물에 잠기지 않고, 머리에는 물이 가지 않습니다. 가득 차면 알림음 · 윗단 4cm 여유가 받아 넘치지 않습니다.',
  '바람길: 린넨 높이의 옆면 작은 구멍 → 젖은 린넨을 뚫고 안으로(덮개 판이 린넨 위를 막아 새지 않음) → 굴뚝 → 머리의 팬 → 윗면 날개 고리로 넓게 흩뿌림. 물을 데우지 않는 자연 증발식이라 하얀 가루 · 뜨거운 김이 없고, 히터가 없어 전기를 적게 씁니다.',
];
function setMode(m) { mode = m; btns.forEach((b, i) => b.classList.toggle('on', i === m)); cap.textContent = caps[m]; }
btns.forEach((b, i) => b.addEventListener('click', () => setMode(i)));
setMode(0);

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
camera.position.set(14, 9.5, 22.5); controls.target.set(0, 3.4, 0);
const v = new THREE.Vector3();
let last = performance.now();
const ease = (m, to, dt) => { m.opacity += (to - m.opacity) * Math.min(1, dt * 5); };
function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  resize();
  const kt = mode === 1 ? 1 : 0; k += (kt - k) * Math.min(1, dt * 4);
  parts.forEach(p => { p.g.position.y = p.y0 + p.dy * k; p.g.position.x = p.dx * k; p.g.position.z = p.dz * k; });
  controls.target.y = 3.4 + 1.0 * k;
  const see = mode >= 2;   // 물길 · 바람길: 겉을 비춰 안을 보임
  ease(M.shell, see ? 0.12 : 1, dt); ease(M.collar, see ? 0.25 : 1, dt); ease(M.tw, see ? 0.25 : 1, dt); ease(M.grille, see ? 0.25 : 1, dt); ease(M.mag, see ? 0.2 : 1, dt); ease(M.ptc, see ? 1 : 0.95, dt); ease(M.water, see ? 0.6 : 0.5, dt);
  ease(M.linen, see ? 0.45 : 0.94, dt); M.wet.opacity = M.linen.opacity;
  ease(M.flow, mode === 2 ? 0.9 : 0, dt);
  flowDots.forEach(s => {
    s.userData.t = (s.userData.t + dt * 0.14) % 1; const t = s.userData.t, a = s.userData.a;
    if (t < 0.12) { const u = t / 0.12; s.position.set(PUMP[0] * u, DECK + 0.08, 0.3 + (-1.0 - 0.3) * u); }                                     // 물그릇 바닥 → 뒤 마개 · 꼭지
    else if (t < 0.2) { const u = (t - 0.12) / 0.08; s.position.set(PUMP[0], DECK - u * 0.25, -1.0 + (PUMP[1] + 1.0) * u); }                   // 받침 마른 칸 펌프(UV-C)
    else if (t < 0.25) { const u = (t - 0.2) / 0.05; s.position.set(PUMP[0] + (TUBE[0] - PUMP[0]) * u, 0.3, PUMP[1] + (TUBE[1] - PUMP[1]) * u); } // 기둥 아래로
    else if (t < 0.5) { const u = (t - 0.25) / 0.25; s.position.set(TUBE[0], 0.3 + u * (SPOUT_Y - 0.3), TUBE[1]); }                              // X자 기둥 뒤 골 실리콘 관으로 위로
    else if (t < 0.56) { const u = (t - 0.5) / 0.06; s.position.set(0, SPOUT_Y - u * 0.1, TUBE[1] + u * 0.3); }                                  // 꼭지 → 물받이 고리
    else { const u = (t - 0.56) / 0.44; const rr = s.userData.a > Math.PI ? 0.86 : 0.98; s.position.set(Math.sin(a) * rr, LIN0 + LIN - 0.05 - u * (LIN + 0.4), Math.cos(a) * rr); }   // 린넨 따라 아래로 → 서랍으로
  });
  ease(M.air, mode === 3 ? 0.85 : 0, dt);
  airArrows.forEach(ar => {
    ar.userData.t = (ar.userData.t + dt * 0.3) % 1; const t = ar.userData.t, a = ar.userData.a, h = ar.userData.h;
    if (t < 0.3) { const u = t / 0.3; const r = 2.3 - u * 1.9; ar.position.set(Math.sin(a) * r, h, Math.cos(a) * r); ar.lookAt(0, h, 0); ar.rotateX(Math.PI / 2); }
    else if (t < 0.8) { const u = (t - 0.3) / 0.5; ar.position.set(Math.sin(a) * 0.28, h + u * (HB + 0.9 - h), Math.cos(a) * 0.28); ar.rotation.set(0, 0, 0); }   // 굴뚝 → 머리 팬
    else { const u = (t - 0.8) / 0.2; const r = 0.5 + u * 1.2, y = HB + 1.0 + u * 0.8; ar.position.set(Math.sin(a) * r, y, Math.cos(a) * r); ar.lookAt(Math.sin(a) * (r + 1), y + 0.7, Math.cos(a) * (r + 1)); ar.rotateX(Math.PI / 2); }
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
