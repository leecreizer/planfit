// 집 모드 천장 조명 — 방 · 드레스룸 · 거실 · 부엌은 메인 조명 하나, 나머지 공간은 다운라이트(복도 · 통로 · 길쭉한 칸은 가운데 줄을 따라 일정 간격).
// 사용자 2026-11-20 「우선 공간별로 메인 방 조명을 하나씩, 복도 영역에는 다운라이트를 복도 중앙에 맞춰 복도 길이에 맞게 일정 간격으로 배치해」
//   → 「방, 드레스룸, 거실, 부엌을 제외한 일반 공간은 다운 라이트로 바꿔줘」
//
// 부엌 방(엔진 방 가운데가 든 방)은 엔진 조명(메인 + 다운라이트 9, scene)을 그대로 쓴다 — 여기서 빼서 겹치지 않게.
// 빛은 실시간 조명으로 만들지 않고 공간 라이트맵에만 굽는다(scene lightIn) — 실시간 스폿을 방마다 더하면 조명 개수만큼 모든 재질 셰이더가 무거워지고
// 개수가 바뀔 때마다 다시 지어진다. 라이트맵을 받지 않는 물체는 빛 탐침(scene probeLight)이 그 자리 밝기로 맞춘다
import * as THREE from 'three';
import { inside } from './houseKitchen';
import { ceilObs, ceilObsDist, CEIL_GAP, houseAcAt, type Design, type HouseSpot, type MmRect } from './plan';
import { closedRoomIds, terraceIds, type HouseInfo, type P2 } from './house';
import { layoutLamps, tierOf } from './lampLayout';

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
/** 큰 물건(천장 장애물, 집 좌표) 중 이 다각형 둘레 사각형에 걸치는 것 */
function obsIn(poly: P2[], obs: MmRect[]): MmRect[] {
  const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]), m = CEIL_GAP + 300;
  const x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, z0 = Math.min(...zs) - m, z1 = Math.max(...zs) + m;
  return obs.filter((r) => r.x1 > x0 && r.x0 < x1 && r.z1 > z0 && r.z0 < z1);
}
/** 다운라이트(Ø120) 를 큰 물건에서 띄우는 거리 — 반지름 60 + CEIL_GAP */
const DOWN_CLEAR = 60 + CEIL_GAP;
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
/** 길쭉한 공간(긴 쪽이 짧은 쪽의 1.8배 이상) — 다운라이트를 가운데 줄을 따라(복도와 같이) */
const elongated = (poly: P2[]) => { const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]), w = Math.max(...xs) - Math.min(...xs), dz = Math.max(...zs) - Math.min(...zs); return Math.max(w, dz) >= 1.8 * Math.min(w, dz); };

/** 방 안쪽 가벽 — 방 둘레(벽 중심선)에 놓이지 않고 끝점이나 가운데가 방 안에 있는 벽(ㄷ자 가벽 · 칸막이 등) */
function innerWalls(poly: P2[], walls: { a: P2; b: P2 }[]): [P2, P2][] {
  const segD = (p: P2, a: P2, b: P2) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz); };
  const onEdge = (p: P2) => poly.some((a, i) => segD(p, a, poly[(i + 1) % poly.length]) < 80);
  const inner = (p: P2) => inside(poly, p[0], p[1]) && !onEdge(p);
  return walls.filter((w) => inner([(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2]) || inner(w.a) || inner(w.b)).map((w) => [w.a, w.b]);
}

/** 집 조명 자리(엔진 좌표 mm) — 집 모드가 아니면 [].
 *  공간마다 가장 큰 빈 영역(큰 물건 — 키큰장 · 상부장 · 냉장고 · 붙박이장, plan ceilObs — 을 뺀 가장 넓은 사각형) 가운데를 기준으로(lampLayout):
 *  방 · 거실은 그 가운데 메인 조명 + 공간 크기에 따라 다운라이트(작은 방 없음 · 침실 크기 네 모서리 · 거실 · 큰 방 격자 전부, 메인 둘레는 비움),
 *  나머지 공간은 다운라이트 격자만. 다운라이트는 큰 물건에서 DOWN_CLEAR 안이면 뺀다
 *  (사용자 2026-12-04 「공간안에 키큰 장과 같은 커다란 물건들이 추가되면 일정 거리 떨어져서 배치되어야하고 조명 배치 구조를 다시해」 · 「라이트는 공간의 가장 큰 영역 가운데를 기준으로 배치한다」
 *   · 「거실 같이 큰 부분은 다운 라이트가 들어가야되고 침실정도 사이즈부터 일부 추가로 고려해」).
 *  같은 집 · 같은 물건이면 지난 계산을 그대로(환기구 자리를 잡을 때마다 다시 부른다) */
let lampMemo: { h: unknown; key: string; out: HouseLamp[] } | null = null;
export function houseLamps(d: Design): HouseLamp[] {
  const h = d.house, at = d.houseAt;
  if (!h || !at) return [];
  const memoKey = `${at.x},${at.z},${d.room.w},${d.room.d}|${ceilObs.key}`;
  if (lampMemo && lampMemo.h === h && lampMemo.key === memoKey) return lampMemo.out;
  // 천장 장애물 — 엔진 좌표 → 집 좌표
  const obs = ceilObs.rects.map((r) => ({ x0: r.x0 + at.x, z0: r.z0 + at.z, x1: r.x1 + at.x, z1: r.z1 + at.z }));
  const rooms = h.rooms.filter((r) => !r.blocked);
  const kc: P2 = [at.x + d.room.w / 2, at.z + d.room.d / 2];
  const kRoom = rooms.find((r) => inside(r.poly, kc[0], kc[1]));
  const out: HouseLamp[] = [];
  const E = (p: P2, kind: HouseLamp['kind'], room: string) => out.push({ x: p[0] - at.x, z: p[1] - at.z, kind, room });
  const hall = (name: string) => /복도|통로/.test(name);
  // 테라스(지붕 없는 바깥)에는 천장 조명을 달지 않는다 — 천장이 없어 등기구가 허공에 떴다(사용자 2026-12-03 「테라스에 배치된 조명들은 없애」)
  const terrace = terraceIds(h as HouseInfo);
  // 문 · 창이 없는 막힌 공간(덕트 · 설비 자리 등)에도 달지 않는다(사용자 2026-12-04 「문이나 창문이 없는 막혀있는 공간은 조명을 추가하지마」)
  const closed = closedRoomIds(h as HouseInfo);
  for (const r of rooms) {
    if (r === kRoom || area(r.poly) < MIN_AREA || terrace.has(r.id) || closed.has(r.id)) continue;
    const zs = (h.zones ?? []).filter((z) => z.room === r.id);
    const ob = obsIn(r.poly, obs), clear = (p: P2) => ceilObsDist(p[0], p[1], ob) >= DOWN_CLEAR;
    const downs = (ps: P2[], fallback: boolean) => {
      const ok = ps.filter(clear);
      // 다 걸려 빠지면 가장 큰 빈 영역 가운데 하나(그것도 걸리면 없음)
      if (!ok.length && fallback && ps.length) { const f = layoutLamps(r.poly, ob, { main: true, tier: 'none' }).mains[0] ?? roomCenter(r.poly); if (clear(f)) ok.push(f); }
      for (const p of ok) E(p, 'down', r.id);
    };
    if (hall(r.name) || (!MAIN_KINDS.has(r.kind) && elongated(r.poly))) { downs(hallLamps(r.poly), true); continue; }
    if (!MAIN_KINDS.has(r.kind)) { downs(layoutLamps(r.poly, ob, { main: false, tier: 'full', clear, multi: true }).downs, true); continue; }
    // 메인 — 거실처럼 구역이 나뉜 방은 본체(거실) 구역의 가장 큰 빈 영역 가운데. 다운라이트는 공간 크기로(tierOf)
    //   구역을 따로 정하지 않은 방은 안쪽 가벽 · 꺾인 모서리로 공간을 나눠 구역마다(사용자 2026-12-04 「이런경우 공간을 나눠서 메인조명 및 다운 라이트를 구분해서 배치해줘」)
    const body = zs.find((z) => !hall(z.name))?.poly ?? r.poly;
    const lay = layoutLamps(body, obsIn(body, ob), { main: true, tier: tierOf(r.kind, area(body)), clear, multi: true, ...(zs.length ? {} : { walls: innerWalls(r.poly, h.walls ?? []), zoneTier: (a: number) => tierOf(r.kind, a) }) });
    for (const m of lay.mains) E(m, 'main', r.id);
    for (const p of lay.downs) E(p, 'down', r.id);
    for (const z of zs) if (hall(z.name) && area(z.poly) >= 0.5) downs(hallLamps(z.poly), false);
  }
  lampMemo = { h, key: memoKey, out };
  return out;
}

/** 환기구를 조명 옆으로 — 환기구 자리(방 가운데 쪽)가 조명과 겹치면(VENT_GAP 안) 그 조명 옆 VENT_GAP 자리로 옮긴다.
 *  네 방향 중 방 안이고 다른 조명과 겹치지 않는 자리 — avoid(천장형 에어컨 가운데)에서 먼 쪽부터. 엔진 좌표 mm.
 *  사용자 2026-11-20 「각 방마다 적용된 환기구와 조명 위치가 겹치는데 환기구 크기를 줄이고 조명 옆에 띄워서 배치해줘」 */
export const VENT_GAP = 600;
//   큰 물건(키큰장 · 붙박이장 등 — plan ceilObs)에서도 반지름 100 + CEIL_GAP 띄운다(사용자 2026-12-04 「라이트나 에어컨 등의 위치가 장들과 겹치치 않게해」)
export function ventBesideLamp(d: Design, p: P2, avoid?: P2): P2 {
  const ls = houseLamps(d), at = d.houseAt;
  if (!at) return p;
  const clearObs = (q: P2) => ceilObsDist(q[0], q[1]) >= 100 + CEIL_GAP;
  const lamp = ls.find((l) => Math.hypot(l.x - p[0], l.z - p[1]) < VENT_GAP);
  if (!lamp && clearObs(p)) return p;
  const room = lamp ? d.house?.rooms.find((r) => r.id === lamp.room) : d.house?.rooms.find((r) => !r.blocked && inside(r.poly, p[0] + at.x, p[1] + at.z));
  // 방 다각형은 벽 중심선이다 — 벽 면에서 띄우려면 중심선에서 250(벽 두께 절반 ~100 + 환기구 반지름 100 + 50) 안쪽
  const ok = (q: P2, gap: number) => (!room || (inside(room.poly, q[0] + at.x, q[1] + at.z) && edgeDistOf(room.poly, q[0] + at.x, q[1] + at.z) >= 250))
    && !ls.some((l) => Math.hypot(l.x - q[0], l.z - q[1]) < gap - 1) && clearObs(q);
  // 좁은 방(욕실)은 600 이 안 들어간다 — 450 · 350 까지 줄여 본다
  if (lamp) for (const gap of [VENT_GAP, 450, 350]) {
    const cands = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([dx, dz]): P2 => [lamp.x + dx * gap, lamp.z + dz * gap]);
    if (avoid) cands.sort((a, b) => Math.hypot(b[0] - avoid[0], b[1] - avoid[1]) - Math.hypot(a[0] - avoid[0], a[1] - avoid[1]));
    const q = cands.find((c) => ok(c, gap));
    if (q) return q;
  }
  // 조명 옆이 다 막혔거나 큰 물건 위 — 원래 자리에서 가까운 순으로 150mm 씩 넓혀 가며 빈 자리
  for (let r = 150; r <= 2400; r += 150) {
    const n = Math.max(8, Math.round(2 * Math.PI * r / 150));
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, q: P2 = [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; if (ok(q, 350)) return q; }
  }
  return p;
}

/** 방의 천장형 시스템 에어컨 자리 — 기본은 창문 앞(houseAcAt). 몸통(1,410 × 500, 긴 쪽이 창과 나란히)이 큰 물건에서 CEIL_GAP 안으로 들어오면
 *  창을 따라(옆으로) 또는 방 안쪽으로 가장 조금 옮겨 비킨 자리 — 옮긴 자리는 몸통 네 모서리가 방 안이어야 한다. 엔진 좌표 mm.
 *  사용자 2026-12-04 「라이트나 에어컨 등의 위치가 장들과 겹치치 않게해」 */
export const AC_BODY = { w: 1410, d: 500 };
export function acSpotFree(d: Design, rm: { c?: [number, number]; acC?: HouseSpot; ac: HouseSpot }): HouseSpot {
  const a = houseAcAt(rm), obs = ceilObs.rects, at = d.houseAt;
  if (!obs.length || !at) return a;
  const n = a.n, t: P2 = [n[1], -n[0]], hw = AC_BODY.w / 2, hd = AC_BODY.d / 2;
  const corners = (c: P2): P2[] => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => [c[0] + t[0] * hw * i + n[0] * hd * k, c[1] + t[1] * hw * i + n[1] * hd * k]);
  const clear = (c: P2) => {
    const cs = corners(c), xs = cs.map((q) => q[0]), zs = cs.map((q) => q[1]);
    const b = { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) };
    return obs.every((r) => Math.hypot(Math.max(r.x0 - b.x1, b.x0 - r.x1, 0), Math.max(r.z0 - b.z1, b.z0 - r.z1, 0)) >= CEIL_GAP);
  };
  if (clear(a.p)) return a;
  const rc = rm.c ?? a.p, room = d.house?.rooms.find((r) => !r.blocked && inside(r.poly, rc[0] + at.x, rc[1] + at.z));
  const inRoom = (c: P2) => !room || corners(c).every((q) => inside(room.poly, q[0] + at.x, q[1] + at.z) && edgeDistOf(room.poly, q[0] + at.x, q[1] + at.z) >= 100);
  const cands: { p: P2; m: number }[] = [];
  for (let s2 = -2400; s2 <= 2400; s2 += 100) for (let u = 0; u <= 1800; u += 100) {
    if (!s2 && !u) continue;
    cands.push({ p: [a.p[0] + t[0] * s2 + n[0] * u, a.p[1] + t[1] * s2 + n[1] * u], m: Math.hypot(s2, u * 1.5) });   // 창에서 멀어지는 쪽은 조금 덜 바란다
  }
  cands.sort((x, y) => x.m - y.m);
  const q = cands.find((c) => clear(c.p) && inRoom(c.p));
  return q ? { p: q.p, n } : a;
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
