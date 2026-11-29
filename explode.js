import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// 휴롬 린넨 가습기 · 구조 3D — 타워형 Ø25×60cm · 세 층(머리 / 가운데 심 / 아래 받침) + 자석 겉판 2장
// 단위 1 = 10cm. 얕은 물그릇 2L(Ø23 · 깊이 6cm) → 주름 린넨 18cm(물그릇 위로 12cm). 아랫단이 그릇 바닥 홈까지 닿아 모세관으로 빨아올림
// 뒤쪽 고정 기둥(받침과 한 몸)에 위쪽 물통 2L(뒤쪽 반달) · 뜨개 밸브 · 잠금 핀 · 전선 · 접점. 물그릇 2L + 물통 2L = 약 4L(8시간+). 젖는 부품에는 접점 없음
// 바람: 옆면 작은 구멍 → 린넨을 뚫고 안으로 → 팬 → PTC 히터 고리 80W(+3~4°C) → 윗면 날개 고리. 움직이는 부품은 팬 하나 · 물은 데우지 않음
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
  tank: new THREE.MeshPhysicalMaterial({ color: 0xf2f7fb, roughness: 0.3, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }),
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
// 반달(부채꼴 고리) 기둥 — 뒤쪽(-z) 가운데로 200°
function crescent(r1, r2, h, mat) {
  const sh = new THREE.Shape(), a0 = Math.PI / 2 - 1.745, a1 = Math.PI / 2 + 1.745;
  sh.absarc(0, 0, r2, a0, a1, false); sh.absarc(0, 0, r1, a1, a0, true);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 48 }); geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, mat);
}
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

// 세 층: ① 머리(팬 · 기판 · 버튼 · 날개 고리) ② 가운데 심(린넨 틀 · 린넨 · 굴뚝 · 붓는 관 — 전선 · 호스 없음) ③ 아래 받침(기둥 · 센서 · 물그릇 · 뜨개)
// 씻는 순서: 겉판 떼기 → 머리 들기 → 가운데 심 빼기 → 물그릇 빼기
const FILL = [0, -1.1];   // 뒤쪽 고정 기둥 · 물 관 자리 x, z

// ③ 아래 받침: 바닥 고리 · 겉판 거는 홈 · 기둥 3개 + 뒤쪽 고정 기둥(위쪽 물통 2L · 뜨개 밸브 · 전선 · 위 끝 접점) · 습도 센서 · 뜨개 홀 센서
part('③ 아래 받침 · 기둥 · 센서', '행주로 닦기', 0, 0, 0, -0.2, g => {
  const foot = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.25, 96), M.tw); foot.rotation.x = -Math.PI / 2; foot.position.y = 0.01; g.add(foot);
  const footW = cyl(1.25, 1.25, 0.12, M.tw, 96, true); footW.position.y = 0.06; g.add(footW);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.23, 0.03, 8, 96), M.tw); lip.rotation.x = Math.PI / 2; lip.position.y = 0.14; g.add(lip);   // 겉판 아랫단을 거는 홈
  const col = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.8, 0.2), M.tw); col.position.set(FILL[0], 2.4, FILL[1]); g.add(col);   // 뒤쪽 고정 기둥
  const tube = cyl(0.07, 0.07, 4.6, M.water, 20); tube.position.set(FILL[0], 2.5, FILL[1]); g.add(tube);                         // 넘친 물 관(받침으로 빠짐)
  // 위쪽 물통 2L: 굴뚝 바깥 · 린넨 안쪽 뒤쪽 반달(r 0.55~0.88 · 200°) · 덮개 판 위 25cm. 뒤쪽 뚜껑 바로 아래
  const TK = [0.55, 0.88, 2.12, 2.5];
  const tank = crescent(TK[0], TK[1], TK[3], M.tank); tank.position.y = TK[2]; g.add(tank);
  const tw = crescent(TK[0] + 0.03, TK[1] - 0.03, 2.1, M.water); tw.position.y = TK[2] + 0.04; g.add(tw);
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.3), M.tw); br.position.set(FILL[0], 4.5, -0.98); g.add(br);   // 물통을 기둥에 잇는 다리(린넨 위)
  const out = cyl(0.035, 0.035, 1.3, M.water, 12); out.position.set(0, 1.47, -0.72); g.add(out);                                // 물통 → 밸브 관
  const valve = cyl(0.07, 0.07, 0.1, M.dark, 20); valve.position.set(0, 0.82, -0.72); g.add(valve);                              // 뜨개 밸브(전기 없음) · 잠금 핀
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.22), M.dark); arm.position.set(0, 0.74, -0.62); arm.rotation.x = -0.5; g.add(arm);
  const vf = cyl(0.08, 0.08, 0.07, M.tw, 20); vf.position.set(0, 0.66, -0.52); g.add(vf);                                       // 밸브 뜨개
  const wire = new THREE.Mesh(new THREE.BoxGeometry(0.03, 4.7, 0.03), M.ptc); wire.position.set(FILL[0] + 0.1, 2.4, FILL[1]); g.add(wire);   // 전선
  [-0.08, 0.08].forEach(dx => { const pin = cyl(0.03, 0.03, 0.03, M.mag, 12); pin.position.set(FILL[0] + dx, 4.81, FILL[1] + 0.06); g.add(pin); });   // 머리와 잇는 접점(물 닿지 않음)
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2; if (i === 2) continue;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.8, 0.08), M.tw);
    post.position.set(Math.sin(a) * 1.17, 2.4, Math.cos(a) * 1.17); g.add(post);
    if (i % 2) MAG_Y.forEach(y => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.16), M.mag); m.position.set(Math.sin(a) * 1.22, y, 0); g.add(m); });
  }
  const hall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.06), M.grille); hall.position.set(-0.75, 0.45, -0.93); g.add(hall);   // 뜨개 홀 센서(물 밖)
  const rh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.04), M.grille); rh.position.set(0.5, 0.25, 1.2); g.add(rh);           // 습도 센서(들어오는 바깥 공기)
});
// ④ 얕은 물그릇 2L + 뜨개(속에 자석) — 전선 · 전극 없음
part('④ 얕은 물그릇 2L · 자석 뜨개', '식기세척기', 0.15, 0, 3.0, 0.7, g => {
  const wall = cyl(1.12, 1.09, 0.6, M.bowl, 96, true); wall.position.y = 0.3; g.add(wall);
  const floor = cyl(1.09, 1.09, 0.04, M.bowl, 96); floor.position.y = 0.02; g.add(floor);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.03, 8, 96), M.bowl); lip.rotation.x = Math.PI / 2; lip.position.y = 0.6; g.add(lip);
  const water = cyl(1.07, 1.07, 0.5, M.water, 96); water.position.y = 0.27; g.add(water);
  [0.92, 1.05].forEach(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 96), M.pp); t.rotation.x = Math.PI / 2; t.position.y = 0.06; g.add(t); });
  const guide = cyl(0.13, 0.13, 0.55, M.pp, 24, true); guide.position.set(-0.75, 0.3, -0.72); g.add(guide);   // 뜨개 길(벽 홈)
  const fl = cyl(0.1, 0.1, 0.2, M.tw, 24); fl.position.set(-0.75, 0.45, -0.72); g.add(fl);
  const fm = cyl(0.05, 0.05, 0.06, M.mag, 16); fm.position.set(-0.75, 0.45, -0.72); g.add(fm);
});
// ② 가운데 심: 린넨 틀 + 주름 린넨 18cm + 덮개 판(바람이 린넨만 지나게) + 굴뚝 + 손잡이 — 뒤쪽 고정 기둥을 피해 위로 쑥 뺌
part('② 가운데 심 · 주름 린넨 · 굴뚝', '식기세척기 · 린넨은 세탁기', 0.2, 1.0, -3.0, 2.6, g => {
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const r = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.85, 0.035), M.pp); r.position.set(Math.sin(a) * 1.0, 0.925, Math.cos(a) * 1.0); g.add(r); }
  const t0 = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.028, 8, 96), M.pp); t0.rotation.x = Math.PI / 2; t0.position.y = 0.02; g.add(t0);
  const seal = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.9, 96, 1, Math.PI / 2 + 1.745, 2 * Math.PI - 3.49), M.pp); seal.rotation.x = -Math.PI / 2; seal.position.y = 1.87; g.add(seal);   // 덮개 판 — 뒤쪽은 물통 자리만큼 트임(끼우면 물통 바닥이 막음)
  const sealO = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.1, 96), M.pp); sealO.rotation.x = -Math.PI / 2; sealO.position.y = 1.87; g.add(sealO);   // 바깥 고무 테
  const dry = pleated(1.02, 1.3, 0.12, 56, M.linen); dry.position.y = 1.2; g.add(dry);   // 주름을 깊게 · 촘촘히(넓이 늘림)
  const wet = pleated(1.02, 0.55, 0.12, 56, M.wet); wet.position.y = 0.275; g.add(wet);
  const chim = cyl(0.5, 0.5, 2.73, M.pp, 64, true); chim.position.y = 3.235; g.add(chim);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 32, Math.PI), M.pp); handle.position.y = 4.57; g.add(handle);
});
// ① 머리: 윗띠(음각) · 팬 · PTC 히터 고리(팬 바로 위, 80W) · 기판 · UV-C · 날개 고리 · 가운데 덮개 · 뒤쪽 물 붓는 뚜껑 · 버튼 — 위로 들어 올림
part('① 머리 · 팬 · PTC 히터 · 버튼', '행주로 닦기', 4.8, 2.2, 0, 0.7, g => {
  const collar = cyl(1.25, 1.25, 1.2, M.collar, 128, true); collar.position.y = 0.6; g.add(collar);
  const floor = new THREE.Mesh(new THREE.RingGeometry(0.5, 1.25, 96), M.tw); floor.rotation.x = Math.PI / 2; floor.position.y = 0.01; g.add(floor);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 0.16), M.dark); b.rotation.y = i * Math.PI * 2 / 9; b.position.y = 0.45; b.translateX(0.5); g.add(b); }
  const motor = cyl(0.22, 0.22, 0.2, M.dark, 32); motor.position.y = 0.55; g.add(motor);
  const wallW = cyl(0.16, 0.16, 1.2, M.pp, 24, true); wallW.position.set(0, 0.6, -0.72); g.add(wallW);   // 붓는 길을 머리 전기부와 막는 벽
  const ptc = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.07, 10, 96), M.ptc); ptc.rotation.x = Math.PI / 2; ptc.position.y = 0.82; g.add(ptc);   // PTC 히터 고리 — 나가는 공기만 데움
  for (let i = 0; i < 24; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.3), M.ptc); const a = i / 24 * Math.PI * 2; f.position.set(Math.sin(a) * 0.78, 0.82, Math.cos(a) * 0.78); f.rotation.y = a; g.add(f); }
  const uv = cyl(0.06, 0.06, 0.03, M.uv, 24); uv.position.set(0.3, 0.0, 0.0); g.add(uv);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.44, 1.12, 96), M.grille); ring.rotation.x = -Math.PI / 2; ring.position.y = 1.19; g.add(ring);
  const rim = new THREE.Mesh(new THREE.RingGeometry(1.12, 1.25, 96), M.tw); rim.rotation.x = -Math.PI / 2; rim.position.y = 1.2; g.add(rim);
  for (let i = 0; i < 48; i++) {   // 바깥으로 기운 얇은 날개(뒤쪽 붓는 뚜껑 자리는 비움)
    const a = i / 48 * Math.PI * 2; if (Math.abs(a - Math.PI * 0.5) < 0.35) continue;
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.025), M.tw);
    s.position.set(Math.cos(a) * 0.78, 1.2, -Math.sin(a) * 0.78); s.rotation.y = a; s.rotateX(0.5); g.add(s);
  }
  const cap = cyl(0.42, 0.42, 0.05, M.tw, 64); cap.position.y = 1.22; g.add(cap);
  const lid = cyl(0.17, 0.17, 0.05, M.tw, 32); lid.position.set(0, 1.23, -0.72); g.add(lid);   // 뒤쪽 물 붓는 뚜껑(아래가 바로 물통 · 솔 입구)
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

// 물길: 윗면 뚜껑 → 위쪽 물통 → 뜨개 밸브 → 물그릇 → 린넨 아랫단 → 모세관으로 12cm
const flowDots = [];
for (let i = 0; i < 90; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), M.flow); s.userData.t = Math.random(); s.userData.a = Math.random() * Math.PI * 2; scene.add(s); flowDots.push(s); }
// 바람길: 옆면 구멍 → 린넨 통과 → 팬 → 굴뚝 → 날개 고리
const airArrows = [];
const arrowGeo = new THREE.ConeGeometry(0.08, 0.24, 12);
for (let i = 0; i < 60; i++) { const a = new THREE.Mesh(arrowGeo, M.air); a.userData.t = Math.random(); a.userData.a = (i % 12) / 12 * Math.PI * 2; a.userData.h = 0.85 + (i % 5) * 0.25; scene.add(a); airArrows.push(a); }

parts.forEach(p => {
  const el = document.createElement('div'); el.className = 'xv-label';
  el.innerHTML = `<b>${p.name}</b><span class="w ${p.wash === '세탁기' ? 'w2' : p.wash.startsWith('식기세척기') ? 'w1' : 'w0'}">${p.wash}</span>`;
  labelLayer.appendChild(el); p.el = el;
});

let mode = 0, k = 0;   // 0 조립 · 1 분해 · 2 물길 · 3 바람길
const caps = [
  '조립된 모습. 공기가 들어가는 진짜 구멍은 린넨 높이에만 있고, 위쪽은 같은 무늬의 막힌 구멍입니다. Ø25 × 60cm 타워. 머리 띠는 따뜻한 회베이지, 아래 몸통은 무광 흰색이고 옆면 1mm 안팎의 작은 구멍 · 윗띠 음각 「HUROM」 · 윗면 날개 고리 · 뒤쪽 물 붓는 뚜껑 · 버튼 하나만 보입니다. 불빛은 없습니다.',
  '씻는 순서 4단계: ⓪ 겉판 앞 · 뒤를 당겨 뗌(자석, 물로 헹굼) → ① 머리를 들어 올림(팬 · PTC 히터 · 기판, 물에 닿지 않아 행주로 닦기 · 들면 히터도 꺼짐) → ② 가운데 심을 손잡이로 쑥 뺌(뒤쪽 고정 기둥 · 물통을 피해 빠짐 · 린넨 틀 · 굴뚝은 식기세척기, 린넨은 벗겨 세탁기) → ③ 물그릇을 빼서 식기세척기(자석 뜨개도 빼서 같이). 가운데 심과 물그릇에는 전선 · 호스 · 전극이 하나도 없습니다. 전기는 받침과 한 몸인 뒤쪽 고정 기둥 속 선과 위 끝 접점으로만 잇습니다. 겉판 자석은 받침 10cm 위부터 있고, 아랫단은 받침 홈에 겁니다.',
  '물길: 윗면 뒤쪽 뚜껑으로 부은 물 → 머리 전기부와 벽으로 막힌 길 → 뒤쪽 고정 기둥의 위쪽 물통 2L(넘친 물은 받침으로 빠짐) → 전기 없는 뜨개 밸브가 물그릇 높이를 늘 같게 맞춤 → 얕은 물그릇 2L → 바닥 홈까지 내려온 린넨 아랫단 → 모세관으로 스스로 올라갑니다(물그릇 위로 12cm). 물 약 4L로 8시간 넘게 씁니다. 펌프가 없고, 물그릇을 빼면 잠금 핀이 밸브를 닫습니다. 물이 줄면 뜨개 속 자석이 내려가고, 물 밖의 홀 센서가 읽어 알림음을 냅니다.',
  '바람길: 린넨 높이의 옆면 작은 구멍 → 젖은 린넨을 뚫고 안으로(덮개 판이 린넨 위를 막아 새지 않음) → 가운데 굴뚝 → 머리의 팬 → 팬 바로 위 PTC 히터 고리(80W)에서 3~4°C 데움 → 윗면 날개 고리로 넓게 흩뿌림. 물은 데우지 않고 나가는 공기만 데워, 하얀 김도 찬 바람도 없는 기화식입니다.',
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
    if (t < 0.2) { const u = t / 0.2; s.position.set(Math.sin(a) * 0.15, 6.0 - u * 1.7, -0.72); }                                           // 뒤쪽 뚜껑 → 물통
    else if (t < 0.35) { const u = (t - 0.2) / 0.15; s.position.set(0, 2.1 - u * 1.6, -0.72); }                                              // 뜨개 밸브 → 물그릇
    else if (t < 0.5) { const u = (t - 0.35) / 0.15; const r = 0.75 + u * 0.22; s.position.set(Math.sin(a) * r, 0.3, Math.cos(a) * r); }    // 바닥 홈으로
    else { const u = (t - 0.5) / 0.5; s.position.set(Math.sin(a) * 0.98, 0.3 + u * 1.6, Math.cos(a) * 0.98); }                              // 린넨 따라 위로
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
