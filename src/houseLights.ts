// 집 모드 천장 조명 — 방 · 드레스룸 · 거실 · 부엌은 메인 조명 하나, 나머지 공간은 다운라이트(복도 · 통로 · 길쭉한 칸은 가운데 줄을 따라 일정 간격).
// 사용자 2026-11-20 「우선 공간별로 메인 방 조명을 하나씩, 복도 영역에는 다운라이트를 복도 중앙에 맞춰 복도 길이에 맞게 일정 간격으로 배치해」
//   → 「방, 드레스룸, 거실, 부엌을 제외한 일반 공간은 다운 라이트로 바꿔줘」
//
// 부엌 방(엔진 방 가운데가 든 방)은 엔진 조명(메인 + 다운라이트 9, scene)을 그대로 쓴다 — 여기서 빼서 겹치지 않게.
// 빛은 실시간 조명으로 만들지 않고 공간 라이트맵에만 굽는다(scene lightIn) — 실시간 스폿을 방마다 더하면 조명 개수만큼 모든 재질 셰이더가 무거워지고
// 개수가 바뀔 때마다 다시 지어진다. 라이트맵을 받지 않는 물체는 빛 탐침(scene probeLight)이 그 자리 밝기로 맞춘다
import * as THREE from 'three';
import { inside } from './houseKitchen';
import type { Design } from './plan';
import { terraceIds, type HouseInfo, type P2 } from './house';

export type HouseLamp = { x: number; z: number; kind: 'main' | 'down'; room: string };

/** 복도 다운라이트 간격(mm) — 복도 길이를 이 간격 안팎으로 고르게 나눈다(양 끝은 반 간격) */
export const HALL_STEP = 1200;
/** 너무 작은 칸(붙박이 수납 · 덕트 자리)은 조명을 달지 않는다(㎡) */
const MIN_AREA = 0.8;   // 1.2 는 1.1㎡ 짜리 욕실 · 실외기실까지 뺐다

const area = (p: P2[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2 / 1e6;
/** 다각형 변까지 가장 가까운 거리 */
function edgeDistOf(poly: P2[], x: number, z: number) {
  let m = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [ax, az] = poly[i], [bx, bz] = poly[(i + 1) % poly.length], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
    m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return m;
}
/** 방 안에서 벽에서 가장 먼 자리(150mm 격자) — ㄱ자처럼 꺾인 방은 둘레 사각형 가운데가 방 밖일 수 있다 */
function roomCenter(poly: P2[]): P2 {
  const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const c: P2 = [(x0 + x1) / 2, (z0 + z1) / 2];
  const edgeDist = (x: number, z: number) => edgeDistOf(poly, x, z);
  if (inside(poly, c[0], c[1]) && edgeDist(c[0], c[1]) > 0.3 * Math.min(x1 - x0, z1 - z0)) return c;
  let best = c, bd = -1;
  for (let x = x0 + 75; x < x1; x += 150) for (let z = z0 + 75; z < z1; z += 150) {
    if (!inside(poly, x, z)) continue;
    const e = edgeDist(x, z) - 0.0001 * Math.hypot(x - c[0], z - c[1]);   // 같으면 가운데 가까운 쪽
    if (e > bd) { bd = e; best = [x, z]; }
  }
  return best;
}
/** 복도 다운라이트 — 긴 쪽을 따라 고르게, 짧은 쪽은 그 자리 단면(복도 폭)의 가운데 */
function hallLamps(poly: P2[]): P2[] {
  const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const alongX = x1 - x0 >= z1 - z0, L = alongX ? x1 - x0 : z1 - z0;
  const n = Math.max(1, Math.round(L / HALL_STEP)), out: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (alongX ? x0 : z0) + (i + 0.5) * L / n;
    // 그 자리 단면 — 짧은 쪽으로 10mm 마다 훑어 방 안 구간들 중 가장 긴 것의 가운데
    const a0 = alongX ? z0 : x0, a1 = alongX ? z1 : x1;
    let best: [number, number] | null = null, s: number | null = null;
    for (let a = a0; a <= a1 + 10; a += 10) {
      const inn = a <= a1 && (alongX ? inside(poly, t, a) : inside(poly, a, t));
      if (inn && s == null) s = a;
      if (!inn && s != null) { if (!best || a - s > best[1] - best[0]) best = [s, a]; s = null; }
    }
    if (!best) continue;
    const m = (best[0] + best[1]) / 2;
    out.push(alongX ? [t, m] : [m, t]);
  }
  return out;
}

/** 메인 조명을 다는 공간 — 방 · 드레스룸 · 거실 · 부엌. 나머지(욕실 · 현관 · 다용도실 · 발코니 · 이름 없는 칸 · 복도)는 다운라이트
 *  (사용자 2026-11-20 「방, 드레스룸, 거실, 부엌을 제외한 일반 공간은 다운 라이트로 바꿔줘」) */
const MAIN_KINDS = new Set(['bed', 'dress', 'living', 'kitchen']);
/** 다운라이트 STEP 간격 격자 — 길쭉한 공간(긴 쪽이 1.8배 이상)은 가운데 줄을 따라(복도와 같이), 아니면 칸 가운데마다. 방 밖 칸은 뺀다 */
function downLamps(poly: P2[]): P2[] {
  const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), w = x1 - x0, dz = z1 - z0;
  if (Math.max(w, dz) >= 1.8 * Math.min(w, dz)) return hallLamps(poly);
  const nx = Math.max(1, Math.round(w / 1300)), nz = Math.max(1, Math.round(dz / 1300)), out: P2[] = [];
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const p: P2 = [x0 + (i + 0.5) * w / nx, z0 + (k + 0.5) * dz / nz]; if (inside(poly, p[0], p[1])) out.push(p); }
  return out.length ? out : [roomCenter(poly)];
}

/** 집 조명 자리(엔진 좌표 mm) — 집 모드가 아니면 [] */
export function houseLamps(d: Design): HouseLamp[] {
  const h = d.house, at = d.houseAt;
  if (!h || !at) return [];
  const rooms = h.rooms.filter((r) => !r.blocked);
  const kc: P2 = [at.x + d.room.w / 2, at.z + d.room.d / 2];
  const kRoom = rooms.find((r) => inside(r.poly, kc[0], kc[1]));
  const out: HouseLamp[] = [];
  const E = (p: P2, kind: HouseLamp['kind'], room: string) => out.push({ x: p[0] - at.x, z: p[1] - at.z, kind, room });
  const hall = (name: string) => /복도|통로/.test(name);
  // 테라스(지붕 없는 바깥)에는 천장 조명을 달지 않는다 — 천장이 없어 등기구가 허공에 떴다(사용자 2026-12-03 「테라스에 배치된 조명들은 없애」)
  const terrace = terraceIds(h as HouseInfo);
  for (const r of rooms) {
    if (r === kRoom || area(r.poly) < MIN_AREA || terrace.has(r.id)) continue;
    const zs = (h.zones ?? []).filter((z) => z.room === r.id);
    if (hall(r.name)) { for (const p of hallLamps(r.poly)) E(p, 'down', r.id); continue; }
    if (!MAIN_KINDS.has(r.kind)) { for (const p of downLamps(r.poly)) E(p, 'down', r.id); continue; }
    // 메인 — 거실처럼 구역이 나뉜 방은 본체(거실) 구역 가운데
    const body = zs.find((z) => !hall(z.name))?.poly ?? r.poly;
    E(roomCenter(body), 'main', r.id);
    for (const z of zs) if (hall(z.name) && area(z.poly) >= 0.5) for (const p of hallLamps(z.poly)) E(p, 'down', r.id);
  }
  return out;
}

/** 환기구를 조명 옆으로 — 환기구 자리(방 가운데 쪽)가 조명과 겹치면(VENT_GAP 안) 그 조명 옆 VENT_GAP 자리로 옮긴다.
 *  네 방향 중 방 안이고 다른 조명과 겹치지 않는 자리 — avoid(천장형 에어컨 가운데)에서 먼 쪽부터. 엔진 좌표 mm.
 *  사용자 2026-11-20 「각 방마다 적용된 환기구와 조명 위치가 겹치는데 환기구 크기를 줄이고 조명 옆에 띄워서 배치해줘」 */
export const VENT_GAP = 600;
export function ventBesideLamp(d: Design, p: P2, avoid?: P2): P2 {
  const ls = houseLamps(d), at = d.houseAt;
  const lamp = ls.find((l) => Math.hypot(l.x - p[0], l.z - p[1]) < VENT_GAP);
  if (!lamp || !at) return p;
  const room = d.house?.rooms.find((r) => r.id === lamp.room);
  // 방 다각형은 벽 중심선이다 — 벽 면에서 띄우려면 중심선에서 250(벽 두께 절반 ~100 + 환기구 반지름 100 + 50) 안쪽
  const ok = (q: P2, gap: number) => (!room || (inside(room.poly, q[0] + at.x, q[1] + at.z) && edgeDistOf(room.poly, q[0] + at.x, q[1] + at.z) >= 250))
    && !ls.some((l) => Math.hypot(l.x - q[0], l.z - q[1]) < gap - 1);
  // 좁은 방(욕실)은 600 이 안 들어간다 — 450 · 350 까지 줄여 본다
  for (const gap of [VENT_GAP, 450, 350]) {
    const cands = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([dx, dz]): P2 => [lamp.x + dx * gap, lamp.z + dz * gap]);
    if (avoid) cands.sort((a, b) => Math.hypot(b[0] - avoid[0], b[1] - avoid[1]) - Math.hypot(a[0] - avoid[0], a[1] - avoid[1]));
    const q = cands.find((c) => ok(c, gap));
    if (q) return q;
  }
  return p;
}

/** 등기구(보이는 물체) — 메인 = 천장 매입 사각 LED 평판 600 × 600, 다운라이트 = 엔진 것과 같은 Ø120. 빛나는 면은 조명 받지 않는 재질 */
export function houseLampFx(d: Design): THREE.Group | null {
  const ls = houseLamps(d);
  if (!ls.length) return null;
  const S = 0.001, H = d.room.h * S;
  const body = new THREE.MeshStandardMaterial({ color: '#f4f4f2', roughness: 0.6 }), glow = new THREE.MeshBasicMaterial({ color: '#fff4de' });
  const g = new THREE.Group(); g.name = 'house-lamps';
  for (const l of ls) {
    const f = new THREE.Group(); f.position.set(l.x * S, H, l.z * S); f.userData.houseLamp = l.kind;
    const parts: [THREE.BufferGeometry, THREE.Material, number][] = l.kind === 'main'
      ? [[new THREE.BoxGeometry(0.6, 0.012, 0.6), body, -0.006], [new THREE.PlaneGeometry(0.56, 0.56).rotateX(Math.PI / 2), glow, -0.0125]]
      : [[new THREE.CylinderGeometry(0.06, 0.06, 0.012, 40), body, -0.006], [new THREE.CircleGeometry(0.044, 40).rotateX(Math.PI / 2), glow, -0.0125]];
    for (const [geo, mt, y] of parts) { const m = new THREE.Mesh(geo, mt); m.position.y = y; f.add(m); }
    g.add(f);
  }
  return g;
}
