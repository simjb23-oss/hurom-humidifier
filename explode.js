import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 휴롬 린넨 가습기 · 구조 3D — 타워형 Ø25×60cm · 세 층(머리 / 가운데 심 / 아래 받침) + 자석 겉판 2장
// 단위 1 = 10cm. 물그릇 7L(Ø22 · 깊이 19cm) → 주름 린넨(물그릇 위로 22cm). 머리 펌프가 린넨 맨 위 물받이 고리에 물을 떨어뜨려 위에서 적심
// 뒤쪽 통로: 받침과 한 몸인 뒤쪽 뼈대 기둥 속을 벽으로 나눠 한쪽은 전선, 한쪽은 빨아올리는 관. 위 끝에 전기 접점과 고무링 물 이음새를 벽 건너 따로 둠
// 머리 펌프: 다이어프램 · 막힌 칸 · 고무 받침 · 몇 분에 10초씩. 새는 물은 뒤쪽 통로로 받침에. 물 꼭지는 물받이 고리 위에 떠 있어 머리를 들면 그대로 빠짐
// 붓는 길: 윗면 뒤쪽 뚜껑 → 머리의 벽 두른 깔때기 → 린넨 뒤 틈으로 물그릇에 바로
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
const MAG_Y = [1.8, 3.1, 4.4];   // 자석 높이(좌우 3개씩) — 받침 홀 센서 10cm 안에는 자석 없음, 아래는 받침 홈에 걸침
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

// 세 층: ① 머리(팬 · 기판 · 버튼 · 날개 고리) ② 가운데 심(린넨 틀 · 린넨 · 굴뚝 — 전선 · 호스 없음) ③ 아래 받침(기둥 · 센서 · 물그릇 · 뜨개)
// 씻는 순서: 겉판 떼기 → 머리 들기 → 가운데 심 빼기 → 물그릇 빼기
const FILL = [-0.25, -1.08];   // 뒤쪽 붓는 길 자리 x, z
const WIRE = [0, -1.17];  // 뒤쪽 통로(뒤쪽 뼈대 기둥) x, z — 왼쪽 전선 | 벽 | 오른쪽 관
const PUMP = [0.62, -0.72];   // 머리 펌프 · 물 꼭지 x, z(물받이 고리 위)

// ③ 아래 받침: 숨은 미니 바퀴 4개 · 바닥 고리 · 겉판 거는 홈 · 기둥 4개(뒤쪽 하나는 속이 전선 | 관으로 나뉨 · 위 끝 접점 · 물 이음새) · 물그릇 꼭지 · 습도 센서 · 뜨개 홀 센서
part('③ 아래 받침 · 기둥 · 센서', '행주로 닦기', 0, 0, 0, -0.2, g => {
  const foot = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 96), M.tw); foot.rotation.x = -Math.PI / 2; foot.position.y = 0.01; g.add(foot);
  const footW = cyl(1.25, 1.25, 0.12, M.tw, 96, true); footW.position.y = 0.06; g.add(footW);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.23, 0.03, 8, 96), M.tw); lip.rotation.x = Math.PI / 2; lip.position.y = 0.14; g.add(lip);   // 겉판 아랫단을 거는 홈
  const wire = new THREE.Mesh(new THREE.BoxGeometry(0.03, 4.7, 0.03), M.ptc); wire.position.set(WIRE[0] - 0.05, 2.4, WIRE[1]); g.add(wire);   // 전선 칸 속 선
  [-0.08, -0.03].forEach(dx => { const pin = cyl(0.02, 0.02, 0.03, M.mag, 12); pin.position.set(WIRE[0] + dx, 4.81, WIRE[1]); g.add(pin); });   // 머리와 잇는 전기 접점
  const tube = cyl(0.025, 0.025, 4.7, M.pipe, 12); tube.position.set(WIRE[0] + 0.05, 2.45, WIRE[1]); g.add(tube);   // 벽 건너 빨아올리는 관
  const cpl = cyl(0.045, 0.045, 0.06, M.pipe, 16); cpl.position.set(WIRE[0] + 0.05, 4.79, WIRE[1]); g.add(cpl);    // 위 끝 고무링 물 이음새
  const feed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.3), M.pipe); feed.position.set(WIRE[0] + 0.05, 0.1, WIRE[1] + 0.15); g.add(feed);
  const nip = cyl(0.03, 0.03, 0.08, M.pipe, 12); nip.position.set(WIRE[0] + 0.05, 0.12, WIRE[1] + 0.3); g.add(nip);   // 물그릇 마개가 꽂히는 꼭지
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    const post = new THREE.Mesh(new THREE.BoxGeometry(i === 2 ? 0.2 : 0.08, 4.8, i === 2 ? 0.1 : 0.08), M.tw);   // 뒤쪽(i=2)은 전선 | 관 두 칸
    post.position.set(Math.sin(a) * 1.17, 2.4, Math.cos(a) * 1.17); g.add(post);
    if (i % 2) MAG_Y.forEach(y => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.16), M.mag); m.position.set(Math.sin(a) * 1.22, y, 0); g.add(m); });
  }
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; const w = cyl(0.1, 0.1, 0.06, M.dark, 24); w.rotation.z = Math.PI / 2; w.position.set(Math.sin(a) * 0.95, -0.02, Math.cos(a) * 0.95); g.add(w); }   // 숨은 미니 바퀴 4개(앞 2개 잠금)
  const drain = cyl(0.07, 0.07, 0.08, M.pipe, 20); drain.rotation.x = Math.PI / 2; drain.position.set(0, 0.07, 1.2); g.add(drain);   // 앞 배수 마개
  const hallTop = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.06), M.grille); hallTop.position.set(-0.75, 1.95, -0.93); g.add(hallTop);   // 가득 참 홀 센서
  const hall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.06), M.grille); hall.position.set(-0.75, 0.35, -0.93); g.add(hall);   // 뜨개 홀 센서(물 밖)
  const rh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.04), M.grille); rh.position.set(0.5, 0.25, 1.2); g.add(rh);           // 습도 센서(들어오는 바깥 공기)
});
// ④ 물그릇 7L(깊이 19cm) + 뜨개(속에 자석) — 전선 · 전극 없음 · 바닥 뒤쪽 실리콘 마개(받침 꼭지에 꽂힘, 들면 닫힘)
part('④ 물그릇 7L · 자석 뜨개', '식기세척기', 0.15, 0, 3.0, 1.2, g => {
  const wall = cyl(1.12, 1.08, 1.9, M.bowl, 96, true); wall.position.y = 0.95; g.add(wall);
  const floor = cyl(1.08, 1.08, 0.04, M.bowl, 96); floor.position.y = 0.02; g.add(floor);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.03, 8, 96), M.bowl); lip.rotation.x = Math.PI / 2; lip.position.y = 1.9; g.add(lip);
  const water = cyl(1.07, 1.06, 1.75, M.water, 96); water.position.y = 0.9; g.add(water);
  [0.92, 1.05].forEach(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 96), M.pp); t.rotation.x = Math.PI / 2; t.position.y = 0.06; g.add(t); });
  const guide = cyl(0.13, 0.13, 1.85, M.pp, 24, true); guide.position.set(-0.75, 0.95, -0.72); g.add(guide);   // 뜨개 길(벽 홈)
  const fl = cyl(0.1, 0.1, 0.2, M.tw, 24); fl.position.set(-0.75, 1.65, -0.72); g.add(fl);
  const fm = cyl(0.05, 0.05, 0.06, M.mag, 16); fm.position.set(-0.75, 1.65, -0.72); g.add(fm);
  const plug = cyl(0.06, 0.06, 0.05, M.pipe, 16); plug.position.set(WIRE[0] + 0.05, 0.0, WIRE[1] + 0.3); g.add(plug);   // 실리콘 마개
});
// ② 가운데 심: 린넨 틀 + 주름 린넨(물그릇 위로 22cm) + 맨 위 물받이 고리 + 덮개 판(바람이 린넨만 지나게) + 굴뚝 + 손잡이 — 전선 · 호스 없음
part('② 가운데 심 · 주름 린넨 22cm · 물받이 고리', '식기세척기 · 린넨은 세탁기', 0.2, 1.0, -3.0, 3.2, g => {
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const r = new THREE.Mesh(new THREE.BoxGeometry(0.035, 4.05, 0.035), M.pp); r.position.set(Math.sin(a) * 1.0, 2.025, Math.cos(a) * 1.0); g.add(r); }
  const t0 = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.028, 8, 96), M.pp); t0.rotation.x = Math.PI / 2; t0.position.y = 0.02; g.add(t0);
  const seal = new THREE.Mesh(new THREE.RingGeometry(0.5, 1.1, 96), M.pp); seal.rotation.x = -Math.PI / 2; seal.position.y = 4.07; g.add(seal);   // 덮개 판 + 고무 테
  const trough = cyl(1.08, 1.08, 0.08, M.pipe, 96, true); trough.position.y = 4.13; g.add(trough);   // 물받이 고리(바닥 작은 구멍으로 린넨 위에 고루 떨어뜨림)
  const troughIn = cyl(0.88, 0.88, 0.08, M.pipe, 96, true); troughIn.position.y = 4.13; g.add(troughIn);
  const dry = pleated(1.02, 2.2, 0.12, 56, M.linen); dry.position.y = 2.95; g.add(dry);   // 주름을 깊게 · 촘촘히(넓이 늘림)
  const wet = pleated(1.02, 1.85, 0.12, 56, M.wet); wet.position.y = 0.925; g.add(wet);
  const chim = cyl(0.5, 0.5, 0.53, M.pp, 64, true); chim.position.y = 4.335; g.add(chim);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 32, Math.PI), M.pp); handle.position.y = 4.57; g.add(handle);
});
// ① 머리: 윗띠(음각) · 팬 · PTC 히터 고리(팬 바로 위, 80W) · 기판 · UV-C · 날개 고리 · 가운데 덮개 · 뒤쪽 물 붓는 뚜껑 · 버튼 — 위로 들어 올림
part('① 머리 · 팬 · PTC 히터 · 펌프', '행주로 닦기', 4.8, 2.2, 0, 0.7, g => {
  const collar = cyl(1.25, 1.25, 1.2, M.collar, 128, true); collar.position.y = 0.6; g.add(collar);
  const floor = new THREE.Mesh(new THREE.RingGeometry(0.5, 1.25, 96), M.tw); floor.rotation.x = Math.PI / 2; floor.position.y = 0.01; g.add(floor);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 0.16), M.dark); b.rotation.y = i * Math.PI * 2 / 9; b.position.y = 0.45; b.translateX(0.5); g.add(b); }
  const motor = cyl(0.22, 0.22, 0.2, M.dark, 32); motor.position.y = 0.55; g.add(motor);
  const wallW = cyl(0.16, 0.16, 1.2, M.pp, 24, true); wallW.position.set(FILL[0], 0.6, FILL[1] + 0.1); g.add(wallW);   // 붓는 깔때기를 머리 전기부와 막는 벽
  const ptc = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.07, 10, 96), M.ptc); ptc.rotation.x = Math.PI / 2; ptc.position.y = 0.82; g.add(ptc);   // PTC 히터 고리 — 나가는 공기만 데움
  for (let i = 0; i < 24; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.3), M.ptc); const a = i / 24 * Math.PI * 2; f.position.set(Math.sin(a) * 0.78, 0.82, Math.cos(a) * 0.78); f.rotation.y = a; g.add(f); }
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.3), M.pp); box.position.set(PUMP[0], 0.24, PUMP[1]); g.add(box);   // 펌프 막힌 칸
  const pump = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.18), M.pump); pump.position.set(PUMP[0], 0.2, PUMP[1]); g.add(pump);   // 다이어프램 펌프 · 고무 받침
  const ptube = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.03, 0.03), M.pipe); ptube.position.set(0.32, 0.1, -0.95); ptube.rotation.y = -0.75; g.add(ptube);   // 이음새 → 펌프
  const spout = cyl(0.025, 0.025, 0.4, M.pipe, 12); spout.position.set(PUMP[0], -0.2, PUMP[1]); g.add(spout);   // 물 꼭지 — 물받이 고리 위에 떠 있음
  const uv = cyl(0.06, 0.06, 0.03, M.uv, 24); uv.position.set(-0.3, 0.0, 0.0); g.add(uv);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.44, 1.12, 96), M.grille); ring.rotation.x = -Math.PI / 2; ring.position.y = 1.19; g.add(ring);
  const rim = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.25, 96), M.tw); rim.rotation.x = -Math.PI / 2; rim.position.y = 1.2; g.add(rim);
  for (let i = 0; i < 48; i++) {   // 바깥으로 기운 얇은 날개(뒤쪽 붓는 뚜껑 자리는 비움)
    const a = i / 48 * Math.PI * 2; if (Math.abs(a - Math.PI * 0.5) < 0.35) continue;
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.025), M.tw);
    s.position.set(Math.cos(a) * 0.78, 1.2, -Math.sin(a) * 0.78); s.rotation.y = a; s.rotateX(0.5); g.add(s);
  }
  const cap = cyl(0.42, 0.42, 0.05, M.tw, 64); cap.position.y = 1.22; g.add(cap);
  const lid = cyl(0.17, 0.17, 0.05, M.tw, 32); lid.position.set(FILL[0], 1.23, FILL[1] + 0.1); g.add(lid);   // 뒤쪽 물 붓는 뚜껑
  const btn = cyl(0.06, 0.06, 0.02, M.tw, 32); btn.position.set(0, 1.22, 1.19); g.add(btn);           // 버튼 하나 · 불빛 없음
});
// 겉판 앞판 · 뒤판 — 이음선은 좌우 옆. 안쪽 가장자리 자석이 기둥 자석에 붙음(자석끼리 · N·S 엇갈림)
[['겉판 앞판 · 자석', 5.6, 0, -Math.PI / 2], ['겉판 뒤판 · 자석', -5.8, 0, Math.PI / 2]].forEach(([n, dx, dz, th]) => {
  const p = part('⓪ ' + n, '물로 헹굼', 0, 0.6, dx, dx < 0 ? 4.6 : 2.4, g => {
    const half = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 4.8, 64, 1, true, th, Math.PI), M.shell); half.position.y = 2.4; g.add(half);
    [th + 0.06, th + Math.PI - 0.06].forEach(a => MAG_Y.forEach(y => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.03), M.mag); m.position.set(Math.sin(a) * 1.21, y, Math.cos(a) * 1.21); m.lookAt(0, y, 0); g.add(m); }));
  });
  p.dz = dz;
});

// 물길: 윗면 뚜껑 → 깔때기 → 물그릇 → 뒤쪽 기둥 관 → 머리 펌프 → 물 꼭지 → 물받이 고리 → 린넨 따라 아래로
const flowDots = [];
for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), M.flow); s.userData.t = Math.random(); s.userData.a = Math.random() * Math.PI * 2; scene.add(s); flowDots.push(s); }
// 바람길: 옆면 구멍 → 린넨 통과 → 팬 → 굴뚝 → 날개 고리
const airArrows = [];
const arrowGeo = new THREE.ConeGeometry(0.08, 0.24, 12);
for (let i = 0; i < 60; i++) { const a = new THREE.Mesh(arrowGeo, M.air); a.userData.t = Math.random(); a.userData.a = (i % 12) / 12 * Math.PI * 2; a.userData.h = 2.3 + (i % 5) * 0.45; scene.add(a); airArrows.push(a); }

parts.forEach(p => {
  const el = document.createElement('div'); el.className = 'xv-label';
  el.innerHTML = `<b>${p.name}</b><span class="w ${p.wash === '세탁기' ? 'w2' : p.wash.startsWith('식기세척기') ? 'w1' : 'w0'}">${p.wash}</span>`;
  labelLayer.appendChild(el); p.el = el;
});

let mode = 0, k = 0;   // 0 조립 · 1 분해 · 2 물길 · 3 바람길
const caps = [
  '조립된 모습. 공기가 들어가는 진짜 구멍은 린넨 높이에만 있고, 위쪽은 같은 무늬의 막힌 구멍입니다. Ø25 × 60cm 타워. 머리 띠는 따뜻한 회베이지, 아래 몸통은 무광 흰색이고 옆면 1mm 안팎의 작은 구멍 · 윗띠 음각 「HUROM」 · 윗면 날개 고리 · 뒤쪽 물 붓는 뚜껑 · 버튼 하나만 보입니다. 불빛은 없습니다.',
  '씻는 순서 4단계: ⓪ 겉판 앞 · 뒤를 당겨 뗌(자석, 물로 헹굼) → ① 머리를 들어 올림(팬 · PTC 히터 · 펌프 · 기판, 행주로 닦기 · 들면 전기 접점과 물 이음새가 같이 빠지고 히터도 꺼짐) → ② 가운데 심을 손잡이로 쑥 뺌(린넨 틀 · 물받이 고리 · 굴뚝은 식기세척기, 린넨은 벗겨 세탁기) → ③ 물그릇 7L를 빼서 식기세척기(바닥 실리콘 마개는 들면 닫힘 · 자석 뜨개도 같이). 가운데 심과 물그릇에는 전선 · 호스 · 전극이 하나도 없습니다. 뒤쪽 뼈대 기둥 속은 벽으로 나뉘어 한쪽은 전선, 한쪽은 빨아올리는 관입니다. 관 · 펌프 속은 한 달에 한 번 구연산 세척 모드로 씻습니다.',
  '물길: 윗면 뒤쪽 뚜껑으로 부은 물 → 벽으로 막힌 깔때기 → 덮개 판 · 물받이 고리 뒤쪽 홈 → 물그릇 7L(가득 차면 알림음 · 넘친 물은 넘침 구멍으로 · 물 갈기는 앞 배수 마개) → 바닥 마개 · 받침 꼭지 → 뒤쪽 기둥 속 관 → 위 끝 고무링 이음새 → 머리의 막힌 칸 속 펌프(몇 분에 10초씩) → 물 꼭지 → 린넨 맨 위 물받이 고리 → 린넨 22cm를 타고 내려가며 고루 적시고 남은 물은 물그릇으로. 물이 떨어지면 뜨개 속 자석이 내려가고 물 밖의 홀 센서가 읽어 펌프를 멈추고 알림음을 냅니다.',
  '바람길: 린넨 높이의 옆면 작은 구멍 → 젖은 린넨을 뚫고 안으로(덮개 판이 린넨 위를 막아 새지 않음) → 가운데 굴뚝 → 머리의 팬 → 팬 바로 위 PTC 히터 고리(80W)에서 찬 기운을 덜어 → 윗면 날개 고리로 넓게 흩뿌림. 물은 데우지 않고 나가는 공기만 데워, 하얀 김이 없고 찬 바람을 던 기화식입니다.',
];
function setMode(m) { mode = m; btns.forEach((b, i) => b.classList.toggle('on', i === m)); cap.textContent = caps[m]; }
btns.forEach((b, i) => b.addEventListener('click', () => setMode(i)));
setMode(0);

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
camera.position.set(13, 9, 21); controls.target.set(0, 3.0, 0);
const v = new THREE.Vector3();
let last = performance.now();
const ease = (m, to, dt) => { m.opacity += (to - m.opacity) * Math.min(1, dt * 5); };
function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  resize();
  const kt = mode === 1 ? 1 : 0; k += (kt - k) * Math.min(1, dt * 4);
  parts.forEach(p => { p.g.position.y = p.y0 + p.dy * k; p.g.position.x = p.dx * k; p.g.position.z = p.dz * k; });
  controls.target.y = 3.0 + 1.0 * k;
  const see = mode >= 2;   // 물길 · 바람길: 겉을 비춰 안을 보임
  ease(M.shell, see ? 0.12 : 1, dt); ease(M.collar, see ? 0.25 : 1, dt); ease(M.tw, see ? 0.25 : 1, dt); ease(M.grille, see ? 0.25 : 1, dt); ease(M.mag, see ? 0.2 : 1, dt); ease(M.ptc, see ? 1 : 0.95, dt); ease(M.water, see ? 0.6 : 0.5, dt);
  ease(M.linen, see ? 0.45 : 0.94, dt); M.wet.opacity = M.linen.opacity;
  ease(M.flow, mode === 2 ? 0.9 : 0, dt);
  flowDots.forEach(s => {
    s.userData.t = (s.userData.t + dt * 0.14) % 1; const t = s.userData.t, a = s.userData.a;
    if (t < 0.15) { const u = t / 0.15; s.position.set(FILL[0], 6.0 - u * 4.8, FILL[1]); }                                                  // 뒤쪽 뚜껑 → 깔때기 → 물그릇
    else if (t < 0.4) { const u = (t - 0.15) / 0.25; s.position.set(WIRE[0] + 0.05, 0.15 + u * 4.75, WIRE[1]); }                            // 뒤쪽 기둥 관으로 위로
    else if (t < 0.48) { const u = (t - 0.4) / 0.08; s.position.set(WIRE[0] + 0.05 + (PUMP[0] - WIRE[0] - 0.05) * u, 4.9, WIRE[1] + (PUMP[1] - WIRE[1]) * u); }   // 머리 펌프
    else if (t < 0.58) { const u = (t - 0.48) / 0.1; s.position.set(PUMP[0], 4.9 - u * 0.55, PUMP[1]); }                                     // 물 꼭지 → 물받이 고리
    else { const u = (t - 0.58) / 0.42; s.position.set(Math.sin(a) * 0.98, 4.3 - u * 3.9, Math.cos(a) * 0.98); }                             // 린넨 따라 아래로
  });
  ease(M.air, mode === 3 ? 0.85 : 0, dt);
  airArrows.forEach(ar => {
    ar.userData.t = (ar.userData.t + dt * 0.3) % 1; const t = ar.userData.t, a = ar.userData.a, h = ar.userData.h;
    if (t < 0.3) { const u = t / 0.3; const r = 2.3 - u * 1.9; ar.position.set(Math.sin(a) * r, h, Math.cos(a) * r); ar.lookAt(0, h, 0); ar.rotateX(Math.PI / 2); }
    else if (t < 0.8) { const u = (t - 0.3) / 0.5; ar.position.set(Math.sin(a) * 0.28, h + u * (5.9 - h), Math.cos(a) * 0.28); ar.rotation.set(0, 0, 0); }   // 굴뚝 → 머리 팬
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
