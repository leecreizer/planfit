// 욕실 인식 보정 — 도면 읽기가 벽을 잘못 읽어 생긴 욕실 오류를 그림의 하늘색 바닥(부동산 평면도는 물 쓰는 공간 바닥을 하늘색으로 칠한다)으로 바로잡는다.
// 사용자 2026-12-04 「바스 공간에 대해서 잘 못 인식하는 사례가 많아 분석해서 수정하고 바스 상품과 가구를 배치해」
//   ① 섞인 화장실 떼기 — 벽 한 토막이 안 읽혀 거실 · 방에 합쳐진 화장실. 그 방 안 하늘색 덩어리를 둘레 벽에 맞춰 떼고, 빈 벽 토막(900 이하)을 채운다.
//      사용자 도면: 복도 쪽 공용 화장실 — 거실과 사이 벽 약 350 이 안 읽혀 거실이 됐다
//   ② 조각 합치기 — 세면대 테두리 · 샤워 칸 선을 벽 · 문으로 읽어 욕실이 작은 이름 없는 조각으로 갈라진 것. 욕실에 맞붙은 1.5㎡ 이하 조각에 하늘색이 보이면
//      욕실에 합치고 사이의 가짜 벽 · 문을 없앤다. 사용자 도면: 오른쪽 욕실의 세면대 칸
// 도면 읽기(floorplan)는 다른 세션 몫이라 여기서는 읽은 뒤의 집을 고친다.
import type { HouseInfo, HouseRoom, HouseWall, P2 } from './house';
import { cellOutline, inside } from './houseKitchen';
import { pxMap, type Px } from './houseRead';

const SNAP = 500;            // 하늘색 테두리 → 벽 중심선까지 맞출 거리. 벽에 붙은 세면대 · 변기는 흰색이라 하늘색이 벽에서 그만큼 떨어져 끝난다(사용자 도면 350)
const ON_LINE = 60;          // 같은 선으로 보는 어긋남
const GAP_MIN = 150, GAP_MAX = 900;   // 이 길이 사이의 빈 벽 토막은 벽으로 채운다(더 길면 트인 곳 — 가름선)
const POCKET_MIN = 0.5e6, POCKET_SIDE = 600, POCKET_FILL = 0.25;   // 하늘색 덩어리 — 기구 둘레로 깎여 실제 칸보다 작다(사용자 도면 1.1㎡ 칸 → 0.75㎡)
const BIT_MAX = 1.5e6, BIT_SHARE = 400, BIT_BLUE = 0.02;

const isBlue = (d: Uint8ClampedArray, k: number) => d[k + 2] - d[k] >= 10 && d[k + 2] > 215 && d[k + 1] > 205;
const areaOf = (p: P2[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const bbox = (p: P2[]) => ({ x0: Math.min(...p.map((q) => q[0])), z0: Math.min(...p.map((q) => q[1])), x1: Math.max(...p.map((q) => q[0])), z1: Math.max(...p.map((q) => q[1])) });
const vert = (w: HouseWall) => Math.abs(w.a[0] - w.b[0]) < 1;
const horz = (w: HouseWall) => Math.abs(w.a[1] - w.b[1]) < 1;
const span = (a: number, b: number): [number, number] => (a < b ? [a, b] : [b, a]);
const overlap = (a: [number, number], b: [number, number]) => Math.max(0, Math.min(a[1], b[1]) - Math.max(a[0], b[0]));

/** 두 다각형 칸 묶음 — 격자(두 다각형 꼭짓점 좌표)에서 keep(안 a, 안 b) 인 칸의 테두리. 칸이 한 덩어리가 아니면 null */
function cellsPoly(a: P2[], b: P2[], keep: (ina: boolean, inb: boolean) => boolean): P2[] | null {
  const gx = [...new Set([...a, ...b].map((p) => p[0]))].sort((u, v) => u - v), gz = [...new Set([...a, ...b].map((p) => p[1]))].sort((u, v) => u - v);
  const cells = new Set<string>();
  let want = 0;
  for (let i = 0; i + 1 < gx.length; i++) for (let j = 0; j + 1 < gz.length; j++) {
    const cx = (gx[i] + gx[i + 1]) / 2, cz = (gz[j] + gz[j + 1]) / 2;
    if (keep(inside(a, cx, cz), inside(b, cx, cz))) { cells.add(`${i},${j}`); want += (gx[i + 1] - gx[i]) * (gz[j + 1] - gz[j]); }
  }
  if (!cells.size) return null;
  const out = cellOutline(cells, gx, gz);
  return out.length >= 4 && Math.abs(areaOf(out) - want) < 1 ? out : null;   // 테두리 하나가 칸 전부를 못 덮으면 둘 이상으로 갈라진 것
}

/** ① 방 안 하늘색 덩어리(그림 화소 테두리, mm) — 방 넓이의 60% 아래 · 700 × 700 · 0.8㎡ 이상 · 테두리 안 하늘색 25% 이상 */
function bluePockets(img: Px, h: HouseInfo, r: HouseRoom): { x0: number; z0: number; x1: number; z1: number }[] {
  const M = pxMap(h), b = bbox(r.poly), C = 3;
  const [a0, b0] = M.toPx(b.x0, b.z0), [a1, b1] = M.toPx(b.x1, b.z1);
  const X0 = Math.max(0, Math.floor(a0)), Z0 = Math.max(0, Math.floor(b0)), X1 = Math.min(img.w - 1, Math.ceil(a1)), Z1 = Math.min(img.h - 1, Math.ceil(b1));
  const cw = Math.ceil((X1 - X0 + 1) / C), ch = Math.ceil((Z1 - Z0 + 1) / C);
  if (cw < 2 || ch < 2 || cw * ch > 400000) return [];
  const blue = new Uint16Array(cw * ch);
  for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) if (isBlue(img.data, (z * img.w + x) * 4)) blue[Math.floor((z - Z0) / C) * cw + Math.floor((x - X0) / C)]++;
  const on = new Uint8Array(cw * ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
    if (blue[j * cw + i] < 2) continue;
    const [mx, mz] = M.toMM(X0 + i * C + C / 2, Z0 + j * C + C / 2);
    if (inside(r.poly, mx, mz)) on[j * cw + i] = 1;
  }
  const out: { x0: number; z0: number; x1: number; z1: number }[] = [], seen = new Uint8Array(cw * ch);
  for (let s = 0; s < on.length; s++) {
    if (!on[s] || seen[s]) continue;
    const st = [s]; seen[s] = 1;
    let i0 = cw, j0 = ch, i1 = -1, j1 = -1, cnt = 0;
    while (st.length) {
      const c = st.pop()!, i = c % cw, j = (c - i) / cw;
      cnt += blue[c]; i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ni = i + di, nj = j + dj, nc = nj * cw + ni;
        if (ni >= 0 && nj >= 0 && ni < cw && nj < ch && on[nc] && !seen[nc]) { seen[nc] = 1; st.push(nc); }
      }
    }
    const pxArea = (i1 - i0 + 1) * (j1 - j0 + 1) * C * C;
    const [x0, z0] = M.toMM(X0 + i0 * C, Z0 + j0 * C), [x1, z1] = M.toMM(X0 + (i1 + 1) * C, Z0 + (j1 + 1) * C);
    if (cnt / pxArea < POCKET_FILL || x1 - x0 < POCKET_SIDE || z1 - z0 < POCKET_SIDE || (x1 - x0) * (z1 - z0) < POCKET_MIN || (x1 - x0) * (z1 - z0) > 0.6 * areaOf(r.poly)) continue;
    out.push({ x0, z0, x1, z1 });
  }
  return out;
}

/** 테두리 한 변을 벽 중심선에 맞춘다 — 그 변과 겹치는 벽(겹친 길이가 긴 것 먼저, 같으면 가까운 것), 없으면 방 꼭짓점 좌표, 300 안에 없으면 그대로 */
function snapEdge(v: number, along: [number, number], walls: HouseWall[], isV: boolean, poly: P2[]): number {
  let best = v, key: [number, number] = [-1, SNAP];
  for (const w of walls) {
    if (isV ? !vert(w) : !horz(w)) continue;
    const c = isV ? w.a[0] : w.a[1], d = Math.abs(c - v);
    if (d >= SNAP) continue;
    const ov = overlap(span(isV ? w.a[1] : w.a[0], isV ? w.b[1] : w.b[0]), along);
    if (ov > key[0] || (ov === key[0] && d < key[1])) { key = [ov, d]; best = c; }
  }
  if (key[0] > 0) return best;
  for (const p of poly) { const c = isV ? p[0] : p[1], d = Math.abs(c - v); if (d < key[1]) { key = [0, d]; best = c; } }
  return best;
}

/** 선분(축 나란한) 위에서 벽이 덮지 않은 구간 */
function uncovered(walls: HouseWall[], isV: boolean, c: number, seg: [number, number]): [number, number][] {
  const cov = walls.filter((w) => (isV ? vert(w) && Math.abs(w.a[0] - c) <= ON_LINE : horz(w) && Math.abs(w.a[1] - c) <= ON_LINE))
    .map((w) => span(isV ? w.a[1] : w.a[0], isV ? w.b[1] : w.b[0])).sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  let at = seg[0];
  for (const [a, b] of cov) { if (b <= at) continue; if (a > at) out.push([at, Math.min(a, seg[1])]); at = Math.max(at, b); if (at >= seg[1]) break; }
  if (at < seg[1]) out.push([at, seg[1]]);
  return out.filter(([a, b]) => b - a > 1);
}

function carveWetPockets(img: Px, h: HouseInfo): { house: HouseInfo; n: number } {
  let rooms = [...h.rooms], walls = [...h.walls], splits = [...(h.splits ?? [])], n = 0;
  for (const r of h.rooms) {
    if (r.blocked || r.kind === 'bath' || r.kind === 'balcony' || r.kind === 'utility') continue;
    let host = rooms.find((q) => q.id === r.id)!;
    for (const pk of bluePockets(img, h, r)) {
      const x0 = snapEdge(pk.x0, [pk.z0, pk.z1], walls, true, host.poly), x1 = snapEdge(pk.x1, [pk.z0, pk.z1], walls, true, host.poly);
      const z0 = snapEdge(pk.z0, [pk.x0, pk.x1], walls, false, host.poly), z1 = snapEdge(pk.z1, [pk.x0, pk.x1], walls, false, host.poly);
      if (x1 - x0 < POCKET_SIDE || z1 - z0 < POCKET_SIDE) continue;
      const rect: P2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
      const inHost = cellsPoly(host.poly, rect, (a, b) => a && b);
      if (!inHost || Math.abs(areaOf(inHost) - (x1 - x0) * (z1 - z0)) > 1) continue;   // 떼는 네모가 방 밖으로 나간다
      const rest = cellsPoly(host.poly, rect, (a, b) => a && !b);
      if (!rest) continue;                                                           // 떼고 나면 방이 둘로 갈라진다
      const id = `${r.id}-wc${n}`;
      host = { ...host, poly: rest };
      rooms = rooms.map((q) => (q.id === r.id ? host : q));
      rooms.push({ id, name: '화장실', kind: 'bath', poly: rect });
      // 네모 둘레의 빈 벽 토막 — 짧으면 벽(안 읽힌 벽), 길면 가름선(트인 곳)
      const sides: [boolean, number, [number, number]][] = [[true, x0, [z0, z1]], [true, x1, [z0, z1]], [false, z0, [x0, x1]], [false, z1, [x0, x1]]];
      let k = 0;
      for (const [isV, c, seg] of sides) for (const [a, b] of uncovered(walls, isV, c, seg)) {
        const pa: P2 = isV ? [c, a] : [a, c], pb: P2 = isV ? [c, b] : [b, c];
        if (b - a < GAP_MIN) continue;
        if (b - a <= GAP_MAX) walls.push({ id: `${id}-w${k++}`, a: pa, b: pb, t: 120, ea: 60, eb: 60 });
        else splits.push([pa, pb]);
      }
      n++;
    }
  }
  return { house: n ? { ...h, rooms, walls, splits } : h, n };
}

/** 두 방이 맞닿은 선분들(축 나란한 변끼리, 60 안 어긋남) */
function shared(a: P2[], b: P2[]): { isV: boolean; c: number; seg: [number, number] }[] {
  const out: { isV: boolean; c: number; seg: [number, number] }[] = [];
  for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) {
    const p = a[i], q = a[(i + 1) % a.length], u = b[j], v = b[(j + 1) % b.length];
    const pv = p[0] === q[0], uv = u[0] === v[0];
    if (pv !== uv) continue;
    const c = pv ? p[0] : p[1], c2 = pv ? u[0] : u[1];
    if (Math.abs(c - c2) > ON_LINE) continue;
    const s1 = span(pv ? p[1] : p[0], pv ? q[1] : q[0]), s2 = span(pv ? u[1] : u[0], pv ? v[1] : v[0]);
    const lo = Math.max(s1[0], s2[0]), hi = Math.min(s1[1], s2[1]);
    if (hi - lo > 1) out.push({ isV: pv, c, seg: [lo, hi] });
  }
  return out;
}

/** 방 안(가장자리 3화소 안쪽) 하늘색 화소 비율 */
function blueShare(img: Px, h: HouseInfo, poly: P2[]): number {
  const M = pxMap(h), b = bbox(poly), [a0, b0] = M.toPx(b.x0, b.z0), [a1, b1] = M.toPx(b.x1, b.z1);
  let n = 0, k = 0;
  for (let z = Math.max(0, Math.ceil(b0 + 3)); z <= Math.min(img.h - 1, Math.floor(b1 - 3)); z++) for (let x = Math.max(0, Math.ceil(a0 + 3)); x <= Math.min(img.w - 1, Math.floor(a1 - 3)); x++) {
    const [mx, mz] = M.toMM(x, z);
    if (!inside(poly, mx, mz)) continue;
    n++; if (isBlue(img.data, (z * img.w + x) * 4)) k++;
  }
  return n ? k / n : 0;
}

function mergeBathBits(img: Px, h: HouseInfo): { house: HouseInfo; n: number } {
  let rooms = [...h.rooms], walls = [...h.walls], openings = [...h.openings], n = 0;
  for (const r of h.rooms) {
    if (r.blocked || r.kind !== 'other' || r.name || areaOf(r.poly) > BIT_MAX) continue;
    const touch = rooms.filter((b) => b.kind === 'bath' && !b.blocked).map((b) => ({ b, s: shared(r.poly, b.poly) })).filter((t) => t.s.reduce((m, q) => m + q.seg[1] - q.seg[0], 0) >= BIT_SHARE);
    if (touch.length !== 1 || blueShare(img, h, r.poly) < BIT_BLUE) continue;
    const { b, s } = touch[0];
    const poly = cellsPoly(r.poly, b.poly, (x, y) => x || y);
    if (!poly) continue;
    // 맞닿은 선분 위에 다 들어가는 벽 = 가짜 벽(세면대 테두리 · 샤워 칸 선) — 벽과 그 문을 없앤다
    const fake = new Set(walls.filter((w) => s.some((q) => (q.isV ? vert(w) && Math.abs(w.a[0] - q.c) <= ON_LINE : horz(w) && Math.abs(w.a[1] - q.c) <= ON_LINE)
      && (() => { const ws = span(q.isV ? w.a[1] : w.a[0], q.isV ? w.b[1] : w.b[0]); return ws[0] >= q.seg[0] - ON_LINE && ws[1] <= q.seg[1] + ON_LINE; })())).map((w) => w.id));
    walls = walls.filter((w) => !fake.has(w.id));
    openings = openings.filter((o) => !fake.has(o.wall));
    rooms = rooms.filter((q) => q.id !== r.id).map((q) => (q.id === b.id ? { ...q, poly } : q));
    n++;
  }
  return { house: n ? { ...h, rooms, walls, openings } : h, n };
}

/** 욕실 인식 보정 — ① 섞인 화장실 떼기 → ② 욕실 조각 합치기. 바뀐 것이 없으면 받은 집 그대로 · 알림 없음 */
export function fixBathsPx(img: Px, h: HouseInfo): { house: HouseInfo; notes: string[] } {
  const notes: string[] = [];
  const c = carveWetPockets(img, h);
  if (c.n) notes.push(`거실 · 방에 섞여 있던 화장실 ${c.n}칸을 떼어 냈습니다`);
  const m = mergeBathBits(img, c.house);
  if (m.n) notes.push(`욕실 조각 ${m.n}칸을 욕실에 합쳤습니다`);
  return { house: m.house, notes };
}
