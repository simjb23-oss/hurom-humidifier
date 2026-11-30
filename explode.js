import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 휴롬 린넨 가습기 · 구조 3D — 타워형 Ø25×72cm · 세 층(머리 / 가운데 린넨 칸 / 아래 받침) + 자석 겉판 2장
// 단위 1 = 10cm. 물그릇 서랍 7L(Ø22 · 깊이 23cm, 앞으로 당겨 뺌) → 그 위 주름 린넨 22cm(물에 안 잠김). 머리 펌프가 린넨 맨 위 물받이 고리에 물을 떨어뜨려 위에서 적심
// 뒤쪽 통로: 받침과 한 몸인 뒤쪽 뼈대 기둥 속을 벽으로 나눠 한쪽은 전선, 한쪽은 빨아올리는 실리콘 관. 위 끝에 전기 접점과 고무링 물 이음새를 벽 건너 따로 둠
// 머리 펌프: 다이어프램 · 막힌 칸 · 고무 받침 · 몇 분에 10초씩 · 물길 속 UV-C 관. 새는 물은 붓는 구멍 → 붓는 관으로 물그릇에. 물 꼭지는 물받이 고리 위에 떠 있어 머리를 들면 그대로 빠짐
// 붓는 길: 윗면 뒤쪽 뚜껑 Ø6cm → 머리를 뚫고 지나는 벽 두른 구멍 → 뒤쪽 기둥 옆 붓는 관 → 물그릇 윗단 안쪽 벽을 타고 바닥으로
// 바람: 옆면 작은 구멍 → 린넨을 뚫고 안으로 → 팬 → PTC 히터 고리 80W(찬 바람 덜기) → 윗면 날개 고리. 물은 데우지 않음 · 24V 120W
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
  x.fillStyle = '#f6f5f2'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#8f897f';
  for (let j = 0; j < 48; j++) for (let i = 0; i < 96; i++) { x.beginPath(); x.arc(i * 10.67 + (j % 2 ? 5.3 : 0) + 3, j * 10.67 + 5, 1.7, 0, 7); x.fill(); }   // 지름 1mm 안팎 · 촘촘히 · 위아래 고르게
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 4); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function logoTex() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#cfc6b8'; x.fillRect(0, 0, 2048, 128);   // 머리 띠 = 따뜻한 회베이지
  x.font = '700 54px Pretendard, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#ddd5c9'; x.fillText('H U R O M', 1536, 66); x.fillStyle = '#ada392'; x.fillText('H U R O M', 1535, 64);   // 같은 색 음각
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
M.shell = new THREE.MeshStandardMaterial({ map: holeTex(), roughness: 0.6, transparent: true, side: THREE.DoubleSide });
M.collar = new THREE.MeshStandardMaterial({ map: logoTex(), roughness: 0.55, transparent: true });
M.tw = new THREE.MeshStandardMaterial({ color: 0xf6f5f2, roughness: 0.55, transparent: true });
M.mag = new THREE.MeshStandardMaterial({ color: 0x8c9096, metalness: 0.8, roughness: 0.3, transparent: true });

const parts = [];   // { g, y0, dy, dx, dz, ly, name, wash }
const MAG_Y = [2.8, 3.8, 4.8, 5.6];   // 자석 높이(좌우 3개씩) — 서랍 위 린넨 높이부터, 뒤판 아래는 받침 홈에 걸침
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

// 세 층: ① 머리(팬 · 기판 · 펌프 · 날개 고리) ② 가운데 린넨 칸(린넨 틀 · 굴뚝 두 토막 — 전선 · 호스 없음) ③ 아래 받침(기둥 · 센서 · 바퀴) + 앞으로 빼는 물그릇 서랍
// 물그릇(매주): 앞 배수 마개로 물 빼기 → 서랍 당겨 빼기(머리 · 심은 그대로). 린넨(2주마다): 앞 겉판 떼기 → 머리 들기 → 붓는 관 · 린넨 틀 · 굴뚝 빼기
const FILL = [-0.35, -1.1];   // 붓는 관 자리 x, z — 뒤쪽 기둥 옆, 린넨과 겉판 사이 틈
const WIRE = [0, -1.17];  // 뒤쪽 통로(뒤쪽 뼈대 기둥) x, z — 왼쪽 전선 | 벽 | 오른쪽 관
const PUMP = [0.62, -0.72];   // 머리 펌프 · 물 꼭지 x, z(물받이 고리 위)
const LIN0 = 2.55, LIN = 3.0;   // 린넨 아래 끝(물그릇 윗단 2.45 바로 위) · 높이 30cm 두 겹 — 물에 안 잠김
const HB = LIN0 + LIN + 0.45;   // 머리 아래 끝(60cm) · 전체 72cm
const ELEC = [WIRE[0], WIRE[1] + 0.07], TUBE = [WIRE[0], WIRE[1] - 0.07];   // X자 뒤 기둥: 앞 골(서랍 쪽) = 전선 · 홀 센서 / 뒤 골 = 빨아올리는 실리콘 관
const FLOAT = [0, -0.93];   // 뜨개 길 — 서랍 뒷벽, 기둥 앞 골 바로 앞

// ③ 아래 받침: 숨은 미니 바퀴 4개 · 겉판 거는 홈 · 기둥 3개(앞은 서랍 자리라 비움 · 뒤쪽은 속이 전선 | 관) · 심 받침 고리 · 서랍 레일 · 뒤 꼭지 · 습도 센서 · 홀 센서 2개
part('③ 아래 받침 · 기둥 · 센서', '행주로 닦기', 0, 0, 0, -0.2, g => {
  const foot = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 96), M.tw); foot.rotation.x = -Math.PI / 2; foot.position.y = 0.01; g.add(foot);
  const footW = cyl(1.25, 1.25, 0.12, M.tw, 96, true); footW.position.y = 0.06; g.add(footW);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.23, 0.03, 8, 96), M.tw); lip.rotation.x = Math.PI / 2; lip.position.y = 0.14; g.add(lip);   // 겉판 아랫단을 거는 홈
  const seat = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.035, 8, 96), M.tw); seat.rotation.x = Math.PI / 2; seat.position.y = 2.5; g.add(seat);   // 가운데 린넨 칸을 얹는 고리(서랍 위)
  [-1, 1].forEach(sx => { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 1.0), M.tw); rail.position.set(sx * 1.13, 0.16, 0); g.add(rail); });   // 서랍 레일
  const wire = new THREE.Mesh(new THREE.BoxGeometry(0.03, HB - 0.1, 0.03), M.ptc); wire.position.set(ELEC[0] - 0.03, HB / 2, ELEC[1]); g.add(wire);   // 앞 골 속 전선
  [-0.08, -0.03].forEach(dx => { const pin = cyl(0.02, 0.02, 0.03, M.mag, 12); pin.position.set(ELEC[0] + dx + 0.05, HB + 0.01, ELEC[1]); g.add(pin); });   // 머리와 잇는 전기 접점
  const tube = cyl(0.025, 0.025, HB - 0.1, M.pipe, 12); tube.position.set(TUBE[0], HB / 2 + 0.05, TUBE[1]); g.add(tube);   // 뒤 골 속 빨아올리는 실리콘 관(날개 두 장 건너)
  const cpl = cyl(0.045, 0.045, 0.06, M.pipe, 16); cpl.position.set(TUBE[0], HB - 0.01, TUBE[1]); g.add(cpl);    // 위 끝 고무링 물 이음새
  const nip = cyl(0.03, 0.03, 0.1, M.pipe, 12); nip.rotation.x = Math.PI / 2; nip.position.set(WIRE[0] + 0.22, 0.2, WIRE[1] + 0.05); g.add(nip);   // 서랍 뒤 마개가 밀어 넣으면 꽂히는 꼭지
  for (let i = 1; i < 4; i++) {   // 앞(i=0) 기둥은 없음 — 서랍이 지나감
    const a = i * Math.PI / 2;
    if (i === 2) {   // 뒤쪽 기둥 = X자 단면: 앞 골 전선 · 센서, 뒤 골 실리콘 관 — 겉판 자석(옆 기둥)과 멀고, 덜 휨
      [Math.PI / 4, -Math.PI / 4].forEach(r => { const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, HB, 0.03), M.tw); blade.position.set(WIRE[0], HB / 2, WIRE[1]); blade.rotation.y = r; g.add(blade); });
      continue;
    }
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, HB, 0.08), M.tw);
    post.position.set(Math.sin(a) * 1.17, HB / 2, Math.cos(a) * 1.17); g.add(post);
    if (i % 2) MAG_Y.forEach(y => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.16), M.mag); m.position.set(Math.sin(a) * 1.22, y, 0); g.add(m); });
  }
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; const w = cyl(0.1, 0.1, 0.06, M.dark, 24); w.rotation.z = Math.PI / 2; w.position.set(Math.sin(a) * 0.95, -0.02, Math.cos(a) * 0.95); g.add(w); }   // 숨은 미니 바퀴 4개(앞 2개 잠금)
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.1), M.dark); latch.position.set(0, 0.03, 0.75); g.add(latch);   // 받침 아래 숨은 비상 걸쇠(손으로 밀어 서랍 풀기)
  const hallTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.05), M.grille); hallTop.position.set(ELEC[0], 2.05, ELEC[1]); g.add(hallTop);   // 가득 참 홀 센서 — X자 기둥 앞 골
  const hall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.05), M.grille); hall.position.set(ELEC[0], 0.35, ELEC[1]); g.add(hall);   // 물 없음 홀 센서 — 같은 골(물 밖)
  const rh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.04), M.grille); rh.position.set(0.5, 2.62, 1.0); g.add(rh);           // 습도 센서(들어오는 바깥 공기)
});
// ④ 물그릇 서랍 7L(Ø22 · 깊이 23cm) + 뜨개(속에 자석) — 앞면 · 세로 물 높이 창 · 배수 마개 · 손잡이 홈 · 뒤 실리콘 마개. 전선 · 전극 없음
part('④ 물그릇 서랍 7L · 자석 뜨개', '식기세척기', 0.15, 0, 0, 1.2, g => {
  const wall = cyl(1.1, 1.06, 2.3, M.bowl, 96, true); wall.position.y = 1.15; g.add(wall);
  const floor = cyl(1.06, 1.06, 0.04, M.bowl, 96); floor.position.y = 0.02; g.add(floor);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.03, 8, 96), M.bowl); lip.rotation.x = Math.PI / 2; lip.position.y = 2.3; g.add(lip);
  const water = cyl(1.09, 1.05, 1.9, M.water, 96); water.position.y = 0.98; g.add(water);
  const front = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.3, 64, 1, true, -1.5, 3.0), M.tw); front.position.y = 1.15; g.add(front);   // 서랍 앞면(겉판과 같은 둥근 면)
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.9, 0.03), M.win); win.position.set(0.42, 1.15, 1.19); win.rotation.y = 0.34; g.add(win);   // 세로 물 높이 창
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.06), M.dark); grip.position.set(0, 2.18, 1.24); g.add(grip);   // 손잡이 홈
  const drain = cyl(0.07, 0.07, 0.08, M.pipe, 20); drain.rotation.x = Math.PI / 2; drain.position.set(0, 0.18, 1.27); g.add(drain);   // 앞 배수 마개 — 물이 다 빠져 뜨개가 내려가야 서랍 걸쇠가 풀림
  const guide = cyl(0.09, 0.09, 2.25, M.pp, 24, true); guide.position.set(FLOAT[0], 1.15, FLOAT[1]); g.add(guide);   // 뜨개 길(서랍 뒷벽 홈 — 기둥 앞 골 센서와 벽 하나 사이)
  const fl = cyl(0.07, 0.07, 0.2, M.tw, 24); fl.position.set(FLOAT[0], 1.8, FLOAT[1]); g.add(fl);
  const fm = cyl(0.05, 0.05, 0.06, M.mag, 16); fm.position.set(FLOAT[0], 1.8, FLOAT[1] - 0.04); g.add(fm);
  const strip = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, 0.06, 64, 1, true, -1.3, 2.6), M.mag); strip.position.y = 2.28; g.add(strip);   // 서랍 앞면 위쪽 테 속 철판 — 앞 겉판 아랫단 자석이 붙음
  const plug = cyl(0.06, 0.06, 0.05, M.pipe, 16); plug.rotation.x = Math.PI / 2; plug.position.set(WIRE[0] + 0.22, 0.05, WIRE[1] + 0.12); g.add(plug);   // 뒤 실리콘 마개(당기면 닫힘)
}).dz = 2.6;
// ②-a 린넨 틀: 두 겹 주름 린넨(물그릇 위 30cm, 물에 안 잠김) + 맨 위 물받이 고리 + 덮개 판 — 뒤쪽 홈으로 붓는 관이 지나감
part('② 린넨 틀 · 린넨 30cm 두 겹', '식기세척기 · 린넨은 세탁기', LIN0, 1.0, -3.0, 0.5, g => {
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const r = new THREE.Mesh(new THREE.BoxGeometry(0.035, LIN + 0.1, 0.035), M.pp); r.position.set(Math.sin(a) * 1.0, LIN / 2, Math.cos(a) * 1.0); g.add(r); }
  const t0 = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.028, 8, 96), M.pp); t0.rotation.x = Math.PI / 2; t0.position.y = 0.0; g.add(t0);
  const seal = new THREE.Mesh(new THREE.RingGeometry(0.5, 1.02, 96), M.pp); seal.rotation.x = -Math.PI / 2; seal.position.y = LIN + 0.05; g.add(seal);   // 덮개 판 + 고무 테
  const trough = cyl(1.02, 1.02, 0.08, M.pipe, 96, true); trough.position.y = LIN + 0.11; g.add(trough);   // 물받이 고리(바닥 작은 구멍으로 린넨 위에 고루 떨어뜨림)
  const troughIn = cyl(0.84, 0.84, 0.08, M.pipe, 96, true); troughIn.position.y = LIN + 0.11; g.add(troughIn);
  const lin = pleated(1.0, LIN, 0.12, 56, M.linen); lin.position.y = LIN / 2; g.add(lin);   // 주름을 깊게 · 촘촘히(넓이 늘림)
  const lin2 = pleated(0.84, LIN, 0.1, 48, M.linen); lin2.position.y = LIN / 2; lin2.rotation.y = 0.03; g.add(lin2);   // 안쪽 둘째 겹 — 넓이 · 머금는 물 두 배
  const wet = pleated(1.005, 0.5, 0.12, 56, M.wet); wet.position.y = 0.25; g.add(wet);     // 아래쪽이 더 젖음 — 떨어지는 물은 서랍으로
});
// ②-b 굴뚝: 따로 빠지는 짧은 토막 + 손잡이
part('② 굴뚝 · 손잡이', '식기세척기', LIN0 + LIN + 0.15, 2.4, -2.4, 0.4, g => {
  const chim = cyl(0.5, 0.5, 0.48, M.pp, 64, true); chim.position.y = 0.24; g.add(chim);
  const flange = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 64), M.pp); flange.rotation.x = -Math.PI / 2; flange.position.y = 0.01; g.add(flange);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 32, Math.PI), M.pp); handle.position.y = 0.48; g.add(handle);
});
// ⑤ 붓는 관: 머리를 지나지 않고 뒤쪽 기둥 옆에서 곧게 내려가 물그릇 윗단 안쪽으로 꺾임(서랍이 빠지게 그릇 속까지는 안 들어감) · 납작한 관 · 빼서 식기세척기
part('⑤ 붓는 관', '식기세척기', 2.52, 2.0, 2.6, 2.0, g => {
  const pipe = new THREE.Mesh(new THREE.BoxGeometry(0.36, HB - 2.52, 0.14), M.pipe2); pipe.position.set(FILL[0], (HB - 2.52) / 2, FILL[1]); g.add(pipe);
  const lipIn = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.2), M.pipe2); lipIn.position.set(FILL[0], 0.0, FILL[1] + 0.15); lipIn.rotation.x = -0.5; g.add(lipIn);   // 아래 끝 — 안쪽으로 꺾여 그릇 벽을 타고 흐름(튀지 않음)
  const cup = cyl(0.2, 0.14, 0.06, M.pipe2, 32, true); cup.position.set(FILL[0], HB - 2.5, FILL[1]); g.add(cup);   // 위 끝 — 머리 테 깔때기 구멍 아래 받는 입
}).dz = -0.6;
// ① 머리: 윗띠(음각) · 팬 · PTC 히터 고리(80W) · 기판 · 날개 고리 · 가운데 덮개 · 뒤쪽 붓는 뚜껑 Ø6cm(벽 두른 구멍으로 관 입에 바로) · 펌프 칸(펌프 물길 속 UV-C 관) · 버튼
part('① 머리 · 팬 · PTC 히터 · 펌프', '행주로 닦기', HB, 2.2, 0, 0.7, g => {
  const collar = cyl(1.25, 1.25, 1.2, M.collar, 128, true); collar.position.y = 0.6; g.add(collar);
  const floor = new THREE.Mesh(new THREE.RingGeometry(0.5, 1.25, 96), M.tw); floor.rotation.x = Math.PI / 2; floor.position.y = 0.01; g.add(floor);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 0.16), M.dark); b.rotation.y = i * Math.PI * 2 / 9; b.position.y = 0.45; b.translateX(0.5); g.add(b); }
  const motor = cyl(0.22, 0.22, 0.2, M.dark, 32); motor.position.y = 0.55; g.add(motor);
  const shaft = cyl(0.13, 0.12, 1.1, M.pp, 32, true); shaft.position.set(FILL[0], 0.55, FILL[1]); g.add(shaft);   // 붓는 구멍 — 테 깔때기 홈이 모이는 곳 · 위아래 뚫린 벽 두른 통로(전기부와 완전히 떨어짐)
  const can = cyl(0.8, 0.8, 0.62, M.pp, 64, true); can.position.y = 0.66; g.add(can);   // 팬 · PTC · 기판을 두른 막힌 통(IPX4) — 붓는 물이 못 들어감
  const ptc = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.07, 10, 96), M.ptc); ptc.rotation.x = Math.PI / 2; ptc.position.y = 0.82; g.add(ptc);   // PTC 히터 고리 — 나가는 공기만 데움
  for (let i = 0; i < 24; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.3), M.ptc); const a = i / 24 * Math.PI * 2; f.position.set(Math.sin(a) * 0.72, 0.82, Math.cos(a) * 0.72); f.rotation.y = a; g.add(f); }
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.3), M.pp); box.position.set(PUMP[0], 0.24, PUMP[1]); g.add(box);   // 펌프 막힌 칸 — 바닥이 붓는 구멍 쪽으로 기울어 새는 물은 물그릇으로
  const pump = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.18), M.pump); pump.position.set(PUMP[0], 0.2, PUMP[1]); g.add(pump);   // 다이어프램 펌프 · 고무 받침
  const uv = cyl(0.035, 0.035, 0.26, M.uv, 16); uv.rotation.z = Math.PI / 2; uv.position.set(PUMP[0] - 0.05, 0.08, PUMP[1] + 0.12); g.add(uv);   // 펌프 물길 속 UV-C 관
  const leak = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.02, 0.06), M.pipe); leak.position.set(0.15, 0.04, -0.9); leak.rotation.y = -0.35; g.add(leak);   // 새는 물 홈 → 붓는 구멍
  const ptube = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 0.03), M.pipe); ptube.position.set(0.32, 0.1, -0.95); ptube.rotation.y = -0.75; g.add(ptube);   // 이음새 → 펌프
  const spout = cyl(0.025, 0.025, 0.4, M.pipe, 12); spout.position.set(PUMP[0], -0.2, PUMP[1]); g.add(spout);   // 물 꼭지 — 물받이 고리 위에 떠 있음
  // 윗면: 가운데 날개 섬은 테보다 높이 · 바깥 테는 통째로 깔때기 홈 → 뒤쪽 붓는 구멍. 어디에 부어도 홈으로 모임
  const isle = cyl(1.0, 1.0, 0.1, M.tw, 96, true); isle.position.y = 1.24; g.add(isle);   // 날개 섬 둘레 벽(테보다 1cm 높음)
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.44, 1.0, 96), M.grille); ring.rotation.x = -Math.PI / 2; ring.position.y = 1.25; g.add(ring);
  const drip = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 96), M.pipe2); drip.rotation.x = -Math.PI / 2; drip.position.y = 1.2; g.add(drip);   // 날개 아래 물받이 접시 — 날개 사이로 떨어진 물도 테 홈으로
  const gutter = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.07, 10, 96), M.pipe2); gutter.rotation.x = Math.PI / 2; gutter.scale.z = 0.5; gutter.position.y = 1.15; g.add(gutter);   // 테 깔때기 홈(뒤쪽으로 기움)
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.23, 0.025, 8, 96), M.tw); rim.rotation.x = Math.PI / 2; rim.position.y = 1.2; g.add(rim);   // 바깥 테두리(안쪽으로 굽음)
  for (let i = 0; i < 40; i++) {   // 바깥으로 기운 얇은 날개 — 날개 위 물은 바깥 테 홈으로 흘러내림
    const a = i / 40 * Math.PI * 2;
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.025), M.tw);
    s.position.set(Math.cos(a) * 0.72, 1.28, -Math.sin(a) * 0.72); s.rotation.y = a; s.rotateX(0.5); g.add(s);
  }
  const cap = cyl(0.42, 0.42, 0.05, M.tw, 64); cap.position.y = 1.3; g.add(cap);
  const hole = cyl(0.13, 0.13, 0.02, M.dark, 32); hole.position.set(FILL[0], 1.13, FILL[1]); g.add(hole);   // 테 홈이 모이는 붓는 구멍(거름망)
  const btn = cyl(0.06, 0.06, 0.02, M.tw, 32); btn.position.set(0, 1.22, 1.19); g.add(btn);           // 버튼 하나 · 불빛 없음
});
// 겉판 앞판(서랍 위 · 린넨 높이부터) · 뒤판(아래까지) — 이음선은 좌우 옆. 안쪽 가장자리 자석이 기둥 자석에 붙음(자석끼리 · N·S 엇갈림)
[['겉판 앞판 · 자석', 5.6, 0, -Math.PI / 2, 2.5], ['겉판 뒤판 · 자석', -5.8, 0, Math.PI / 2, 0]].forEach(([n, dx, dz, th, y0]) => {
  const p = part('⓪ ' + n, '물로 헹굼', 0, 0.6, dx, dx < 0 ? 1.1 : 3.4, g => {
    const half = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, HB - y0, 64, 1, true, th, Math.PI), M.shell); half.position.y = (HB + y0) / 2; g.add(half);
    [th + 0.06, th + Math.PI - 0.06].forEach(a => MAG_Y.forEach(y => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.03), M.mag); m.position.set(Math.sin(a) * 1.21, y, Math.cos(a) * 1.21); m.lookAt(0, y, 0); g.add(m); }));
  });
  p.dz = dz;
});

// 물길: 윗면 뚜껑 → 붓는 관 → 서랍 물그릇 → 뒤 꼭지 · 뒤쪽 기둥 관 → 머리 펌프(UV-C 관) → 물 꼭지 → 물받이 고리 → 린넨 따라 아래로 → 서랍으로
const flowDots = [];
for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), M.flow); s.userData.t = Math.random(); s.userData.a = Math.random() * Math.PI * 2; scene.add(s); flowDots.push(s); }
// 바람길: 옆면 구멍 → 린넨 통과 → 팬 → 굴뚝 → 날개 고리
const airArrows = [];
const arrowGeo = new THREE.ConeGeometry(0.08, 0.24, 12);
for (let i = 0; i < 60; i++) { const a = new THREE.Mesh(arrowGeo, M.air); a.userData.t = Math.random(); a.userData.a = (i % 12) / 12 * Math.PI * 2; a.userData.h = 2.3 + (i % 5) * 0.65; scene.add(a); airArrows.push(a); }

parts.forEach(p => {
  const el = document.createElement('div'); el.className = 'xv-label';
  el.innerHTML = `<b>${p.name}</b><span class="w ${p.wash === '세탁기' ? 'w2' : p.wash.startsWith('식기세척기') ? 'w1' : 'w0'}">${p.wash}</span>`;
  labelLayer.appendChild(el); p.el = el;
});

let mode = 0, k = 0;   // 0 조립 · 1 분해 · 2 물길 · 3 바람길
const caps = [
  '조립된 모습. Ø25 × 72cm 타워. 아래 23cm는 앞으로 당겨 빼는 물그릇 서랍이고, 앞면에 세로로 가는 물 높이 창 · 손잡이 홈 · 배수 마개가 있습니다. 공기가 들어가는 진짜 구멍은 그 위 린넨 높이에만 있습니다. 머리 띠는 따뜻한 회베이지, 몸통은 무광 흰색. 윗면은 가운데 날개 섬과 그 둘레의 깔때기 테 · 버튼 하나뿐입니다. 어디에 부어도 테 홈을 따라 뒤쪽 붓는 구멍으로 모입니다. 불빛은 없습니다.',
  '매주 물그릇: 앞 배수 마개로 물을 빼면 뜨개가 내려가 서랍 걸쇠가 풀림 → ④ 서랍을 앞으로 당겨 빼서 식기세척기(빈 그릇 약 1kg · 자석 뜨개도 같이). 머리 · 심은 그대로 둡니다. 2주마다 린넨: ⓪ 앞 겉판을 당겨 뗌(자석, 물로 헹굼) → ① 머리를 들어 올림(들면 전기 접점과 물 이음새가 같이 빠지고 히터도 꺼짐) → ⑤ 붓는 관 · ② 린넨 틀 · 굴뚝을 위로 빼서 식기세척기, 린넨은 벗겨 세탁기. 물에 닿는 부품에는 전선 · 전극이 하나도 없습니다. 관 · 펌프 속은 한 달에 한 번 구연산 세척 모드로 씻습니다.',
  '물길: 윗면 아무 데나 부음 → 바깥 테 깔때기 홈 → 뒤쪽 붓는 구멍(팬 · PTC · 기판은 막힌 통 속이라 닿지 않음) → 뒤쪽 기둥 옆 붓는 관을 곧게 내려가 → 물그릇 윗단에서 안쪽으로 꺾여 벽을 타고 바닥으로(튀지 않음). 앞면 물 높이 창을 보며 붓고, 가득 차면 알림음 · 윗단 4cm 여유가 받아 밖으로 안 넘침. 물그릇 → 뒤 꼭지 → X자 뒤 기둥의 뒤 골 실리콘 관(전선 · 홀 센서는 맞은편 앞 골) → 머리의 막힌 칸 속 펌프(몇 분에 10초씩) → 펌프 물길 속 UV-C 관 → 물 꼭지 → 린넨 맨 위 물받이 고리 → 두 겹 린넨 30cm를 타고 내려가며 적시고 남은 물은 아래 서랍으로 떨어집니다. 린넨은 물에 잠기지 않습니다. 머리 칸에서 새는 물도 붓는 구멍으로 흘러 물그릇에 떨어집니다.',
  '바람길: 린넨 높이의 옆면 작은 구멍 → 젖은 린넨을 뚫고 안으로(덮개 판이 린넨 위를 막아 새지 않음) → 굴뚝 → 머리의 팬 → 팬 바로 위 PTC 히터 고리(80W)에서 찬 기운을 덜어 → 윗면 날개 고리로 넓게 흩뿌림. 물은 데우지 않고 나가는 공기만 데워, 하얀 김이 없고 찬 바람을 던 기화식입니다.',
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
    if (t < 0.15) { const u = t / 0.15; s.position.set(FILL[0], HB + 1.2 - u * (HB + 0.8), FILL[1] + (u > 0.75 ? (u - 0.75) * 0.8 : 0)); }               // 테 깔때기 → 붓는 관 → 물그릇 안쪽 벽
    else if (t < 0.4) { const u = (t - 0.15) / 0.25; s.position.set(TUBE[0], 0.15 + u * (HB - 0.05), TUBE[1]); }                            // X자 기둥 뒤 골 실리콘 관으로 위로
    else if (t < 0.48) { const u = (t - 0.4) / 0.08; s.position.set(TUBE[0] + (PUMP[0] - TUBE[0]) * u, HB + 0.1, TUBE[1] + (PUMP[1] - TUBE[1]) * u); }   // 머리 펌프
    else if (t < 0.58) { const u = (t - 0.48) / 0.1; s.position.set(PUMP[0], HB + 0.1 - u * 0.45, PUMP[1]); }                                     // 물 꼭지 → 물받이 고리
    else { const u = (t - 0.58) / 0.42; const rr = s.userData.a > Math.PI ? 0.86 : 0.98; s.position.set(Math.sin(a) * rr, LIN0 + LIN - 0.05 - u * (LIN + 0.4), Math.cos(a) * rr); }                             // 린넨 따라 아래로 → 서랍으로 떨어짐
  });
  ease(M.air, mode === 3 ? 0.85 : 0, dt);
  airArrows.forEach(ar => {
    ar.userData.t = (ar.userData.t + dt * 0.3) % 1; const t = ar.userData.t, a = ar.userData.a, h = ar.userData.h;
    if (t < 0.3) { const u = t / 0.3; const r = 2.3 - u * 1.9; ar.position.set(Math.sin(a) * r, h, Math.cos(a) * r); ar.lookAt(0, h, 0); ar.rotateX(Math.PI / 2); }
    else if (t < 0.8) { const u = (t - 0.3) / 0.5; ar.position.set(Math.sin(a) * 0.28, h + u * (HB + 1.1 - h), Math.cos(a) * 0.28); ar.rotation.set(0, 0, 0); }   // 굴뚝 → 머리 팬
    else { const u = (t - 0.8) / 0.2; const r = 0.5 + u * 1.2, y = HB + 1.2 + u * 0.8; ar.position.set(Math.sin(a) * r, y, Math.cos(a) * r); ar.lookAt(Math.sin(a) * (r + 1), y + 0.7, Math.cos(a) * (r + 1)); ar.rotateX(Math.PI / 2); }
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
