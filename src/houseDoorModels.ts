// 문 종류별 3D 모델 · 열림 영역 — 도면 읽기(floorplan house3d)가 만든 방문 · 현관문 모델 중 양여닫이 · 미닫이(houseDoorStyle 이 가린 것)를 바꿔 끼우고,
// 모든 문 바닥에 열리는 자리를 색으로 칠한다(선 호만으로는 눈에 잘 안 들어왔다).
// 사용자 2026-12-04 「도어 구분도 슬라이딩인지 양문인지 여닫이 스윙형인지 구분해서 배치해줘」 ·
//   「열리는 방향 표현이 라인으로 그려져있는데 기본은 영역을 색을 좀 추가해서 보여주면 어떨까 … 안보고 싶으면 끌수 있게도해」
// 모델 좌표(m)는 floorplan houseOpenings3d 와 같다: 원점 = 개구부 가운데 · 바닥 · 열리는 쪽 벽 면, x = 벽을 따라, z+ = 열리는 쪽 방 안, 벽 속 z < 0
import * as THREE from 'three';
import type { HouseInfo, HouseOpening } from './house';
import { swingDoorKit, slideDoorKit, windowKit, jungmunKit } from './houseDoorKit';
import { inside } from './houseKitchen';
import { isExterior } from '@floorplan/houseEdit';

const casingMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.45 });
const doorMat = new THREE.MeshPhysicalMaterial({ color: '#efece6', roughness: 0.85, clearcoat: 0 });
const leverMat = new THREE.MeshPhysicalMaterial({ color: '#bdbab4', metalness: 1, roughness: 0.25 });
const steelFrame = new THREE.MeshPhysicalMaterial({ color: '#4a4c50', metalness: 0.6, roughness: 0.45 });
const steelLeaf = new THREE.MeshPhysicalMaterial({ color: '#5b5852', metalness: 0.45, roughness: 0.5 });
const stoneMat = new THREE.MeshPhysicalMaterial({ color: '#d8d4cc', roughness: 0.6 });
const railMat = new THREE.MeshPhysicalMaterial({ color: '#9a9893', metalness: 0.7, roughness: 0.35 });
const arcMat = new THREE.LineBasicMaterial({ color: '#8a8f99' });
/** 열림 영역 색 — 평면도 카메라 표시와 같은 주황 계열, 바닥 마루 위에서도 보이게 */
export const SWING_COLOR = '#f08a24';
const areaMat = new THREE.MeshBasicMaterial({ color: SWING_COLOR, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

/** 문 열림 표시 이름 — 켜고 끄기(setSwingMarks)가 이것만 본다 */
const MARK = /^door-(swing|swing-leaf|swing-area|slide-mark)$/;
let swingOn = true;

function box(g: THREE.Group, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, name: string) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z); b.name = name; b.castShadow = true; b.receiveShadow = true;
  g.add(b); return b;
}
function line(g: THREE.Group, pts: THREE.Vector3[], name: string) {
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), arcMat); l.name = name; l.raycast = () => {}; g.add(l); return l;
}
/** 바닥 부채꼴(경첩 cx · 반지름 r · 닫힌 방향 dir(+1 = x+)) — 열림 영역 */
function fan(g: THREE.Group, cx: number, r: number, dir: 1 | -1, y = 0.003) {
  const pos: number[] = [];
  const N = 24, P = (i: number) => { const a = (Math.PI / 2) * (i / N); return [cx + dir * Math.cos(a) * r, y, Math.sin(a) * r]; };
  for (let i = 0; i < N; i++) pos.push(cx, y, 0, ...P(i), ...P(i + 1));
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.Mesh(geo, areaMat); m.name = 'door-swing-area'; m.raycast = () => {}; m.renderOrder = 1; m.userData.noLM = true;
  g.add(m); return m;
}
/** 호(경첩 cx · 반지름 r · 닫힌 방향 dir)와 열린 문짝 선 */
function arc(g: THREE.Group, cx: number, r: number, dir: 1 | -1, y = 0.004) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 32; i++) { const a = (Math.PI / 2) * (i / 32); pts.push(new THREE.Vector3(cx + dir * Math.cos(a) * r, y, Math.sin(a) * r)); }
  line(g, pts, 'door-swing');
  line(g, [new THREE.Vector3(cx, y, 0), new THREE.Vector3(cx, y, r)], 'door-swing-leaf');
  fan(g, cx, r, dir, y - 0.001);
}
/** 문선(양쪽 벽 면) · 문틀 안쪽 판 — 방문과 같은 치수(cw 70 · 두께 18) */
function casing(g: THREE.Group, w: number, h: number, t: number) {
  const cw = 0.07, cd = 0.018;
  for (const face of [0, -t]) {
    const z = face === 0 ? cd / 2 : -t - cd / 2;
    box(g, cw, h + cw, cd, casingMat, -w / 2 - cw / 2, (h + cw) / 2, z, 'door-casing');
    box(g, cw, h + cw, cd, casingMat, w / 2 + cw / 2, (h + cw) / 2, z, 'door-casing');
    box(g, w, cw, cd, casingMat, 0, h + cw / 2, z, 'door-casing');
  }
  box(g, cw * 0.4, h, t, casingMat, -w / 2 + cw * 0.2, h / 2, -t / 2, 'door-jamb');
  box(g, cw * 0.4, h, t, casingMat, w / 2 - cw * 0.2, h / 2, -t / 2, 'door-jamb');
  box(g, w, cw * 0.4, t, casingMat, 0, h - cw * 0.2, -t / 2, 'door-jamb');
}
/** 레버 손잡이(양면) — 높이 1m */
function lever(g: THREE.Group, x: number, zf: number, zb: number, toward: 1 | -1) {
  for (const z of [zf, zb]) {
    const out = z === zf ? 1 : -1;
    const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.01, 24), leverMat); rose.rotation.x = Math.PI / 2; rose.position.set(x, 1.0, z + out * 0.005); rose.name = 'door-handle'; g.add(rose);
    const lv = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.11, 4, 10), leverMat); lv.rotation.z = Math.PI / 2; lv.position.set(x + toward * 0.055, 1.0, z + out * 0.05); lv.name = 'door-handle'; g.add(lv);
  }
}

/** 양여닫이 — 폭 w · 높이 h · 벽 두께 t(m), split = x 작은 쪽 문짝 비율(현관 큰 짝 + 작은 짝은 0.37 남짓). steel = 현관(철제 문틀 · 문짝 · 돌 문턱) */
export function doubleDoorModel(w: number, h: number, t: number, split = 0.5, steel = false): THREE.Group {
  const g = new THREE.Group();
  let wi: number, x0: number, lz: number, ld: number;
  if (steel) {
    const fw = 0.06, ft = t + 0.02;
    box(g, fw, h + fw, ft, steelFrame, -w / 2 + fw / 2, (h + fw) / 2, -t / 2, 'entry-frame');
    box(g, fw, h + fw, ft, steelFrame, w / 2 - fw / 2, (h + fw) / 2, -t / 2, 'entry-frame');
    box(g, w, fw, ft, steelFrame, 0, h + fw / 2, -t / 2, 'entry-frame');
    box(g, w, 0.02, t + 0.04, stoneMat, 0, 0.01, -t / 2, 'entry-sill');
    wi = w - 2 * fw; x0 = -wi / 2; ld = 0.05; lz = 0.01 - 0.015 - ld / 2;
  } else {
    casing(g, w, h, t);
    wi = w - 0.07 * 0.8; x0 = -wi / 2; ld = 0.038; lz = 0.018 - 0.01 - ld / 2;
  }
  const wa = wi * split, wb = wi - wa, gap = 0.003, mat = steel ? steelLeaf : doorMat, lh = h - (steel ? 0.01 : 0.006);
  box(g, wa - gap, lh, ld, mat, x0 + wa / 2, lh / 2 + 0.003, lz, steel ? 'entry-leaf' : 'door-leaf');
  box(g, wb - gap, lh, ld, mat, x0 + wa + wb / 2, lh / 2 + 0.003, lz, steel ? 'entry-leaf' : 'door-leaf');
  // 손잡이 — 두 짝이 만나는 쪽(큰 짝에만 레버, 작은 짝은 평소 고정이라 없음 · 같은 폭이면 둘 다)
  const meet = x0 + wa, zf = lz + ld / 2, zb = lz - ld / 2;
  if (wb >= wa - 0.01) lever(g, meet + 0.07, zf, zb, 1);
  if (wa >= wb - 0.01) lever(g, meet - 0.07, zf, zb, -1);
  // 바닥 — 두 짝 호 · 열림 영역(경첩 = 양 끝)
  arc(g, x0, wa, 1, steel ? 0.025 : 0.004);
  arc(g, x0 + wi, wb, -1, steel ? 0.025 : 0.004);
  return g;
}

/** 미닫이(불투명 문짝) — 폭 w · 높이 h · 벽 두께 t(m). 1,300 미만은 한 짝이 벽 속 틀 안에서 x+ 쪽으로 밀리고(문짝 = 개구부 + 겹침 25 양쪽),
 *  그 이상은 두 짝이 엇갈려 겹친다. 바닥엔 밀리는 방향 화살표와 문짝이 지나는 띠 */
export function slidingDoorModel(w: number, h: number, t: number): THREE.Group {
  // 블렌더 부품 모델(유닛 슬라이딩 — houseDoorKit)이 있으면 그것, 없으면(받기 전 · 실패) 아래 상자 모델
  const k = slideDoorKit(w, h, t);
  if (k) { slideMarks(k, w - 0.05, w >= 1.3); return k; }
  const g = new THREE.Group();
  casing(g, w, h, t);
  const wi = w - 0.07 * 0.8, ld = 0.035, lh = h - 0.02, two = w >= 1.3;
  // 위 레일 — 벽 두께 가운데
  box(g, wi, 0.03, 0.05, railMat, 0, h - 0.07 * 0.4 - 0.015, -t / 2, 'door-rail');
  const zA = -t / 2 + (two ? 0.022 : 0), zB = -t / 2 - 0.022;
  const pull = (x: number, z: number) => { for (const s of [1, -1]) box(g, 0.022, 0.16, 0.004, railMat, x, 1.0, z + s * (ld / 2 + 0.002), 'door-handle'); };
  if (two) {
    const lw = wi / 2 + 0.025;
    box(g, lw, lh, ld, doorMat, -wi / 4 + 0.0125, lh / 2 + 0.01, zA, 'door-leaf'); pull(-wi / 2 + 0.06, zA);
    box(g, lw, lh, ld, doorMat, wi / 4 - 0.0125, lh / 2 + 0.01, zB, 'door-leaf'); pull(wi / 2 - 0.06, zB);
  } else {
    box(g, wi, lh, ld, doorMat, 0, lh / 2 + 0.01, zA, 'door-leaf'); pull(-wi / 2 + 0.06, zA);
  }
  slideMarks(g, wi, two);
  return g;
}
/** 미닫이 바닥 표시 — 벽 면 앞 띠(문짝이 밀리는 쪽) · 화살표. wi = 문틀 안 폭 */
function slideMarks(g: THREE.Group, wi: number, two: boolean) {
  const y = 0.004, zM = 0.12, dirs: (1 | -1)[] = two ? [-1, 1] : [1];
  for (const dir of dirs) {
    const xa = two ? 0 : -wi / 2 + 0.05, xb = dir * (wi / 2 - 0.05) + (two ? 0 : 0);
    line(g, [new THREE.Vector3(xa, y, zM), new THREE.Vector3(xb, y, zM)], 'door-slide-mark');
    line(g, [new THREE.Vector3(xb - dir * 0.08, y, zM - 0.05), new THREE.Vector3(xb, y, zM), new THREE.Vector3(xb - dir * 0.08, y, zM + 0.05)], 'door-slide-mark');
  }
  const pos = [-wi / 2, 0.003, 0, wi / 2, 0.003, 0, wi / 2, 0.003, 0.2, -wi / 2, 0.003, 0, wi / 2, 0.003, 0.2, -wi / 2, 0.003, 0.2];
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const strip = new THREE.Mesh(geo, areaMat); strip.name = 'door-swing-area'; strip.raycast = () => {}; strip.userData.noLM = true; g.add(strip);
}

/** 여닫이(도면 읽기 모델)에 열림 영역 덧칠 — 호(door-swing) 끝점들과 경첩(문짝 선 시작점)으로 부채꼴 */
function addFan(model: THREE.Object3D) {
  if (model.getObjectByName('door-swing-area')) return;
  const kids = model.children.slice();
  for (let i = 0; i < kids.length; i++) {
    const a = kids[i] as THREE.Line;
    if (a.name !== 'door-swing') continue;
    const leaf = kids[i + 1] as THREE.Line | undefined;
    if (!leaf || !(leaf as THREE.Line).isLine) continue;
    leaf.name = 'door-swing-leaf';
    const ap = a.geometry.getAttribute('position'), lp = leaf.geometry.getAttribute('position');
    const hx = lp.getX(0), hz = lp.getZ(0), y = lp.getY(0) - 0.001, pos: number[] = [];
    for (let k = 0; k < ap.count - 1; k++) pos.push(hx, y, hz, ap.getX(k), y, ap.getZ(k), ap.getX(k + 1), y, ap.getZ(k + 1));
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const m = new THREE.Mesh(geo, areaMat); m.name = 'door-swing-area'; m.raycast = () => {}; m.renderOrder = 1; m.userData.noLM = true;
    model.add(m);
  }
}

/** 집 3D(엔진 좌표 m) — 양여닫이 · 미닫이 문 모델 바꿔 끼우기 + 모든 문 열림 영역. at = 집 → 엔진 이동(mm) */
export function restyleDoors(g: THREE.Object3D, h: HouseInfo, at: { x: number; z: number }): { double: number; slide: number } {
  const S = 0.001, doors: THREE.Object3D[] = [];
  g.traverse((c) => { if (/^house-(door|entry-door)$/.test(c.name)) doors.push(c); });
  let double = 0, slide = 0;
  // 중문 자리 — 개구부 양쪽(벽 면에서 20cm)이 현관 · 현관 아닌 실내 방이면 3연동 중문. 바깥(방 없음)과 맞닿은 현관문은 아니다
  const live = h.rooms.filter((r) => !r.blocked);
  const isJungmun = (o: HouseOpening, w: (typeof h.walls)[number]) => {
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, u = [(w.b[0] - w.a[0]) / L, (w.b[1] - w.a[1]) / L], m = o.at + o.w / 2, d = w.t / 2 + 200;
    const c = [w.a[0] + u[0] * m, w.a[1] + u[1] * m];
    const ra = live.find((r) => inside(r.poly, c[0] - u[1] * d, c[1] + u[0] * d)), rb = live.find((r) => inside(r.poly, c[0] + u[1] * d, c[1] - u[0] * d));
    return !!ra && !!rb && ra !== rb && (ra.kind === 'entry') !== (rb.kind === 'entry') && o.w >= 800 && o.w <= 2600;
  };
  let jung = 0;
  // 문 없는 개구부(open)가 중문 자리면 새로 끼운다 — 원점 = 개구부 가운데 · 바닥 · 벽 왼쪽 면(벽 a → b 기준 왼쪽 법선)
  const host = doors[0]?.parent ?? g;
  for (const o of h.openings.filter((q) => q.kind === 'open')) {
    const w = h.walls.find((q) => q.id === o.wall);
    if (!w || !isJungmun(o, w)) continue;
    const nm = jungmunKit(o.w * S, (o.h ?? 2100) * S, w.t * S);
    if (!nm) continue;
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, u = [(w.b[0] - w.a[0]) / L, (w.b[1] - w.a[1]) / L], m = o.at + o.w / 2;
    nm.position.set((w.a[0] + u[0] * m - u[1] * w.t / 2 - at.x) * S, 0, (w.a[1] + u[1] * m + u[0] * w.t / 2 - at.z) * S);
    nm.rotation.y = Math.atan2(-u[1], u[0]);
    nm.userData = { ...nm.userData, houseWall: w.id, leaf: 'jungmun' };
    host.add(nm); jung++;
  }
  for (const o of h.openings.filter((q): q is HouseOpening => q.kind === 'door')) {
    const w = h.walls.find((q) => q.id === o.wall);
    if (!w) continue;
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, u = [(w.b[0] - w.a[0]) / L, (w.b[1] - w.a[1]) / L];
    const m = o.at + o.w / 2, cx = (w.a[0] + u[0] * m - at.x) * S, cz = (w.a[1] + u[1] * m - at.z) * S;
    let best: THREE.Object3D | null = null, bd = (w.t * S) / 2 + 0.08;
    for (const c of doors) { const d = Math.hypot(c.position.x - cx, c.position.z - cz); if (d < bd) { bd = d; best = c; } }
    if (!best || !best.parent) continue;
    const ow = o.w * S, hh = (o.h ?? 2100) * S, t = w.t * S;
    // 짝 비율 — 모델 x 가 벽 a → b 와 같은 쪽인가(house3d 의 k)
    const dx = Math.sin(best.rotation.y), dz = Math.cos(best.rotation.y), k = dz * u[0] - dx * u[1];
    const split = o.split == null ? 0.5 : k > 0 ? o.split : 1 - o.split;
    let nm: THREE.Group | null;
    if (best.name !== 'house-entry-door' && isJungmun(o, w)) {
      nm = jungmunKit(ow, hh, t);     // 현관 ↔ 실내 문 → 3연동 중문(도면의 문 방식과 무관)
      if (!nm) continue;
      jung++;
    } else if (!o.leaf) {
      // 여닫이 방문 — 블렌더 부품 모델(houseDoorKit)로. 경첩 쪽은 도면 읽기 모델의 경첩 자리에서(현관 철문은 그대로)
      if (best.name !== 'house-door') continue;
      const hinge = best.children.find((c) => c.name === 'door-hinge');
      nm = swingDoorKit(ow, hh, t, hinge && hinge.position.x < 0 ? -1 : 1);
      if (!nm) continue;
      for (const c of best.children.slice()) if (c.name === 'door-swing' || (c as THREE.Line).isLine) nm.add(c);   // 바닥 호 · 문짝 선은 그대로 옮긴다
    } else nm = o.leaf === 'double' ? doubleDoorModel(ow, hh, t, split, best.name === 'house-entry-door') : slidingDoorModel(ow, hh, t);
    nm.name = best.name; nm.position.copy(best.position); nm.rotation.copy(best.rotation);
    nm.userData = { ...best.userData, ...nm.userData, leaf: nm.userData.kit === 'jungmun' ? 'jungmun' : o.leaf };
    best.parent.add(nm); best.parent.remove(best);
    doors.splice(doors.indexOf(best), 1);
    if (nm.userData.kit !== 'jungmun') { if (o.leaf === 'double') double++; else if (o.leaf === 'slide') slide++; }
  }
  for (const c of doors) addFan(c);
  if (jung) console.info(`[문] 3연동 중문 ${jung}곳`);
  setSwingMarks(g, swingOn);
  return { double, slide };
}

/** 문 열림 표시(호 · 문짝 선 · 영역 · 미닫이 화살표) 켜고 끄기 — 다음에 만드는 집에도 그대로 */
export function setSwingMarks(root: THREE.Object3D, on: boolean) {
  swingOn = on;
  root.traverse((c) => { if (MARK.test(c.name)) c.visible = on; });
}
export const swingMarksOn = () => swingOn;

/** 창 · 유리 미닫이(도면 읽기 모델) → 블렌더 부품 창(houseDoorKit windowKit). 바깥벽이면 이중창(한샘 발코니 이중창), 실내 벽이면 단창(내창 단창).
 *  창은 모델에 남은 창 크기(winRect — 폭 · 높이 · 창 아래 · 벽 두께 · 바깥벽)로, 유리 미닫이(house-slide)는 가장 가까운 개구부에서 크기를 읽는다.
 *  사용자 2026-12-07 「모든 도어 창호 실제 이미지 검색해서 블랜더로 만들어서 적용해」(창문 · 이중창문) */
export function restyleWindows(g: THREE.Object3D, h: HouseInfo, at: { x: number; z: number }): { single: number; double: number } {
  const S = 0.001, list: THREE.Object3D[] = [];
  g.traverse((c) => { if (c.name === 'house-window' || c.name === 'house-slide') list.push(c); });
  let single = 0, double = 0;
  for (const c of list) {
    let nm: THREE.Group | null = null;
    const wr = c.userData.winRect as { w: number; h: number; sill: number; t: number; sky?: boolean } | undefined;
    if (c.name === 'house-window' && wr) nm = windowKit(wr.w, wr.sill, wr.h, wr.t, !!wr.sky);
    else if (c.name === 'house-slide') {
      let best: { o: HouseOpening; wall: (typeof h.walls)[number]; d: number } | null = null;
      for (const o of h.openings) {
        if (o.kind !== 'slide') continue;
        const w = h.walls.find((q) => q.id === o.wall); if (!w) continue;
        const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, m = o.at + o.w / 2;
        const d = Math.hypot((w.a[0] + (w.b[0] - w.a[0]) / L * m - at.x) * S - c.position.x, (w.a[1] + (w.b[1] - w.a[1]) / L * m - at.z) * S - c.position.z);
        if (d < (best?.d ?? 0.3)) best = { o, wall: w, d };
      }
      if (best) nm = windowKit(best.o.w * S, 0, (best.o.h ?? 2100) * S, best.wall.t * S, isExterior(h as Parameters<typeof isExterior>[0], best.wall as Parameters<typeof isExterior>[1]), 'house-slide');
    }
    if (!nm || !c.parent) continue;
    nm.position.copy(c.position); nm.rotation.copy(c.rotation);
    nm.userData = { ...c.userData, ...nm.userData };
    c.parent.add(nm); c.parent.remove(c);
    if (nm.userData.kit === 'window2') double++; else single++;
  }
  return { single, double };
}
