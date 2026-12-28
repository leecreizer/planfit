// 집 모드 방 붙박이장 — 붙박이장 플래너(옆 폴더 storage-planner)의 장 짓기를 그대로 불러 방 벽에 세운다(사본 안 만듦).
// 사용자 2026-11-24 「각 방마다 수납플래너를 적용 가능해?」 → 「권장으로 먼저 안방 적용해서 보자」 — 지금은 안방 하나 · 자동 벽 · 기본 장(시그니처 기본형).
// 장 원본(models/) · 카탈로그(data/catalog.json) · 장 안 소품(props/ward/)은 개발 서버가 붙박이장 폴더에서 내보낸다(vite.config storageAssets).
//
// 벽 고르기(어떤 도면이든 같은 규칙): 안방 다각형(벽 중심선)의 변마다 벽 안쪽 면을 따라 장 자리(깊이 650)를 잡고
//   그 변 벽의 창 · 문 자리, 방에 닿은 문의 여닫는 · 드나드는 자리(문 폭 이상 · 최소 900), 패널 · 단자판 자리를 빼고 남는 가장 긴 구간에 놓는다.
import * as THREE from 'three';
import { loadCatalog, Planner, type Design as WardDesign } from '@storage/catalog';
import { buildWardrobe, setDoorOpen, type Built } from '@storage/model';
import { inside } from './houseKitchen';
import { shareTree } from './dispose';
import type { HouseInfo, HouseRoom, HouseWall, P2 } from './house';
import type { Design, WardLayout } from './plan';
import { buildDress, dressLayout, SYS_DEPTH, CORNER_ARM } from './houseDress';
import { buildCorner, CORNER_W } from './houseWardCorner';

const S = 0.001;
/** 장 자리 깊이(mm) — 몸통 600 + 도어 · 써라운딩 */
const DEPTH = 650;
/** 장 앞 통로 — 장 앞에서 맞은편 벽까지 이만큼은 남아야 놓는다 */
const AISLE = 700;
/** 가장 짧은 장(mm) — 이보다 짧은 구간에는 놓지 않는다 */
const MIN_W = 900;
/** 붙박이장 기본 종류 — 시그니처 기본형(붙박이장 플래너 처음 설계와 같음) */
const TYPE_ID = 9;
/** ㄱ자 코너장을 모서리 벽에서 띄우는 거리(mm) — 코너장 앞 절반(가림 판)이 옆 벽 장(깊이 650) 뒤로 들어가고 도어는 옆 장 옆면에 안 걸리게.
 *  가림 판 500 + 이만큼 ≥ 옆 장 깊이 + 50. 띄운 자리는 옆 장 뒤에 숨는다 */
const CORNER_GAP = 200;

/** 안방 — 이름이 「안방」인 방, 없으면 가장 넓은 침실 */
export function masterBedroom(h: HouseInfo): HouseRoom | null {
  const beds = h.rooms.filter((r) => r.kind === 'bed' && !r.blocked);
  const area = (r: HouseRoom) => Math.abs(r.poly.reduce((s, p, i) => { const q = r.poly[(i + 1) % r.poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  return beds.find((r) => /안방/.test(r.name)) ?? beds.sort((a, b) => area(b) - area(a))[0] ?? null;
}

type Iv = [number, number];
/** 구간 빼기 */
const cut = (ivs: Iv[], lo: number, hi: number): Iv[] => ivs.flatMap(([a, b]) => (hi <= a || lo >= b ? [[a, b] as Iv] : [...(lo > a ? [[a, lo] as Iv] : []), ...(hi < b ? [[hi, b] as Iv] : [])]));

/** 장 자리 — p0 = 장 왼쪽 끝(장 앞에서 볼 때) 벽 안쪽 면 위 점(집 mm), x = 장 가로 방향, n = 방 안쪽, w = 가로(mm) */
export interface WardSpot { room: HouseRoom; p0: P2; x: P2; n: P2; w: number; /** 장이 붙은 벽(도면 벽 id) — 화면에서 그 벽을 숨기면 장도 같이 */ walls: string[];
  /** 자리 이름(방 다각형의 몇 번째 변 · 변 위 시작 mm) — 사용자가 고른 자리를 저장할 때(Design.houseWard[방].spot) */ key: string;
  /** 자리 양 끝(벽 안쪽 면 위 · 집 mm) — 「놓을 자리」 평면 그림 */ ends: [P2, P2];
  /** 자리 왼쪽 · 오른쪽 끝(장 앞에서 볼 때)이 벽 모서리인가 — 아니면(문 자리 · 트인 곳에서 끊김) 그쪽 옆면이 드러나 EP */ wallL: boolean; wallR: boolean;
  /** 그 방에 닿은 문 앞 여닫는 · 드나드는 자리(집 mm 축 네모 x0 z0 x1 z1) — 드레스룸 아일랜드가 피한다 */ doors?: [number, number, number, number][] }

/** 그 방에 장을 놓을 수 있는 자리 전부(넓은 순) — 「놓을 자리」에서 고른다(사용자 2026-11-26 「수납장 배치 위치 정하는 내용이없다」) */
export function wardrobeSpotsOf(d: Design, room: HouseRoom): WardSpot[] {
  const h = d.house as HouseInfo, at = d.houseAt ?? { x: 0, z: 0 };
  const poly = room.poly;
  const near = (w: HouseWall, a: P2, u: P2, L: number) => {
    // 벽 w 가 변(a, u, 길이 L) 위에 있나 — 같은 방향 · 중심선 거리 5mm 안. 맞으면 변 위 구간
    const wl = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]); if (wl < 1) return null;
    const wu: P2 = [(w.b[0] - w.a[0]) / wl, (w.b[1] - w.a[1]) / wl];
    if (Math.abs(wu[0] * u[1] - wu[1] * u[0]) > 0.01) return null;
    const off = (p: P2) => (p[0] - a[0]) * -u[1] + (p[1] - a[1]) * u[0];
    if (Math.abs(off(w.a)) > 5 || Math.abs(off(w.b)) > 5) return null;
    const s = (p: P2) => (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1];
    const lo = Math.max(0, Math.min(s(w.a), s(w.b))), hi = Math.min(L, Math.max(s(w.a), s(w.b)));
    return hi - lo > 1 ? { lo, hi, s, wu } : null;
  };
  // 방에 닿은 문 — 문 앞 여닫는 · 드나드는 자리(집 mm 축 네모)
  const doorRects: [number, number, number, number][] = [];
  for (const o of h.openings) {
    if (o.kind === 'window') continue;
    const w = h.walls.find((q) => q.id === o.wall); if (!w) continue;
    const wl = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, wu: P2 = [(w.b[0] - w.a[0]) / wl, (w.b[1] - w.a[1]) / wl], wn: P2 = [-wu[1], wu[0]];
    if (Math.abs(wu[0]) > 0.01 && Math.abs(wu[1]) > 0.01) continue;   // 사선 벽은 건너뜀
    const c: P2 = [w.a[0] + wu[0] * (o.at + o.w / 2), w.a[1] + wu[1] * (o.at + o.w / 2)];
    for (const sg of [1, -1]) {
      const probe: P2 = [c[0] + wn[0] * sg * (w.t / 2 + 100), c[1] + wn[1] * sg * (w.t / 2 + 100)];
      if (!inside(poly, probe[0], probe[1])) continue;
      const dep = Math.max(o.w, 900), e0 = o.at - 100, e1 = o.at + o.w + 100;
      const pts: P2[] = [[w.a[0] + wu[0] * e0, w.a[1] + wu[1] * e0], [w.a[0] + wu[0] * e1, w.a[1] + wu[1] * e1]];
      const far = pts.map((p): P2 => [p[0] + wn[0] * sg * (w.t / 2 + dep), p[1] + wn[1] * sg * (w.t / 2 + dep)]);
      const xs = [...pts, ...far].map((p) => p[0]), zs = [...pts, ...far].map((p) => p[1]);
      doorRects.push([Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]);
    }
  }
  // 패널 · 단자판 자리(엔진 mm → 집 mm)
  const spots: P2[] = [];
  for (const rm of d.houseMep?.rooms ?? []) for (const sp of [rm.thermo, rm.lan]) if (sp) { const p: P2 = [sp.p[0] + at.x, sp.p[1] + at.z]; if (inside(poly, p[0] - sp.n[0] * -150, p[1] - sp.n[1] * -150)) spots.push(p); }

  const all: WardSpot[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < MIN_W) continue;
    const u: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    if (Math.abs(u[0]) > 0.01 && Math.abs(u[1]) > 0.01) continue;
    let n: P2 = [-u[1], u[0]];
    const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (!inside(poly, m[0] + n[0] * 100, m[1] + n[1] * 100)) n = [-n[0], -n[1]];
    // 이 변의 벽 — 벽이 있는 구간만(가름선 · 트인 곳은 벽이 없다)
    let free: Iv[] = [], t = 0;
    const onEdge: { w: HouseWall; s: (p: P2) => number; wu: P2 }[] = [];
    for (const w of h.walls) { const r = near(w, a, u, L); if (r) { free.push([r.lo, r.hi]); t = Math.max(t, w.t); onEdge.push({ w, s: r.s, wu: r.wu }); } }
    if (!free.length) continue;
    free.sort((x, y) => x[0] - y[0]);
    // 붙은 구간 합치기
    free = free.reduce<Iv[]>((acc, iv) => { const l = acc[acc.length - 1]; if (l && iv[0] <= l[1] + 1) l[1] = Math.max(l[1], iv[1]); else acc.push([...iv]); return acc; }, []);
    // 양 끝 — 맞닿은 수직 벽 두께 절반만큼 안으로
    const endIn = (p: P2) => Math.max(0, ...h.walls.filter((w) => {
      const wl = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, wu: P2 = [(w.b[0] - w.a[0]) / wl, (w.b[1] - w.a[1]) / wl];
      if (Math.abs(wu[0] * u[0] + wu[1] * u[1]) > 0.01) return false;
      const tt = Math.max(0, Math.min(wl, (p[0] - w.a[0]) * wu[0] + (p[1] - w.a[1]) * wu[1]));
      return Math.hypot(p[0] - w.a[0] - wu[0] * tt, p[1] - w.a[1] - wu[1] * tt) < 5;
    }).map((w) => w.t / 2));
    free = cut(cut(free, -1, endIn(a)), L - endIn(b), L + 1);
    // 이 벽의 창 · 문 자리
    for (const { w, s, wu } of onEdge) for (const o of h.openings) {
      if (o.wall !== w.id) continue;
      const p1: P2 = [w.a[0] + wu[0] * o.at, w.a[1] + wu[1] * o.at], p2: P2 = [w.a[0] + wu[0] * (o.at + o.w), w.a[1] + wu[1] * (o.at + o.w)];
      const pad = o.kind === 'window' ? 100 : 150;
      free = cut(free, Math.min(s(p1), s(p2)) - pad, Math.max(s(p1), s(p2)) + pad);
    }
    // 장 자리 띠(벽 안쪽 면 ~ 깊이 650)에 걸치는 문 앞 자리
    const face = t / 2, bandOf = (p: P2) => (p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1], sOf = (p: P2) => (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1];
    for (const [x0, z0, x1, z1] of doorRects) {
      const cs: P2[] = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]];
      const bn = cs.map(bandOf), ss = cs.map(sOf);
      if (Math.max(...bn) <= face + 1 || Math.min(...bn) >= face + DEPTH) continue;
      free = cut(free, Math.min(...ss), Math.max(...ss));
    }
    for (const p of spots) { const bn = bandOf(p); if (bn > -50 && bn < face + 100) free = cut(free, sOf(p) - 200, sOf(p) + 200); }
    // 장 앞 통로
    const span = Math.max(...poly.map(bandOf));
    if (span - face - DEPTH < AISLE) continue;
    for (const [lo, hi] of free) {
      const w = Math.floor(hi - lo);
      if (w < MIN_W) continue;
      // 장 가로 방향 — 앞에서 보면 왼쪽 → 오른쪽. 장 로컬 +z = n 이면 로컬 +x = (n.z, -n.x)
      const x: P2 = [n[1], -n[0]], fwd = x[0] * u[0] + x[1] * u[1] > 0, s0 = fwd ? lo : hi;
      const eA = endIn(a), eB = endIn(b), loWall = eA > 0 && Math.abs(lo - eA) < 2, hiWall = eB > 0 && Math.abs(hi - (L - eB)) < 2;
      const pt = (sv: number): P2 => [a[0] + u[0] * sv + n[0] * face, a[1] + u[1] * sv + n[1] * face];
      all.push({ room, p0: pt(s0), x, n, w, walls: onEdge.map((o) => o.w.id), wallL: fwd ? loWall : hiWall, wallR: fwd ? hiWall : loWall, key: `${i}:${Math.round(lo)}`, ends: [pt(lo), pt(hi)], doors: doorRects });
    }
  }
  return all.sort((p, q) => q.w - p.w);
}
/** 그 방의 장 자리 — 사용자가 고른 자리(저장된 이름이 지금도 있으면), 아니면 가장 넓은 자리(창 · 문 · 패널을 피한 가장 긴 벽) */
export function wardrobeSpot(d: Design, room: HouseRoom): WardSpot | null {
  return wardPlan(d, room)?.main ?? null;
}

/** ㄱ자 코너장 — 장 자리 한쪽 끝이 벽 모서리이고 그 모서리에서 이어지는 옆 벽에도 장 자리가 있으면, 모서리에 시그니처 코너장(1000)을 놓고
 *  옆 벽에 장 한 줄을 더 놓는다(사용자 2026-12-08 「홈플래너 3.0 데이터를 가져와서 배치해봐」 → 「시그니처 코너장만」 · houseWardCorner).
 *  침실 · 시그니처 장 · 꽉 채우기일 때만. 메뉴에서 끌 수 있다(houseWard[방].corner = false).
 *  blind = 코너장의 가림 쪽(앞 장에서 볼 때 모서리 쪽), x = 코너장 왼쪽 끝(줄인 앞 장 좌표 mm), second = 옆 벽 장 자리(모서리 쪽을 장 깊이만큼 뺀) */
export interface WardCorner { blind: 'L' | 'R'; x: number; second: WardSpot }
function wardPlan(d: Design, room: HouseRoom, ignoreOff = false): { main: WardSpot; corner: WardCorner | null } | null {
  const all = wardrobeSpotsOf(d, room), st = d.houseWard?.[room.id], want = st?.spot;
  const sp = (want ? all.find((x) => x.key === want) : undefined) ?? all[0];
  if (!sp) return null;
  const none = { main: sp, corner: null };
  if (room.kind !== 'bed' || (st?.layout ?? 'fit') !== 'fit' || (!ignoreOff && st?.corner === false)) return none;
  const typeId = st?.design?.typeId ?? st?.typeId ?? TYPE_ID;
  if (!(plSync ? plSync.cat.types.find((t) => t.id === typeId)?.group === 'SIGNATURE' : [9, 10, 11].includes(typeId))) return none;
  // 붙박이장 플래너는 가로가 몸통 조합 + 써라운딩(0 ~ 100)으로 맞는 구간만 짓는다(시그니처 900~1200 · 1400~1700 · 1800~2200 · 2300~) —
  //   코너장을 모서리에서 더 띄우고(숨는 자리) 옆 벽 장을 모서리 쪽에서 더 줄여(EP) 지을 수 있는 가로로 맞춘다. 300 까지
  const can = (w: number) => w >= 900 && okWidth(typeId, w);
  let gap = CORNER_GAP;
  while (gap <= CORNER_GAP + 300 && !can(sp.w - CORNER_W - gap)) gap += 10;
  if (gap > CORNER_GAP + 300) return none;
  const CW = CORNER_W + gap;
  let best: { side: 'L' | 'R'; second: WardSpot } | null = null;
  for (const side of ['L', 'R'] as const) {
    if (!(side === 'R' ? sp.wallR : sp.wallL)) continue;
    const pt: P2 = side === 'R' ? [sp.p0[0] + sp.x[0] * sp.w, sp.p0[1] + sp.x[1] * sp.w] : sp.p0;
    for (const c of all) {
      // 옆 벽 장은 모서리에서 앞 장 쪽을 본다 — 오른쪽 모서리면 앞 장 -x, 왼쪽이면 +x
      if (c === sp || Math.abs(c.n[0] * sp.x[0] + c.n[1] * sp.x[1] - (side === 'R' ? -1 : 1)) > 0.01) continue;
      const e1: P2 = [c.p0[0] + c.x[0] * c.w, c.p0[1] + c.x[1] * c.w];
      const atL = Math.hypot(c.p0[0] - pt[0], c.p0[1] - pt[1]) < 5, atR = Math.hypot(e1[0] - pt[0], e1[1] - pt[1]) < 5;
      if (!atL && !atR) continue;
      let cutW = DEPTH;
      while (cutW <= DEPTH + 300 && !can(c.w - cutW)) cutW += 10;
      const w = c.w - cutW;
      if (cutW > DEPTH + 300 || (best && best.second.w >= w)) continue;
      const p0: P2 = atL ? [c.p0[0] + c.x[0] * cutW, c.p0[1] + c.x[1] * cutW] : c.p0;
      best = { side, second: { ...c, p0, w, wallL: atL ? false : c.wallL, wallR: atR ? false : c.wallR, ends: [p0, [p0[0] + c.x[0] * w, p0[1] + c.x[1] * w]] } };
    }
  }
  if (!best) return none;
  const w = sp.w - CW;
  const main: WardSpot = best.side === 'R' ? { ...sp, w, wallR: true } : { ...sp, p0: [sp.p0[0] + sp.x[0] * CW, sp.p0[1] + sp.x[1] * CW], w, wallL: true };
  return { main, corner: { blind: best.side, x: best.side === 'R' ? w : -CORNER_W, second: best.second } };
}
/** 붙박이장 플래너가 그 가로로 장을 지을 수 있나(카탈로그 받기 전이면 된다고 본다) */
const okW = new Map<string, boolean>();
/** 카탈로그 없이 어림한 자리가 있었나 — 받은 뒤 방을 다시 지어야 한다(main). 예전엔 방문 모델이 늦게 와 다시 지을 때 우연히 맞았고, 그때도 카탈로그가 아직이면
 *  지을 수 없는 가로(r7 1,350)로 남아 그 방 붙박이장이 통째로 비었다(2026-12-22 — 15번 열기에 3번) */
let guessed = false;
export const wardSpotsGuessed = () => guessed;
function okWidth(typeId: number, w: number) {
  if (!plSync) { guessed = true; return true; }
  const k = `${typeId}|${Math.floor(w)}`;
  let v = okW.get(k);
  if (v == null) okW.set(k, (v = !!plSync.newDesign(typeId, Math.floor(w))));
  return v;
}
/** 그 방 붙박이장의 ㄱ자 코너장(놓았으면) */
export function wardCornerOf(d: Design, room: HouseRoom): WardCorner | null { return wardPlan(d, room)?.corner ?? null; }
/** 그 방에 ㄱ자 코너장을 놓을 수 있나(메뉴에서 끈 것과 상관없이) — 메뉴 단추 */
export function wardCornerAvail(d: Design, room: HouseRoom): boolean { return !!wardPlan(d, room, true)?.corner; }

let planner: Promise<Planner> | null = null;
/** 받아 둔 카탈로그 — 자리 계산(동기)이 장 종류 · 가장 좁은 장을 볼 때. 받기 전이면 기본값 */
let plSync: Planner | null = null;
/** 붙박이장 플래너 카탈로그(장 종류 · 도어 색 · 구성) — 메뉴도 같이 쓴다 */
export const plannerOf = () => (planner ??= loadCatalog().then((c) => (plSync = new Planner(c))));

/** 엔드판넬 두께(mm) — 이 장 구성의 EP(붙박이장 플래너 epThick 과 같음) */
function epThick(pl: Planner, des: WardDesign) {
  return pl.plan(des.planId)?.panels.map((id) => pl.c(id)).find((c) => c?.panelLoc === 'LEFT')?.d ?? 18;
}
/** 방 붙박이장의 지금 설계 — 저장된 설계(칸 · 도어 · 액세서리 · EP)가 지금 자리 · 가로에 맞으면 그대로, 아니면 그 종류 · 색으로 새로.
 *  공간 구조(layout) — fit = 자리 꽉, openL · openR = 그쪽을 비우고 반대쪽에 붙임, openBoth = 가운데. EP 는 옆이 벽이 아닌 쪽에 자동(붙박이장 플래너 syncEP 규칙) */
export function wardDesignOf(d: Design, pl: Planner, sp: WardSpot): { des: WardDesign; layout: WardLayout; space: number; offset: number } | null {
  const st = d.houseWard?.[sp.room.id];
  const space = sp.w, layout: WardLayout = st?.layout ?? 'fit';
  const want = st?.design?.typeId ?? st?.typeId;
  const t = pl.cat.types.find((x) => x.id === want) ?? pl.cat.types.find((x) => x.id === TYPE_ID) ?? pl.cat.types[0];
  const minW = pl.minWidth(t.id);
  if (space < minW) return null;
  const width = layout === 'fit' ? space : Math.max(minW, Math.min(space, st?.width ?? space));
  const saved = st?.design;
  let des: WardDesign | null = saved && saved.typeId === t.id && saved.width === width && pl.plan(saved.planId) ? structuredClone(saved) : null;
  if (!des) {
    des = pl.newDesign(t.id, width, saved);
    if (!des) return null;
    if (!saved && st?.doorColorId && t.doorColors.some((c) => c.id === st.doorColorId)) des.doorColorId = st.doorColorId;
  }
  const gap = space - width, offset = layout === 'openL' ? gap : layout === 'openBoth' ? gap / 2 : 0;
  const out = pl.layout(des).side < epThick(pl, des);
  des.options = { ...des.options, epLeft: out || !sp.wallL || offset > 5, epRight: out || !sp.wallR || offset + width < space - 5 };
  return { des, layout, space, offset };
}

/** 붙박이장을 놓는 방과 자리 — 침실 · 드레스룸마다(사용자 2026-11-24 「각 방마다 수납플래너를 적용」, 안방으로 먼저 본 뒤 2026-11-25 모든 방으로). 놓을 벽이 없는 방은 뺀다 */
export function wardSpots(d: Design): WardSpot[] {
  if (!d.house || !d.houseAt) return [];
  const h = d.house as HouseInfo;
  return h.rooms.filter((r) => !r.blocked && (r.kind === 'bed' || r.kind === 'dress')).map((r) => wardrobeSpot(d, r)).filter((x): x is WardSpot => !!x);
}
/** 장이 차지하는 바닥 자리(집 mm 네 점) — 침실 붙박이장은 자리 전부 · 깊이 650, 드레스룸은 시스템장 줄마다 · 깊이 556(천장 조명 · 에어컨이 피한다) */
export function wardFootprints(d: Design): P2[][] {
  const quad = (p0: P2, x: P2, n: P2, w: number, D: number): P2[] => {
    const p1: P2 = [p0[0] + x[0] * w, p0[1] + x[1] * w];
    return [p0, p1, [p1[0] + n[0] * D, p1[1] + n[1] * D], [p0[0] + n[0] * D, p0[1] + n[1] * D]];
  };
  return wardSpots(d).flatMap((sp) => {
    if (sp.room.kind === 'dress') return (({ runs, corners, islands }) => [...runs.map((r) => quad(r.p0, r.x, r.n, r.w, SYS_DEPTH)), ...corners.map((c) => quad(c.c, c.u, c.v, CORNER_ARM[c.k], CORNER_ARM[c.k])), ...islands.map((q) => q.quad)])(dressLayout(wardrobeSpotsOf(d, sp.room)));
    const k = wardCornerOf(d, sp.room);
    return [quad(sp.p0, sp.x, sp.n, sp.w, DEPTH), ...(k ? [quad([sp.p0[0] + sp.x[0] * k.x, sp.p0[1] + sp.x[1] * k.x], sp.x, sp.n, CORNER_W, DEPTH), quad(k.second.p0, k.second.x, k.second.n, k.second.w, DEPTH)] : [])];
  });
}
/** 방 이름표 — 가장 넓은 침실은 「안방」(이름이 따로 없을 때), 같은 이름이 여럿이면 넓은 순으로 번호(침실 2 · 침실 3) */
export function roomLabel(d: Design, room: HouseRoom): string {
  const h = d.house as HouseInfo, master = masterBedroom(h);
  if (room === master && !/안방/.test(room.name)) return '안방';
  const name = room.name || (room.kind === 'dress' ? '드레스룸' : '침실');
  const area = (r: HouseRoom) => Math.abs(r.poly.reduce((s2, p, i) => { const q = r.poly[(i + 1) % r.poly.length]; return s2 + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const same = h.rooms.filter((r) => !r.blocked && r !== master && (r.name || (r.kind === 'dress' ? '드레스룸' : '침실')) === name).sort((a, b) => area(b) - area(a));
  return same.length > 1 ? `${name} ${same.indexOf(room) + (room.kind === 'bed' && master ? 2 : 1)}` : name;
}

/* 지은 장은 방을 다시 지어도 그대로 다시 쓴다(같은 방 · 같은 설계). 붙박이장 코드는 번들 형상 · 재질을 캐시에서 복제해 같이 쓰므로
 * 방을 다시 지을 때 정리(disposeRoom)가 그것을 지우면 다음 장이 지워진 버퍼를 쓴다 — 통째로 공유 표시(shareTree)하고 놓지 않는다.
 * 설계를 바꿔 보는 동안 최근 4벌까지 두고(되돌아가면 바로) 그보다 오래된 것은 합친 형상만 놓는다 */
const built = new Map<string, Promise<THREE.Object3D | null>>();
const builtOf = new WeakMap<THREE.Object3D, Built>();
/** 붙박이장 문 열기 — t 0(닫힘) ~ 1(열림). obj = 방 붙박이장 묶음(wardrobe-방id) */
export function setWardrobeOpen(obj: THREE.Object3D, t: number) {
  for (const c of obj.children) {
    const b = builtOf.get(c);
    if (!b) continue;
    setDoorOpen(b, t);
    // 장 안 옷 · 소품 — 소품 든 칸이 모두 도어로 가려지는 장(propsCovered)은 문이 닫혀 있는 동안 안 그린다(붙박이장 플래너 cullWardProps 와 같음).
    //   장 하나에 옷만 삼각형 90만 개라 방마다 붙박이장을 놓으면 닫힌 문 뒤를 그리느라 무거워진다
    const show = t > 0.01 || !b.propsCovered;
    b.root.traverse((o) => { if (o.name === 'slot-props' || /^prop-/.test(o.name)) o.visible = show; });
  }
}
/** 방 붙박이장 묶음(wardrobe-방id)의 지은 장 — 칸 자리 · 도어 · 칸마다 놓을 수 있는 액세서리(메뉴) */
export function wardBuilt(obj: THREE.Object3D | null | undefined): Built | undefined {
  for (const c of obj?.children ?? []) { if (c.userData.wardExtra) continue; const b = builtOf.get(c); if (b) return b; }
  return undefined;
}
const KEEP = 4;
function wardrobeOf(key: string, des: WardDesign): Promise<THREE.Object3D | null> {
  let p = built.get(key);
  if (p) { built.delete(key); built.set(key, p); return p; }
  p = plannerOf().then(async (pl) => {
    const b = await buildWardrobe(pl, des);
    builtOf.set(b.root, b);
    return shareTree(b.root);
  }).catch((e) => { console.warn('[붙박이장] 장 짓기 실패', e); built.delete(key); return null; });
  built.set(key, p);
  while (built.size > KEEP) {
    const [k, old] = built.entries().next().value!;
    built.delete(k);
    // 합친 형상(batch — 이 장만 쓴다)만 놓는다. 번들 형상 · 재질은 붙박이장 코드 캐시가 다른 장과 같이 쓴다
    void old.then((r) => r?.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.userData.batched) m.geometry.dispose(); }));
  }
  return p;
}

/** ㄱ자 — 모서리 코너장 + 옆 벽 장. 앞 장 묶음(w, 앞 장 왼쪽 끝 · 앞 장 방향) 안에 붙인다 — 문 열기 · 벽 숨김 · 누르기가 같이 간다.
 *  붙인 것은 userData.wardExtra(떠 있는 메뉴 · wardBuilt 가 건너뜀) */
const cornerBuilt = new Map<string, Promise<Built | null>>();
function addCorner(d: Design, sp: WardSpot, k: WardCorner, w: THREE.Group, g: THREE.Group, onReady?: () => void): Promise<void> {
  const local = (p: P2): [number, number] => { const dx = p[0] - sp.p0[0], dz = p[1] - sp.p0[1]; return [dx * sp.x[0] + dz * sp.x[1], dx * sp.n[0] + dz * sp.n[1]]; };
  const hold = (b: Built, x: number, z: number, ry: number) => {
    const h = new THREE.Group(); h.name = 'ward-extra'; h.userData.wardExtra = true;
    h.position.set(x * S, 0, z * S); h.rotation.y = ry;
    h.add(b.root); builtOf.set(h, b);
    w.add(h);
  };
  return plannerOf().then(async (pl) => {
    const m = wardDesignOf(d, pl, sp), r2 = wardDesignOf(d, pl, k.second);
    if (!m) return;
    const ck = `${sp.room.id}|${k.blind}|${m.des.typeId}|${m.des.doorColorId}`;
    let cp = cornerBuilt.get(ck);
    if (!cp) { cp = buildCorner(pl, m.des, k.blind).then((b) => { shareTree(b.root); return b; }).catch((e) => { console.warn('[붙박이장] 코너장 짓기 실패', e); cornerBuilt.delete(ck); return null; }); cornerBuilt.set(ck, cp); }
    const [cb, root2] = await Promise.all([cp, r2 ? wardrobeOf(`${sp.room.id}|2|${JSON.stringify(r2.des)}`, r2.des) : Promise.resolve(null)]);
    if (!g.parent) return;
    if (cb) hold(cb, k.x, 0, 0);
    const b2 = root2 && builtOf.get(root2);
    if (b2) {
      const [lx, lz] = local(k.second.p0);
      hold(b2, lx, lz, Math.atan2(k.second.n[0], k.second.n[1]) - Math.atan2(sp.n[0], sp.n[1]));
    }
    setWardrobeOpen(w, 0);
    onReady?.();
  });
}

/** 아직 붙지 않은 장이 있나 — 있으면 라이트맵 굽기를 미룬다(scene scheduleSpaceAO) */
export const wardrobesPending = (room: THREE.Object3D) => ((room.getObjectByName('house-wardrobes')?.userData.pending as number | undefined) ?? 0) > 0;
/** 집 모드 방 붙박이장 — 집 모드가 아니거나 놓을 벽이 없으면 null. 엔진 좌표(m) 묶음. 장은 받아 지은 뒤에 붙고 onReady 로 알린다.
 *  장 묶음 userData.wardRoom = 방 id(화면에서 눌러 고르기 — scene onPickWardrobe) */
export function houseWardrobes(d: Design, onReady?: () => void, onAll?: () => void): THREE.Group | null {
  guessed = false;
  const sps = wardSpots(d);
  if (!sps.length || !d.houseAt) return null;
  const at = d.houseAt;
  const g = new THREE.Group(); g.name = 'house-wardrobes';
  // 다 붙었나 세기 — 장은 방마다 따로 늦게 붙는다. 굽기가 먼저 시작되면 늦은 방 장의 그늘이 빠진 라이트맵이 그대로 남았다(2026-12-22). 못 지은 것도 끝난 것으로 센다
  g.userData.pending = 0;
  const track = (p: Promise<unknown>) => {
    g.userData.pending++;
    void p.catch((e) => console.warn('[붙박이장] 붙이기 실패', e)).then(() => { if (!--g.userData.pending && g.parent) onAll?.(); });
  };
  for (const sp of sps) {
    if (sp.room.kind === 'dress') {
      // 드레스룸 — 붙박이장 대신 시스템장(사용자 2026-12-04 「드레스룸은 붙박이장 말고 시스템장이 배치되어야해」) · houseDress
      const lay = dressLayout(wardrobeSpotsOf(d, sp.room));
      if (!lay.runs.length && !lay.corners.length) continue;
      const w = new THREE.Group(); w.name = 'wardrobe-' + sp.room.id; w.userData.wardRoom = sp.room.id; w.userData.sysCloset = true;
      w.userData.houseWall = [...new Set([...lay.runs.flatMap((r) => r.walls), ...lay.corners.flatMap((c) => c.walls)])]; w.userData.label = `${roomLabel(d, sp.room)} 시스템장`;
      g.add(w);
      track(buildDress(w, lay, at, () => { if (g.parent) onReady?.(); }));
      continue;
    }
    const k = wardCornerOf(d, sp.room);
    const w = new THREE.Group(); w.name = 'wardrobe-' + sp.room.id; w.userData.wardRoom = sp.room.id; w.userData.houseWall = k ? [...new Set([...sp.walls, ...k.second.walls])] : sp.walls; w.userData.label = `${roomLabel(d, sp.room)} 붙박이장`;
    w.rotation.y = Math.atan2(sp.n[0], sp.n[1]);
    g.add(w);
    if (k) track(addCorner(d, sp, k, w, g, onReady));
    track(plannerOf().then((pl) => {
      const r = wardDesignOf(d, pl, sp);
      if (!r) { console.warn('[붙박이장] 이 자리에 만들 수 없음', sp.room.id, sp.w); return null; }
      // 자리 왼쪽 끝 + 공간 구조로 비운 만큼
      w.position.set((sp.p0[0] + sp.x[0] * r.offset - at.x) * S, 0, (sp.p0[1] + sp.x[1] * r.offset - at.z) * S);
      return wardrobeOf(`${sp.room.id}|${JSON.stringify(r.des)}`, r.des);
    }).then((root) => {
      if (!root || !g.parent) return;   // 그사이 방을 다시 지어 이 묶음이 빠졌으면 그만(새 묶음이 같은 장을 가져간다)
      w.add(root);
      setWardrobeOpen(w, 0);   // 닫힌 채로 — 소품 숨김 포함(열려 있으면 부르는 쪽 paintDoors 가 다시 연다)
      onReady?.();
    }));
  }
  return g;
}
