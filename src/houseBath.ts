// 욕실 기구 실물 모양 — 욕조 · 샤워 부스 · 변기 · 세면대(+ 거울장)를 실물 치수 상자 · 원통으로 짓는다(받아 온 모델이 없어 코드로 — 사용자 2026-12-04 「코드로 간단히 만들기(추천)」).
// 자리는 houseBathLayout(규칙) — 한샘 바스 모델이 오면 build* 만 모델 파일로 바꿔 끼우면 된다.
// 욕실 문도 여기서 바꾼다: 도면 읽기(floorplan)의 방문 모델 그대로 두고 문짝만 흰 욕실문(아래 통풍 갤러리) · 바닥에 대리석 문턱.
// 사용자 2026-12-04 「도어랑 욕조 세면대 변기 등 바스공간에 바스 상품을 설치해」
import * as THREE from 'three';
import type { Design } from './plan';
import type { HouseInfo, P2 } from './house';
import { bathLayout, showerLayout, tubDrainEnd, tubFaucetAt, type BathFixture } from './houseBathLayout';
import { gltfLoader } from './gltf';
import { shareTree } from './dispose';

// 실제 상품 모델 — 홈뷰(Homvue, 언리얼) 바스 상품을 GLB 로 옮긴 것(D:/HP3_assets/homvue/glb/product_bp/Bath → public/bath, Draco 압축).
//   사용자 2026-12-07 「욕실 가구 세면대 변기 모든 상품들도 실제 이미지 참고해서 만들어서 가져와」 → 「홈뷰에서 가져와」
//   toilet = 원피스 양변기(BU1000947) · vanity = 탑볼 세면기 + 벽걸이 하부장(BU1000942) · basin_faucet = 키높이 세면 수전(BL1000042) · mirror = 타원 거울(BA1000244)
//   tub = 앞치마 욕조(BU1000915, 긴 축 z · 앞치마 +x) · partition = 샤워 파티션(BG1000002, 유리 x +0.33 · 지지 바 → x -0.35 벽) · shower_set = 해바라기 샤워 수전(SOM090132, 원점 = 수전 몸통) · drain = 사각 배수구(SYB062396)
// 모델 좌표(m, three): 바닥 y 0(벽걸이는 원점 = 벽 · 아래), 벽 쪽 -z · 앞 +z. 오기 전엔 아래 build* 상자 모양
const HV_FILES = ['toilet', 'vanity', 'basin_faucet', 'mirror', 'tub', 'partition', 'shower_set', 'drain'] as const;
let hv: Map<string, THREE.Object3D> | null = null;
let hvMissed = false;
export const bathModelsReady: Promise<boolean> = Promise.all(HV_FILES.map((f) => gltfLoader.loadAsync(`${import.meta.env.BASE_URL}bath/${f}.glb`))).then((gs) => {
  hv = new Map(gs.map((g, i) => {
    const sc = shareTree(g.scene);
    sc.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.userData.noLM = true; } });
    // 라이트맵을 굽지 않는다(noLM — scene kitchenReceivers) — 상판 · 하부장 몸통 같은 각진 부품이 받는 쪽으로 잡혀 새까맣게 구워졌다(2026-12-07).
    //   곡면 도기(볼 · 변기)처럼 실시간 조명 + GI 로 보인다
    return [HV_FILES[i], sc];
  }));
  return true;
}).catch((e) => { console.warn('[욕실] 상품 모델', e); return false; });
/** 모델이 오기 전에 욕실을 지어 상자 모양이 들어갔나 — 오면 다시 지을지(main) */
export const bathModelsMissed = () => hvMissed;
const H = (k: (typeof HV_FILES)[number]) => hv!.get(k)!.clone(true);

const S = 0.001;
const NAMES: Record<BathFixture['kind'], string> = { tub: '욕조', shower: '샤워 부스', toilet: '변기', basin: '세면대' };

function mats() {
  return {
    china: new THREE.MeshStandardMaterial({ color: '#f7f7f5', roughness: 0.12 }),
    inner: new THREE.MeshStandardMaterial({ color: '#eceeee', roughness: 0.1 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#dfe2e5', roughness: 0.12, metalness: 1 }),
    cabinet: new THREE.MeshStandardMaterial({ color: '#d9d4cc', roughness: 0.45 }),
    top: new THREE.MeshStandardMaterial({ color: '#f1efeb', roughness: 0.25 }),
    mirror: new THREE.MeshStandardMaterial({ color: '#d6dee2', roughness: 0.02, metalness: 1 }),
    glass: new THREE.MeshStandardMaterial({ color: '#d4e8ec', roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false }),
    dark: new THREE.MeshStandardMaterial({ color: '#3a3d40', roughness: 0.5 }),
  };
}
type M = ReturnType<typeof mats>;

/** 치수(mm) 상자 — 가운데 (x, y, z) */
function box(m: THREE.Material, w: number, h: number, d: number, x = 0, y = 0, z = 0): THREE.Mesh {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w * S, h * S, d * S), m);
  b.position.set(x * S, y * S, z * S); b.castShadow = true; b.receiveShadow = true;
  return b;
}
/** 세운 원통(타원 — sz 로 앞뒤 늘림) */
function cyl(m: THREE.Material, r: number, h: number, x: number, y: number, z: number, sz = 1, seg = 32): THREE.Mesh {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r * S, r * S, h * S, seg), m);
  c.position.set(x * S, y * S, z * S); c.scale.z = sz; c.castShadow = true; c.receiveShadow = true;
  return c;
}

// 모양 — 원점 = 바닥 자리 가운데, +z = 앞(방 쪽), x = 벽을 따라. 뒤 = -d/2

/** 욕조 — 높이 550, 테두리 두께 80, 안 바닥 120. 수전 · 배수구는 배수구 쪽 끝(end) — 수전은 그 끝 테두리 위 가운데 */
function buildTub(m: M, w: number, d: number, end: 1 | -1): THREE.Group {
  const g = new THREE.Group(), H = 550, T = 80;
  g.add(box(m.china, w, 120, d, 0, 60, 0));
  g.add(box(m.china, w, H, T, 0, H / 2, -d / 2 + T / 2), box(m.china, w, H, T, 0, H / 2, d / 2 - T / 2));
  g.add(box(m.china, T, H, d - 2 * T, -w / 2 + T / 2, H / 2, 0), box(m.china, T, H, d - 2 * T, w / 2 - T / 2, H / 2, 0));
  g.add(box(m.inner, w - 2 * T, 4, d - 2 * T, 0, 122, 0));
  // 수전 — 몸통 + 토수구
  const fx = tubFaucetAt(w, d, end).x - end * T / 2;   // 배수구 쪽 끝 테두리 위 가운데, 토수구는 욕조 안쪽으로
  g.add(cyl(m.chrome, 22, 110, fx, H + 55, 0, 1, 16), box(m.chrome, 150, 24, 30, fx - end * 70, H + 100, 0));
  g.add(cyl(m.dark, 28, 3, end * (w / 2 - 220), 124, 0, 1, 16));   // 배수구
  return g;
}

/** 샤워 부스 — 받침 40, 유리 높이 1,900(앞 · 트인 옆), 기둥형 샤워(뒷벽) */
function buildShower(m: M, w: number, d: number, openL: boolean, openR: boolean): THREE.Group {
  const g = new THREE.Group(), GH = 1900;
  g.add(box(m.china, w, 40, d, 0, 20, 0));
  g.add(box(m.glass, w, GH, 8, 0, 40 + GH / 2, d / 2 - 4), box(m.chrome, w, 20, 20, 0, 40 + GH, d / 2 - 4));
  for (const [open, sx] of [[openL, -1], [openR, 1]] as const) if (open) g.add(box(m.glass, 8, GH, d, sx * (w / 2 - 4), 40 + GH / 2, 0), box(m.chrome, 20, 20, d, sx * (w / 2 - 4), 40 + GH, 0));
  for (const sx of [-1, 1]) g.add(box(m.chrome, 20, GH, 20, sx * (w / 2 - 10), 40 + GH / 2, d / 2 - 10));
  // 샤워 기둥 · 해바라기 헤드 · 수전
  g.add(cyl(m.chrome, 12, 1250, 0, 900 + 625, -d / 2 + 40, 1, 12), box(m.chrome, 20, 20, 260, 0, 2150, -d / 2 + 160), cyl(m.chrome, 110, 12, 0, 2135, -d / 2 + 280, 1, 32));
  g.add(box(m.chrome, 160, 60, 50, 0, 1000, -d / 2 + 30), cyl(m.dark, 40, 3, 0, 42, 0, 1, 16));
  return g;
}

/** 변기 — 몸통 폭 380(자리 w 는 좌우 여유 포함), 물탱크 뒤 */
function buildToilet(m: M, _w: number, d: number): THREE.Group {
  const g = new THREE.Group(), back = -d / 2;
  g.add(box(m.china, 380, 380, 180, 0, 590, back + 90));                          // 물탱크
  g.add(box(m.china, 390, 30, 190, 0, 795, back + 95), cyl(m.chrome, 18, 8, 0, 812, back + 95, 1, 16));   // 뚜껑 · 누름 단추
  g.add(cyl(m.china, 170, 380, 0, 190, back + 380, 1.25));                         // 몸통(변기통)
  g.add(box(m.china, 260, 380, 200, 0, 190, back + 200));                          // 몸통 뒤 — 물탱크와 잇는다
  g.add(cyl(m.china, 180, 28, 0, 394, back + 385, 1.25));                          // 변좌
  g.add(cyl(m.inner, 120, 4, 0, 410, back + 395, 1.25));                           // 변좌 안쪽(물 고인 곳 느낌)
  return g;
}

/** 세면대 — 벽걸이 하부장(400 ~ 850) + 상판 · 볼(넓으면 2구) · 수전, 위에 거울장(1,150 ~ 1,850) */
function buildBasin(m: M, w: number, d: number): THREE.Group {
  const g = new THREE.Group(), back = -d / 2;
  g.add(box(m.cabinet, w, 450, d - 20, 0, 625, -10));
  g.add(box(m.top, w, 30, d, 0, 865, 0));
  g.add(box(m.dark, 4, 440, 2, 0, 625, d / 2 - 19));                               // 문짝 사이 줄눈
  const n = w >= 1000 ? 2 : 1;
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 0 : (i === 0 ? -w / 4 : w / 4);
    g.add(cyl(m.inner, 170, 6, x, 879, 20, 0.75), cyl(m.dark, 18, 2, x, 883, 20, 1, 12));
    g.add(cyl(m.chrome, 18, 160, x, 960, back + 60, 1, 16), box(m.chrome, 24, 20, 130, x, 1030, back + 115));
  }
  const mw = Math.min(w, n === 2 ? w : 800);
  g.add(box(m.cabinet, mw, 700, 140, 0, 1500, back + 70));
  g.add(box(m.mirror, mw - 20, 680, 4, 0, 1500, back + 142));
  if (mw >= 600) g.add(box(m.dark, 3, 680, 2, 0, 1500, back + 145));
  return g;
}

// ── 홈뷰 상품으로 짓기 — 원점 = 바닥 자리 가운데, +z = 앞(방 쪽), 뒤 벽 = -d/2. w · d 는 mm

/** 변기 — 몸통 뒤 끝(-0.339)을 벽에서 15 띄운다 */
function hvToilet(_w: number, d: number): THREE.Group {
  const g = new THREE.Group(), t = H('toilet');
  t.position.z = -d * S / 2 + 0.339 + 0.015;
  g.add(t); return g;
}

/** 세면대 — 하부장(폭 615 · 깊이 550, 상판 윗면 0.437) 벽걸이로 상판 0.787 높이. 1,000 이상이면 2개. 좁으면 가로 · 깊이 같이 줄임.
 *  수전은 볼 뒤 상판 위(하부장 z 0.05), 거울은 볼 위 */
function hvBasin(w: number, d: number): THREE.Group {
  const g = new THREE.Group(), W = w * S, back = -d * S / 2, n = W >= 1.0 ? 2 : 1, uw = W / n, s = Math.min(1, uw / 0.615), Y = 0.35;
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? 0 : (i === 0 ? -uw / 2 : uw / 2);
    const v = H('vanity'); v.position.set(x, Y, back); v.scale.set(s, 1, s); g.add(v);
    const f = H('basin_faucet'); f.position.set(x, Y + 0.437, back + 0.05 * s); g.add(f);
    const m = H('mirror'), ms = Math.min(1, (uw - 0.05) / 0.5); m.position.set(x, Y + 0.547 + 0.25, back); m.scale.set(ms, ms, 1); g.add(m);
  }
  return g;
}

/** 욕조 — 모델 긴 축(z)을 벽을 따라(x)로, 앞치마(+x)를 앞(+z)으로: y 축 -90°(배수구 = 로컬 +x 끝). 자리 크기에 맞춰 늘림.
 *  배수구 쪽 끝(end — 막힌 벽 쪽, -1 이면 모델을 거울로 뒤집음) 벽 가운데에 해바라기 샤워 수전(tubFaucetAt) */
function hvTub(w: number, d: number, end: 1 | -1): THREE.Group {
  const g = new THREE.Group(), W = w * S, D = d * S, t = H('tub');
  t.rotation.y = -Math.PI / 2; t.scale.set(D / 0.7, 1, end * W / 1.5); g.add(t);
  const fx = tubFaucetAt(w, d, end);
  const sh = H('shower_set'); sh.position.set(fx.x * S, 0.85, fx.z * S); sh.rotation.y = Math.atan2(fx.dir[0], fx.dir[1]); g.add(sh);
  return g;
}

/** 샤워 — 바닥 배수구 · 해바라기 샤워 수전(고정 유리가 붙은 벽 — showerLayout) · 유리 파티션. 옆이 트였으면(openP = +x 쪽, openM = -x 쪽) 그 옆에 세로 유리(뒤 벽에서 600) + 지지 바는 반대쪽 벽으로,
 *  양옆이 다 막혔으면 앞에 유리(한쪽 600, 나머지는 드나드는 자리) + 지지 바는 뒤 벽으로 */
function hvShower(w: number, d: number, openP: boolean, openM: boolean): THREE.Group {
  const g = new THREE.Group(), W = w * S, D = d * S;
  g.add(H('drain'));
  // 수전 — 고정 유리가 붙은 벽에(유리 · 드나드는 자리를 마주 보지 않게). 모델은 벽에서 +z 로 나온다
  const fx = showerLayout(w, d, openP, openM).faucet;
  const sh = H('shower_set'); sh.position.set(fx.x * S, 0.85, fx.z * S); sh.rotation.y = Math.atan2(fx.dir[0], fx.dir[1]); g.add(sh);
  const p = H('partition');
  if (openP || openM) { p.scale.set((openP ? 1 : -1) * (W / 2) / 0.35, 1, 1); p.position.z = -D / 2 + 0.3; }
  else { p.rotation.y = -Math.PI / 2; p.scale.set((D / 2) / 0.35, 1, 1); p.position.x = -W / 2 + 0.3; }
  g.add(p);
  return g;
}

function inPoly(poly: P2[], x: number, z: number) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/** 욕실 기구 묶음 — 불러온 집이 없거나 욕실이 없으면 null */
export function houseBath(d: Design): THREE.Group | null {
  const h = d.house as HouseInfo | undefined, at = d.houseAt;
  if (!h || !at) return null;
  const fx = bathLayout(h);
  if (!fx.length) return null;
  const m = mats(), g = new THREE.Group(); g.name = 'house-bath';
  for (const f of fx) {
    const r = h.rooms.find((q) => q.id === f.room)!;
    // 옆이 트였나(샤워 부스 옆 유리) — 기구 옆 바깥 150 이 방 안이면 트인 쪽. 왼쪽 = 앞(n)을 볼 때 왼쪽
    const left: P2 = [f.n[1], -f.n[0]];
    const side = (k: number) => inPoly(r.poly, f.c[0] + left[0] * k * (f.w / 2 + 150), f.c[1] + left[1] * k * (f.w / 2 + 150));
    // 로컬 +x = 왼쪽(left) — side(1) 이 +x 쪽
    const o = hv
      ? (f.kind === 'tub' ? hvTub(f.w, f.d, tubDrainEnd(side(1), side(-1))) : f.kind === 'shower' ? hvShower(f.w, f.d, side(1), side(-1)) : f.kind === 'toilet' ? hvToilet(f.w, f.d) : hvBasin(f.w, f.d))
      : (f.kind === 'tub' ? buildTub(m, f.w, f.d, tubDrainEnd(side(1), side(-1))) : f.kind === 'shower' ? buildShower(m, f.w, f.d, side(1), side(-1)) : f.kind === 'toilet' ? buildToilet(m, f.w, f.d) : buildBasin(m, f.w, f.d));
    if (!hv) hvMissed = true;
    o.name = `bath-${f.kind}`;
    o.position.set((f.c[0] - at.x) * S, 0, (f.c[1] - at.z) * S);
    o.rotation.y = Math.atan2(f.n[0], f.n[1]);
    o.userData.label = `${f.roomName} ${NAMES[f.kind]}`;
    o.userData.bathRoom = f.room;
    g.add(o);
  }
  return g;
}

/** 욕실 문 — 욕실 방 테두리에 걸친 방문(house-door)의 문짝을 흰 욕실문 + 아래 통풍 갤러리로, 바닥에 대리석 문턱. hg = 집 묶음(부엌 방 묶음에 바로 붙는 것 — 좌표 = 엔진 m) */
export function styleBathDoors(hg: THREE.Object3D, d: Design): number {
  const h = d.house as HouseInfo | undefined, at = d.houseAt;
  if (!h || !at) return 0;
  const baths = h.rooms.filter((r) => r.kind === 'bath' && !r.blocked);
  if (!baths.length) return 0;
  const leafM = new THREE.MeshStandardMaterial({ color: '#f4f3f0', roughness: 0.3 }), louverM = new THREE.MeshStandardMaterial({ color: '#d8d6d2', roughness: 0.4 }), sillM = new THREE.MeshStandardMaterial({ color: '#ebe8e3', roughness: 0.2 });
  hg.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  let n = 0;
  hg.traverse((o) => {
    if (o.name !== 'house-door' || o.userData.bathDoor) return;
    o.getWorldPosition(v);
    const p: P2 = [v.x * 1000 + at.x, v.z * 1000 + at.z];
    // 문 자리가 욕실 테두리 변 위(250 안)인가
    const onBath = baths.some((r) => r.poly.some((a, i) => {
      const b = r.poly[(i + 1) % r.poly.length];
      if (Math.abs(a[0] - b[0]) < 1) return Math.abs(p[0] - a[0]) < 250 && p[1] > Math.min(a[1], b[1]) && p[1] < Math.max(a[1], b[1]);
      return Math.abs(p[1] - a[1]) < 250 && p[0] > Math.min(a[0], b[0]) && p[0] < Math.max(a[0], b[0]);
    }));
    if (!onBath) return;
    o.userData.bathDoor = true; n++;
    let leaf: THREE.Mesh | null = null, t = 0.12;
    o.traverse((c) => {
      const mm = c as THREE.Mesh;
      if (!mm.isMesh) return;
      if (c.name === 'door-leaf') { mm.material = leafM; leaf = mm; }
      if (c.name === 'door-jamb') t = o.userData.t ?? (mm.geometry as THREE.BoxGeometry).parameters.depth;
    });
    const lf = leaf as THREE.Mesh | null;
    if (!lf) return;
    const sz = lf.userData.size as { w: number; d: number; z: number } | undefined, gp = (lf.geometry as THREE.BoxGeometry).parameters;   // 부품 모델 문짝(houseDoorKit)은 늘린 형상이라 치수를 userData 로
    const lw = sz?.w ?? gp.width, ld = sz?.d ?? gp.depth, lz = sz?.z ?? lf.position.z;
    // 통풍 갤러리 — 문짝 아래 폭 60% · 높이 160, 가로 살 7개(양면)
    const gw = lw * 0.6;
    for (const face of [1, -1]) for (let k = 0; k < 7; k++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.008, 0.006), louverM);
      s.position.set(0, 0.17 + k * 0.022, lz + face * (ld / 2 + 0.003)); s.name = 'door-louver'; o.add(s);
    }
    // 문턱 — 벽 두께만큼, 높이 25
    const sill = new THREE.Mesh(new THREE.BoxGeometry(lw + 0.06, 0.025, t), sillM);
    sill.position.set(0, 0.0125, -t / 2); sill.name = 'door-sill'; sill.receiveShadow = true; o.add(sill);
  });
  return n;
}
