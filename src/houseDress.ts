// 드레스룸 시스템장 — 사용자 2026-12-04 「드레스룸은 붙박이장 말고 시스템장이 배치되어야해」.
// 모델은 홈뷰 방 꾸밈의 한샘 시스템 드레스룸 3종(붙박이장 플래너 public/props/style/dr_sys_*)을 장 단위로 잘라 낸 5종(public/dress, 사용자 2026-12-07 「부품말고 장단위로」):
//   옷봉+서랍장 832 · 옷봉 2단 832 · 선반장 632 · 선반장 432(기둥 포함, 깊이 390 ~ 556) · 거울장 398(자체 옆판, 기둥 없음). 높이 2171.
// 장마다 양쪽 기둥(post_L · post_R)이 들어 있고, 이웃한 두 장은 기둥 하나를 같이 써 앞 장의 post_R 을 숨긴다.
// 사용자 2026-12-08 「시스템장에 기둥끼리 연결은 안돼 / 시스템장끼리는 공간 띄우지말고 다 연결되도록」 「기둥, 장, 기둥, 장 이런 형태여야 고정 · 독립적으로는 기둥, 장, 기둥」
//   거울장 · 도어장 · 닫힌 코너장은 기둥 대신 자체 옆판 — 옆판이 그 자리 기둥 노릇을 해 이웃 장의 기둥을 숨기고 겹쳐 붙인다(기둥 둘이 나란히 서지 않게).
//   두 코너장 사이 벽은 장 줄이 양쪽 코너장에 다 붙어야 한다(틈 없이). 한쪽만 붙는 줄 · 코너장 없는 줄은 남는 자리를 끝에 비워도 된다.
// 벽 길이에 맞게 장을 골라 잇고 줄 전체 가로만 0.92 ~ 1.08배로 늘이고 줄인다.
// 자리: 붙박이장과 같은 자리 계산(wardrobeSpotsOf — 창 · 문 · 문 열림 · 패널 자리를 뺀 벽 구간) 중 가장 긴 벽 + 그 벽과 맞닿은 벽 하나(ㄱ자).
//   두 번째 벽은 첫 벽 장이 차지한 구석만큼 잘라 그 끝에 붙인다.
import * as THREE from 'three';
import { gltfLoader } from './gltf';
import { shareTree } from './dispose';
import type { P2 } from './house';
import type { WardSpot } from './houseWardrobe';
import { inside } from './houseKitchen';

export type SysKey = 'hang_drawer' | 'hang2' | 'shelf600' | 'shelf400' | 'mirror' | 'door900';
/** 장 하나(모델 실측 mm) — w = 가로(양쪽 기둥 포함) · posts = 양쪽 기둥(post_L · post_R)이 있는가. 거울장은 자체 옆판이라 기둥 없음 */
const UNIT: Record<SysKey, { w: number; posts: boolean }> = {
  hang_drawer: { w: 832, posts: true },   // 옷봉 1단 + 서랍장
  hang2: { w: 832, posts: true },         // 옷봉 2단
  shelf600: { w: 632, posts: true },      // 선반 6단
  shelf400: { w: 432, posts: true },      // 선반 6단(좁은)
  mirror: { w: 398, posts: false },       // 전신 거울 문짝장
  door900: { w: 900, posts: false },      // 양문 도어장(00129, 깊이 630 · 문짝 하나 거울 · 안 선반 + 옷봉)
};
/** 거울이 달린 장 — 한 방에 하나만(거울장 · 도어장 · 닫힌 코너장 중) */
export const MIRRORED: SysKey[] = ['mirror', 'door900'];
const hasMirror = (r?: DressRun | null) => !!r?.mods.some((m) => MIRRORED.includes(m.k));
/** 기둥 대신 자체 옆판이 있는 장 */
const panel = (k: SysKey) => !UNIT[k].posts;
/** 장 깊이(mm, 벽에서 앞으로 가장 튀어나온 곳 — 모델 실측). 옷봉+서랍장은 서랍 몸통이 앞으로 나온다 */
export const DEPTH: Record<SysKey, number> = { hang_drawer: 556, hang2: 390, shelf600: 390, shelf400: 390, mirror: 440, door900: 630 };
/** 문 달린 장의 문 면 깊이(mm) — 바로 옆 장이 이보다 앞으로 나와 있으면 문이 걸려 안 열린다.
 *  닫힌 코너장 = 팔 끝 옆판 앞(대각선 문짝 경첩 자리) · 거울장 = 거울 문짝 · 도어장 = 문짝
 *  사용자 2026-12-08 「코너쪽에 도어달린 시스템 장이 있는데 옆에 튀어나온 수납 시스템 장이 있으면 문이 안열려서 배치하면 안돼 · 상관관계를 생각해서 장배치를해」 */
export const DOOR_FRONT: Partial<Record<SysKey | 'corner_closed', number>> = { corner_closed: 425, mirror: 417, door900: 603 };
/** 문 면보다 이만큼까지는 옆 장이 나와도 문이 열린다(문짝 두께 · 경첩 여유) */
const DOOR_TOL = 15;
/** door 가 옆의 nb 때문에 안 열리나 */
export const doorBlocked = (door: SysKey | 'corner_closed', nb: SysKey) => DOOR_FRONT[door] !== undefined && DEPTH[nb] > DOOR_FRONT[door]! + DOOR_TOL;
/** 줄 순서가 문을 막지 않나 — 이웃한 장끼리, 줄 양 끝은 붙는 닫힌 코너장(endL · endR)과 */
function seqOk(keys: SysKey[], endL: boolean, endR: boolean) {
  for (let i = 0; i + 1 < keys.length; i++) if (doorBlocked(keys[i], keys[i + 1]) || doorBlocked(keys[i + 1], keys[i])) return false;
  return !(endL && doorBlocked('corner_closed', keys[0])) && !(endR && doorBlocked('corner_closed', keys[keys.length - 1]));
}
/** order 가 정한 순서가 문을 막으면 — 뒤집기, 거울장 자리 옮기기(가운데 가까운 곳부터) 중 막지 않는 첫 순서 */
function arrange(base: SysKey[], endL: boolean, endR: boolean): SysKey[] | null {
  const cands: SysKey[][] = [base, [...base].reverse()];
  const mi = base.indexOf('mirror');
  if (mi >= 0) {
    const rest = base.filter((k) => k !== 'mirror'), mid = rest.length / 2;
    const at = [...Array(rest.length + 1).keys()].sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
    for (const i of at) { const q = [...rest.slice(0, i), 'mirror' as SysKey, ...rest.slice(i)]; cands.push(q, [...q].reverse()); }
  }
  return cands.find((q) => seqOk(q, endL, endR)) ?? null;
}
/** 기둥 두께(mm) — 이웃한 두 장은 기둥 하나를 같이 쓴다 */
const POST = 20;
/** 시스템장 깊이(mm) — 가장 깊은 장(도어장 문짝 손잡이까지) 630 */
export const SYS_DEPTH = 630;
/** 가로 늘이고 줄이는 한계 — 선반 · 옷봉 칸이 눈에 띄게 달라지지 않는 만큼 */
const S_MIN = 0.92, S_MAX = 1.08;
/** 코너장 없는 구석에서 첫 벽 장과 두 번째 벽 장 사이 여유(mm) */
const CORNER_GAP = 20;
/** 마주 보는 두 줄 앞 사이 통로(mm) */
const AISLE = 700;
/** 한 줄 장 수 상한 */
const MAX_UNITS = 8;

export interface DressMod {
  k: SysKey;
  /** 줄 왼쪽 끝에서 이 장 왼쪽 끝까지(mm, 늘이고 줄인 뒤) */
  x: number;
  /** 다음 장까지 차지하는 가로(mm, 늘이고 줄인 뒤) — 줄의 모든 w 합 = 줄 가로 */
  w: number;
  /** 가로 배율 */
  s: number;
  /** 오른쪽 기둥 숨김 — 다음 장의 왼쪽 기둥(또는 옆판)과 같은 자리 */
  hideR: boolean;
  /** 왼쪽 기둥 숨김 — 앞 장(거울장 · 도어장)이나 닫힌 코너장의 옆판과 같은 자리 */
  hideL: boolean;
}
export interface DressRun {
  /** 장 왼쪽 끝(앞에서 볼 때) 벽 안쪽 면 위 점(집 mm) · x = 가로 방향 · n = 방 안쪽 */
  p0: P2; x: P2; n: P2;
  /** 실제 가로(mm) */
  w: number;
  /** 왼쪽부터 장 */
  mods: DressMod[];
  walls: string[];
}

/** 장 순서대로 놓았을 때(배율 1) 각 장의 왼쪽 끝 · 차지 가로 · 기둥 숨김, 줄 가로.
 *  이웃한 두 장은 세로재(기둥 또는 옆판) 하나를 같이 쓴다 — 기둥 둘이면 앞 장 오른 기둥, 기둥 · 옆판이면 기둥 쪽을 숨기고 POST 만큼 겹친다 */
function layout(keys: SysKey[]) {
  let x = 0;
  const items = keys.map((k, i) => {
    const nx = keys[i + 1], pv = keys[i - 1];
    const join = nx !== undefined && !(panel(k) && panel(nx));
    const it = { k, x0: x, adv: join ? UNIT[k].w - POST : UNIT[k].w, hideR: join && !panel(k), hideL: pv !== undefined && panel(pv) && !panel(k) };
    x += it.adv;
    return it;
  });
  return { items, T: x };
}

/** 장 개수 → 앞에서 볼 때 순서. 선반장은 양 끝, 가운데는 옷봉 2단 → 옷봉+서랍, 거울장은 가운데 */
function order(n: Record<SysKey, number>): SysKey[] {
  // 도어장은 줄 오른쪽 끝
  const shelves: SysKey[] = [...Array(n.shelf600).fill('shelf600'), ...Array(n.shelf400).fill('shelf400')];
  const mid: SysKey[] = [...Array(n.hang2).fill('hang2'), ...Array(n.hang_drawer).fill('hang_drawer')];
  if (n.mirror) mid.splice(Math.floor(mid.length / 2), 0, 'mirror');
  const left = shelves.length ? [shelves[0]] : [], right = shelves.length > 1 ? [shelves[1]] : [];
  return [...left, ...shelves.slice(2), ...mid, ...right, ...Array(n.door900).fill('door900')];
}

/** 벽 구간 W 에 들어갈 장 조합 — 덮는 길이가 가장 긴 것(50mm 단위), 같으면 옷봉+서랍 · 옷봉 2단 · 선반 · 거울이 고루 있고 늘이고 줄인 정도가 작은 것.
 *  exact = 구간을 꼭 채움(두 코너장 사이) · endL · endR = 그 끝이 닫힌 코너장에 붙음(문 앞으로 튀어나온 장 금지) */
function fit(W: number, allowM: boolean, exact = false, endL = false, endR = false): { keys: SysKey[]; cov: number; s: number } | null {
  let best: { keys: SysKey[]; cov: number; s: number; rank: number; pref: number } | null = null;
  for (let hd = 0; hd <= MAX_UNITS; hd++)
    for (let h2 = 0; hd + h2 <= MAX_UNITS; h2++)
      for (let s6 = 0; hd + h2 + s6 <= MAX_UNITS; s6++)
        for (let s4 = 0; hd + h2 + s6 + s4 <= MAX_UNITS; s4++)
          for (const m of allowM ? [0, 1, 2] : [0]) {   // 0 없음 · 1 거울장 · 2 도어장
            const cnt = hd + h2 + s6 + s4 + (m ? 1 : 0);
            if (!cnt || cnt > MAX_UNITS) continue;
            const keys = arrange(order({ hang_drawer: hd, hang2: h2, shelf600: s6, shelf400: s4, mirror: m === 1 ? 1 : 0, door900: m === 2 ? 1 : 0 }), endL, endR);
            if (!keys) continue;
            const { T } = layout(keys);
            if (T * S_MIN > W || (exact && T * S_MAX < W)) continue;
            const cov = Math.min(W, T * S_MAX), s = cov / T;
            const pref = (hd ? 3 : 0) + (h2 ? 2 : 0) + (s6 + s4 ? 1.5 : 0) + (m ? 1 : 0)
              - 0.4 * Math.max(0, s4 - 1) - 0.3 * Math.max(0, hd - 2) - 0.3 * Math.max(0, h2 - 2) - 0.3 * Math.max(0, s6 - 2) - 8 * Math.abs(s - 1);
            const rank = Math.round(cov / 50);
            if (!best || rank > best.rank || (rank === best.rank && pref > best.pref)) best = { keys, cov, s, rank, pref };
          }
  return best ? { keys: best.keys, cov: best.cov, s: best.s } : null;
}
const dot = (a: P2, b: P2) => a[0] * b[0] + a[1] * b[1];
const sub = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];

/** 줄 하나 — side = 붙이는 쪽(L · R · 양쪽 LR = 구간을 꼭 채움 · C = 가운데). hide = 그 끝 장의 바깥 기둥 숨김(닫힌 코너장 옆판에 붙을 때) */
type Side = 'L' | 'R' | 'LR' | 'C';
function runOf(sp: WardSpot, w: number, p0: P2, side: Side, allowM: boolean, hide: { L?: boolean; R?: boolean } = {}): DressRun | null {
  const f = fit(w, allowM, side === 'LR', !!hide.L && side !== 'R', !!hide.R && side !== 'L');
  if (!f) return null;
  const off = side === 'R' ? w - f.cov : side === 'C' ? (w - f.cov) / 2 : 0;
  const its = layout(f.keys).items, last = its.length - 1;
  const mods = its.map((it, i) => ({
    k: it.k, x: it.x0 * f.s, w: it.adv * f.s, s: f.s,
    hideR: it.hideR || (i === last && !!hide.R && side !== 'L' && !panel(it.k)),
    hideL: it.hideL || (i === 0 && !!hide.L && side !== 'R' && !panel(it.k)),
  }));
  return { p0: [p0[0] + sp.x[0] * off, p0[1] + sp.x[1] * off], x: sp.x, n: sp.n, w: f.cov, mods, walls: sp.walls };
}

/** 코너장 — 두 벽이 만나는 모서리. c = 모서리(두 벽 안쪽 면이 만나는 점, 집 mm) · u · v = 두 벽을 따라 모서리에서 멀어지는 방향(u 쪽 벽의 방 안쪽 = v)
 *  showU · showV = 그 팔 끝 기둥을 보일지(옆에 장 줄이 없을 때만) */
export type CornerKey = 'corner' | 'corner_closed';
export interface DressCorner { k: CornerKey; c: P2; u: P2; v: P2; showU: boolean; showV: boolean; walls: string[] }
/** 아일랜드 서랍장(00151 한 칸 — 가로 790 · 깊이 514(손잡이까지) · 높이 816, 서랍 4단 한쪽 · 위 짙은 유리).
 *  c = 가운데(집 mm) · n = 서랍 앞 방향 · x = 가로 방향 · count = 나란히 몇 칸 · quad = 바닥 네 점 */
export interface DressIsland { c: P2; x: P2; n: P2; count: 1 | 2; quad: P2[] }
export interface DressLayout { runs: DressRun[]; corners: DressCorner[]; islands: DressIsland[] }
/** 아일랜드 한 칸 가로 · 깊이(mm) */
export const ISL_W = 790, ISL_D = 514;
/** 아일랜드 둘레 통로(mm) — 장 줄 · 코너장 · 문 앞 자리 · 벽까지 사방 이만큼(서랍 빼고 서서 쓰는 폭) */
export const ISL_CLEAR = 700;
/** 방 다각형은 벽 중심선 — 벽 안쪽 면까지 넉넉히 */
const WALL_HALF = 150;

/** 빈 바닥 한가운데 아일랜드 — 첫 벽(가장 긴 장 줄) 방향으로 눕혀, 두 칸 → 한 칸 순으로 들어가는 자리를 찾는다.
 *  서랍은 첫 벽 장 쪽을 본다(돌아서면 옷장 ↔ 서랍). 자리 = 들어가는 가운데 점들의 무게 중심에 가장 가까운 점 */
function islandOf(first: WardSpot, runs: DressRun[], corners: DressCorner[]): DressIsland | null {
  const poly = first.room?.poly;
  if (!poly || poly.length < 3) return null;
  const ex = first.x, en = first.n, o = first.p0;
  const toF = (p: P2): P2 => [dot(sub(p, o), ex), dot(sub(p, o), en)];
  const fromF = (a: number, b: number): P2 => [o[0] + ex[0] * a + en[0] * b, o[1] + ex[1] * a + en[1] * b];
  type R = [number, number, number, number];
  const box = (pts: P2[]): R => { const f = pts.map(toF), xs = f.map((p) => p[0]), ys = f.map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const at = (p: P2, a: P2, ka: number, b: P2, kb: number): P2 => [p[0] + a[0] * ka + b[0] * kb, p[1] + a[1] * ka + b[1] * kb];
  const obs: R[] = [
    ...runs.map((r) => box([r.p0, at(r.p0, r.x, r.w, r.n, 0), at(r.p0, r.x, 0, r.n, SYS_DEPTH), at(r.p0, r.x, r.w, r.n, SYS_DEPTH)])),
    ...corners.map((c) => { const A = CORNER_ARM[c.k]; return box([c.c, at(c.c, c.u, A, c.v, 0), at(c.c, c.u, 0, c.v, A), at(c.c, c.u, A, c.v, A)]); }),
    ...(first.doors ?? []).map(([x0, z0, x1, z1]) => box([[x0, z0], [x1, z0], [x0, z1], [x1, z1]])),
  ];
  const hit = (a: R, b: R) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const fp = poly.map(toF), ins = (a: number, b: number) => { const p = fromF(a, b); return inside(poly, p[0], p[1]); };
  const A0 = Math.min(...fp.map((p) => p[0])), A1 = Math.max(...fp.map((p) => p[0])), B0 = Math.min(...fp.map((p) => p[1])), B1 = Math.max(...fp.map((p) => p[1]));
  for (const count of [2, 1] as const) {
    const hw = count * ISL_W / 2, hd = ISL_D / 2, cw = hw + ISL_CLEAR, cd = hd + ISL_CLEAR, ww = cw + WALL_HALF, wd = cd + WALL_HALF;
    const ok: P2[] = [];
    for (let a = A0 + ww; a <= A1 - ww; a += 50) for (let b = B0 + wd; b <= B1 - wd; b += 50) {
      if (obs.some((q) => hit([a - cw, b - cd, a + cw, b + cd], q))) continue;
      // 방 안 — 통로 + 벽 반 두께까지 넓힌 네모의 네 모서리 · 네 변 가운데가 다 방 안, 방 꼭짓점이 그 안에 없음(ㄱ자 방 안쪽 모서리)
      if (![[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]].every(([i, j]) => ins(a + i * ww, b + j * wd))) continue;
      if (fp.some(([pa, pb]) => Math.abs(pa - a) < ww && Math.abs(pb - b) < wd)) continue;
      ok.push([a, b]);
    }
    if (!ok.length) continue;
    const ma = ok.reduce((s2, p) => s2 + p[0], 0) / ok.length, mb = ok.reduce((s2, p) => s2 + p[1], 0) / ok.length;
    const [a, b] = ok.reduce((m, p) => Math.hypot(p[0] - ma, p[1] - mb) < Math.hypot(m[0] - ma, m[1] - mb) ? p : m);
    const n: P2 = [-en[0], -en[1]], x: P2 = [n[1], -n[0]];   // 서랍 앞 = 첫 벽 쪽. 로컬 +z = n 이면 로컬 +x = (n.z, -n.x)
    return { c: fromF(a, b), x, n, count, quad: [fromF(a - hw, b - hd), fromF(a + hw, b - hd), fromF(a + hw, b + hd), fromF(a - hw, b + hd)] };
  }
  return null;
}
/** 코너장 팔 길이(mm) — 모서리에서 옆 장이 시작하는 자리까지.
 *  corner = 열린 코너장(00213, 둥근 선반 · 양쪽 옷봉) — 팔 끝 기둥을 옆 장 기둥과 같이 쓴다(745 = 팔 끝 기둥 안쪽 면)
 *  corner_closed = 닫힌 코너장(00186, 오각 상자 · 대각선 거울 문짝 · 안 옷봉) — 끝 옆판이 따로 있어 옆 장은 자기 기둥으로 693 에서 시작 */
export const CORNER_ARM: Record<CornerKey, number> = { corner: 745, corner_closed: 693 };
/** 옆 장 줄이 시작하는 자리 — 열린 코너장은 팔 끝 기둥(745 ~ 765)을 줄 첫 기둥과 같이 쓰고, 닫힌 코너장은 끝 옆판(673 ~ 693)에 줄 첫 기둥을 숨겨 겹친다 */
export const CORNER_JOIN: Record<CornerKey, number> = { corner: 745, corner_closed: 693 - POST };
/** 팔 끝까지(옆 장이 없을 때 차지하는 길이) */
const cornerFull = (k: CornerKey) => k === 'corner' ? CORNER_ARM.corner + POST : CORNER_ARM.corner_closed;
const near = (a: P2, b: P2, tol: number) => Math.hypot(a[0] - b[0], a[1] - b[1]) < tol;

/** 두 장 자리가 만나는 모서리 — a · b 가 직각이고, 두 벽 안쪽 면 선이 만나는 점 c 에서 두 자리 끝이 각각 NEAR_CORNER 안.
 *  딱 맞닿은 모서리(60 안)는 두 끝이 다 벽 모서리여야 하고(문 자리에서 끊긴 끝 제외), 조금 떨어진 모서리(벽 홈 · 기둥 턱)는 코너장 자리가 방 안 · 문 앞 밖이어야 한다.
 *  사용자 2026-12-07 「시스템장이 ㄷ자 ㄱ자 이런거면 코너장을 코너에 배치해야지 연결되지」 */
interface Joint { a: WardSpot; aEnd: boolean; b: WardSpot; bEnd: boolean; c: P2; u: P2; v: P2 }
const NEAR_CORNER = 500;
function jointOf(a: WardSpot, b: WardSpot): Joint | null {
  if (Math.abs(dot(a.x, b.x)) > 0.1) return null;
  const s = dot(sub(b.p0, a.p0), a.x), t = dot(sub(a.p0, b.p0), b.x);
  const c: P2 = [a.p0[0] + a.x[0] * s, a.p0[1] + a.x[1] * s];
  const aEnd = Math.abs(s - a.w) < Math.abs(s), bEnd = Math.abs(t - b.w) < Math.abs(t);
  const ga = aEnd ? s - a.w : -s, gb = bEnd ? t - b.w : -t;   // 자리 끝에서 모서리까지(+ = 모서리가 자리 밖)
  if (ga < -60 || gb < -60 || ga > NEAR_CORNER || gb > NEAR_CORNER) return null;
  const u: P2 = aEnd ? [-a.x[0], -a.x[1]] : a.x, v: P2 = bEnd ? [-b.x[0], -b.x[1]] : b.x;
  if (dot(v, a.n) < 0.9 || dot(u, b.n) < 0.9) return null;   // 안쪽 모서리만(두 벽이 서로의 방 쪽)
  if ((aEnd ? s : a.w - s) < cornerFull('corner') || (bEnd ? t : b.w - t) < cornerFull('corner')) return null;
  if (ga < 60 && gb < 60) { if (!(aEnd ? a.wallR : a.wallL) || !(bEnd ? b.wallR : b.wallL)) return null; }
  else {
    const A = cornerFull('corner'), pt = (i: number, j: number): P2 => [c[0] + u[0] * i + v[0] * j, c[1] + u[1] * i + v[1] * j];
    const poly = a.room?.poly;
    if (poly?.length && ![pt(20, 20), pt(A, 20), pt(20, A), pt(A, A), pt(A / 2, A / 2)].every((p) => inside(poly, p[0], p[1]))) return null;
    const xs = [c[0], c[0] + (u[0] + v[0]) * A], zs = [c[1], c[1] + (u[1] + v[1]) * A];
    const sq = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
    if ((a.doors ?? []).some(([x0, z0, x1, z1]) => sq[0] < x1 && sq[2] > x0 && sq[1] < z1 && sq[3] > z0)) return null;
  }
  return { a, aEnd, b, bEnd, c, u, v };
}
/** 모서리 사슬 — 첫 벽에서 모서리로 이어지는 벽들(ㄱ자 · ㄷ자). 벽 끝 하나에 모서리 하나, 한 벽 두 모서리면 둘 사이에 코너장 둘이 들어갈 만큼 */
function cornerChain(first: WardSpot, spots: WardSpot[]): { spots: WardSpot[]; joints: Joint[] } {
  const used: WardSpot[] = [first], joints: Joint[] = [], endUsed = new Set<string>();
  const key = (sp: WardSpot, end: boolean) => spots.indexOf(sp) + (end ? 'R' : 'L');
  const cOf = (sp: WardSpot, end: boolean) => joints.find((j) => (j.a === sp && j.aEnd === end) || (j.b === sp && j.bEnd === end))?.c;
  const roomFor = (sp: WardSpot, end: boolean, c: P2) => { const o = cOf(sp, !end); return !o || Math.abs(dot(sub(c, o), sp.x)) >= 2 * cornerFull('corner'); };
  for (let qi = 0; qi < used.length; qi++) {
    const a = used[qi];
    for (const aEnd of [false, true]) {
      if (endUsed.has(key(a, aEnd))) continue;
      let best: Joint | null = null;
      for (const b of spots) {
        if (b === a) continue;
        const j = jointOf(a, b);
        if (!j || j.aEnd !== aEnd || endUsed.has(key(b, j.bEnd)) || !roomFor(a, aEnd, j.c) || !roomFor(b, j.bEnd, j.c)) continue;
        // 이미 장이 선 벽과 마주 보면 두 줄 앞 사이 통로 AISLE 이상
        if (used.some((q) => q !== b && dot(q.n, b.n) < -0.9 && dot(sub(b.p0, q.p0), q.n) - 2 * SYS_DEPTH < AISLE)) continue;
        if (!best || b.w > best.b.w) best = j;
      }
      if (!best) continue;
      joints.push(best); endUsed.add(key(a, aEnd)); endUsed.add(key(best.b, best.bEnd));
      if (!used.includes(best.b)) used.push(best.b);
    }
  }
  return { spots: used, joints };
}
/** 사슬 + 모서리마다 코너장 종류(null = 그 모서리는 코너장 없이 비움) → 줄 · 코너장.
 *  두 코너장 사이 줄은 양쪽에 다 붙는다(꼭 채움, 못 채우면 이 조합은 안 됨). 한쪽 코너장에만 닿는 줄은 코너장에 붙이고 남는 자리는 반대쪽 끝에.
 *  코너장을 뺀 모서리는 앞 벽(a) 줄이 모서리 끝까지, 옆 벽(b) 줄은 앞 벽 장 깊이만큼 비켜 시작.
 *  사용자 2026-12-08 「시스템장끼리는 공간 띄우지말고 다 연결되도록하고 공간에 꽉 차지 않으면 일부 공간을 띄운 상태로 배치해도돼」 */
function chainLayout(ch: { spots: WardSpot[]; joints: Joint[] }, kinds: (CornerKey | null)[]): (Omit<DressLayout, 'islands'> & { cov: number }) | null {
  const closed = kinds.includes('corner_closed'), runs: DressRun[] = [];
  for (const sp of ch.spots) {
    let lo = 0, hi = sp.w, cL = false, cR = false, hL = false, hR = false, eL = false, eR = false;
    for (const [i, j] of ch.joints.entries()) for (const [S, end, isA] of [[j.a, j.aEnd, true], [j.b, j.bEnd, false]] as const) {
      if (S !== sp) continue;
      const sc = dot(sub(j.c, sp.p0), sp.x), k = kinds[i];
      if (k) {
        const J = CORNER_JOIN[k];
        if (end) { hi = Math.min(hi, sc - J); cR = true; hR = k === 'corner_closed'; } else { lo = Math.max(lo, sc + J); cL = true; hL = k === 'corner_closed'; }
      } else if (isA) { if (end) { hi = Math.min(hi, sc); eR = true; } else { lo = Math.max(lo, sc); eL = true; } }
      else if (end) hi = Math.min(hi, sc - SYS_DEPTH); else lo = Math.max(lo, sc + SYS_DEPTH);
    }
    const side: Side = cL && cR ? 'LR' : cL ? 'L' : cR ? 'R' : (sp.wallL || eL) ? 'L' : (sp.wallR || eR) ? 'R' : 'C';
    const p0: P2 = [sp.p0[0] + sp.x[0] * lo, sp.p0[1] + sp.x[1] * lo];
    const allowM = !closed && !runs.some((q) => hasMirror(q));
    if (side === 'LR') {
      // 두 코너장 사이 — 꼭 채운다. 못 채우면 두 코너장 사이에 틈이 남으므로 이 조합은 안 된다
      const r = runOf(sp, hi - lo, p0, 'LR', allowM, { L: hL, R: hR });
      if (!r) return null;
      runs.push(r);
      continue;
    }
    if (hi - lo < UNIT.shelf400.w * S_MIN) continue;
    const r = runOf(sp, hi - lo, p0, side, allowM, { L: hL, R: hR });
    if (r) runs.push(r);
  }
  const ends = (r: DressRun): P2[] => [r.p0, [r.p0[0] + r.x[0] * r.w, r.p0[1] + r.x[1] * r.w]];
  const touch = (tip: P2) => runs.some((r) => ends(r).some((e) => near(e, tip, 1)));
  let cov = runs.reduce((s, r) => s + r.w, 0);
  const corners: DressCorner[] = [];
  for (const [i, j] of ch.joints.entries()) {
    const k = kinds[i];
    if (!k) continue;
    const J = CORNER_JOIN[k];
    const adjU = touch([j.c[0] + j.u[0] * J, j.c[1] + j.u[1] * J]), adjV = touch([j.c[0] + j.v[0] * J, j.c[1] + j.v[1] * J]);
    cov += 2 * cornerFull(k) - (adjU ? POST : 0) - (adjV ? POST : 0);
    corners.push({ k, c: j.c, u: j.u, v: j.v, showU: !adjU, showV: !adjV, walls: [...j.a.walls, ...j.b.walls] });
  }
  return { runs, corners, cov };
}

/** 드레스룸 시스템장 — 가장 긴 벽에서 모서리로 이어진 벽들(ㄱ자 · ㄷ자), 모서리마다 코너장. 모서리가 없으면 가장 긴 벽 + 맞닿은 벽(구석은 비움).
 *  마주 보는 벽이 모서리로 안 이어지면 따로 한 줄(opposite). spots = 그 방 장 자리(넓은 순) */
export function dressLayout(spots: WardSpot[]): DressLayout {
  const first = spots[0];
  if (!first) return { runs: [], corners: [], islands: [] };
  const ch = cornerChain(first, spots);
  const nj = ch.joints.length;
  // 코너장을 많이 두는 쪽부터 — 그 수 안에서 코너장 종류(다 열린 코너장, 또는 하나만 닫힌 코너장 — 거울 문짝, 방에 거울 하나) · 뺄 모서리를 바꿔 가며 벽을 더 많이 채우는 것.
  // 두 코너장 사이 벽을 꼭 채울 장 조합이 없으면 그 조합은 빠진다
  for (let keep = nj; keep >= 1; keep--) {
    let pick: (Omit<DressLayout, 'islands'> & { cov: number }) | null = null;
    for (let mask = 0; mask < 1 << nj; mask++) {
      const on = ch.joints.map((_, i) => !!(mask >> i & 1));
      if (on.filter(Boolean).length !== keep) continue;
      const base = on.map((o) => o ? 'corner' as CornerKey : null);
      const opts = [base, ...on.flatMap((o, i) => o ? [base.map((k, j) => j === i ? 'corner_closed' as CornerKey : k)] : [])];
      for (const ks of opts) { const o = chainLayout(ch, ks); if (o && (!pick || o.cov > pick.cov)) pick = o; }
    }
    if (pick) return withIsland(first, opposite(first, spots, pick.runs, pick.corners), pick.corners);
  }
  const sideOf = (l: boolean, r: boolean): Side => l ? 'L' : r ? 'R' : 'C';
  const r1 = runOf(first, first.w, first.p0, sideOf(first.wallL, first.wallR), true);
  if (!r1) return { runs: [], corners: [], islands: [] };
  const out = [r1];
  // 두 번째 벽 — 첫 벽과 직각, 첫 벽 장의 구석 띠와 겹치는 쪽을 잘라 낸 남은 구간
  for (const sp of spots.slice(1)) {
    if (Math.abs(dot(sp.x, first.x)) > 0.1) continue;
    const lat0 = dot(sub(sp.p0, r1.p0), r1.x), lat1 = lat0 + SYS_DEPTH * dot(sp.n, r1.x);
    const overlapsLat = Math.max(lat0, lat1) > -CORNER_GAP && Math.min(lat0, lat1) < r1.w + CORNER_GAP;
    let s0 = 0, s1 = sp.w, cutL = false, cutR = false;
    if (overlapsLat) {
      // 첫 벽 면에서의 거리 = d0 + s · k — 장 깊이 + 여유 안쪽은 못 쓴다
      const d0 = dot(sub(sp.p0, r1.p0), r1.n), k = dot(sp.x, r1.n), lim = SYS_DEPTH + CORNER_GAP;
      if (Math.abs(k) > 0.5) {
        const sAt = (lim - d0) / k;   // 경계
        if (k > 0) { if (sAt > s0) { s0 = Math.min(sp.w, sAt); cutL = true; } }
        else if (sAt < s1) { s1 = Math.max(0, sAt); cutR = true; }
      }
    }
    const w = s1 - s0;
    if (w < UNIT.shelf400.w * S_MIN) continue;
    const p0: P2 = [sp.p0[0] + sp.x[0] * s0, sp.p0[1] + sp.x[1] * s0];
    const r2 = runOf(sp, w, p0, sideOf(sp.wallL || cutL, sp.wallR || cutR), !hasMirror(r1));
    if (r2) { out.push(r2); break; }
  }
  return withIsland(first, opposite(first, spots, out, []), []);
}
/** 마주 보는 벽(ㄷ자) — 첫 벽과 평행 · 방 쪽이 서로 마주 보는 장 자리에 세 번째 줄. 두 줄 앞 사이 통로가 AISLE 이상일 때만.
 *  사용자 2026-12-07 「도면공간을 체크해서 실제 배치를 맞춰서 해줘」 — 도면 그림의 드레스룸은 문 쪽만 비우고 세 벽에 장.
 *  이미 놓인 줄 · 코너장의 바닥 자리(+ 여유)와 겹치는 구간은 잘라 내고 남은 가장 긴 구간에 놓는다. 거울 달린 장은 방에 하나 */
function opposite(first: WardSpot, spots: WardSpot[], runs: DressRun[], corners: DressCorner[]): DressRun[] {
  if (!runs.length) return runs;
  let best: DressRun | null = null;
  for (const tp of spots) {
    if (tp === first || dot(tp.n, first.n) > -0.9) continue;
    if (runs.some((r) => r.walls.some((w) => tp.walls.includes(w)) && dot(r.n, tp.n) > 0.9)) continue;   // 이미 장이 선 벽
    const gapN = dot(sub(tp.p0, first.p0), first.n);   // 두 벽 안쪽 면 사이
    if (gapN - 2 * SYS_DEPTH < AISLE) continue;
    // tp 좌표(s = 가로, b = 벽에서 방 쪽)로 놓인 것들의 바닥 자리를 옮겨 막힌 가로 구간을 모은다
    const at = (p: P2, a: P2, ka: number, b: P2, kb: number): P2 => [p[0] + a[0] * ka + b[0] * kb, p[1] + a[1] * ka + b[1] * kb];
    const polys: P2[][] = [
      ...runs.map((r) => [r.p0, at(r.p0, r.x, r.w, r.n, 0), at(r.p0, r.x, 0, r.n, SYS_DEPTH), at(r.p0, r.x, r.w, r.n, SYS_DEPTH)]),
      ...corners.map((c) => { const A = CORNER_ARM[c.k]; return [c.c, at(c.c, c.u, A, c.v, 0), at(c.c, c.u, 0, c.v, A), at(c.c, c.u, A, c.v, A)]; }),
    ];
    let free: [number, number][] = [[0, tp.w]];
    for (const q of polys) {
      const ss = q.map((p) => dot(sub(p, tp.p0), tp.x)), bs = q.map((p) => dot(sub(p, tp.p0), tp.n));
      if (Math.min(...bs) >= SYS_DEPTH + CORNER_GAP || Math.max(...bs) <= 0) continue;
      const lo = Math.min(...ss) - CORNER_GAP, hi = Math.max(...ss) + CORNER_GAP;
      free = free.flatMap(([a, b]): [number, number][] => hi <= a || lo >= b ? [[a, b]] : [...(lo > a ? [[a, lo] as [number, number]] : []), ...(hi < b ? [[hi, b] as [number, number]] : [])]);
    }
    const [s0, s1] = free.reduce((m, iv) => iv[1] - iv[0] > m[1] - m[0] ? iv : m, [0, 0] as [number, number]);
    if (s1 - s0 < UNIT.shelf400.w * S_MIN) continue;
    const allowM = !runs.some((r) => hasMirror(r)) && !corners.some((c) => c.k === 'corner_closed');
    const r = runOf(tp, s1 - s0, at(tp.p0, tp.x, s0, tp.n, 0), (s0 > 1 || tp.wallL) ? 'L' : (s1 < tp.w - 1 || tp.wallR) ? 'R' : 'C', allowM);
    if (r && (!best || r.w > best.w)) best = r;
  }
  return best ? [...runs, best] : runs;
}
function withIsland(first: WardSpot, runs: DressRun[], corners: DressCorner[]): DressLayout {
  const isl = islandOf(first, runs, corners);
  return { runs, corners, islands: isl ? [isl] : [] };
}
/** 장 줄만(코너장 빼고) */
export function dressRuns(spots: WardSpot[]): DressRun[] { return dressLayout(spots).runs; }

const loaded = new Map<SysKey | CornerKey | 'island', Promise<THREE.Object3D | null>>();
/** 장 하나 — 모델이 이미 앞면 +z(방 쪽), 왼쪽 뒤 바닥 모서리 원점(장 단위로 잘라 낼 때 맞춤) */
function modelOf(k: SysKey | CornerKey | 'island') {
  let p = loaded.get(k);
  if (!p) {
    p = gltfLoader.loadAsync(`${import.meta.env.BASE_URL}dress/${k}.glb`).then((g) => {
      const o = shareTree(g.scene);
      o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.userData.noLM = true; } });
      return o as THREE.Object3D;
    }).catch((e) => { console.warn('[드레스룸] 시스템장 모델', k, e); loaded.delete(k); return null; });
    loaded.set(k, p);
  }
  return p;
}

/** 시스템장 줄들을 g(집 mm 원점 at 을 뺀 엔진 m 좌표)에 세운다. 다 붙으면 onReady */
export function buildDress(g: THREE.Group, lay: DressLayout, at: { x: number; z: number }, onReady?: () => void): Promise<void> {
  const S = 0.001;
  const jobs: Promise<unknown>[] = [];
  for (const cn of lay.corners) {
    // 로컬 +z 를 v 로 돌렸을 때 로컬 +x = (v.z, -v.x). 그게 u 가 아니면 두 팔을 바꿔 건다(코너장은 대각선으로 대칭)
    const swap = dot([cn.v[1], -cn.v[0]], cn.u) < 0.5;
    const zDir = swap ? cn.u : cn.v;
    const showX = swap ? cn.showV : cn.showU, showZ = swap ? cn.showU : cn.showV;
    jobs.push(modelOf(cn.k).then((src) => {
      if (!src) return;
      const o = src.clone(true); o.name = 'dress-' + cn.k;
      o.rotation.y = Math.atan2(zDir[0], zDir[1]);
      o.position.set((cn.c[0] - at.x) * S, 0, (cn.c[1] - at.z) * S);
      const px = o.getObjectByName('post_X'), pz = o.getObjectByName('post_Z');
      if (px) px.visible = showX; if (pz) pz.visible = showZ;
      g.add(o);
    }));
  }
  for (const is of lay.islands) {
    // 아일랜드 모델 = 가운데 · 바닥 원점, 서랍 앞 +z. 두 칸이면 가로로 반 칸씩 비켜 나란히
    const grp = new THREE.Group(); grp.name = 'dress-island';
    grp.rotation.y = Math.atan2(is.n[0], is.n[1]);
    grp.position.set((is.c[0] - at.x) * S, 0, (is.c[1] - at.z) * S);
    g.add(grp);
    for (let i = 0; i < is.count; i++) jobs.push(modelOf('island').then((src) => {
      if (!src) return;
      const o = src.clone(true); o.name = 'dress-island-unit';
      o.position.x = (i - (is.count - 1) / 2) * ISL_W * S;
      grp.add(o);
    }));
  }
  for (const r of lay.runs) {
    const row = new THREE.Group(); row.name = 'dress-run';
    row.rotation.y = Math.atan2(r.n[0], r.n[1]);   // 로컬 +z = n, 로컬 +x = r.x
    row.position.set((r.p0[0] - at.x) * S, 0, (r.p0[1] - at.z) * S);
    g.add(row);
    for (const m of r.mods) {
      jobs.push(modelOf(m.k).then((src) => {
        if (!src) return;
        const o = src.clone(true); o.name = 'dress-' + m.k;
        const pr = o.getObjectByName('post_R'); if (pr && m.hideR) pr.visible = false;
        const pl = o.getObjectByName('post_L'); if (pl && m.hideL) pl.visible = false;
        o.scale.x = m.s;
        o.position.x = m.x * S;
        row.add(o);
      }));
    }
  }
  return Promise.all(jobs).then(() => onReady?.());
}
