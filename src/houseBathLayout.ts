// 욕실 기구 자리 — 욕실 방마다 욕조(또는 샤워 부스) · 변기 · 세면대(+ 거울장)를 벽에 붙여 놓는다. 좌표는 집 좌표 mm. 3D 모양은 houseBath(코드로 지은 실물 치수 —
// 나중에 한샘 바스 모델로 바꿔 끼울 수 있게 자리 계산은 여기 따로 둔다).
// 사용자 2026-12-04 「도어랑 욕조 세면대 변기 등 바스공간에 바스 상품을 설치해」 · 모델은 「코드로 간단히 만들기(추천)」
//
// 기구 치수(가정 — 흔한 국내 아파트 욕실 제품): 욕조 1,500 × 750(좁으면 1,400 × 700) · 샤워 부스 900 × 900(800 × 800) ·
//   변기 몸통 400 × 650, 좌우 여유를 넣은 자리 700 · 세면대 600 × 460(좁으면 500 × 400), 5㎡ 넘는 욕실은 2구 1,200
// 놓는 규칙:
//   ① 등은 벽에 — 벽 중심선에서 60(벽 두께 절반) 안쪽, 등 뒤가 벽(문 · 미닫이 · 트인 곳이 아님)이어야 한다
//   ② 문 앞은 비운다 — 문 폭 × 깊이(900 → 좁으면 450 → 150) 안에 기구를 두지 않는다
//   ③ 기구 앞 여유(500 → 400 → 300)는 방 안이고 다른 기구가 없다
//   ④ 놓는 순서 욕조 · 샤워 → 변기 → 세면대. 욕조 · 샤워는 문에서 먼 구석, 변기는 구석 · 문에서 떨어진 곳, 세면대는 문 가까이
//   ⑤ 다 못 놓으면 작은 치수 → 큰 기구 빼기 순서로 다시. 3.6㎡ 이상이면 욕조, 1.8㎡ 이상이면 샤워 부스, 그보다 작으면 변기 · 세면대만
//   ⑥ 도면 그림에 기구가 그려져 있으면(house.bathMarks) 그 벽 · 그 자리에 놓는다 — 위 규칙보다 먼저. 못 놓으면 규칙대로
//   ⑦ 날개(세 변이 벽 · 문 없이 본체로만 트인 작은 칸)는 샤워 부스 자리 — 칸을 꽉 채우고 트인 쪽에 유리
//   사용자 2026-12-07 「욕조가 공간에 안맞게 배치되어있어 수정해」 — 도면은 세면대 위 · 변기 아래 · 오른쪽 날개는 샤워 부스
import type { HouseInfo, HouseOpening, HouseRoom, HouseWall, P2 } from './house';

export type BathKind = 'tub' | 'shower' | 'toilet' | 'basin';
/** 기구 하나 — c = 바닥 자리 가운데, w = 벽을 따라 잰 폭, d = 벽에서 방 쪽 깊이, n = 앞(방 쪽) 방향(축 나란한 단위 벡터) */
export interface BathFixture { room: string; roomName: string; kind: BathKind; c: P2; w: number; d: number; n: P2 }
type R = { x0: number; z0: number; x1: number; z1: number };

const WALL_HALF = 60, STEP = 50, ON_LINE = 80, BRANCH = 8;
const TIERS = [{ door: 900, front: 500 }, { door: 450, front: 400 }, { door: 150, front: 300 }];
const SIZE: Record<BathKind, [number, number][]> = {
  tub: [[1500, 750], [1400, 700]],
  shower: [[900, 900], [800, 800], [750, 750]],
  toilet: [[700, 650]],
  basin: [[600, 460], [500, 400]],
};
const DOUBLE_BASIN: [number, number] = [1200, 500];
const TOILET_SLIM: [number, number] = [650, 600];   // 좁은 화장실 — 그림 자리에 문 앞을 막지 않게 짧은 변기

const area = (p: P2[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
function inPoly(poly: P2[], x: number, z: number) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
const hit = (a: R, b: R) => a.x0 < b.x1 - 1 && a.x1 > b.x0 + 1 && a.z0 < b.z1 - 1 && a.z1 > b.z0 + 1;
/** 사각형이 다각형 안 — 5 × 5 점이 모두 안이고 다각형 꼭짓점이 사각형 속에 없다 */
function rectIn(poly: P2[], r: R): boolean {
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) {
    const x = r.x0 + 0.5 + (r.x1 - r.x0 - 1) * i / 4, z = r.z0 + 0.5 + (r.z1 - r.z0 - 1) * j / 4;
    if (!inPoly(poly, x, z)) return false;
  }
  return !poly.some(([x, z]) => x > r.x0 + 1 && x < r.x1 - 1 && z > r.z0 + 1 && z < r.z1 - 1);
}
const grow = (r: R, k: number): R => ({ x0: r.x0 - k, z0: r.z0 - k, x1: r.x1 + k, z1: r.z1 + k });

const isDoorish = (o: HouseOpening) => o.kind === 'door' || o.kind === 'slide' || o.kind === 'open';
/** 개구부 → 벽 위 선분(집 좌표) */
function openingSeg(o: HouseOpening, w: HouseWall): [P2, P2] {
  const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, u: P2 = [(w.b[0] - w.a[0]) / L, (w.b[1] - w.a[1]) / L];
  return [[w.a[0] + u[0] * o.at, w.a[1] + u[1] * o.at], [w.a[0] + u[0] * (o.at + o.w), w.a[1] + u[1] * (o.at + o.w)]];
}

interface Edge { p: P2; q: P2; u: P2; n: P2; L: number }
/** 방 테두리 변 — u = p→q 방향, n = 방 안쪽 */
function edgesOf(poly: P2[]): Edge[] {
  const out: Edge[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1) continue;
    const u: P2 = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
    let n: P2 = [-u[1], u[0]];
    const m: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    if (!inPoly(poly, m[0] + n[0] * 30, m[1] + n[1] * 30)) n = [u[1], -u[0]];
    out.push({ p, q, u, n, L });
  }
  return out;
}

/** 변 위 [s0, s1](변 시작에서 잰 거리) 가 벽으로 덮였나 — 같은 선 위 벽, 문 · 미닫이 · 트인 곳 자리는 빈다 */
function backed(e: Edge, s0: number, s1: number, walls: HouseWall[], doors: { seg: [P2, P2] }[]): boolean {
  const vert = Math.abs(e.u[0]) < 0.5, c = vert ? e.p[0] : e.p[1], base = vert ? e.p[1] : e.p[0], dir = vert ? e.u[1] : e.u[0];
  const toS = (v: number) => (v - base) * dir;
  const cov: [number, number][] = [];
  for (const w of walls) {
    const wv = Math.abs(w.a[0] - w.b[0]) < 1, wh = Math.abs(w.a[1] - w.b[1]) < 1;
    if (vert ? !wv || Math.abs(w.a[0] - c) > ON_LINE : !wh || Math.abs(w.a[1] - c) > ON_LINE) continue;
    const a = toS(vert ? w.a[1] : w.a[0]), b = toS(vert ? w.b[1] : w.b[0]);
    cov.push([Math.min(a, b), Math.max(a, b)]);
  }
  cov.sort((a, b) => a[0] - b[0]);
  let at = s0;
  for (const [a, b] of cov) { if (a > at + 1) break; at = Math.max(at, b); if (at >= s1 - 1) break; }
  if (at < s1 - 1) return false;
  // 문 자리는 벽이 아니다
  for (const dr of doors) {
    const [a, b] = dr.seg, on = vert ? Math.abs(a[0] - c) <= ON_LINE && Math.abs(b[0] - c) <= ON_LINE : Math.abs(a[1] - c) <= ON_LINE && Math.abs(b[1] - c) <= ON_LINE;
    if (!on) continue;
    const da = toS(vert ? a[1] : a[0]), db = toS(vert ? b[1] : b[0]);
    if (Math.min(da, db) < s1 - 1 && Math.max(da, db) > s0 + 1) return false;
  }
  return true;
}

/** 기구 바닥 자리 · 앞 여유 자리 */
function footprint(e: Edge, s: number, w: number, d: number, front: number): { f: R; fr: R; c: P2 } {
  const back: P2 = [e.p[0] + e.u[0] * (s + w / 2) + e.n[0] * WALL_HALF, e.p[1] + e.u[1] * (s + w / 2) + e.n[1] * WALL_HALF];
  const c: P2 = [back[0] + e.n[0] * d / 2, back[1] + e.n[1] * d / 2];
  const along = Math.abs(e.u[0]) > 0.5;
  const hw = along ? w / 2 : d / 2, hd = along ? d / 2 : w / 2;
  const f = { x0: c[0] - hw, x1: c[0] + hw, z0: c[1] - hd, z1: c[1] + hd };
  const fc: P2 = [back[0] + e.n[0] * (d + front / 2), back[1] + e.n[1] * (d + front / 2)];
  const fw = along ? w / 2 : front / 2, fd = along ? front / 2 : w / 2;
  return { f, fr: { x0: fc[0] - fw, x1: fc[0] + fw, z0: fc[1] - fd, z1: fc[1] + fd }, c };
}

interface Placed { kind: BathKind; f: R; fr: R; c: P2; w: number; d: number; n: P2 }

/** 문 앞 — 방 안쪽으로 문 폭 × dpt */
function doorZones(edges: Edge[], doors: { seg: [P2, P2] }[], dpt: number): R[] {
  const dz: R[] = [];
  for (const dr of doors) for (const e of edges) {
    const vert = Math.abs(e.u[0]) < 0.5, c = vert ? e.p[0] : e.p[1];
    const [a, b] = dr.seg;
    if (vert ? Math.abs(a[0] - c) > ON_LINE || Math.abs(b[0] - c) > ON_LINE : Math.abs(a[1] - c) > ON_LINE || Math.abs(b[1] - c) > ON_LINE) continue;
    const lo = vert ? Math.min(a[1], b[1]) : Math.min(a[0], b[0]), hi = vert ? Math.max(a[1], b[1]) : Math.max(a[0], b[0]);
    const e0 = vert ? Math.min(e.p[1], e.q[1]) : Math.min(e.p[0], e.q[0]), e1 = vert ? Math.max(e.p[1], e.q[1]) : Math.max(e.p[0], e.q[0]);
    if (Math.min(hi, e1) - Math.max(lo, e0) < 100) continue;
    dz.push(vert ? { x0: Math.min(c, c + e.n[0] * dpt), x1: Math.max(c, c + e.n[0] * dpt), z0: lo, z1: hi } : { z0: Math.min(c, c + e.n[1] * dpt), z1: Math.max(c, c + e.n[1] * dpt), x0: lo, x1: hi });
  }
  return dz;
}

/** 한 방 · 한 기구 묶음 · 한 여유 단계 — 다 놓으면 놓인 목록, 하나라도 못 놓으면 null */
function tryLayout(poly: P2[], walls: HouseWall[], doors: { seg: [P2, P2]; c: P2 }[], set: { kind: BathKind; w: number; d: number }[], tier: { door: number; front: number }, pre: Placed[] = []): Placed[] | null {
  const edges = edgesOf(poly), dz = doorZones(edges, doors, tier.door);
  const doorC = doors.map((d) => d.c);
  const corner = (f: R) => {   // 기구 옆이 벽(다각형 변)에 닿았나 — 구석이면 1
    let k = 0;
    for (const e of edges) {
      const vert = Math.abs(e.u[0]) < 0.5, c = vert ? e.p[0] : e.p[1];
      const e0 = vert ? Math.min(e.p[1], e.q[1]) : Math.min(e.p[0], e.q[0]), e1 = vert ? Math.max(e.p[1], e.q[1]) : Math.max(e.p[0], e.q[0]);
      const touch = vert ? (Math.abs(f.x0 - WALL_HALF - c) < 2 || Math.abs(f.x1 + WALL_HALF - c) < 2) && f.z0 < e1 && f.z1 > e0 : (Math.abs(f.z0 - WALL_HALF - c) < 2 || Math.abs(f.z1 + WALL_HALF - c) < 2) && f.x0 < e1 && f.x1 > e0;
      if (touch) k++;
    }
    return k >= 2 ? 1 : 0;
  };
  // 기구마다 점수 높은 자리 몇 곳씩 되짚어 본다 — 첫 기구를 가장 좋은 자리에 박으면 나머지가 못 들어가는 방이 있다(사용자 도면 위 침실 욕실)
  const cands = (it: { kind: BathKind; w: number; d: number }, placed: Placed[]): { p: Placed; score: number }[] => {
    const out: { p: Placed; score: number }[] = [];
    for (let ei = 0; ei < edges.length; ei++) {
      const e = edges[ei];
      // 욕조는 앞뒤가 막힌 칸 벽이면 그 길이를 꽉 채운다
      const W = (it.kind === 'tub' ? tubSpan(edges, ei, walls, doors, it.d) : null) ?? it.w;
      if (e.L < W + 2 * WALL_HALF - 1) continue;
      const ss: number[] = [];
      for (let s = WALL_HALF; s <= e.L - WALL_HALF - W + 0.5; s += STEP) ss.push(s);
      ss.push(e.L - WALL_HALF - W);
      for (const s of ss) {
        if (s < -0.5) continue;
        const { f, fr, c } = footprint(e, s, W, it.d, tier.front);
        if (!rectIn(poly, grow(f, WALL_HALF - 1))) continue;
        if (!backed(e, s, s + W, walls, doors)) continue;
        if (dz.some((z) => hit(z, f))) continue;
        if (placed.some((p) => hit(p.f, f) || hit(p.fr, f) || hit(p.f, fr))) continue;
        if (!rectIn(poly, fr)) continue;
        const dist = doorC.length ? Math.min(...doorC.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1]))) : 0;
        const score = it.kind === 'basin' ? -dist + 300 * corner(f) : it.kind === 'toilet' ? 0.5 * dist + 400 * corner(f) : dist + 800 * corner(f);
        out.push({ p: { kind: it.kind, f, fr, c, w: W, d: it.d, n: e.n }, score: score + (W !== it.w ? 1000 : 0) });   // 칸을 꽉 채운 욕조 자리 먼저
      }
    }
    return out.sort((a, b) => b.score - a.score).slice(0, BRANCH);
  };
  const go = (i: number, placed: Placed[]): Placed[] | null => {
    if (i === set.length) return placed;
    for (const c of cands(set[i], placed)) { const r = go(i + 1, [...placed, c.p]); if (r) return r; }
    return null;
  };
  return go(0, pre);
}

const WING_MIN = 750, WING_MAX = 1500, WING_LEN = [800, 1700] as const, SHOWER_MAX = 1400;
/** 날개 — 방 테두리 한 변(e)과 그 양옆 수직 변이 모두 벽(문 없음)이고, 양옆 변 길이가 달라 짧은 쪽 끝에서 방 본체로 트인 작은 네모 칸. 깊이 = 짧은 옆 변 */
function wingOf(poly: P2[], walls: HouseWall[], doors: { seg: [P2, P2]; c: P2 }[]): { e: Edge; depth: number } | null {
  const edges = edgesOf(poly);
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i], pv = edges[(i - 1 + edges.length) % edges.length], nx = edges[(i + 1) % edges.length];
    if (pv.u[0] * e.n[0] + pv.u[1] * e.n[1] > -0.99 || nx.u[0] * e.n[0] + nx.u[1] * e.n[1] < 0.99) continue;   // 옆 변이 e 에서 방 안쪽으로 뻗는다
    const depth = Math.min(pv.L, nx.L);
    // 옆 변 길이가 같으면 보통 네모 방의 짧은 끝 — 단 날개 양옆으로 방이 더 이어지면(T 자로 튀어나온 칸) 날개다(사용자 도면 위 침실 욕실 아래 칸)
    const e2 = edges[(i + 2) % edges.length], p2 = edges[(i - 2 + edges.length) % edges.length];
    const tee = e2.u[0] * e.u[0] + e2.u[1] * e.u[1] > 0.99 && p2.u[0] * e.u[0] + p2.u[1] * e.u[1] > 0.99;
    if ((Math.abs(pv.L - nx.L) < 300 && !tee) || depth < WING_MIN || depth > WING_MAX || e.L < WING_LEN[0] || e.L > WING_LEN[1]) continue;
    if (!backed(e, 0, e.L, walls, doors) || !backed(pv, pv.L - depth, pv.L, walls, doors) || !backed(nx, 0, depth, walls, doors)) continue;
    const x0 = Math.min(e.p[0], e.q[0], e.p[0] + e.n[0] * depth), x1 = Math.max(e.p[0], e.q[0], e.p[0] + e.n[0] * depth);
    const z0 = Math.min(e.p[1], e.q[1], e.p[1] + e.n[1] * depth), z1 = Math.max(e.p[1], e.q[1], e.p[1] + e.n[1] * depth);
    if (doors.some((d) => d.c[0] > x0 - 100 && d.c[0] < x1 + 100 && d.c[1] > z0 - 100 && d.c[1] < z1 + 100)) continue;
    return { e, depth };
  }
  return null;
}
/** 날개를 꽉 채운 샤워 부스 */
function wingShower(poly: P2[], walls: HouseWall[], doors: { seg: [P2, P2]; c: P2 }[], cut = 0): Placed | null {
  const wg = wingOf(poly, walls, doors);
  if (!wg) return null;
  const w = Math.min(SHOWER_MAX, wg.e.L - 2 * WALL_HALF), d = Math.min(SHOWER_MAX, wg.depth - WALL_HALF) - cut;
  if (d < WING_MIN - WALL_HALF) return null;
  const { f, fr, c } = footprint(wg.e, (wg.e.L - w) / 2, w, d, 300);
  return { kind: 'shower', f, fr, c, w, d, n: wg.e.n };
}

const TUB_MIN = 1400, TUB_MAX = 1900, TUB_D = [750, 700];
/** 욕조를 꽉 채울 벽 — 양 끝이 방 안쪽으로 꺾여(앞뒤가 벽으로 막힌 칸의 벽) 그 사이 길이가 욕조 길이(1,400 ~ 1,900)이면 그 길이, 아니면 null.
 *  욕조는 길쭉하게 칸 길이에 맞춘다(사용자 2026-12-08 「욕조형태가 저게 아니야 원래 길쭉한걸로 배치하고 공간 길이에 맞게 배치해」) */
function tubSpan(edges: Edge[], i: number, walls: HouseWall[], doors: { seg: [P2, P2] }[], d: number): number | null {
  const e = edges[i], pv = edges[(i - 1 + edges.length) % edges.length], nx = edges[(i + 1) % edges.length];
  if (pv.u[0] * e.n[0] + pv.u[1] * e.n[1] > -0.99 || nx.u[0] * e.n[0] + nx.u[1] * e.n[1] < 0.99) return null;
  const span = e.L - 2 * WALL_HALF;
  if (span < TUB_MIN || span > TUB_MAX || pv.L < d + WALL_HALF || nx.L < d + WALL_HALF) return null;
  // 욕조 양 끝이 닿는 옆 벽도 벽(문 아님)
  if (!backed(e, 0, e.L, walls, doors) || !backed(pv, pv.L - d - WALL_HALF, pv.L, walls, doors) || !backed(nx, 0, d + WALL_HALF, walls, doors)) return null;
  return span;
}
/** 욕조 배수구 쪽 끝(기구 로컬 x 부호) — 수전이 걸릴 막힌 벽 쪽. 모델 배수구는 +x 끝이고, +x 끝만 트였으면(openP) 반대쪽으로 뒤집는다 */
export function tubDrainEnd(openP: boolean, openM: boolean): 1 | -1 { return openP && !openM ? -1 : 1; }
/** 욕조 수전 자리(mm, 기구 로컬 — 뒤 벽 z = -d/2, 앞 +z) — 배수구 쪽 끝 벽 가운데(욕조 폭 가운데), 물은 욕조 길이 쪽으로
 *  (사용자 2026-12-08 「샤워수전은 부스가 붙은 벽 가운데에 정렬하고」 → 「욕조와 같이 배치될때는 욕조 배수구쪽 벽 중앙에 배치해」) */
export function tubFaucetAt(w: number, d: number, end: 1 | -1): { x: number; z: number; dir: [number, number] } { void d; return { x: end * w / 2, z: 0, dir: [-end, 0] }; }

type Mark = NonNullable<HouseInfo['bathMarks']>[number];
// 변기 · 세면대 먼저 — 그림에서 또렷하다. 욕조 · 샤워 덩어리는 옆 기구와 붙어 크게 읽히기도 한다(문 호가 세면대와 붙어 샤워로 읽히던 것은 houseBathMarks 가 문 호를 빼서 고침)
const MARK_ORDER: Record<BathKind, number> = { toilet: 0, basin: 1, tub: 2, shower: 3 };
/** 도면에 그려진 기구를 그 벽 · 그 자리에 — 하나라도 못 놓으면 null(규칙대로 놓는다) */
function markedLayout(poly: P2[], walls: HouseWall[], doors: { seg: [P2, P2]; c: P2 }[], marks: Mark[]): Placed[] | null {
  const edges = edgesOf(poly), placed: Placed[] = [], dz = doorZones(edges, doors, TIERS[TIERS.length - 1].door);
  const clampS = (v: number) => Math.max(750, Math.min(SHOWER_MAX, v));
  for (const m of [...marks].sort((a, b) => MARK_ORDER[a.kind] - MARK_ORDER[b.kind])) {
    // 욕조 — 그림 자리와 겹치는 칸 벽(앞뒤가 막힌 칸)이 있으면 그 벽을 따라 꽉 채운 길쭉한 욕조. 그림 덩어리 크기(네모로 읽히기도 한다)는 쓰지 않는다
    if (m.kind === 'tub') {
      const mv = Math.abs(m.n[0]) > 0.5, mh = mv ? m.d / 2 : m.w / 2, md = mv ? m.w / 2 : m.d / 2;
      const mr: R = { x0: m.c[0] - mh, x1: m.c[0] + mh, z0: m.c[1] - md, z1: m.c[1] + md };
      const ov = (f: R) => Math.max(0, Math.min(f.x1, mr.x1) - Math.max(f.x0, mr.x0)) * Math.max(0, Math.min(f.z1, mr.z1) - Math.max(f.z0, mr.z0));
      let best: Placed | null = null, bestO = 0;
      for (let i = 0; i < edges.length; i++) for (const d of TUB_D) {
        const sp = tubSpan(edges, i, walls, doors, d);
        if (!sp) continue;
        const { f, fr, c } = footprint(edges[i], WALL_HALF, sp, d, 300);
        if (!rectIn(poly, grow(f, WALL_HALF - 1)) || placed.some((p) => hit(p.f, f)) || dz.some((z) => hit(z, f))) continue;
        const o = ov(f);
        if (o > bestO) { best = { kind: 'tub', f, fr, c, w: sp, d, n: edges[i].n }; bestO = o; }
        break;
      }
      if (best) { placed.push(best); continue; }
    }
    // 기구 등 뒤 벽 중심선 · 벽을 따라 잰 기구 가운데
    const line: P2 = [m.c[0] - m.n[0] * (m.d / 2 + WALL_HALF), m.c[1] - m.n[1] * (m.d / 2 + WALL_HALF)];
    const vert = Math.abs(m.n[0]) > 0.5;
    const e = edges.filter((q) => Math.abs(q.n[0] - m.n[0]) < 0.01 && Math.abs(q.n[1] - m.n[1]) < 0.01 && Math.abs(vert ? q.p[0] - line[0] : q.p[1] - line[1]) <= 150)
      .map((q) => ({ q, t: (line[0] - q.p[0]) * q.u[0] + (line[1] - q.p[1]) * q.u[1] }))
      .filter((x) => x.t >= 0 && x.t <= x.q.L)[0];
    if (!e) return null;
    const sizes: [number, number][] = m.kind === 'toilet' ? [...SIZE.toilet, TOILET_SLIM] : m.kind === 'basin' ? (m.w >= 1000 ? [DOUBLE_BASIN, ...SIZE.basin] : SIZE.basin)
      : m.kind === 'tub' ? SIZE.tub : [[clampS(m.w), clampS(m.d)], ...SIZE.shower];   // 욕조는 표준 길쭉한 크기(그림 덩어리 크기로 지으면 네모 욕조가 됐다)
    let got: Placed | null = null;
    for (const [w, d] of sizes) {
      if (e.q.L < w + 2 * WALL_HALF) continue;
      // 그림의 기구 끝이 구석(변 끝 150 안)이면 그 구석에 붙인다 — 크기를 표준으로 줄여도 구석 기구는 구석에
      const t0 = e.t - m.w / 2, t1 = e.t + m.w / 2;
      const big = m.kind === 'tub' || m.kind === 'shower';   // 변기 · 세면대는 덩어리(받침 · 상판 포함) 대신 그림 가운데(변기는 탱크 가운데)
      const s0 = big && t0 <= WALL_HALF + 150 ? WALL_HALF : big && t1 >= e.q.L - WALL_HALF - 150 ? e.q.L - WALL_HALF - w : e.t - w / 2;
      // 그림 자리에서 벽을 따라 300 안으로 밀어 본다 — 그림 자리라도 문 바로 앞(150)은 비운다
      for (const sh of [0, 50, -50, 100, -100, 150, -150, 200, -200, 250, -250, 300, -300]) {
        const s = Math.max(WALL_HALF, Math.min(e.q.L - WALL_HALF - w, s0 + sh));
        const { f, fr, c } = footprint(e.q, s, w, d, 300);
        if (!rectIn(poly, grow(f, WALL_HALF - 1)) || placed.some((p) => hit(p.f, f)) || dz.some((z) => hit(z, f))) continue;
        got = { kind: m.kind, f, fr, c, w, d, n: e.q.n }; break;
      }
      if (got) break;
    }
    if (!got) return null;
    placed.push(got);
  }
  // 그림에 욕조 · 샤워가 없어도 날개(하늘색만 칠한 샤워 칸)가 있으면 샤워 부스
  if (!placed.some((p) => p.kind === 'tub' || p.kind === 'shower')) {
    // 트인 쪽 옆 기구가 날개 안으로 조금 들어오면 부스 깊이를 그만큼 줄인다(300 까지)
    for (let cut = 0; cut <= 300; cut += 20) {
      const sw = wingShower(poly, walls, doors, cut);
      if (!sw) break;
      if (!placed.some((p) => hit(p.f, sw.f))) { placed.push(sw); break; }
    }
  }
  // 그림에서 못 찾은 변기 · 세면대는 규칙대로 채운다
  const miss = (['toilet', 'basin'] as BathKind[]).filter((k) => !placed.some((p) => p.kind === k));
  if (miss.length) {
    const set = miss.map((k) => ({ kind: k, w: SIZE[k][0][0], d: SIZE[k][0][1] }));
    for (const tier of TIERS) { const got = tryLayout(poly, walls, doors, set, tier, placed); if (got) return got; }
  }
  return placed;
}

/** 욕실 한 칸의 기구 묶음 후보 — 앞에 있을수록 먼저 */
function setsFor(roomArea: number): { kind: BathKind; w: number; d: number }[][] {
  const A = roomArea / 1e6;
  const big: BathKind | null = A >= 3.6 ? 'tub' : A >= 1.8 ? 'shower' : null;
  const S = (k: BathKind, i: number) => ({ kind: k, w: SIZE[k][Math.min(i, SIZE[k].length - 1)][0], d: SIZE[k][Math.min(i, SIZE[k].length - 1)][1] });
  const out: { kind: BathKind; w: number; d: number }[][] = [];
  if (big) {
    if (A >= 5) out.push([S(big, 0), S('toilet', 0), { kind: 'basin', w: DOUBLE_BASIN[0], d: DOUBLE_BASIN[1] }]);
    out.push([S(big, 0), S('toilet', 0), S('basin', 0)], [S(big, 1), S('toilet', 0), S('basin', 1)]);
    if (big === 'tub') out.push([S('shower', 0), S('toilet', 0), S('basin', 0)], [S('shower', 1), S('toilet', 0), S('basin', 1)]);
    out.push([S('shower', 2), S('toilet', 0), S('basin', 1)]);
  }
  out.push([S('toilet', 0), S('basin', 0)], [S('toilet', 0), S('basin', 1)]);
  if (big) out.push([S(big, 1), S('toilet', 0)]);
  out.push([S('toilet', 0)], [S('basin', 1)]);
  return out;
}

/** 욕실 방 하나의 기구 자리 */
export function bathRoomLayout(h: HouseInfo, r: HouseRoom): BathFixture[] {
  const byId = new Map(h.walls.map((w) => [w.id, w]));
  const edges = edgesOf(r.poly);
  const onRoom = (seg: [P2, P2]) => edges.some((e) => {
    const vert = Math.abs(e.u[0]) < 0.5, c = vert ? e.p[0] : e.p[1];
    const [a, b] = seg;
    if (vert ? Math.abs(a[0] - c) > ON_LINE || Math.abs(b[0] - c) > ON_LINE : Math.abs(a[1] - c) > ON_LINE || Math.abs(b[1] - c) > ON_LINE) return false;
    const lo = vert ? Math.min(a[1], b[1]) : Math.min(a[0], b[0]), hi = vert ? Math.max(a[1], b[1]) : Math.max(a[0], b[0]);
    const e0 = vert ? Math.min(e.p[1], e.q[1]) : Math.min(e.p[0], e.q[0]), e1 = vert ? Math.max(e.p[1], e.q[1]) : Math.max(e.p[0], e.q[0]);
    return Math.min(hi, e1) - Math.max(lo, e0) >= 100;
  });
  const ops = h.openings.map((o) => ({ o, w: byId.get(o.wall) })).filter((x): x is { o: HouseOpening; w: HouseWall } => !!x.w).map((x) => ({ o: x.o, seg: openingSeg(x.o, x.w) })).filter((x) => onRoom(x.seg));
  // 드나드는 곳 — 문 · 미닫이 · 트인 곳. 하나도 없으면(안벽 미닫이를 창으로 읽은 도면 등) 이 방의 창을 문으로 본다
  let doorOps = ops.filter((x) => isDoorish(x.o));
  if (!doorOps.length) doorOps = ops;
  const doors = doorOps.map((x) => ({ seg: x.seg, c: [(x.seg[0][0] + x.seg[1][0]) / 2, (x.seg[0][1] + x.seg[1][1]) / 2] as P2 }));
  const out = (ps: Placed[]) => ps.map((p) => ({ room: r.id, roomName: r.name || '욕실', kind: p.kind, c: p.c, w: p.w, d: p.d, n: p.n }));
  // ⑥ 도면에 그려진 자리
  const marks = (h.bathMarks ?? []).filter((m) => m.room === r.id);
  if (marks.length) { const got = markedLayout(r.poly, h.walls, doors, marks); if (got) return out(got); }
  // ⑦ 날개가 있으면 샤워 부스를 먼저 박고 나머지를 규칙대로
  const A = area(r.poly);
  const sw = A >= 1.8e6 && A < 3.6e6 ? wingShower(r.poly, h.walls, doors) : null;   // 욕조 넓이(3.6㎡~)면 날개는 욕조 자리일 수 있다 — 규칙대로
  if (sw) {
    const seen = new Set<string>();
    for (const set of setsFor(A)) {
      const rest = set.filter((it) => it.kind !== 'tub' && it.kind !== 'shower'), key = JSON.stringify(rest);
      if (!rest.length || seen.has(key)) continue;
      seen.add(key);
      if (!rest.some((it) => it.kind === 'toilet') || !rest.some((it) => it.kind === 'basin')) continue;   // 샤워 때문에 변기 · 세면대가 빠지면 날개 규칙을 버린다
      for (const tier of TIERS) { const got = tryLayout(r.poly, h.walls, doors, rest, tier, [sw]); if (got) return out(got); }
    }
  }
  for (const set of setsFor(A)) for (const tier of TIERS) {
    const got = tryLayout(r.poly, h.walls, doors, set, tier);
    if (got) return out(got);
  }
  return [];
}

/** 집 전체 욕실 기구 — 막히지 않은 욕실 방마다 */
export function bathLayout(h: HouseInfo): BathFixture[] {
  return h.rooms.filter((r) => r.kind === 'bath' && !r.blocked).flatMap((r) => bathRoomLayout(h, r));
}

/** 샤워 부스 안 자리(mm, 기구 로컬 — 뒤 벽 z = -d/2, 앞 z = +d/2, +x = openP 쪽).
 *  고정 유리 · 드나드는 자리 · 수전. 수전은 고정 유리가 붙은 벽에 — 유리 · 드나드는 자리를 마주 보지 않게(사용자 2026-12-08
 *  「샤워수전은 샤워부스 맞은편에 배치되면 안돼」 「샤워부스가 열리는 문쪽 말고 안열리는 고정 쪽 벽에 배치되어야해」).
 *  - 옆이 트임: 트인 옆에 세로 고정 유리(뒤 벽에서 600) — 유리가 붙은 뒤 벽 가운데에 수전, 물은 앞으로
 *  - 양옆 막힘: 앞에 고정 유리(-x 쪽 600) + 나머지 드나드는 자리 — 유리가 붙은 -x 옆 벽 가운데에 수전, 물은 +x 로 */
export function showerLayout(w: number, d: number, openP: boolean, openM: boolean): {
  faucet: { x: number; z: number; dir: [number, number] }; glass: [P2, P2]; door: [P2, P2];
} {
  const G = Math.min(600, d);
  if (openP || openM) {
    const sx = openP ? 1 : -1, x = sx * w / 2;
    return { faucet: { x: 0, z: -d / 2, dir: [0, 1] }, glass: [[x, -d / 2], [x, -d / 2 + G]], door: [[x, -d / 2 + G], [x, d / 2]] };
  }
  const g = Math.min(600, w);
  return { faucet: { x: -w / 2, z: 0, dir: [1, 0] }, glass: [[-w / 2, d / 2], [-w / 2 + g, d / 2]], door: [[-w / 2 + g, d / 2], [w / 2, d / 2]] };
}
