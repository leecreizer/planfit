// 붙박이장 ㄱ자 코너장 — 홈플래너 3.0 데이터(쿠지알러 기업 라이브러리에서 받아 둔 D:/HP3_assets/kujiale editordata)의
// 「(1000L/R)시그니처 코너장_짧은장 · 긴장」(3FO40AB6VSLB 등, wardrobe t9-0008) 판 구성을 그대로 옮겨 짓는다.
// 사용자 2026-12-08 「수납붙박이장도 코너장이 있나?」 → 「홈플래너 3.0 데이터를 가져와서 배치해봐」 → 「시그니처 코너장만」.
// 붙박이장 플래너 카탈로그(한샘몰 수납 시뮬레이터)에는 코너장이 없어(일자 장뿐) 몸통은 판 치수로 만들고, 앞에 보이는 것(도어 · 가림 판 · 상부 마감)은
// 그 장과 같은 색의 붙박이장 플래너 부품(도어 500 · 써라운딩)을 그대로 써서 옆 장과 같은 모양 · 색이 되게 한다.
//
// HP3 원본(W 1000 · D 600 · H 2328, mm) — 측판 15 · 천판 · 지판 18(뒤 20 들임) · 뒷판 4 · 가운데 대기둥 30×66(x 485) ·
//   앞 절반 가림판(W/2-1, 「R」 = 오른쪽 절반을 가림) · 다릿발 58 · 걸레받이 58.
//   짧은장 = 가운데 고정 선반 + 옷걸이봉 2단, 긴장 = 위 고정 선반 + 긴 옷걸이봉 1단.
// 장 좌표(붙박이장 플래너 장과 같음, m) — x = 앞에서 볼 때 왼쪽 끝 0 → 오른쪽, y = 바닥 0, z = 뒤벽 0 → 앞 +.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { Content, Design as WardDesign, Planner } from '@storage/catalog';
import type { Built } from '@storage/model';

const MM = 0.001;
/** 코너장 가로(mm) — 시그니처 코너장 1000 */
export const CORNER_W = 1000;
/** 장 높이 — 붙박이장 플래너 설치 높이(상부 써라운딩 위 끝) */
const H_ALL = 2.4;
/** 몸통 위 끝 — 옆 장(시그니처 도어 2170 · 기준점 29.5mm)의 도어 위 끝에 맞춘다 */
const BODY_TOP = 2.2;
/** 도어 아래 끝 · 앞(붙박이장 플래너 도어 기준점: 바닥 29.5mm · 몸통 앞 605mm) */
const DOOR_Y = 0.0295, DOOR_Z = 0.605;
const LDH = 0.058;            // 다릿발 높이
const REVEAL = 0.003;         // 몸통 위 ~ 상부 써라운딩 줄눈(붙박이장 플래너와 같음)

const BODY_FALLBACK = new THREE.MeshStandardMaterial({ name: '코너장 몸통', color: '#ebe9e4', roughness: 0.82, metalness: 0 });
const ROD_MAT = new THREE.MeshStandardMaterial({ name: '코너장 옷걸이봉', color: '#c9c9c7', roughness: 0.3, metalness: 1 });
const PLINTH_MAT = new THREE.MeshStandardMaterial({ name: '코너장 걸레받이', color: '#d9d7d1', roughness: 0.8, metalness: 0 });

const loader = new GLTFLoader();
const cache = new Map<string, Promise<THREE.Object3D>>();
function load(bundle: string): Promise<THREE.Object3D> {
  let p = cache.get(bundle);
  if (!p) {
    p = loader.loadAsync(`${import.meta.env.BASE_URL}models/${bundle}.gltf`).then((g) => {
      g.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });
      return g.scene;
    });
    cache.set(bundle, p);
  }
  return p;
}
async function place(c: Content | null | undefined) {
  if (!c?.bundle) return null;
  try { return (await load(c.bundle)).clone(true); } catch (e) { console.warn('[코너장] 부품 불러오기 실패', c.bundle, e); return null; }
}
function bbox(o: THREE.Object3D) { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); }
/** 판 모델을 네모 [x0, x1] × [y0, y1] 에 맞춰 늘리고 앞면을 zf 에 — 써라운딩 판으로 가림 판 · 상부 마감을 만든다 */
function fitPlate(o: THREE.Object3D, x0: number, x1: number, y0: number, y1: number, zf: number) {
  o.scale.set(1, 1, 1); o.position.set(0, 0, 0);
  const b = bbox(o);
  o.scale.set((x1 - x0) / (b.max.x - b.min.x), (y1 - y0) / (b.max.y - b.min.y), 1);
  const s = bbox(o);
  o.position.set(x0 - s.min.x, y0 - s.min.y, zf - s.max.z);
}
/** 상자 UV 를 실제 크기(m)로 — 몸통 나무 무늬가 판 크기만큼 늘어나지 않게(무늬 1장 = UV_M) */
const UV_M = 1;
function boxGeo(w: number, h: number, d: number) {
  const geo = new THREE.BoxGeometry(w, h, d), uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  // BoxGeometry 면 순서: +x · -x(u = 깊이, v = 높이) · +y · -y(u = 폭, v = 깊이) · +z · -z(u = 폭, v = 높이), 면마다 꼭짓점 4개
  const su = [d, d, w, w, w, w], sv = [h, h, d, d, h, h];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * su[f] / UV_M, uv.getY(k) * sv[f] / UV_M); }
  uv.needsUpdate = true;
  return geo;
}
const box = (g: THREE.Group, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, name: string) => {
  const m = new THREE.Mesh(boxGeo((x1 - x0) * MM, (y1 - y0) * MM, (z1 - z0) * MM), mat);
  m.position.set((x0 + x1) / 2 * MM, (y0 + y1) / 2 * MM, (z0 + z1) / 2 * MM);
  m.name = name; m.castShadow = m.receiveShadow = true;
  g.add(m);
};
const rod = (g: THREE.Group, x0: number, x1: number, y: number, z: number) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, (x1 - x0) * MM, 16), ROD_MAT);
  m.rotation.z = Math.PI / 2; m.position.set((x0 + x1) / 2 * MM, y * MM, z * MM); m.name = '옷걸이봉'; m.castShadow = true;
  g.add(m);
};

/** 몸통 — HP3 코너장 판 구성(mm). blind = 가림 쪽(앞에서 볼 때) */
function body(kind: 'short' | 'long', BODY_MAT: THREE.Material): THREE.Group {
  const g = new THREE.Group(); g.name = 'corner-body';
  const W = CORNER_W, D = 600, H = BODY_TOP / MM, L = LDH / MM;
  box(g, 0, 15, L, H, 0, D, BODY_MAT, '측판L');
  box(g, W - 15, W, L, H, 0, D, BODY_MAT, '측판R');
  box(g, 15, W - 15, H - 18, H, 20, D - 1, BODY_MAT, '천판');
  box(g, 15, W - 15, L, L + 18, 20, D - 1, BODY_MAT, '지판');
  box(g, 15, W - 15, L, H, 16, 20, BODY_MAT, '뒷판');
  box(g, 485, 515, L + 18.5, H - 18.5, D - 67, D - 1, BODY_MAT, '대기둥');
  box(g, 0, W, 0, L, D - 68, D - 50, PLINTH_MAT, '걸레받이');
  const inH = H - L;
  // 고정 선반 높이 — HP3 수식(몸통 안 높이 구간별) 그대로
  const tier = (a: number[]) => inH < 1970 ? a[0] : inH < 2070 ? a[1] : inH < 2170 ? a[2] : inH < 2270 ? a[3] : a[4];
  const shelf = H - tier(kind === 'short' ? [941.5, 991.5, 1041.5, 1091.5, 1141.5] : [301.5, 287.5, 273.5, 291.5, 341.5]);
  box(g, 15, W - 15, shelf, shelf + 23, 20, D - 70, BODY_MAT, '고정선반');
  rod(g, 15, W - 15, shelf - 40, D - 296.5);
  if (kind === 'short') rod(g, 15, W - 15, H - 18 - 45, 296.5);
  return g;
}

/** 코너장 한 벌 — blind = 가림 판 쪽(앞에서 볼 때, 'R' = 오른쪽 절반이 옆 장 뒤로 들어감), 도어는 반대쪽 절반 · 바깥 모서리 경첩.
 *  돌려주는 Built 는 문 열기(setDoorOpen)용 — 칸 · 소품 없음 */
export async function buildCorner(pl: Planner, des: WardDesign, blind: 'L' | 'R', kind: 'short' | 'long' = 'short'): Promise<Built> {
  const root = new THREE.Group(); root.name = 'ward-corner';
  // 몸통 재질 — 옆 장 첫 칸 몸통 모델의 「몸통」 재질(시그니처 = 짙은 나무 무늬)을 그대로 쓴다. 따로 색을 정하면 문을 열었을 때 옆 장과 속 색이 달랐다
  let bodyMat: THREE.Material = BODY_FALLBACK;
  const bodyC = des.slots[0] ? pl.c(des.slots[0].bodyId) : null;
  const bodyM = await place(bodyC);
  if (bodyM) {
    let best = 0;
    bodyM.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; for (const mt of [m.material].flat()) { if (!/몸통/.test(mt.name)) continue; const n = m.geometry.getAttribute('position')?.count ?? 0; if (n > best) { best = n; bodyMat = mt; } } });
    const map = (bodyMat as THREE.MeshStandardMaterial).map;
    if (map && bodyMat !== BODY_FALLBACK) { bodyMat = bodyMat.clone(); const t = map.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; (bodyMat as THREE.MeshStandardMaterial).map = t; }
  }
  root.add(body(kind, bodyMat));
  const W = CORNER_W * MM;
  const hinge = blind === 'R' ? 'LEFT' : 'RIGHT';
  const doorC = Object.values(pl.cat.contents).find((c) => c.kind === 'DOOR' && c.doorColorId === des.doorColorId && c.w === 500 && c.h >= 2100 && c.loc === hinge && !/서랍|파우더/.test(c.name))
    ?? Object.values(pl.cat.contents).find((c) => c.kind === 'DOOR' && c.w === 500 && c.h >= 2100 && c.loc === hinge && !/서랍|파우더/.test(c.name) && pl.type(des.typeId).doorColors.some((x) => x.id === c.doorColorId));
  const plateC = pl.surroundFor(des, 'SIDE', 200) ?? pl.surroundFor(des, 'SIDE');
  const [door, filler, top] = await Promise.all([place(doorC), place(plateC), place(plateC)]);
  const doors: Built['doors'] = [];
  let frontZ = DOOR_Z + 0.019;
  if (door) {
    door.userData.doorRoot = true;
    const db = bbox(door), depth = db.max.z - db.min.z;
    const ax = blind === 'R' ? 0.002 : W - 0.002;
    const pivot = new THREE.Group(); pivot.name = 'hinge';
    pivot.position.set(ax, DOOR_Y, DOOR_Z + depth);
    door.position.set(0, 0, -depth);
    pivot.add(door);
    root.add(pivot);
    doors.push({ obj: pivot, slot: 0, kind: blind === 'R' ? 'L' : 'R', base: pivot.position.clone(), travel: 0, isDoor: true });
    // 도어 앞면 = 가장 넓은 판의 앞(붙박이장 플래너와 같은 방식)
    root.updateMatrixWorld(true);
    const inv = root.matrixWorld.clone().invert(), mb = new THREE.Box3();
    let best = 0;
    door.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); mb.copy(m.geometry.boundingBox!).applyMatrix4(inv.clone().multiply(m.matrixWorld)); const a = (mb.max.x - mb.min.x) * (mb.max.y - mb.min.y); if (a > best) { best = a; frontZ = mb.max.z; } });
  }
  // 가림 판(HP3 「코너장 휠라」 495) — 도어와 같은 높이 · 앞면, 가운데 대기둥 쪽 5mm 틈
  if (filler) {
    const x0 = blind === 'R' ? W / 2 + 0.005 : 0, x1 = blind === 'R' ? W : W / 2 - 0.005;
    fitPlate(filler, x0, x1, DOOR_Y, DOOR_Y + 2.17, frontZ);
    filler.name = 'corner-filler';
    root.add(filler);
  }
  // 상부 마감 — 몸통 위 줄눈 3mm 위 ~ 2.4m
  if (top) {
    fitPlate(top, 0, W, BODY_TOP + REVEAL, H_ALL, frontZ);
    top.name = 'surround-top';
    root.add(top);
  }
  root.traverse((o) => { o.userData.wardExtra = true; });
  root.position.set(0.002, 0, 0.003);   // 옆 장과 같게 — 벽면에서 살짝 띄움
  return { root, width: W, slots: [], doors, sides: 0, frontZ, propsCovered: true };
}
