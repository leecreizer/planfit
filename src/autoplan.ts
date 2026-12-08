// 자동 배치 — 공간 · 공간 요소 · 공간 구조 · 스타일을 받아 배치안 여러 개를 만들고 점수를 매겨 고른다.
//
// 순서: ① 공간 구조별로 장을 놓을 벽 후보 → ② 벽마다 장 구간(코너 · 문 · 통로 · 창 피하기) → ③ 기능 위치(싱크 · 쿡탑 · 냉장고)
//       변형 → ④ 구간을 원본 모듈 폭으로 채우기(남는 폭은 휠라) → ⑤ 상부장 · 키큰장 · 선반 · 아일랜드 → ⑥ 점수(작업 삼각형 ·
//       조리 공간 · 수납 · 채광 · 동선)와 설명.
// 모든 길이 mm. 모듈 폭 선택지는 원본 W 변수(catalog.modules[].W)를 따른다.
import type { KitchenCatalog, ModuleDef, Series } from './kjlLib';
import { byPriority, FILL_MAX, FILL_MIN, nudge, rowGroup, widenThinFills } from './reorder';
import { applianceOf, hoodKindOf } from './catalog';
import { sideGaps } from './clearance';
import { flexLow } from './kitchenWindows';
import {
  OPENING_INFO, bumpRects, cabSpan, clearOf, isKitchenWall, nextWall, prevWall, roundDesign, viewWalls, wallFrame, wallLength, wallName, wallPoint,
  WANT_LABEL, type Design, type LayoutKind, type Opening, type Room, type StyleKind, type WallId, ISLAND_TABLE, type IslandStyle,
} from './plan';

export interface Frame { o: [number, number]; dir: [number, number]; n: [number, number] }
export type Level = 'base' | 'wall' | 'tall' | 'shelf';
export interface Item {
  key: string; level: Level; frame: Frame; t: number; w: number;
  /** 바닥에서 위로 (선반 · 상부장) — 없으면 층의 기본 높이 */
  y?: number;
  tag?: 'sink' | 'hob' | 'fridge' | 'dish' | 'island' | 'ep' | 'fix';
  wall?: WallId;
  /** 원본 변수 덮어쓰기 (비규격 높이 · 폭 등) */
  ov?: Record<string, string>;
  /** 로봇청소기장 — 하부장 아래 걸레받이 자리를 로봇청소기 대기 공간으로(걸레받이 빼고 안쪽 마감 · 기기 · 충전대) */
  robot?: boolean;
}
/** 상판 — 프레임 기준 t 구간 · 뒤(0)에서 앞쪽으로 z0~z1 */
export interface Counter { frame: Frame; t0: number; t1: number; z0: number; z1: number; island?: boolean }
export interface Splash { frame: Frame; t0: number; t1: number }
export interface Candidate {
  id: string; title: string; layout: LayoutKind; walls: WallId[];
  items: Item[]; counters: Counter[]; splashes: Splash[];
  sink?: [number, number]; hob?: [number, number]; fridge?: [number, number];
  island?: IslandInfo;
  /** 벽 코너에서 코너장 깊이만큼 비우고 시작한 줄 끝 (걸레받이 · 서라운딩을 옆 줄까지 이을 때) */
  skips?: { wall: WallId; end: 0 | 1 }[];
  score: number; metrics: Record<string, number>; reasons: string[]; warnings: string[];
}

export const BASE_D = 600, WALL_D = 340, COUNTER_D = 620;
/** 코너장 틀 깊이 — 몸통 600 + 휠라 꺾임판(도어 면에서 50 앞으로). 코너장이 선 코너는 옆 줄을 이만큼 비운다(600 이면 꺾임판과 옆 장이 겹쳤다) */
export const CORNER_D = 650;
const CORNER_W = 1000, WCORNER_W = 700;
/** 도어 앞면 깊이(벽에서) — 키큰장 · 냉장고 윗장 593 · 상부장 343 (원본 몸통 570 · 320 + 도어 23). EP 를 이 면에 맞춘다 */
const TALL_FRONT = 593, WALL_FRONT = 343;

/* ───────── 모듈 폭 ───────── */
/** 상부장 빈틈을 메우려 쿡탑 가운데에서 민 후드 — 뒤 「후드 맞춤」이 가운데로 되돌리지 않게 */
const HOOD_SLID = new WeakSet<Item>();
export function widthsOf(m: ModuleDef | undefined): number[] {
  if (!m?.W) return [];
  if (m.W.options?.length) return m.W.options;
  if (m.W.min != null && m.W.max != null) { const o: number[] = []; for (let x = Math.ceil(m.W.min / 50) * 50; x <= m.W.max; x += 50) o.push(x); return o; }
  return m.W.value ? [Number(m.W.value)] : [];
}

type Mods = (key: string) => ModuleDef | undefined;

/* ───────── 벽 구간 ───────── */
interface Run {
  wall: WallId; frame: Frame; L: number;
  a: number; b: number; wa: number; wb: number;
  cornerStart?: 'cab' | 'skip'; cornerEnd?: 'cab' | 'skip';
  /** 코너에 냉장고장 — 그 끝은 옆 줄이 냉장고 깊이만큼 비운다(코너장 · 코너 상판 없음) */
  fridgeCornerStart?: boolean; fridgeCornerEnd?: boolean;
  /** 옆 벽 냉장고 — 코너는 정면(맡은) 줄이 코너장으로 채우고, 냉장고 묶음은 이 줄의 비운 코너 바로 뒤(코너장 막힌 쪽 앞)에 선다 */
  fridgeAfterCornerStart?: boolean; fridgeAfterCornerEnd?: boolean;
  /** 코너장을 코너 쪽에서 더 띄우는 폭 — 옆 줄 냉장고(깊이 700 + EP)가 코너장 도어 앞을 막지 않게 */
  cornerGapStart?: number; cornerGapEnd?: number;
  /** 상부 코너장 없이 상부장을 옆 줄 냉장고 윗장 앞에서 끊음 (wa · wb 까지) */
  noWallCornerStart?: boolean; noWallCornerEnd?: boolean;
  /** 코너 팬트리장(원본 EO T코너팬트리 1000×1000 ㄱ자 키큰장) — 이 줄 끝(pantryEnd)에 서고 다음 줄 시작(pantryStart)을 같이 차지 */
  pantryEnd?: boolean; pantryStart?: boolean;
}
/** 코너 팬트리장 — 두 벽 각각 1000 + EP 20 */
export const PANTRY_W = 1000;
const frameOf = (r: Room, w: WallId): Frame => { const f = wallFrame(r, w); return { o: f.o as [number, number], dir: f.dir as [number, number], n: f.n as [number, number] }; };

/** 구석 a → b(= nextWall(a)) 에서 키큰장 줄이 도면 상자대로 구석에서 떨어져 섰나 — 그러면 두 줄은 이 구석에서 잇지 않는다(n12) */
export function tallAway(a: WallId, b: WallId, tallOnly: WallId[], runLen?: Design['runLen']): boolean {
  return (tallOnly.includes(b) && runLen?.[b]?.from === 'end') || (tallOnly.includes(a) && runLen?.[a]?.from === 'start');
}

function makeRuns(room: Room, walls: WallId[], openings: Opening[] = [], notes: string[] = [], fridgeAt?: Design['fridgeAt'], openWall?: WallId | null, fridgeD = 720, pantry = false, runLen?: Design['runLen'], span?: (w: WallId) => [number, number], cornerFlip?: Design['cornerFlip'], tallOnly: WallId[] = []): Run[] {
  const front = viewWalls(openWall).front;
  const viewName = (w: WallId) => wallName(openWall, w);
  const set = new Set(walls);
  const runs = new Map<WallId, Run>();
  for (const w of walls) {
    // 장 놓을 구간 — 트인 쪽 끝은 거실 어깨 벽 두께까지(cabSpan). L 은 줄 끝(트인 쪽이 끝이면 두께 포함), a 는 시작(트인 쪽이 시작이면 -150)
    const [lo, hi] = span ? span(w) : [0, wallLength(room, w)];
    runs.set(w, { wall: w, frame: frameOf(room, w), L: hi, a: lo, b: hi, wa: lo, wb: hi });
  }
  let pantryLeft = pantry;
  for (const w of walls) {
    const n = nextWall(w);
    if (!set.has(n)) continue;
    const A = runs.get(w)!, B = runs.get(n)!;
    // 키큰장 줄과 만나는 구석 — 키큰장 줄이 구석까지 가고, 옆 줄은 키큰장 깊이(냉장고면 냉장고 깊이)만큼 비우고 시작 · 끝
    if (tallOnly.includes(A.wall) || tallOnly.includes(B.wall)) {
      // 도면에서 키큰장이 이 구석에서 떨어져 선 쪽(runLen.from)이면 구석을 잇지 않는다 — 옆 줄이 벽 끝까지(n12: 오른쪽 아래 키큰장 · 위 상판은 구석까지)
      if (tallAway(A.wall, B.wall, tallOnly, runLen)) continue;
      const TD = Math.max(BASE_D + 20, fridgeD);
      if (tallOnly.includes(B.wall) && !tallOnly.includes(A.wall)) { A.cornerEnd = 'skip'; A.b = A.L - TD; A.wb = A.L - TD; A.fridgeCornerEnd = true; }
      else { B.cornerStart = 'skip'; B.a = TD; B.wa = TD; B.fridgeCornerStart = true; }
      continue;
    }
    // 냉장고장을 이 코너 쪽 끝으로 골랐으면 — 냉장고가 코너에 서고 옆 줄은 냉장고 깊이(+EP)만큼 비움 (빌트인 냉장고장은 장 깊이 600 + EP)
    const FD = fridgeD;
    // 코너는 정면 벽 줄이 맡는다(정면장 우선) — 정면이 아닌 코너만 긴 벽 쪽. 옆 벽은 코너 깊이만큼 비우고 시작
    // 사용자가 그 코너를 뒤집었으면(cornerFlip) 반대쪽 벽 줄이 맡는다 — 코너장 좌 ↔ 우
    const onA0 = A.wall === front ? true : B.wall === front ? false : A.L >= B.L;
    const onA = cornerFlip?.[`${A.wall}-${B.wall}`] ? !onA0 : onA0;
    // 냉장고장을 이 코너 쪽 끝으로 골랐으면 —
    //  · 코너를 맡은 줄(정면)이면 냉장고가 코너에 서고 옆 줄은 냉장고 깊이(+EP)만큼 비움
    //  · 옆 줄이면 코너는 그대로 정면 줄 코너장, 냉장고는 옆 줄의 비운 코너 바로 뒤 (정면 배치 → 코너장 → 측면, 사용자 원칙)
    //    예전엔 옆 줄이어도 냉장고가 코너를 차지해 정면 줄이 720 앞에서 끊겼다
    const fA = !!fridgeAt && fridgeAt.wall === A.wall && fridgeAt.end === 'end', fB = !!fridgeAt && fridgeAt.wall === B.wall && fridgeAt.end === 'start';
    if (fA && onA) { B.cornerStart = 'skip'; B.a = FD; B.wa = FD; B.fridgeCornerStart = true; A.fridgeCornerEnd = true; continue; }
    if (fB && !onA) { A.cornerEnd = 'skip'; A.b = A.L - FD; A.wb = A.L - FD; A.fridgeCornerEnd = true; B.fridgeCornerStart = true; continue; }
    if (fB) { B.fridgeAfterCornerStart = true; A.cornerGapEnd = Math.max(0, FD - BASE_D); A.noWallCornerEnd = true; A.wb = A.L - FD; }
    if (fA) { A.fridgeAfterCornerEnd = true; B.cornerGapStart = Math.max(0, FD - BASE_D); B.noWallCornerStart = true; B.wa = FD; }
    // 옆 벽이 코너에서 입구(다용도실 · 팬트리 · 서브주방 · 낮은 창)까지 짧으면(코너 깊이 + 장 하나 600 미만) 그쪽엔 장을 두지 않는다 —
    // 코너가 아니게 되므로 정면(맡은) 줄은 일반장으로 벽까지, 옆 줄은 입구 너머부터
    {
      const side = onA ? B : A, sb = blocks(openings, side.wall, room).base;
      const free = onA ? Math.min(side.L, ...sb.map(([c0]) => c0).filter((c0) => c0 >= 0)) : side.L - Math.max(0, ...sb.map(([, c1]) => c1).filter((c1) => c1 <= side.L));
      if (sb.length && free < BASE_D + 600) {
        if (onA) { B.a = Math.max(BASE_D, free); B.wa = Math.max(WALL_D, free); }
        else { A.b = Math.min(A.L - BASE_D, A.L - free); A.wb = Math.min(A.L - WALL_D, A.L - free); }
        const who = openings.filter((o) => o.wall === side.wall).map((o) => OPENING_INFO[o.kind].label);
        notes.push(`${viewName(side.wall)}은 코너에서 ${[...new Set(who)].join(' · ')}까지 ${Math.round(free)}mm 라 장을 두지 않고 ${viewName(onA ? A.wall : B.wall)} 장을 벽까지`);
        continue;
      }
    }
    // 코너 팬트리장 — 한 코너만. 두 벽 모두 코너에서 1020 이 문 · 창(키큰장 높이) 없이 비어 있고 남는 벽이 1200 이상일 때
    if (pantryLeft) {
      const tallHit = (r: Run, t0: number, t1: number) => { const b = blocks(openings, r.wall, room); return [...b.base, ...b.upper].some(([c0, c1]) => c1 > t0 && c0 < t1); };
      const PW = PANTRY_W + 20;
      if (!tallHit(A, A.L - PW, A.L) && !tallHit(B, 0, PW) && A.L - PW >= 1200 && B.L - PW >= 1200) {
        pantryLeft = false;
        A.pantryEnd = true; A.b = A.L - PW; A.wb = A.L - PW;
        // 옆 줄은 팬트리 깊이만큼 비우고 시작 — 코너 상판 규칙(skip)은 냉장고 코너와 같이 쓰지 않는다
        B.cornerStart = 'skip'; B.a = PW; B.wa = PW; B.pantryStart = true; B.fridgeCornerStart = true;
        notes.push(`${viewName(A.wall)}과 ${viewName(B.wall)} 코너에 코너 팬트리장 — 코너장 · 상부 코너장 대신 바닥부터 천장까지 수납`);
        continue;
      }
    }
    // 코너장 자리(코너장 폭 + 100)가 다용도실 · 서브주방 · 팬트리 입구 · 낮은 창과 겹치면 코너장을 빼고 일반장으로.
    // 코너 사각(깊이 600)은 막히지 않은 쪽 벽 줄이 일반장으로 채우고(앞이 트인 입구 쪽이라 문을 열 수 있다) 막힌 쪽은 그만큼 비운다
    const hit = (r: Run, t0: number, t1: number) => blocks(openings, r.wall, room).base.some(([c0, c1]) => c1 > t0 && c0 < t1);
    const span = CORNER_W + 100;
    const cabBlocked = onA ? hit(A, A.L - span, A.L) : hit(B, 0, span);
    if (!cabBlocked) {
      if (onA) { A.cornerEnd = 'cab'; B.cornerStart = 'skip'; B.a = CORNER_D; B.wa = WALL_D; }
      else { B.cornerStart = 'cab'; A.cornerEnd = 'skip'; A.b = A.L - CORNER_D; A.wb = A.L - WALL_D; }
      continue;
    }
    const aSq = !hit(A, A.L - BASE_D, A.L), bSq = !hit(B, 0, BASE_D);
    // 사각을 맡는 줄 — 코너장 자리가 막힌 쪽의 반대편이 먼저, 그쪽 사각도 막혔으면 이쪽
    const ownA = onA ? !bSq && aSq : aSq || !bSq;
    if (ownA) { B.cornerStart = 'skip'; B.a = BASE_D; B.wa = WALL_D; }
    else { A.cornerEnd = 'skip'; A.b = A.L - BASE_D; A.wb = A.L - WALL_D; }
    const [w0, w1] = onA ? [A.L - span, A.L] : [0, span];
    const who = openings.filter((o) => o.wall === (onA ? A.wall : B.wall) && o.t + o.w + 50 > w0 && o.t - 50 < w1).map((o) => OPENING_INFO[o.kind].label);
    const names = [...new Set(who)].join(' · '), last = names.charCodeAt(names.length - 1);
    const josa = last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 ? '과' : '와';
    notes.push(`${names}${josa} 코너장 자리가 겹쳐 코너장을 빼고 일반장으로 채움`);
  }
  // 장 배치 길이 — 사용자가 준 길이(벽 끝에서)만큼만. 코너가 이어진 쪽이 기준이고 반대쪽(트인 끝)을 자른다. 잘린 끝은 벽이 아니라 EP 로 마감된다
  if (runLen) for (const w of walls) {
    const cfg = runLen[w], r = runs.get(w)!;
    if (!cfg?.len) continue;
    // 키큰장이 떨어져 선 구석(tallAway)은 이어진 구석이 아니다 — 그쪽이 잘릴 끝(사용자 도면 2026-12-04: 왼쪽 키큰장이 위 구석에서 떨어져 서고 위 상판은 창 너머부터)
    const cS = set.has(prevWall(w)) && !tallAway(prevWall(w), w, tallOnly, runLen), cE = set.has(nextWall(w)) && !tallAway(w, nextWall(w), tallOnly, runLen);
    const tallFrom = tallOnly.includes(w) && cfg.from ? cfg.from : null;   // 키큰장 줄은 도면 상자가 선 쪽 그대로
    if (cS && cE && !tallFrom) continue;                          // 양 끝이 코너 — 자를 쪽이 없다
    const fromEnd = tallFrom ? tallFrom === 'end' : cS ? false : cE ? true : cfg.from === 'end';
    // 길이는 장 놓을 전체 구간(트인 쪽 두께 포함, cabSpan) 기준 — 시작이 -150 인 벽도 그 끝에서 잰다
    const [lo, hi] = span ? span(w) : [0, r.L], full = hi - lo, len = Math.min(full, cfg.len);
    if (!fromEnd) { const e = Math.max(r.a + 600, lo + len); if (e < r.b) { r.b = e; r.wb = Math.min(r.wb, e); } }
    else { const s0 = Math.min(r.b - 600, hi - len); if (s0 > r.a) { r.a = s0; r.wa = Math.max(r.wa, s0); } }
    if (r.b - r.a < full - 1) notes.push(`${viewName(w)} 장은 벽 ${full}mm 중 ${Math.round(fromEnd ? hi - r.a : r.b - lo)}mm 까지만 — 입력한 장 배치 길이`);
  }
  return walls.map((w) => runs.get(w)!);
}

/** 벽 구간에서 막힌 곳 — 문·통로는 위아래 전부, 창은 상부장·키큰장만(창대가 낮으면 하부장도).
 *  추가 영역(padL · padR)은 개구부 종류와 상관없이 위아래 전부 — 그 공간엔 장을 두지 않는다(사용자 지시 2026-11-06).
 *  돌출(bump)은 그 구간 위아래 전부(몰딩 여유 없이 딱 그 폭), 구석에 붙은 돌출은 이웃 벽도 그 깊이만큼 막는다(room 을 주면) */
function blocks(op: Opening[], wall: WallId, room?: Room) {
  const base: [number, number][] = [], upper: [number, number][] = [];
  if (room) for (const o of op) {
    if (o.kind !== 'bump' || o.wall === wall || !isKitchenWall(o.wall)) continue;
    const u = o.into ?? 0, Lo = wallLength(room, o.wall), Lw = wallLength(room, wall);
    if (nextWall(o.wall) === wall && o.t + o.w >= Lo - 1) { base.push([0, u]); upper.push([0, u]); }
    if (prevWall(o.wall) === wall && o.t <= 1) { base.push([Lw - u, Lw]); upper.push([Lw - u, Lw]); }
  }
  for (const o of op) {
    if (o.wall !== wall) continue;
    if (o.kind === 'bump') { base.push([o.t, o.t + o.w]); upper.push([o.t, o.t + o.w]); continue; }
    const span: [number, number] = [o.t - 50, o.t + o.w + 50];
    upper.push(span);
    if (o.kind !== 'window' || o.sill < 930) base.push(span);
    if (o.padL) { const s: [number, number] = [o.t - 50 - o.padL, o.t]; base.push(s); upper.push(s); }
    if (o.padR) { const s: [number, number] = [o.t + o.w, o.t + o.w + 50 + o.padR]; base.push(s); upper.push(s); }
  }
  return { base, upper };
}
/** 장 편집(빈 공간에 장 추가)에서도 같은 막힘 구간을 쓴다 */
export const wallBlocks = blocks;
function subtract(a: number, b: number, cut: [number, number][], min = 300): [number, number][] {
  let segs: [number, number][] = [[a, b]];
  for (const [c0, c1] of cut) {
    const next: [number, number][] = [];
    for (const [s0, s1] of segs) {
      if (c1 <= s0 || c0 >= s1) { next.push([s0, s1]); continue; }
      if (c0 > s0) next.push([s0, c0]);
      if (c1 < s1) next.push([c1, s1]);
    }
    segs = next;
  }
  return segs.filter(([s0, s1]) => s1 - s0 >= min);
}

/* ───────── 폭 채우기 (원본 폭 조합 + 휠라) ───────── */
function fillWidths(g: number, opts: number[], fill: number[]): number[] {
  if (g < 10) return [];
  const U = 10, n = Math.floor(g / U);
  // best[i] = 최소 조각 수로 i*10 을 만든 조합
  const best: (number[] | null)[] = new Array(n + 1).fill(null);
  best[0] = [];
  const all = [...new Set([...opts, ...fill])].sort((x, y) => y - x);
  for (let i = 1; i <= n; i++) {
    for (const w of all) {
      const k = w / U;
      if (k > i || !Number.isInteger(k)) continue;
      const p = best[i - k];
      if (!p) continue;
      const cost = p.length + 1 + (fill.includes(w) ? 3 : 0) + p.filter((x) => fill.includes(x)).length * 3;
      const cur = best[i];
      const cc = cur ? cur.length + cur.filter((x) => fill.includes(x)).length * 3 : Infinity;
      if (cost < cc) best[i] = [...p, w];
    }
  }
  for (let i = n; i >= 0; i--) if (best[i]) return best[i]!.slice().sort((x, y) => (fill.includes(x) ? 1 : 0) - (fill.includes(y) ? 1 : 0) || y - x);
  return [];
}

/** 틈 채우기 — 원본 규격 폭 조합 + 남는 폭은 가장 큰 조각을 비규격으로 늘려 흡수(maxOf 까지), 그래도 남으면 휠라 1개.
 *  fillMax 이하의 틈은 휠라 하나(원본 휠라는 비규격 50~150). 예전에는 남는 폭을 휠라로만 채워 휠라가 줄줄이 들어갔다 */
function fillGap(g: number, opts: number[], maxOf: (w: number) => number, fillMax = 150): number[] {
  if (g < 10) return [];
  if (g <= fillMax) return [g];
  const base = fillWidths(g, opts, []);
  const r = g - base.reduce((a, b) => a + b, 0);
  if (!r) return base;
  const order = base.map((w, i) => ({ w, i })).sort((a, b) => b.w - a.w);
  for (const { w, i } of order) if (w + r <= maxOf(w)) { base[i] = w + r; return base; }
  return [...base, r];
}

/* ───────── 스타일 ───────── */
const STYLE: Record<StyleKind, { label: string; uppers: 'full' | 'cafe'; talls: number; drawers: number; dish: boolean; oven: boolean }> = {
  basic: { label: '일반', uppers: 'full', talls: 1, drawers: 0.4, dish: true, oven: false },
  cafe: { label: '카페 스타일', uppers: 'cafe', talls: 0, drawers: 0.3, dish: true, oven: false },
  storage: { label: '수납 많이', uppers: 'full', talls: 3, drawers: 0.7, dish: true, oven: true },
};
export const STYLE_LABEL = Object.fromEntries(Object.entries(STYLE).map(([k, v]) => [k, v.label])) as Record<StyleKind, string>;

/* ───────── 한 안 만들기 ───────── */
interface Variant { walls: WallId[]; sinkRun: number; hobRun: number; fridgeEnd: 'start' | 'end'; fridgeRun: number; sinkAtWindow: boolean; flip: boolean; pantry?: boolean }

/** 쿡탑 조리장 폭 — 기본 900, 줄이 짧으면 차례로 줄인다. 600 은 1도어(쿡탑 기기 폭) */
const HOB_W = [900, 800, 700, 600];
/** 고른 쿡탑(가전 카탈로그) 폭이 들어갈 최소 조리장 폭 — 650 이하 600 · 800 이하 800 · 그 이상 900 */
const hobMinW = (d: Design) => { const w = applianceOf('hob', d.appliance?.hob)?.size?.[0] ?? 600; return w <= 650 ? 600 : w <= 800 ? 800 : 900; };
const hobKey = (w: number) => (w >= 700 ? 'cook2' : 'cook1');
/** 냉장고 종류별 크기 — 삼성 비스포크 상품 실측(폭 × 높이 × 깊이, mm). 기기는 kitchen3d bespokeFridge 가 직접 그린다(n = 대수). 자리 폭 = 기기 + 양옆 틈, 자리 높이 = 기기 + 위 틈 27(냉장고 윗장 밑선),
 *  줄 깊이 = 기기 깊이 + 뒤 틈(옆 줄을 그만큼 비운다). 빌트인(원본 T콤비 fridgeTall)은 원본 모델 크기를 그대로 쓴다 */
export const FRIDGE_SPEC = {
  twin: { label: '1도어 2대', n: 2, unitW: 595, h: 1853, d: 688, w: 1200 }, // 비스포크 1도어 SRB000269 · 270
  sbs: { label: '양문형', n: 1, unitW: 1044, h: 2083, d: 694, w: 1100 },             // 양문형 SRB000285
  // 4도어 — 가전 카탈로그 「삼성 비스포크 냉장고 4도어」 912×683×1853
  quad: { label: '4도어', n: 1, unitW: 912, h: 1853, d: 683, w: 960 },
} as const;
export type FridgeSpec = (typeof FRIDGE_SPEC)[keyof typeof FRIDGE_SPEC];
export const fridgeSpec = (d: Pick<Design, 'fridgeKind'>): FridgeSpec => (d.fridgeKind === 'sbs' ? FRIDGE_SPEC.sbs : d.fridgeKind === 'quad' ? FRIDGE_SPEC.quad : FRIDGE_SPEC.twin);
export const FRIDGE_GAP_TOP = 27, FRIDGE_GAP_BACK = 32;
/** 냉장고 윗장이 이보다 낮으면 넣지 않는다(양문형 · 낮은 천장 — 위는 서라운딩이 막는다) */
const FRIDGE_TOP_MIN = 150;
/** 상부장 윗선 — 상판 910 + 타일 620 + 상부장 720 (천장이 낮으면 천장 40 아래) */
export const upperTopOf = (r: Room) => Math.min(r.h - 40, 910 + 620 + 720);
/** 상부장 도어 아랫선(원본 도어가 몸통보다 14 내려옴) */
export const upperBottomOf = (r: Room) => upperTopOf(r) - 720 - 14;
/** 키큰장 윗선 — 걸레받이 112 + 원본 키큰장 2227 · 상부장 높이(도어 포함) */
export const TALL_TOP = 112 + 2227, UPPER_H = 720 + 14 + 14;

const ROT_N: Record<number, [number, number]> = { 0: [0, -1], 90: [1, 0], 180: [0, 1], 270: [-1, 0] };
export const rotOfN = (n: [number, number]): 0 | 90 | 180 | 270 => (Math.abs(n[0]) > Math.abs(n[1]) ? (n[0] > 0 ? 90 : 270) : (n[1] > 0 ? 180 : 0));
/** 아일랜드 프레임 — 가운데 · 회전 · 길이. 원점 = 뒤 왼쪽, 장 뒤 = 로컬 z 0, 앞 = 600 */
export function islandFrame(cx: number, cz: number, rot: number, len: number): Frame {
  const n = ROT_N[rot] ?? ROT_N[0];
  const dir: [number, number] = [n[1], -n[0]];
  return { o: [cx - dir[0] * len / 2 - n[0] * BASE_D / 2, cz - dir[1] * len / 2 - n[1] * BASE_D / 2], dir, n };
}
export interface IslandInfo {
  cx: number; cz: number; rot: 0 | 90 | 180 | 270; len: number; frame: Frame;
  /** 장 줄에 붙였을 때 — 붙인 벽 · 붙인 끝(0 = t 0 쪽) · 그 줄에 넣은 코너장 */
  attached?: WallId; attachedEnd?: 0 | 1; corner?: { wall: WallId; t0: number; w: number };
  /** 줄 끝에 붙였을 때 — 코너장이 아일랜드 쪽(붙인 끝 첫 장). 아일랜드가 벽까지 이어지고 벽 줄은 아일랜드 앞에서 시작한다.
   *  tb = 아일랜드 뒷면의 그 벽 위 자리 · plus = 아일랜드 앞면이 그 벽 t 가 커지는 쪽을 봄 */
  cornerIn?: { wall: WallId; tb: number; plus: boolean; w: number };
  /** T자로 붙었을 때 뒤쪽 — 양면 아일랜드는 반대 방향 코너장 */
  corner2?: { wall: WallId; t0: number; w: number };
  /** 형태 — 통판 마감 · 연계형 식탁 · 원형 식탁은 3D 에서 끝에 붙인다(식탁은 붙지 않은 끝) */
  style?: IslandStyle;
}

/** 아일랜드를 붙인 자리 — 그 줄에서 코너장(앞 · 뒤) · 뒤 휠라가 차지하는 구간 */
function islandSpan(I: IslandInfo | null | undefined, wall: WallId): [number, number] | null {
  if (!I?.corner || I.corner.wall !== wall) return null;
  const cs = [I.corner, I.corner2].filter((c): c is { wall: WallId; t0: number; w: number } => !!c);
  return [Math.min(...cs.map((c) => c.t0)), Math.max(...cs.map((c) => c.t0 + c.w + 100))];
}
function planOne(d: Design, cat: KitchenCatalog, series: Series, v: Variant, useFix = true, noAttach = false): Candidate | null {
  const room = d.room;
  const st = STYLE[d.style];
  const mods: Mods = (k) => cat.modules.find((m) => m.key === k && (m.series === series || m.series === '*'));
  const W = (k: string) => widthsOf(mods(k));
  const items: Item[] = [], counters: Counter[] = [], splashes: Splash[] = [];
  const reasons: string[] = [], warnings: string[] = [];
  const runs = makeRuns(room, v.walls, d.openings, reasons, useFix ? d.fridgeAt : undefined, d.openWall, d.fridgeKind === 'builtin' ? BASE_D + 20 : fridgeSpec(d).d + FRIDGE_GAP_BACK, !!v.pantry && !!mods('pantryCorner'), d.runLen, (w) => cabSpan(d, w), d.cornerFlip, d.tallOnly ?? []);
  const P = (f: Frame, t: number, u: number): [number, number] => [f.o[0] + f.dir[0] * t + f.n[0] * u, f.o[1] + f.dir[1] * t + f.n[1] * u];
  const dot = (a: [number, number], b: [number, number]) => a[0] * b[0] + a[1] * b[1];
  const near = (x: number, y: number) => Math.abs(x - y) < 1;
  // EP 높이 = 장 높이 — 키큰장 · 냉장고 옆은 키큰장 윗선, 상부장 옆은 상부장(도어 포함 748). 그 위 천장까지는 서라운딩이 덮는다
  // EP 높이 — 키큰장 · 냉장고 옆은 바닥부터 천장까지, 상부장 옆은 상부장 도어 아랫선부터 천장까지 (사용자: EP 는 천장까지 높이를 다 쓴다)
  const epH = String(room.h);
  const epWH = String(room.h - upperBottomOf(room));

  const baseOpts = [...new Set([...W('cook1'), ...W('drawer3'), ...W('cook2')])].filter((x) => x >= 400);
  // 비규격 흡수 한도 — 600 이하는 1도어 · 서랍(~600), 넘으면 조리장(~1200). 상부장은 1도어(~600) · 2도어(~900)
  const baseMax = (w: number) => (w > 600 ? 1200 : 600), wallMax = (w: number) => (w > 600 ? 900 : 600);
  const pickBase = (w: number, i: number): string => {
    // 300 미만은 장으로 만들지 않는다 — 휠라로 두면 뒤 휠라 정리에서 옆 장이 흡수한다 (예전엔 150~180 짜리 1도어 막대장)
    if (w < 300) return w === 75 ? 'bfill75' : 'bfill50';
    if (!baseOpts.includes(w)) return w > 600 ? 'cook2' : w >= 300 && st.drawers > 0.5 && i % 2 === 0 ? 'drawer3' : 'cook1';
    if (W('drawer3').includes(w) && (i % 3 === 0 ? st.drawers > 0.3 : st.drawers > 0.6)) return 'drawer3';
    if (W('drawer2').includes(w) && st.drawers > 0.5 && i % 2 === 1) return 'drawer2';
    if (W('cook2').includes(w)) return 'cook2';
    if (W('cook1').includes(w)) return 'cook1';
    return W('drawer3').includes(w) ? 'drawer3' : 'cook2';
  };
  /** EP — 원본 EP 모델. 키큰장 · 상부장용은 비규격 높이(장 높이) · 깊이는 옆 장 도어 앞면까지
   *  (원본 깊이 키큰장용 595 · 냉장고용 800 · 상부장용 345 — 냉장고용은 냉장고 윗장 앞보다 207 튀어나왔다) */
  const ep = (key: 'epB' | 'epT' | 'epTx' | 'epW', f: Frame, t: number, wall?: WallId): Item => ({
    key, level: key === 'epB' ? 'base' : key === 'epW' ? 'wall' : 'tall', frame: f, t, w: 20, wall, tag: 'ep',
    ov: key === 'epB' ? undefined : { STD_YN: 'true', NSTD_H: key === 'epW' ? epWH : epH, NSTD_D: String(key === 'epW' ? WALL_FRONT : TALL_FRONT) },
  });

  let sinkP: [number, number] | undefined, hobP: [number, number] | undefined, fridgeP: [number, number] | undefined;
  let storageMM = 0, counterMM = 0, hobUnderWindow = false, sinkUnderWindow = false;

  /* 아일랜드 자리 — 사용자가 옮긴 자리 또는 자동. 끝을 장 줄 앞에 붙이면 그 줄에 코너장을 넣어 ㄱ자로 잇는다 */
  const cfg = d.islandCfg;
  // 아일랜드 형태 — 고르지 않았으면 스타일 따라(수납 많이 = 양면)
  const islStyle: IslandStyle = d.islandCfg.style ?? (d.style === 'storage' ? 'double' : 'basic');
  const twoSided = islStyle === 'double';
  // 통로 기준 — 오른쪽 패널에서 고친다(clearOf, 기본 정면 장 ↔ 아일랜드 1,200 · 끝 900). 예전엔 1,100 · 900 고정
  const clear = clearOf(d);
  const aisle = clear.front;
  /** 아일랜드 끝과 옆 줄(ㄷ자 · ㄱ자 팔) 상판 사이 통로 */
  const islandPass = clear.end;
  /** 쿡탑을 아일랜드로 옮긴 배치 — 아일랜드는 기준(1,800) 이상 */
  const hobOnIsland = useFix && !!d.fix?.hob?.island;
  /** 싱크장을 아일랜드로 옮긴 배치(사용자 2026-11-10 「아일랜드 싱크 추가」) — 식기세척기는 따로 옮기지 않았으면 싱크 옆으로 같이 */
  const sinkOnIsland = useFix && !!d.fix?.sink?.island;
  const dishOnIsland = !!st.dish && (useFix && d.fix?.dish ? !!d.fix.dish.island : sinkOnIsland);
  const sinkW = W('sink').includes(1000) ? 1000 : W('sink')[0] ?? 1000;
  /** 아일랜드에 들어갈 고정 장 폭 합 — 싱크(+ 식세) · 쿡탑 · 둘 다면 사이 300 · 양끝 EP */
  const islFixLen = (sinkOnIsland ? sinkW : 0) + (dishOnIsland ? 600 : 0) + (hobOnIsland ? 900 : 0) + (sinkOnIsland && hobOnIsland ? 300 : 0) + 40;
  // 연계형 · 원형 식탁 — 붙지 않은 끝(기본 t = len 쪽)에 이만큼 더 나간다. 자리 잡을 때 그 길이까지 방 안 · 줄 안으로
  const tableExt = islStyle === 'table' ? ISLAND_TABLE.len : islStyle === 'round' ? ISLAND_TABLE.round - ISLAND_TABLE.overlap : 0;
  let island: IslandInfo | undefined;
  /** 아일랜드 가운데를 방 안으로 — 상판 · 의자 자리까지 */
  //   돌출(기둥 · 벽 덩어리)도 피한다 — 방 네모 안으로만 밀어 넣어 구석 돌출 속으로 아일랜드가 121 파고들었다
  //   (사용자 2026-11-23 「장이나 상품이 벽을 뚫고 배치되면안돼」). 겹치면 방 안에 남는 방향 중 가장 적게 밀리는 쪽으로 뺀다
  const bumps = bumpRects(d);
  const inRoom = (px: number, pz: number, rot: number, len: number): [number, number] => {
    const u0 = twoSided ? -COUNTER_D : -(20 + cfg.over) - (cfg.over >= 220 ? 360 : 0);
    const box = (x: number, z: number) => {
      const f0 = islandFrame(x, z, rot, len);
      const cs = [[0, u0], [len + tableExt, u0], [len + tableExt, COUNTER_D], [0, COUNTER_D]].map(([t, u]) => P(f0, t, u));
      const xs = cs.map((c) => c[0]), zs = cs.map((c) => c[1]);
      return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
    };
    const fit = (lo: number, hi: number, max: number) => (hi - lo > max ? (max - lo - hi) / 2 : lo < 0 ? -lo : hi > max ? max - hi : 0);
    let b = box(px, pz);
    px += fit(b.x0, b.x1, room.w); pz += fit(b.z0, b.z1, room.d);
    for (let it = 0; it < 4; it++) {
      b = box(px, pz);
      const r = bumps.find((q) => b.x0 < q.x1 - 1 && b.x1 > q.x0 + 1 && b.z0 < q.z1 - 1 && b.z1 > q.z0 + 1);
      if (!r) break;
      const moves = ([[r.x1 - b.x0, 0], [r.x0 - b.x1, 0], [0, r.z1 - b.z0], [0, r.z0 - b.z1]] as [number, number][])
        .filter(([dx, dz]) => b.x0 + dx >= -1 && b.x1 + dx <= room.w + 1 && b.z0 + dz >= -1 && b.z1 + dz <= room.d + 1)
        .sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1]));
      if (!moves.length) break;
      px += moves[0][0]; pz += moves[0][1];
    }
    return [px, pz];
  };
  if (d.island) {
    const len = Math.max(hobOnIsland ? clear.hobIsland : 1200, Math.min(3600, Math.max(islFixLen, cfg.len)));
    /** 1,200 하한 없이 — 줄 끝에 붙어 코너장이 아일랜드 쪽이면 이 길이 + 600(코너장 자리). 따로 선 아일랜드 하한(1,200)은 거기엔 맞지 않는다 */
    const lenRaw = Math.max(hobOnIsland ? clear.hobIsland : 0, Math.min(3600, Math.max(islFixLen, cfg.len)));
    /** 싱크 · 쿡탑이 들어가 사용자가 정한 길이보다 늘어난 만큼 — 가운데 기준 양쪽으로 반씩 */
    const grow = Math.max(0, len - Math.max(1200, cfg.len));
    if (cfg.pos) {
      // 방 밖으로 끌려 나가지 않게 — 상판 · 의자 자리까지 방 안으로 밀어 넣는다(예전엔 거실 · 벽 너머로 나가 아일랜드가 사라져 보였다)
      const [px, pz] = inRoom(cfg.pos.x, cfg.pos.z, cfg.pos.rot, len);
      let info: IslandInfo = { cx: px, cz: pz, rot: cfg.pos.rot, len, frame: islandFrame(px, pz, cfg.pos.rot, len) };
      // ㄷ자(세 벽에 장 — 냉장고 · 키큰장 줄 포함)엔 아일랜드를 붙이지 않는다 — 붙이면 코너 옆에 코너장이 또 붙는 G자가 되는데 그런 유형은 없다
      //   (사용자 2026-12-08 「부엌장 설치할때는 ㄷ자로 설계 해놓고 코너쪽에 또 장을 붙여놨지?」 「그런 유형은 없어」). ㅡ자 · ㄱ자 · 11자에 붙여 ㄱ자 · ㄷ자가 되는 건 그대로
      const uShape = new Set(runs.map((r) => r.wall)).size >= 3;
      for (const run of runs) {
        const f0 = info.frame;
        if (Math.abs(dot(f0.dir, run.frame.n)) < 0.99) continue;
        for (const end of [0, 1] as const) {
          // 붙는지는 사용자가 끌던 길이(grow 빼고)의 끝으로 본다 — 싱크 · 쿡탑이 들어가 길어진 만큼은 붙은 끝 반대쪽으로 늘어난다
          const E = P(f0, end ? len - grow / 2 : grow / 2, BASE_D / 2);
          const rel: [number, number] = [E[0] - run.frame.o[0], E[1] - run.frame.o[1]];
          const u = dot(rel, run.frame.n), t = dot(rel, run.frame.dir);
          const away = (end === 0 ? 1 : -1) * dot(f0.dir, run.frame.n) > 0;
          // 붙임 — 끝이 장 앞면(u 600)에서 150 안쪽까지 다가왔을 때만. 예전엔 600 넘게 떨어져도 붙어 방 가운데에 놓을 수 없었다
          // 줄 끝(구석 · 옆 줄 장 자리)으로 700 까지 넘어 들어왔으면 붙일 수 있는 끝(300 안쪽)으로 당겨서 붙인다
          const tIn = Math.max(run.a + 300, Math.min(run.b - 300, t));
          // 장 속으로 들어온 끝(장과 겹침)도 붙임 — 예전엔 장 앞면에서 150 넘게 들어오면 안 붙고 장과 겹친 채 남았다
          //   (사용자 2026-11-16 「아일랜드를 일반 밑장과 붙여서 연결할때는 코너장으로 바뀌고 붙어야해」)
          if (!away || u < 0 || u > BASE_D + 150 || Math.abs(tIn - t) > 700 || run.b - run.a < 600) continue;
          if (noAttach || uShape) {
            // 붙이지 않고 따로 둘 때 — 끝이 장 앞면에 걸치지 않게 붙임 범위 바로 밖(장 앞 160)으로 뺀다. 예전엔 그 자리에 그대로 둬 장과 150 까지 겹쳤다
            let out = BASE_D + 160 - u + grow / 2;
            if (uShape && !noAttach) {
              // ㄷ자 — 160 틈은 붙지도 지나가지도 못한다. 마주 보는 팔(장 줄) 앞까지 사이에서 끝마다 통로(아일랜드 끝 통로 기준까지, 모자라면 양쪽 똑같이)
              const depOf = (w: WallId) => ((d.tallOnly ?? []).includes(w) ? (d.fridgeKind === 'builtin' ? BASE_D + 20 : fridgeSpec(d).d + FRIDGE_GAP_BACK) : BASE_D);
              const across = run.wall % 2 === 0 ? room.d : room.w;
              const opp = runs.find((r) => r !== run && dot(r.frame.n, run.frame.n) < -0.99);
              const far = across - (opp ? depOf(opp.wall) : 0), near0 = depOf(run.wall);
              const us = [0, len].map((tt) => { const q = P(f0, tt, BASE_D / 2); return dot([q[0] - run.frame.o[0], q[1] - run.frame.o[1]], run.frame.n); });
              const gap = Math.max(160, Math.min(clear.end, (far - near0 - len) / 2));
              out = near0 + gap - Math.min(...us);
              reasons.push(`ㄷ자 배치라 아일랜드를 장 줄에 붙이지 않고 따로 둠(끝 통로 ${Math.round(gap)}mm) — ㄷ자에 코너장을 더 붙인 유형은 없음`);
            }
            const [qx, qz] = inRoom(info.cx + run.frame.n[0] * out, info.cz + run.frame.n[1] * out, info.rot, len);
            info = { cx: qx, cz: qz, rot: info.rot, len, frame: islandFrame(qx, qz, info.rot, len) };
            break;
          }
          // 끝을 장 앞면(600)에 딱 붙인다
          const sh = BASE_D - u + grow / 2;
          let cx = info.cx + run.frame.n[0] * sh + run.frame.dir[0] * (tIn - t), cz = info.cz + run.frame.n[1] * sh + run.frame.dir[1] * (tIn - t);
          // 상판에 맞춰 스냅 — 아일랜드 상판 옆면이 그 줄 상판 끝(벽 · 창 · 문 자리)에서 150 안쪽이면 끝에 딱 맞춘다
          {
            const fa = islandFrame(cx, cz, info.rot, len), u0 = twoSided ? -COUNTER_D : -(20 + cfg.over);
            const tt = [u0, COUNTER_D].map((uu) => { const q = P(fa, end ? len : 0, uu); return dot([q[0] - run.frame.o[0], q[1] - run.frame.o[1]], run.frame.dir); });
            const lo = Math.min(...tt), hi = Math.max(...tt);
            let dt = 0;
            for (const [s0, s1] of subtract(run.a, run.b, blocks(d.openings, run.wall, d.room).base)) {
              if (Math.abs(lo - s0) < 150) dt = s0 - lo;
              else if (Math.abs(hi - s1) < 150) dt = s1 - hi;
            }
            cx += run.frame.dir[0] * dt; cz += run.frame.dir[1] * dt;
          }
          const f = islandFrame(cx, cz, info.rot, len);
          const back = P(f, end ? len : 0, 0);
          const tb = dot([back[0] - run.frame.o[0], back[1] - run.frame.o[1]], run.frame.dir);
          const cw = W('cornerL').includes(CORNER_W) ? CORNER_W : W('cornerL')[0] ?? CORNER_W;
          const frontToPlusT = dot(f.n, run.frame.dir) > 0;
          // 줄 끝에 붙였으면(아일랜드 뒤로 그 줄에 장 하나(300)도 안 남음) 코너장은 아일랜드 쪽에 — 아일랜드가 벽까지 이어지고
          //   벽 줄은 아일랜드 앞(깊이 600 + 꺾임판 50)에서 시작한다. 벽 줄이 코너장(1,100) 대신 650 만 줄어 좁은 주방에서도 싱크 · 쿡탑이 벽에 남는다
          //   (사용자 2026-11-16 「아일랜드는 코너장이 배치안돼?」). 줄 가운데(T자) · 양면 아일랜드 · 벽 코너 끝 · 키큰장 줄은 지금처럼 벽 줄에 코너장
          {
            const tc = tb + (frontToPlusT ? BASE_D / 2 : -BASE_D / 2);
            const seg = subtract(run.a, run.b, blocks(d.openings, run.wall, d.room).base).find(([s0, s1]) => tc >= s0 - 1 && tc <= s1 + 1);
            const freeEnd = !!seg && (frontToPlusT ? !(near(seg[0], run.a) && (run.cornerStart || run.pantryStart)) : !(near(seg[1], run.b) && (run.cornerEnd || run.pantryEnd)));
            const behind = seg ? (frontToPlusT ? tb - seg[0] : seg[1] - tb) : Infinity;
            if (seg && freeEnd && !twoSided && !(d.tallOnly ?? []).includes(run.wall) && behind < 300) {
              const back0 = 20 + cfg.over;   // 뒤 상판선 — 줄 끝에 딱 맞춘다
              const dt2 = frontToPlusT ? seg[0] + back0 - tb : seg[1] - back0 - tb;
              // 코너장(틀 1,100) + 끝 EP + 장 하나(300) 이상
              const len2 = Math.max(cw + 100 + 20 + 300, lenRaw + BASE_D);
              // 붙은 끝을 장 앞면(600)에서 벽(0)으로 — 가운데는 그 줄 법선 방향으로 (len2 − len)/2 − 600 만큼
              const sh2 = (len2 - len) / 2 - BASE_D;
              const cx2 = cx + run.frame.dir[0] * dt2 + run.frame.n[0] * sh2, cz2 = cz + run.frame.dir[1] * dt2 + run.frame.n[1] * sh2;
              info = { cx: cx2, cz: cz2, rot: info.rot, len: len2, frame: islandFrame(cx2, cz2, info.rot, len2), attached: run.wall, attachedEnd: end, cornerIn: { wall: run.wall, tb: tb + dt2, plus: frontToPlusT, w: cw } };
              break;
            }
          }
          // 앞(장 쪽) = 코너장(옆 줄 자리 = 아일랜드). T자로 줄 가운데 붙으면 뒤쪽도 — 양면은 반대 방향 코너장, FIX 면은 휠라 50(문이 FIX 판에 걸리지 않게)
          info = {
            cx, cz, rot: info.rot, len, frame: f, attached: run.wall, attachedEnd: end, corner: { wall: run.wall, t0: frontToPlusT ? tb : tb - cw - 100, w: cw },
            // 양면 아일랜드가 줄 가운데(T자)에 붙으면 뒤쪽도 코너장 — 뒤쪽으로 벽 장이 이어질 때만(줄 끝이면 ㄱ자라 뒤쪽엔 장이 없다)
            ...(twoSided && !(d as { _noCorner2?: boolean })._noCorner2 && (frontToPlusT ? tb - run.a : run.b - tb) >= cw + 100 ? { corner2: { wall: run.wall, t0: frontToPlusT ? tb - cw - 100 : tb, w: cw } } : {}),
          };
          break;
        }
        if (info.attached != null) break;
      }
      island = info;
    } else {
      const main = runs.reduce((p, r) => ((r.b - r.a) > (p.b - p.a) ? r : p), runs[0]);
      const across = main.wall % 2 === 0 ? room.d : room.w;
      const opposite = runs.find((r) => r.wall === ((main.wall + 2) % 4));
      // 아일랜드 상판 깊이 — 앞(장 쪽) 상판은 장보다 20 나온다(COUNTER_D). 예전엔 장 깊이로 잡아 통로가 20 · 양면은 40 좁게 나왔다
      const idep = twoSided ? COUNTER_D * 2 : COUNTER_D + 20 + cfg.over;
      /** 아일랜드 가운데(장 깊이 반) 자리 — 긴 줄 상판 앞에서 통로(aisle) 를 둔 뒤 아일랜드 앞 상판 끝까지(COUNTER_D − BASE_D/2) */
      const islU = COUNTER_D + aisle + COUNTER_D - BASE_D / 2;
      // 뒤쪽 — 마주 보는 줄이 있으면 그 장 앞까지 작업 통로, 없으면 벽까지 지나다니는 통로(예전엔 1,000 · 900 고정)
      const need = COUNTER_D + aisle + idep + (opposite ? COUNTER_D + aisle : islandPass);
      const n: [number, number] = [-main.frame.n[0], -main.frame.n[1]];
      const rot = rotOfN(n);
      // 아일랜드 띠(긴 줄 앞 aisle 너머 · 아일랜드 깊이)를 가로지르는 옆 줄 = ㄷ자 · ㄱ자의 팔. 아일랜드는 팔 사이에만, 팔 상판 앞에서 끝마다 통로 islandPass.
      //   예전엔 긴 줄 길이 − 600 으로만 잡아 ㄷ자(방 가로 3,600)에서 2,400 아일랜드 양 끝이 팔에 닿고 정면 장 앞 바닥이 갇혔다(사용자 2026-11-06 3번).
      //   팔 깊이는 상판(620) — 냉장고(약 720)가 그 띠에 서면 통로가 100 쯤 좁다
      const tOf = (p: [number, number]) => dot([p[0] - main.frame.o[0], p[1] - main.frame.o[1]], main.frame.dir);
      const uOf = (p: [number, number]) => dot([p[0] - main.frame.o[0], p[1] - main.frame.o[1]], main.frame.n);
      const band = [COUNTER_D + aisle, COUNTER_D + aisle + idep], mid = (main.a + main.b) / 2;
      let lo = main.a, hi = main.b, armLo: (typeof runs)[number] | null = null, armHi: (typeof runs)[number] | null = null;
      for (const r of runs) {
        if (r === main || Math.abs(dot(r.frame.dir, main.frame.n)) < 0.99) continue;
        const cs = [[r.a, 0], [r.b, 0], [r.a, COUNTER_D], [r.b, COUNTER_D]].map(([t, u]) => P(r.frame, t, u));
        if (Math.max(...cs.map(uOf)) <= band[0] || Math.min(...cs.map(uOf)) >= band[1]) continue;
        const t0 = Math.min(...cs.map(tOf)), t1 = Math.max(...cs.map(tOf));
        if (t1 <= mid) { if (t1 > lo) { lo = t1; armLo = r; } } else if (t0 >= mid && t0 < hi) { hi = t0; armHi = r; }
      }
      // 팔이 없는 끝은 예전처럼 줄 끝에서 300
      const padLo = armLo ? islandPass : 300, padHi = armHi ? islandPass : 300;
      const fitLen = Math.min(len, Math.floor((hi - lo - padLo - padHi - tableExt) / 100) * 100);
      if (across >= need && fitLen >= 1200) {
        const c = P(main.frame, (lo + padLo + hi - padHi) / 2, islU);
        // 식탁까지 한 덩어리로 가운데 — 아일랜드 가운데를 식탁 반대쪽으로 반만큼
        const fd = islandFrame(c[0], c[1], rot, fitLen).dir;
        c[0] -= fd[0] * tableExt / 2; c[1] -= fd[1] * tableExt / 2;
        [c[0], c[1]] = inRoom(c[0], c[1], rot, fitLen);
        island ={ cx: c[0], cz: c[1], rot, len: fitLen, frame: islandFrame(c[0], c[1], rot, fitLen) };
        if (fitLen < len && (armLo || armHi)) reasons.push(`아일랜드 길이 ${fitLen}mm(설정 ${len}) — 옆 장과 끝마다 통로 ${islandPass}mm`);
      } else {
        // 기본 자리에만 놓는다(사용자 2026-11-12 「사용자가 아일랜드 추가 후 사이즈 변경 또는 이동해서 다른 장하고 연결할지 테이블로 교체할지 정함 —
        //   우린 추가하면 기본위치에 배치만한다」). 좁아도 장에 붙이지(반도형) 않고 빼지도 않는다 — 긴 줄 앞 기본 자리에 놓고 알림만.
        //   (2026-11-09 결정 A 의 자동 반도형 · 뺌은 없앴다. 예전엔 말없이 빠져 아일랜드가 사라진 것처럼 보이기도 했다)
        const deep = across >= need, far = opposite ? across - COUNTER_D : across;
        const L2 = Math.max(1200, fitLen);
        // 방 깊이가 되면 긴 줄 앞 작업 통로 자리 · 팔 사이 가운데, 안 되면 빈 바닥 가운데
        const c0 = deep ? P(main.frame, (lo + padLo + hi - padHi) / 2, islU) : P(main.frame, (main.a + main.b) / 2, (COUNTER_D + far) / 2);
        const fd = islandFrame(c0[0], c0[1], rot, L2).dir;
        const c = inRoom(c0[0] - fd[0] * tableExt / 2, c0[1] - fd[1] * tableExt / 2, rot, L2);
        island = { cx: c[0], cz: c[1], rot, len: L2, frame: islandFrame(c[0], c[1], rot, L2) };
        const todo = '길이를 줄이거나, 끌어서 옆 장에 붙이거나, 식탁으로 바꿔 보세요';
        warnings.push(deep
          ? `아일랜드 둘레 통로가 좁습니다 (${armLo && armHi ? '양쪽 장 사이' : '옆 장과 벽 사이'} ${Math.round(hi - lo)}mm · 끝 통로 권장 ${islandPass}mm) — ${todo}`
          : `아일랜드 둘레 통로가 좁습니다 (권장 깊이 ${need}mm · 지금 ${across}mm) — ${todo}`);
      }
    }
  }

  // 냉장고장 · 키큰장 묶음 — 바깥 끝부터: [EP] 냉장고 [EP] 키큰장… [EP]
  const tallKeys: string[] = [];
  // 도면에서 읽은 키큰장 상자 길이(tallLen)가 있으면 그 길이를 채우는 만큼 — 냉장고(+ 양옆 EP) 뒤에 키큰장을 길이 안에서 가장 많이 채우는 조합으로
  //   (사용자 2026-11-19 「전면장에 키큰장」 · 「키큰장 이미지 인식에는 냉장고장과 냉장고 포함이야」)
  if (useFix && d.fridgeAt && d.tallLen) {
    const w2 = W('tall2')[0] ?? 900, left = d.tallLen - (fridgeSpec(d).w + 40) - 40;
    let best = [0, 0], bestSum = 0;
    for (let n2 = 0; n2 <= 4; n2++) for (let n1 = 0; n1 <= 4; n1++) { const sum = n2 * w2 + n1 * 600; if (sum <= left + 60 && sum > bestSum) { best = [n2, n1]; bestSum = sum; } }
    for (let i = 0; i < best[0]; i++) tallKeys.push('tall2');
    for (let i = 0; i < best[1]; i++) tallKeys.push('tall');
  } else for (let i = 0; i < st.talls - 1; i++) tallKeys.push(i % 2 === 0 ? 'tall2' : 'tall');
  // 카페 스타일 — 냉장고 옆에 폴딩 카페장(접어 여는 문 안에 커피머신 · 가전). 원본이 없는 계열이면 없이
  if (d.style === 'cafe' && mods('cafeTall')) tallKeys.push('cafeTall');
  /** 카페장이 아직 안 놓였으면 — 냉장고 묶음에 못 붙이면 어느 줄이든 빈 끝에 따로 */
  let cafeLeft = tallKeys.includes('cafeTall');
  let glassDone = false;

  const tallSet = new Set(d.tallOnly ?? []);
  /** 키큰장 줄 — 막히지 않은 구간마다 [EP] (냉장고 EP) 키큰장… [EP]. 냉장고는 이 줄이 냉장고 줄이면 고른 끝 쪽 구간에 */
  const tallRow = (run: Run, ri: number) => {
    const bl = blocks(d.openings, run.wall, d.room);
    const segs = subtract(run.a, run.b, [...bl.base, ...bl.upper]).filter(([s0, s1]) => s1 - s0 >= 320);
    const wallAtStart = prevWall(run.wall) !== d.openWall || d.wing.b >= BASE_D, wallAtEnd = nextWall(run.wall) !== d.openWall || d.wing.a >= BASE_D;
    const tallOpts = [...new Set([...W('tall'), ...W('tall2')])].filter((x) => x >= 300);
    const builtin = d.fridgeKind === 'builtin' && !!mods('fridgeTall');
    const fridgeSeq: { key: string; w: number }[] = builtin ? [{ key: 'fridgeTall', w: W('fridgeTall')[0] ?? 600 }] : [{ key: 'fridge', w: fridgeSpec(d).w }, { key: 'epTx', w: 20 }];
    const fridgeW = fridgeSeq.reduce((x, y) => x + y.w, 0) + 40;
    let fridgeSeg = -1;
    if (ri === v.fridgeRun && !d.noFridge) {
      const order = v.fridgeEnd === 'end' ? segs.map((_, i) => segs.length - 1 - i) : segs.map((_, i) => i);
      fridgeSeg = order.find((i) => segs[i][1] - segs[i][0] >= fridgeW) ?? -1;
      if (fridgeSeg < 0) warnings.push(`${wallName(d.openWall, run.wall)} 키큰장 줄에 냉장고 자리(${fridgeW}mm)가 없습니다`);
    }
    let talls = 0;
    segs.forEach(([s0, s1], si) => {
      const atS = near(s0, run.a) && run.a <= 1 && wallAtStart, atE = near(s1, run.b) && run.b >= run.L - 1 && wallAtEnd;
      // 벽에 닿는 끝에도 EP — 키큰장 · 냉장고는 여닫이 문이라 벽에 딱 붙으면 다 열리지 않는다(사용자 2026-11-19). 예전엔 벽 끝(atS · atE)이면 EP 없음
      void atS; void atE;
      const head: { key: string; w: number }[] = [{ key: 'epT', w: 20 }], tail: { key: string; w: number }[] = [{ key: 'epT', w: 20 }];
      const fr = si === fridgeSeg ? (v.fridgeEnd === 'end' ? fridgeSeq.slice().reverse() : fridgeSeq) : [];
      const fixedW = [...head, ...tail, ...fr].reduce((x, y) => x + y.w, 0);
      const ws = fillWidths(s1 - s0 - fixedW, tallOpts, []).map((w) => ({ key: W('tall2').includes(w) ? 'tall2' : 'tall', w }));
      const seq = v.fridgeEnd === 'end' && fr.length ? [...head, ...ws, ...fr, ...tail] : [...head, ...fr, ...ws, ...tail];
      if (!fr.length && !ws.length) return;
      let cur = s0;
      for (const s of seq) {
        if (s.key === 'fridge') {
          items.push({ key: 'fridge', level: 'tall', frame: run.frame, t: cur, w: s.w, wall: run.wall, tag: 'fridge' });
          const fs = fridgeSpec(d), topH = Math.min(room.h, TALL_TOP) - fs.h - FRIDGE_GAP_TOP;
          if (topH >= FRIDGE_TOP_MIN) items.push({ key: 'fridgeTop', level: 'wall', frame: run.frame, t: cur, w: s.w, wall: run.wall, ov: { STD_YN: 'true', NSTD_W: String(s.w), NSTD_H: String(topH) } });
          fridgeP = P(run.frame, cur + s.w / 2, BASE_D / 2);
        } else if (s.key === 'fridgeTall') {
          items.push({ key: 'fridgeTall', level: 'tall', frame: run.frame, t: cur, w: s.w, wall: run.wall, tag: 'fridge' });
          fridgeP = P(run.frame, cur + s.w / 2, BASE_D / 2);
        } else if (s.key.startsWith('ep')) items.push(ep(s.key as 'epT' | 'epTx', run.frame, cur, run.wall));
        else { items.push({ key: s.key, level: 'tall', frame: run.frame, t: cur, w: s.w, wall: run.wall }); storageMM += s.w * 3.5; talls++; }
        cur += s.w;
      }
    });
    reasons.push(`${wallName(d.openWall, run.wall)}은 냉장고 · 키큰장 줄${fridgeSeg >= 0 ? ' — 냉장고' : ''}${talls ? ` · 키큰장 ${talls}개` : ''}`);
  };

  runs.forEach((run, ri) => {
    if (tallSet.has(run.wall)) { tallRow(run, ri); return; }
    const bl = blocks(d.openings, run.wall, d.room);
    let a = run.a, b = run.b;
    // EP 가 필요 없는 맞닿는 점 — 벽 · 벽 코너 · 키큰장 묶음 · 코너장 · 후드
    const joinB: number[] = [], joinU: number[] = [];
    // 줄 끝에 붙인 아일랜드(코너장이 아일랜드 쪽) — 이 줄 하부장은 아일랜드 앞면 + 꺾임판(50)에서 시작한다(벽 코너의 비운 쪽과 같은 규칙)
    const cin = island?.cornerIn?.wall === run.wall ? island.cornerIn : null;
    if (cin) {
      if (cin.plus) a = Math.max(a, cin.tb + CORNER_D); else b = Math.min(b, cin.tb - CORNER_D);
      joinB.push(cin.plus ? a : b);
    }
    // 줄 시작은 앞 벽(prevWall), 끝은 다음 벽(nextWall)에 닿는다 — 그 벽이 트인 쪽이면 벽이 아니라 EP
    // 트인 벽의 시작 쪽 날개벽(a)은 그 앞 줄(prevWall(open))의 끝에, 끝 쪽 날개벽(b)은 다음 줄의 시작에 닿는다
    const wallAtStart = prevWall(run.wall) !== d.openWall || d.wing.b >= BASE_D, wallAtEnd = nextWall(run.wall) !== d.openWall || d.wing.a >= BASE_D;
    // 상부장은 벽에 붙지 않으면 EP — 옆 줄 냉장고가 코너에 선 자리(냉장고 깊이만큼 비움)는 상부장 끝이 허공이라 EP. 팬트리는 그 EP(키큰장)가 받는다
    const openStart = run.cornerStart === 'skip' && !!run.fridgeCornerStart && !run.pantryStart, openEnd = run.cornerEnd === 'skip' && !!run.fridgeCornerEnd && !run.pantryEnd;
    // 맞닿는 벽의 모서리 옆에 창 · 문 · 트인 곳이 있으면 장 옆면이 드러난다 — 벽 코너라도 EP. 사용자 2026-12-03 「오픈되서 보이는 곳은 EP 마감처리 해야해」
    //   (나인원한남 — 1번 벽 끝이 2번 벽 큰 창(모서리 10mm 부터) 옆이라 50 채움만 두고 하부장 · 상부장 옆면이 창 너머로 드러났다).
    //   하부장은 바닥까지 트인 곳(문 · 통로 · 창대가 상판 아래인 창), 상부장은 위 끝이 상부장 밑(1450)보다 높은 개구부. 모서리에서 장 깊이 안이면
    //   corner = 그 벽의 어느 끝이 이 줄과 만나는 모서리인가(시작 쪽 줄은 앞 벽의 끝, 끝 쪽 줄은 다음 벽의 시작)
    const sideOpen = (w: WallId, corner: 'start' | 'end', depth: number, upper: boolean) => d.openings.some((o) => {
      if (o.wall !== w || !(o.kind === 'door' || o.kind === 'window' || o.kind === 'open')) return false;
      const gap = corner === 'start' ? o.t : wallLength(d.room, w) - (o.t + o.w);
      return gap <= depth && (upper ? o.sill + o.h > 1450 : o.sill < 850);
    });
    const plainStart = run.a <= 1 && wallAtStart && !run.cornerStart, plainEnd = run.b >= run.L - 1 && wallAtEnd && !run.cornerEnd;
    const sideB0 = plainStart && sideOpen(prevWall(run.wall), 'end', BASE_D, false), sideU0 = plainStart && sideOpen(prevWall(run.wall), 'end', WALL_D, true);
    const sideB1 = plainEnd && sideOpen(nextWall(run.wall), 'start', BASE_D, false), sideU1 = plainEnd && sideOpen(nextWall(run.wall), 'start', WALL_D, true);
    if ((run.a <= 1 && wallAtStart) || run.cornerStart === 'skip') { if (!sideB0) joinB.push(run.a); if (!openStart && !sideU0) joinU.push(run.cornerStart === 'skip' ? run.wa : run.a); }
    if ((run.b >= run.L - 1 && wallAtEnd) || run.cornerEnd === 'skip') { if (!sideB1) joinB.push(run.b); if (!openEnd && !sideU1) joinU.push(run.cornerEnd === 'skip' ? run.wb : run.b); }
    /** 키큰장 묶음(냉장고 · 카페장) 구간 — 상부장 · 벽 마감을 끊는다 */
    const groupSpans: [number, number][] = [];

    if (ri === v.fridgeRun && !d.noFridge) {
      const startFree = (run.cornerStart !== 'cab' && run.cornerStart !== 'skip') || (!!run.fridgeAfterCornerStart && run.cornerStart === 'skip');
      const endFree = ((run.cornerEnd !== 'cab' && run.cornerEnd !== 'skip') || (!!run.fridgeAfterCornerEnd && run.cornerEnd === 'skip')) && !run.pantryEnd;
      const useStart = v.fridgeEnd === 'start' ? startFree || !endFree : !endFree && startFree;
      const outerWall = useStart ? run.a <= 1 && wallAtStart : run.b >= run.L - 1 && wallAtEnd;
      // 아일랜드를 붙일 자리(코너장 + 100)도 피한다 — 예전엔 냉장고 묶음이 먼저 차지해 아일랜드가 붙지 못하고 따로 놓였다
      const isp = islandSpan(island, run.wall), islCut: [number, number][] = isp ? [[isp[0] - 20, isp[1] + 20]] : [];
      if (cin) islCut.push(cin.plus ? [-1e6, a + BASE_D] : [b - BASE_D, 1e6]);   // 아일랜드 코너장 문 앞
      const blocked = (t0: number, t1: number) => [...bl.base, ...bl.upper, ...islCut].some(([c0, c1]) => c1 > t0 && c0 < t1);
      // 줄 끝이 트임 · 문 옆 여유(±50)에 걸려 있으면 묶음은 그 여유 밖에서 시작한다 — 예전엔 줄 시작(트임 끝 1,200)에 그대로 놓으려다 여유(~1,250)와 겹쳐
      //   「막힘」으로 냉장고장이 통째로 빠졌다(사용자 도면 2026-11-19 — 정면 벽 왼쪽이 복도로 트인 주방, 「냉장고장은 빼고 배치했습니다」)
      let grpA = a, grpB = b;
      for (let more = true; more;) {
        more = false;
        for (const [c0, c1] of [...bl.base, ...bl.upper]) {
          if (c0 <= grpA && c1 > grpA && c1 - grpA <= 130) { grpA = c1; more = true; }
          if (c1 >= grpB && c0 < grpB && grpB - c0 <= 130) { grpB = c0; more = true; }
        }
      }
      // 빌트인 냉장고장(원본 T콤비 600)은 키큰장과 같은 몸통이라 사이 EP 없이 잇고, 위 냉장고 윗장도 없다
      const builtin = d.fridgeKind === 'builtin' && !!mods('fridgeTall');
      for (let nt = tallKeys.length; nt >= 0; nt--) {
        const seq: { key: string; w: number }[] = [];
        if (builtin) {
          // 벽에 붙는 끝에도 EP — 여닫이 문은 벽에 딱 붙으면 다 열리지 않는다(사용자 2026-11-19 「벽에 붙어서 스윙장처럼 도어문을 열수 없으면
          //   벽옆에 붙는 장에는 써라운딩 또는 EP를 추가한다」). 예전엔 벽 끝(outerWall)이면 EP 없이 냉장고 · 키큰장이 벽에 바로 닿았다
          seq.push({ key: 'epT', w: 20 });
          seq.push({ key: 'fridgeTall', w: W('fridgeTall')[0] ?? 600 });
        } else {
          seq.push({ key: 'epTx', w: 20 });
          seq.push({ key: 'fridge', w: fridgeSpec(d).w }, { key: 'epTx', w: 20 });
        }
        for (const k of (cafeLeft ? tallKeys : tallKeys.filter((x) => x !== 'cafeTall')).slice(0, nt)) seq.push({ key: k, w: k === 'tall' ? 600 : (W(k)[0] ?? 900) });
        if (nt || builtin) seq.push({ key: 'epT', w: 20 });
        const total = seq.reduce((x, y) => x + y.w, 0);
        const t0 = useStart ? grpA : grpB - total;
        // 묶음을 놓고 남길 길이 — 그 줄이 맡은 것만큼(싱크 1200 · 쿡탑 900). 예전엔 늘 1800 이라 짧은 옆 벽에는 냉장고장을 못 옮겼다
        // 식기세척기장(600)도 남긴다 — 길이가 모자라면 식세보다 냉장고장을 먼저 뺀다(냉장고는 따로 두는 경우가 많다, 사용자)
        const need = (ri === v.sinkRun ? (st.dish ? 1000 + 600 : 1200) : 0) + (ri === v.hobRun ? (ri === v.sinkRun ? 600 : 900) : 0);
        if (blocked(t0, t0 + total) || (grpB - grpA) - total < need) continue;
        // 바깥 끝에서 안쪽 순서 — 끝이 오른쪽이면 뒤집어 왼쪽부터 놓는다
        let cur = t0;
        for (const s of useStart ? seq : seq.slice().reverse()) {
          if (s.key === 'fridge') {
            items.push({ key: 'fridge', level: 'tall', frame: run.frame, t: cur, w: s.w, wall: run.wall, tag: 'fridge' });
            // 냉장고 윗장 — 냉장고 바로 위(틈 27)에서 키큰장 윗선까지 비규격 높이. 예전엔 원본 높이 315 라 냉장고와 사이가 170 떴다
            const fs = fridgeSpec(d), topH = Math.min(room.h, TALL_TOP) - fs.h - FRIDGE_GAP_TOP;
            if (topH >= FRIDGE_TOP_MIN) items.push({ key: 'fridgeTop', level: 'wall', frame: run.frame, t: cur, w: s.w, wall: run.wall, ov: { STD_YN: 'true', NSTD_W: String(s.w), NSTD_H: String(topH) } });
            fridgeP = P(run.frame, cur + s.w / 2, BASE_D / 2);
          } else if (s.key === 'fridgeTall') {
            items.push({ key: 'fridgeTall', level: 'tall', frame: run.frame, t: cur, w: s.w, wall: run.wall, tag: 'fridge' });
            fridgeP = P(run.frame, cur + s.w / 2, BASE_D / 2);
          } else if (s.key.startsWith('ep')) items.push(ep(s.key as 'epT' | 'epTx', run.frame, cur, run.wall));
          else { items.push({ key: s.key, level: 'tall', frame: run.frame, t: cur, w: s.w, wall: run.wall }); storageMM += s.w * 3.5; }
          cur += s.w;
        }
        groupSpans.push([t0, t0 + total]);
        if (seq.some((x) => x.key === 'cafeTall')) cafeLeft = false;
        if (useStart) a = t0 + total; else b = t0;
        joinB.push(useStart ? a : b); joinU.push(useStart ? a : b);
        reasons.push(builtin
          ? `빌트인 냉장고장을 ${wallName(d.openWall, run.wall)} ${useStart ? '시작' : '끝'} 쪽에 — 도어 안 콤비 냉장고${nt ? ` · 키큰장 ${nt}개 이어서` : ''}`
          : `냉장고장을 ${wallName(d.openWall, run.wall)} ${useStart ? '시작' : '끝'} 쪽에 — 양옆 EP · 위 냉장고 윗장${nt ? ` · ${tallKeys[0] === 'cafeTall' ? '폴딩 카페장' : `키큰장 ${nt}개`} 이어서` : ''}`);
        break;
      }
    }

    // 카페장 — 냉장고 묶음 옆에 못 붙였으면(창 · 길이) 이 줄의 빈 끝(코너 · 팬트리 · 냉장고 묶음이 없는 쪽)에 [EP] 카페장 EP
    if (cafeLeft) {
      const cw = W('cafeTall')[0] ?? 900;
      const need = (ri === v.sinkRun ? 1200 : 0) + (ri === v.hobRun ? (ri === v.sinkRun ? 600 : 900) : 0);
      const ispC = islandSpan(island, run.wall), islCutC: [number, number][] = ispC ? [[ispC[0] - 20, ispC[1] + 20]] : [];
      if (cin) islCutC.push(cin.plus ? [-1e6, a + BASE_D] : [b - BASE_D, 1e6]);
      const blockedC = (t0: number, t1: number) => [...bl.base, ...bl.upper, ...islCutC].some(([c0, c1]) => c1 > t0 && c0 < t1);
      for (const atStart of [false, true]) {
        const free = atStart ? run.cornerStart == null && !run.pantryStart && near(a, run.a) : run.cornerEnd == null && !run.pantryEnd && near(b, run.b);
        if (!free) continue;
        const outer = atStart ? run.a <= 1 && wallAtStart : run.b >= run.L - 1 && wallAtEnd;
        const seq: { key: string; w: number }[] = [...(outer ? [] : [{ key: 'epT', w: 20 }]), { key: 'cafeTall', w: cw }, { key: 'epT', w: 20 }];
        const total = seq.reduce((x, y) => x + y.w, 0), t0 = atStart ? a : b - total;
        if (blockedC(t0, t0 + total) || (b - a) - total < need + 600) continue;
        let cur = t0;
        for (const s of atStart ? seq : seq.slice().reverse()) {
          if (s.key === 'epT') items.push(ep('epT', run.frame, cur, run.wall));
          else { items.push({ key: 'cafeTall', level: 'tall', frame: run.frame, t: cur, w: s.w, wall: run.wall }); storageMM += s.w * 3; }
          cur += s.w;
        }
        groupSpans.push([t0, t0 + total]);
        if (atStart) a = t0 + total; else b = t0;
        joinB.push(atStart ? a : b); joinU.push(atStart ? a : b);
        reasons.push(`폴딩 카페장을 ${wallName(d.openWall, run.wall)} ${atStart ? '시작' : '끝'} 쪽에 — 문을 접어 열면 커피머신 · 가전 자리`);
        cafeLeft = false;
        break;
      }
    }
    // 코너 팬트리장 — 줄 끝에 서고, 안쪽(장 쪽)은 EP. 다음 줄 시작 쪽도 EP 로 받는다
    // 그 EP 는 상판 깊이(620)까지 — 키큰장 EP 깊이(593)면 상판 끝이 27 튀어나와 잘린 면이 드러났다(사용자 「다른 장들이랑 구조가 이상」)
    const pantryEp = (t: number) => { const e = ep('epT', run.frame, t, run.wall); e.ov = { ...e.ov!, NSTD_D: String(COUNTER_D) }; return e; };
    if (run.pantryEnd) {
      items.push(pantryEp(run.L - PANTRY_W - 20));
      items.push({ key: 'pantryCorner', level: 'tall', frame: run.frame, t: run.L - PANTRY_W, w: PANTRY_W, wall: run.wall });
      storageMM += PANTRY_W * 3.5 * 1.6;
      joinB.push(b); joinU.push(b);
    }
    if (run.pantryStart) { items.push(pantryEp(run.a - 20)); joinB.push(run.a); joinU.push(run.a); }
    // 코너장 (벽 코너)
    if (run.cornerStart === 'cab') {
      const w = W('cornerL').includes(CORNER_W) ? CORNER_W : W('cornerL')[0] ?? CORNER_W;
      const gap = run.cornerGapStart ?? 0;
      items.push({ key: 'cornerL', level: 'base', frame: run.frame, t: a + gap, w, wall: run.wall });
      a += gap;
      a += w + 100; storageMM += w; joinB.push(a);
    }
    if (run.cornerEnd === 'cab') {
      const w = W('cornerR').includes(CORNER_W) ? CORNER_W : W('cornerR')[0] ?? CORNER_W;
      const gap = run.cornerGapEnd ?? 0;
      items.push({ key: 'cornerR', level: 'base', frame: run.frame, t: b - w - 100 - gap, w, wall: run.wall });
      b -= gap;
      b -= w + 100; storageMM += w; joinB.push(b);
    }
    // 아일랜드를 붙인 자리 — 코너장
    const penCut: [number, number][] = [];
    const isp = islandSpan(island, run.wall);
    if (island?.corner && isp) {
      // 앞 코너장 — 아일랜드 앞면 쪽으로 열린다. 뒤 코너장(양면)은 반대 방향
      const fk = dot(island.frame.n, run.frame.dir) > 0 ? 'cornerL' : 'cornerR', bk = fk === 'cornerL' ? 'cornerR' : 'cornerL';
      for (const [c, key] of [[island.corner, fk], [island.corner2, bk]] as const) if (c) { items.push({ key, level: 'base', frame: run.frame, t: c.t0, w: c.w, wall: run.wall }); storageMM += c.w; }
      penCut.push(isp); joinB.push(isp[0], isp[1]);
    }

    // 하부장 구간 — 끝이 벽 · 코너 · 키큰장이 아니면 EP
    const segs: [number, number][] = [];
    for (const [s0, s1] of subtract(a, b, [...bl.base, ...penCut])) {
      let x0 = s0, x1 = s1;
      if (!joinB.some((j) => near(j, x0))) { items.push(ep('epB', run.frame, x0, run.wall)); x0 += 20; }
      if (!joinB.some((j) => near(j, x1))) { x1 -= 20; items.push(ep('epB', run.frame, x1, run.wall)); }
      if (x1 - x0 >= 300) segs.push([x0, x1]);
    }
    // 상판 — 코너장 쪽은 벽 끝까지, 코너를 비운 쪽(skip)은 코너를 맡은 줄 상판 앞선(COUNTER_D)에 딱 맞춘다(왼쪽 · 오른쪽 같은 규칙)
    const ca = cin?.plus && near(a, cin.tb + CORNER_D) ? cin.tb + COUNTER_D : run.cornerStart === 'cab' ? run.a : run.cornerStart === 'skip' && !run.fridgeCornerStart && near(a, run.a) ? COUNTER_D : a;
    const cb = cin && !cin.plus && near(b, cin.tb - CORNER_D) ? cin.tb - COUNTER_D : run.cornerEnd === 'cab' ? run.b : run.cornerEnd === 'skip' && !run.fridgeCornerEnd && near(b, run.b) ? run.L - COUNTER_D : b;
    for (const [s0, s1] of subtract(ca, cb, bl.base)) {
      counters.push({ frame: run.frame, t0: s0, t1: s1, z0: 0, z1: COUNTER_D });
      counterMM += s1 - s0;
    }

    // 싱크 · 쿡탑 자리
    const fixed: { key: string; w: number; c: number; tag: Item['tag'] }[] = [];
    if (segs.length) {
      const longest = segs.slice().sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]))[0];
      const win = d.openings.find((o) => o.kind === 'window' && o.wall === run.wall && o.sill >= 930);
      const fx = useFix ? d.fix ?? {} : {};
      if (ri === v.sinkRun) {
        const sw = W('sink').includes(1000) ? 1000 : W('sink')[0] ?? 1000;
        let c: number;
        const winSeg = win && segs.find(([s0, s1]) => win.t + win.w / 2 > s0 + sw / 2 && win.t + win.w / 2 < s1 - sw / 2);
        if (fx.sink) c = fx.sink.c;
        else if (v.sinkAtWindow && win && winSeg) c = win.t + win.w / 2;
        else c = v.flip ? longest[1] - sw / 2 - 600 : longest[0] + sw / 2 + 600;
        if (win && c > win.t && c < win.t + win.w) sinkUnderWindow = true;
        fixed.push({ key: 'sink', w: sw, c, tag: 'sink' });
        // 식기세척기장 — 줄이 짧아(싱크 + 식세 + 같은 줄 쿡탑 + 조리대 300) 안 들어가면 뺀다. 넣으려다 쿡탑이 밀려 안 전체가 빠지던 문제
        const free = segs.reduce((sum, [s0, s1]) => sum + s1 - s0, 0);
        // 같은 줄 쿡탑 조리장은 600 까지 줄일 수 있으니 600 으로 본다
        const dishFits = free >= sw + 600 + (ri === v.hobRun ? HOB_W[HOB_W.length - 1] + 150 : 300);
        if (st.dish && !fx.dish && dishFits) fixed.push({ key: 'dish', w: 600, c: c + (v.flip ? -1 : 1) * (sw / 2 + 300), tag: 'dish' });
        else if (st.dish && !fx.dish) warnings.push('벽이 짧아 식기세척기장을 뺐습니다 — 넣으려면 방을 넓히거나 다른 공간 구조');
      }
      // 사용자가 옮긴 식기세척기장 — 어느 줄이든 그 벽 줄에
      if (st.dish && fx.dish && !fx.dish.island && fx.dish.wall === run.wall) fixed.push({ key: 'dish', w: 600, c: fx.dish.c, tag: 'dish' });
      if (ri === v.hobRun) {
        // 쿡탑 조리장 폭 — 900 이 기본, 줄이 짧으면 800 · 700 · 600(1도어)까지 자동으로 줄인다 (사용자: 조리장도 자동으로 줄여)
        const free = segs.reduce((sum, [s0, s1]) => sum + s1 - s0, 0) - fixed.reduce((sum, f) => sum + f.w, 0);
        // 고른 쿡탑이 넓으면(올인원 830 등) 그 폭 아래로는 줄이지 않는다
        const hmin = hobMinW(d), hws = HOB_W.filter((w) => w >= hmin);
        const hw = d.style === 'storage' && hmin <= 600 ? 600 : hws.find((w) => free >= w + 150) ?? hws[hws.length - 1];
        const sink = fixed.find((f) => f.tag === 'sink');
        let c: number;
        if (fx.hob) c = fx.hob.c;
        else if (sink) {
          const dir = v.flip ? 1 : -1;
          c = sink.c + dir * (sink.w / 2 + 900 + hw / 2);
          const seg = segs.find(([s0, s1]) => c - hw / 2 >= s0 + 300 && c + hw / 2 <= s1 - 300);
          if (!seg) c = sink.c - dir * (sink.w / 2 + 600 + 900 + hw / 2);
        } else c = (longest[0] + longest[1]) / 2 + (v.flip ? 300 : -300);
        fixed.push({ key: d.style === 'storage' ? 'drawer3' : hobKey(hw), w: hw, c, tag: 'hob' });
        if (win && c > win.t - 300 && c < win.t + win.w + 300) hobUnderWindow = true;
        // 빌트인 오븐장 — 일반 장보다 먼저 쿡탑 옆 600 을 잡는다(싱크 반대쪽, 같은 줄에 싱크가 없으면 넓은 쪽부터).
        //   예전엔 일반 장을 다 깐 뒤 600 장을 찾아 바꿔서, 일반 장이 300~580 조각으로 깔리면 「오븐장을 넣을 600 하부장 자리가 없어 뺐습니다」
        //   (사용자 2026-12-04 「장 배치할때 일반 장들 보다는 싱크장, 조리장, 오븐장, 식기세척기 등은 꼭 넣도록해」)
        //   식기세척기(싱크 옆)가 먼저 — 이미 식기세척기를 뺐으면 미리 잡지 않고 뒤에서(식기세척기 다음) 남는 600 을 찾는다
        //   싱크 줄을 아직 안 지었으면(이 줄이 먼저) 식기세척기 자리를 모르니 미리 잡지 않는다
        if (mods('oven') && W('oven').includes(600) && !warnings.some((w) => /식기세척기장을 뺐/.test(w)) && (!st.dish || ri >= v.sinkRun)) {
          const hs = segs.find(([s0, s1]) => c >= s0 && c <= s1);
          const away = sink ? Math.sign(c - sink.c) || 1 : 0;
          const sides = away ? [away] : hs && hs[1] - c >= c - hs[0] ? [1, -1] : [-1, 1];
          for (const sd of sides) {
            const oc = c + sd * (hw / 2 + 300), o0 = oc - 300, o1 = oc + 300;
            if (!hs || o0 < hs[0] || o1 > hs[1]) continue;
            if (fixed.some((f) => f.tag !== 'hob' && f.c + f.w / 2 > o0 && f.c - f.w / 2 < o1)) continue;
            const g = sd > 0 ? hs[1] - o1 : o0 - hs[0];   // 오븐 바깥쪽 남는 틈 — 휠라(150 이하) 또는 장(300 이상)
            if (g > 150 && g < 300) continue;
            fixed.push({ key: 'oven', w: 600, c: oc, tag: undefined });
            break;
          }
        }
      }
      // 구간 밖으로 나간 자리(벽 끝 너머 · 문 자리)는 가장 가까운 구간 안으로 당긴다
      for (const f of fixed) {
        if (segs.some(([s0, s1]) => f.c - f.w / 2 >= s0 && f.c + f.w / 2 <= s1)) continue;
        let best = f.c, dist = Infinity;
        for (const [s0, s1] of segs) {
          if (s1 - s0 < f.w) continue;
          const c = Math.max(s0 + f.w / 2, Math.min(s1 - f.w / 2, f.c));
          if (Math.abs(c - f.c) < dist) { dist = Math.abs(c - f.c); best = c; }
        }
        f.c = best;
      }
      fixed.sort((x, y) => x.c - y.c);
    }

    segs.forEach(([s0, s1]) => {
      let cur = s0, idx = 0;
      const mine = fixed.filter((f) => f.c >= s0 && f.c <= s1);
      const minW = 300;
      // 채울 수 있는 틈 — 휠라 하나(150) 이하 · 비규격 장 하나(300) 이상
      const ok = (g: number) => g <= 150 || g >= minW;
      mine.forEach((f, fi) => {
        let t0 = Math.round((f.c - f.w / 2) / 10) * 10;
        if (t0 < cur) t0 = cur;
        if (t0 + f.w > s1) t0 = s1 - f.w;
        if (t0 < cur) return;
        const last = fi === mine.length - 1;
        const fits = (x: number, w: number) => x >= cur && x + w <= s1 && ok(x - cur) && (!last || ok(s1 - x - w));
        if (!fits(t0, f.w)) {
          // 자리를 밀어 보고, 안 되면 원본 폭 선택지 안에서 폭도 바꿔 본다(씽크 900/1000/1200 · 조리장 700~1000)
          // 쿡탑 조리장은 900 → 800 → 700 → 600(1도어) 순으로 줄여 본다
          const ws = f.tag === 'hob' && f.key !== 'drawer3' ? [f.w, ...HOB_W.filter((x) => x < f.w && x >= hobMinW(d))]
            : [f.w, ...W(f.key).filter((x) => x !== f.w && x >= 400).sort((a2, b2) => Math.abs(a2 - f.w) - Math.abs(b2 - f.w))];
          let done = false;
          for (const w of ws) {
            const xs = [t0, cur, cur + minW, s1 - w, s1 - w - minW, Math.round((f.c - w / 2) / 10) * 10].filter((x) => fits(x, w));
            if (!xs.length) continue;
            t0 = xs.sort((x, y) => Math.abs(x + w / 2 - f.c) - Math.abs(y + w / 2 - f.c))[0];
            f.w = w; if (f.tag === 'hob' && f.key !== 'drawer3') f.key = hobKey(w);
            done = true; break;
          }
          void done;
        }
        for (const w of fillGap(t0 - cur, baseOpts, baseMax)) { items.push({ key: pickBase(w, idx++), level: 'base', frame: run.frame, t: cur, w, wall: run.wall }); storageMM += w > 75 ? w : 0; cur += w; }
        cur = t0;
        items.push({ key: f.key, level: 'base', frame: run.frame, t: cur, w: f.w, wall: run.wall, tag: f.tag });
        const cP = P(run.frame, cur + f.w / 2, BASE_D / 2);
        if (f.tag === 'sink') sinkP = cP;
        if (f.tag === 'hob') hobP = cP;
        if (f.key !== 'sink' && f.key !== 'dish') storageMM += f.w;
        cur += f.w;
      });
      for (const w of fillGap(s1 - cur, baseOpts, baseMax)) { items.push({ key: pickBase(w, idx++), level: 'base', frame: run.frame, t: cur, w, wall: run.wall }); storageMM += w > 75 ? w : 0; cur += w; }
    });

    // 상부장 — 창 · 문 피하고, 쿡탑 위 후드장, 끝이 벽 · 키큰장 · 후드가 아니면 EP. 카페는 오픈 선반
    // 창이 낮아 창 몰딩(50) · 틈(20) 위로 일반 상부장(720)이 그대로 들어가면 상부장 줄을 끊지 않는다 — 예전엔 끊고 창 위에 더 긴(830) 장을 따로 넣어 높이가 달랐다
    const uTop = upperTopOf(room);
    const winRoom = (o: Opening) => Math.floor((uTop - (o.sill + o.h + 50 + 20)) / 10) * 10;
    const lowWin = d.openings.filter((o) => o.wall === run.wall && o.kind === 'window' && winRoom(o) >= 720).map((o) => o.t - 50);
    const ucut: [number, number][] = [...bl.upper.filter(([c0]) => !lowWin.includes(c0)), ...groupSpans];
    let uA = run.cornerStart === 'skip' || run.noWallCornerStart ? run.wa : run.a, uB = run.cornerEnd === 'skip' || run.noWallCornerEnd ? run.wb : run.b;
    const hob = items.find((x) => x.tag === 'hob' && x.frame === run.frame);
    const upItems: Item[] = [];
    // 상부 코너장 — 상부장이 꽉 찬 스타일, 그리고 카페(폴딩 상부장으로 채움)도. 예전엔 full 에서만이라 카페 ㄷ자 · ㄱ자 구석이 비었다
    const wallCorners = st.uppers === 'full' || (st.uppers === 'cafe' && !!mods('wallFold'));
    if (run.cornerStart === 'cab' && wallCorners && !run.noWallCornerStart) { upItems.push({ key: 'wallCornerL', level: 'wall', frame: run.frame, t: uA, w: WCORNER_W, wall: run.wall }); uA += WCORNER_W; joinU.push(uA); }
    if (run.cornerEnd === 'cab' && wallCorners && !run.noWallCornerEnd) { upItems.push({ key: 'wallCornerR', level: 'wall', frame: run.frame, t: uB - WCORNER_W, w: WCORNER_W, wall: run.wall }); uB -= WCORNER_W; joinU.push(uB); }
    const hoodCut: [number, number][] = [];
    const chimney = hoodKindOf(applianceOf('hood', d.appliance?.hood)) === 'chimney';
    if (hob) {
      // 쿡탑 가운데 — 줄 끝(벽 · 코너장) 밖으로 나가면 안쪽으로 민다 (줄 시작 쿡탑에서 후드장이 벽 속 130 에 묻혔다)
      //   끝이 벽이 아니면(트인 쪽) EP 20 자리를 남긴다
      // 쿡탑이 든 구간(창 · 냉장고 묶음으로 끊긴 사이) 안으로 — 예전엔 줄 전체로 잡아 냉장고 묶음과 겹치면 후드가 통째로 빠졌다
      const hc = hob.t + hob.w / 2, seg = subtract(uA, uB, ucut).find(([s0, s1]) => hc >= s0 - 1 && hc <= s1 + 1) ?? [uA, uB];
      const lo = joinU.some((j) => near(j, seg[0])) ? seg[0] : seg[0] + 20, hi = joinU.some((j) => near(j, seg[1])) ? seg[1] : seg[1] - 20;
      // 벽부형(침니) 후드 — 후드장 없이 기기 폭(50 단위로 올림) 자리를 비운다. 빌트인은 후드장 900
      const hw = chimney ? Math.max(600, Math.ceil((applianceOf('hood', d.appliance?.hood)?.size?.[0] ?? 900) / 50) * 50) : 900, t0 = Math.max(lo, Math.min(hi - hw, hc - hw / 2));
      // 후드 옆 틈이 상부장(최소 300)도 휠라(최대 150)도 못 채우는 폭(151~299)이면 후드를 민다 — 쿡탑을 다 덮는 만큼(후드 폭 − 쿡탑장 폭의 절반) 안에서.
      //   틈만큼 붙여 없애거나, 반대로 밀어 틈을 300 으로 벌려 상부장 하나를 넣는다(휠라는 벽 끝에만 — 사용자 규칙). 반대쪽 틈도 같은 조건을 지켜야 한다.
      //   s0: 왼쪽 벽 후드와 상부 코너장 사이 265 가 비어 상부장이 끊겼다(사용자 2026-11-18 「벽장이 이어지지 않는데」)
      let ht = t0;
      {
        const slack = Math.max(0, (hw - hob.w) / 2), bad = (g: number) => g > 150.5 && g < 299.5;   // 150 이하는 예전처럼(벽 끝 휠라 · EP)
        const gL = ht - lo, gR = hi - (ht + hw);
        const tryMv = (dx: number) => Math.abs(dx) <= slack + 0.5 && gL + dx >= -0.5 && gR - dx >= -0.5 && !bad(gL + dx) && !bad(gR - dx);
        const opts = [...(bad(gR) ? [gR, -(300 - gR)] : []), ...(bad(gL) ? [-gL, 300 - gL] : [])].sort((x, y) => Math.abs(x) - Math.abs(y));
        const dx = opts.find(tryMv);
        if (dx != null) ht += dx;
      }
      if (hi - lo >= hw && !ucut.some(([c0, c1]) => c1 > ht && c0 < ht + hw)) { const hd: Item = { key: 'hood', level: 'wall', frame: run.frame, t: ht, w: hw, wall: run.wall }; upItems.push(hd); hoodCut.push([ht, ht + hw]); if (ht !== t0) HOOD_SLID.add(hd); }
    }
    const wallOpts = [...new Set([...W('wall2'), ...W('wall1')])].filter((x) => x >= 300);
    // 창 위 상부장 자리 — 창이 낮아 창 몰딩 위 ~ 상부장 윗선이 250 이상이면. 옆 일반 상부장과 EP 없이 잇는다(사용자)
    const winUp: { c0: number; c1: number; H: number }[] = [];
    if (st.uppers === 'full') for (const o of d.openings) {
      if (o.wall !== run.wall || o.kind !== 'window') continue;
      const H = winRoom(o);
      if (H >= 720) continue;   // 일반 상부장이 들어간다 — 위에서 줄을 끊지 않았다
      let c0 = Math.max(uA, o.t - 50), c1 = Math.min(uB, o.t + o.w + 50);
      if (H < 250 || c1 - c0 < 300 || hoodCut.some(([h0, h1]) => h1 > c0 && h0 < c1) || groupSpans.some((g) => g[1] > c0 && g[0] < c1)) continue;
      // 옆 끝(줄 끝 · 냉장고 묶음 · 후드)까지 300 미만이면 그 끝까지 넓혀 붙인다 — 예전엔 10 틈이 남아 따로 떨어지고 키큰 EP 가 섰다
      const stops = [uA, uB, ...groupSpans.flat(), ...hoodCut.flat()];
      const l = stops.filter((x) => x <= c0 && c0 - x < 300).sort((a, b) => b - a)[0], r = stops.filter((x) => x >= c1 && x - c1 < 300).sort((a, b) => a - b)[0];
      if (l != null) c0 = l; if (r != null) c1 = r;
      winUp.push({ c0, c1, H });
    }
    // 카페 — 오픈 선반은 한 구간(900 이상 중 가장 짧은 구간)만, 나머지는 폴딩 상부장(접어 올려 여는 문). 폴딩 상부장 원본이 없으면 예전처럼 전부 선반
    const usegs = subtract(uA, uB, [...ucut, ...hoodCut]);
    const cafeFold = st.uppers === 'cafe' && !!mods('wallFold');
    // 선반 구간 — 싱크 위가 우선(카탈로그: 싱크 벽에 조명 선반), 없으면 900 이상 중 가장 짧은 구간
    const sinkIt = items.find((x) => x.tag === 'sink' && x.frame === run.frame), sinkC = sinkIt ? sinkIt.t + sinkIt.w / 2 : NaN;
    const shelfSeg = st.uppers !== 'cafe' ? undefined
      : usegs.find(([a2, b2]) => b2 - a2 >= 900 && sinkC >= a2 && sinkC <= b2) ?? usegs.filter(([a2, b2]) => b2 - a2 >= 900).sort((x, y) => (x[1] - x[0]) - (y[1] - y[0]))[0];
    // 키친바흐는 조명 선반(원본 COB 조명선반), 유로는 원목 선반
    const shelfKey = mods('shelfCob') ? 'shelfCob' : 'shelfOak';
    for (const [r0, r1] of usegs) {
      let s0 = r0, s1 = r1;
      if (st.uppers === 'cafe') {
        if (cafeFold && !(shelfSeg && r0 === shelfSeg[0] && r1 === shelfSeg[1])) { /* 폴딩 상부장으로 채움 */ } else {
          // 긴 구간(2100 초과)은 후드 · 냉장고 묶음 반대쪽 끝 1200 만 선반, 나머지는 폴딩 상부장
          let a0 = r0, a1 = r1;
          if (cafeFold && r1 - r0 > 2100) {
            const busyStart = [...hoodCut.flat(), ...groupSpans.flat()].some((j) => near(j, r0));
            if (busyStart) { a0 = r1 - 1200; s1 = a0; } else { a1 = r0 + 1200; s0 = a1; }
          }
          const sw = Math.min(a1 - a0 - 100, 1800);
          if (sw >= 500) {
            const t0 = (a0 + a1) / 2 - sw / 2;
            for (const y of [1500, 1880]) upItems.push({ key: shelfKey, level: 'shelf', frame: run.frame, t: t0, w: sw, y, wall: run.wall });
          }
          if (a0 === r0 && a1 === r1) continue;
        }
      }
      let x0 = s0, x1 = s1;
      // 침니 후드 옆은 장 옆면이 드러나 EP — 후드장(빌트인)이면 후드장과 잇는다
      const joined = [...joinU, ...(chimney ? [] : hoodCut.flat()), ...winUp.flatMap((u) => [u.c0, u.c1])];
      if (!joined.some((j) => near(j, x0))) { upItems.push(ep('epW', run.frame, x0, run.wall)); x0 += 20; }
      if (!joined.some((j) => near(j, x1))) { x1 -= 20; upItems.push(ep('epW', run.frame, x1, run.wall)); }
      let cur = x0, i = 0;
      // 상부장 하나도 못 들어가는 짧은 틈(10~150)은 휠라 하나로 — 예전엔 비고 양끝에 EP 가 섰다(후드 · 코너장 사이)
      const ws = fillGap(x1 - x0, wallOpts, wallMax);
      if (!ws.length && x1 - x0 >= 10 && x1 - x0 <= 150) ws.push(x1 - x0);
      for (const w of ws) {
        const k = w <= 150 ? 'wfill50' : !wallOpts.includes(w) ? (w > 600 ? 'wall2' : 'wall1') : W('wall2').includes(w) ? (d.style === 'storage' || i % 4 !== 1 ? 'wall2' : 'dishDry') : 'wall1';
        const k2 = cafeFold && w > 150 && W('wallFold').includes(w) ? 'wallFold' : k === 'dishDry' && !W('dishDry').includes(w) ? 'wall2' : k;
        upItems.push({ key: k2, level: 'wall', frame: run.frame, t: cur, w, wall: run.wall });
        if (w > 50) storageMM += w * 0.6;
        cur += w; i++;
      }
    }
    // 창 위 상부장 — 창이 낮아 창 몰딩 위 ~ 상부장 윗선 사이가 250 이상 남으면 그 폭(상부장 자리 끊긴 구간)에 낮은 상부장(비규격 높이).
    //   윗선은 다른 상부장과 같고, 양옆은 이미 끊긴 자리의 EP 가 받는다(사용자)
    {
      for (const { c0, c1, H } of winUp) {
        // 양옆에 일반 상부장이 닿아 있으면 그대로 잇고, 아니면(벽 끝이 아닌 빈 쪽) EP
        const touch = (x: number) => upItems.some((u) => near(u.t, x) || near(u.t + u.w, x)) || joinU.some((j) => near(j, x));
        let x0 = c0, x1 = c1;
        if (!touch(x0)) { upItems.push(ep('epW', run.frame, x0, run.wall)); x0 += 20; }
        if (!touch(x1)) { x1 -= 20; upItems.push(ep('epW', run.frame, x1, run.wall)); }
        let cur = x0, i = 0;
        // 휠라 없이 — 휠라 몫(150 이하)은 옆 장 폭에 더한다(비규격 폭). 휠라는 높이를 따로 못 맞춰 키 큰 조각이 섞였다
        const ws0 = fillGap(x1 - x0, wallOpts, wallMax), ws: number[] = [];
        for (const w of ws0) { if (w <= 150 && ws.length) ws[ws.length - 1] += w; else ws.push(w); }
        if (ws.length > 1 && ws[0] <= 150) { ws[1] += ws[0]; ws.shift(); }
        for (const w of ws) {
          const k = W('wall2').includes(w) || w > 600 ? 'wall2' : 'wall1';
          upItems.push({ key: k, level: 'wall', frame: run.frame, t: cur, w, wall: run.wall, ov: { STD_YN: 'true', NSTD_H: String(H) } });
          if (w > 50) storageMM += w * 0.6 * (H / 720);
          cur += w; i++;
        }
        reasons.push(`창 위에 낮은 상부장(높이 ${H}) — 창 몰딩 위 공간`);
      }
    }
    // 후드장 끝 — 옆에 상부장 · 벽 · 키큰장 묶음이 없으면(창 · 문 옆) EP
    if (st.uppers === 'full' && !chimney) for (const h of upItems.filter((x) => x.key === 'hood')) {
      const others = upItems.filter((x) => x !== h && x.level === 'wall');
      // 벽 · 코너 · 키큰장 묶음(joinU)에 닿거나 옆에 상부장이 있으면 EP 없음
      if (!others.some((x) => near(x.t + x.w, h.t)) && !joinU.some((j) => near(j, h.t)) && h.t >= run.wa + 20) upItems.push(ep('epW', run.frame, h.t - 20, run.wall));
      if (!others.some((x) => near(x.t, h.t + h.w)) && !joinU.some((j) => near(j, h.t + h.w)) && h.t + h.w <= run.L - 20) upItems.push(ep('epW', run.frame, h.t + h.w, run.wall));
    }
    // 상부 코너장 안쪽 끝 — 이어지는 상부장 · 후드 · 키큰장 묶음이 없으면(창 · 문 옆) EP
    for (const c of upItems.filter((x) => x.key.startsWith('wallCorner'))) {
      const x = c.key === 'wallCornerL' ? c.t + c.w : c.t;
      const touched = [...upItems, ...items].some((o) => o !== c && o.frame === run.frame && (o.level === 'wall' || o.level === 'tall') && (near(o.t, x) || near(o.t + o.w, x)));
      if (!touched) upItems.push(ep('epW', run.frame, c.key === 'wallCornerL' ? x : x - 20, run.wall));
    }
    if (d.glassAccent && !glassDone && mods('wallGlass')) {
      const cand = upItems.filter((x) => (x.key === 'wall2' || x.key === 'dishDry') && W('wallGlass').includes(x.w) && !x.ov?.NSTD_H);
      if (cand.length) {
        const mid = (uA + uB) / 2, g = cand.sort((a2, b2) => Math.abs(a2.t + a2.w / 2 - mid) - Math.abs(b2.t + b2.w / 2 - mid))[0];
        g.key = 'wallGlass'; glassDone = true;
        reasons.push(`상부장 하나를 유리장으로 — ${wallName(d.openWall, run.wall)} 가운데(카탈로그 유리 벽장 포인트)`);
      }
    }
    items.push(...upItems);
    for (const [s0, s1] of subtract(run.a, run.b, [...bl.base, ...groupSpans])) splashes.push({ frame: run.frame, t0: s0, t1: s1 });
  });

  if (!sinkP && !sinkOnIsland) return null;
  // 식기세척기 · 오븐 — 도면에서 읽지 않고 장 배치 때 늘 구성한다(사용자 2026-11-18 「식기세척기는 싱크볼과 가깝게 · 오븐은 쿡탑과 가까이 —
  //   옆장이 최우선이고 배치가 어려우면 가장 가까운 위치로」). 바로 옆(같은 줄에 맞닿은) 600 하부장이 먼저, 없으면 가장 가까운(평면 거리) 600 하부장을 바꾼다.
  //   3단 서랍장보다 먼저 — 서랍장도 쿡탑 가까이를 찾으므로 뒤에 두면 쿡탑 옆 자리를 서랍장이 먼저 가져갔다
  const midOf = (x: Item) => P(x.frame, x.t + x.w / 2, 300);
  const touching = (a2: Item, b2: Item) => a2.frame === b2.frame && (near(a2.t + a2.w, b2.t) || near(b2.t + b2.w, a2.t));
  const near600 = (anchor: Item) => {
    const m0 = midOf(anchor), dist = (x: Item) => { const m1 = midOf(x); return Math.hypot(m1[0] - m0[0], m1[1] - m0[1]); };
    return items.filter((x) => x.level === 'base' && !x.tag && x.w === 600 && /^(cook1|cook2|drawer2)$/.test(x.key))
      .sort((a2, b2) => Number(touching(b2, anchor)) - Number(touching(a2, anchor)) || dist(a2) - dist(b2))[0];
  };
  // 600 하부장이 없으면 일반 하부장(조리장 · 서랍장 · 휠라 — 꼬리표 없는 것) 맞닿은 묶음을 600 + 나머지로 다시 나눠 자리를 만든다.
  //   필수 장(싱크 · 쿡탑 · 오븐 · 식기세척기)이 일반 장보다 먼저(사용자 2026-12-04 「장 배치할때 일반 장들 보다는 싱크장, 조리장, 오븐장, 식기세척기 등은 꼭 넣도록해」).
  //   예전엔 일반 장이 450 · 800 · 900 처럼 600 이 아닌 폭으로 깔리면 「오븐장을 넣을 600 하부장 자리가 없어 뺐습니다」로 빠졌다
  const carve600 = (anchor: Item): Item | undefined => {
    const gen = (x: Item) => x.level === 'base' && !x.tag && x.wall != null && /^(cook1|cook2|drawer2|drawer3|bfill50|bfill75)$/.test(x.key);
    const m0 = midOf(anchor);
    let best: { run: Item[]; atEnd: boolean; score: number } | null = null;
    for (const f of [...new Set(items.map((x) => x.frame))]) {
      const row = items.filter((x) => x.frame === f && gen(x)).sort((a2, b2) => a2.t - b2.t);
      for (let i = 0; i < row.length;) {
        const run = [row[i]];
        while (i + run.length < row.length && near(run[run.length - 1].t + run[run.length - 1].w, row[i + run.length].t)) run.push(row[i + run.length]);
        i += run.length;
        const t0 = run[0].t, T = run[run.length - 1].t + run[run.length - 1].w - t0;
        // 남는 폭은 장(300 이상)으로만 — 장 사이 휠라 조각이 생기면 안 된다(휠라는 벽 끝에만).
        //   묶음이 벽 끝에 닿아 있으면 150 이하 나머지는 그 벽 쪽 휠라로(600 은 반대쪽 끝)
        if (T < 600) continue;
        const rem = T - 600, wallS = t0 <= 1, wallE = t0 + T >= wallLength(d.room, run[0].wall!) - 1;
        const cabsOk = !fillGap(rem, baseOpts, baseMax).some((w) => w < 300);
        const ends = cabsOk ? [false, true] : rem <= 150 ? [...(wallE ? [false] : []), ...(wallS ? [true] : [])] : [];
        for (const atEnd of ends) {
          const c = P(f, atEnd ? t0 + T - 300 : t0 + 300, 300);
          const touch = f === anchor.frame && (atEnd ? near(t0 + T, anchor.t) : near(t0, anchor.t + anchor.w));
          const score = (touch ? 0 : 1e6) + Math.hypot(c[0] - m0[0], c[1] - m0[1]);
          if (!best || score < best.score) best = { run, atEnd, score };
        }
      }
    }
    if (!best) return undefined;
    const { run, atEnd } = best, t0 = run[0].t, T = run[run.length - 1].t + run[run.length - 1].w - t0, f = run[0].frame, wall = run[0].wall;
    for (const x of run) items.splice(items.indexOf(x), 1);
    const rest = fillGap(T - 600, baseOpts, baseMax);
    const six: Item = { key: 'cook1', level: 'base', frame: f, t: atEnd ? t0 + T - 600 : t0, w: 600, wall };
    let cur = atEnd ? t0 : t0 + 600, idx = 0;
    const others = rest.map((w): Item => { const it: Item = { key: pickBase(w, idx++), level: 'base', frame: f, t: cur, w, wall }; cur += w; return it; });
    items.push(six, ...others);
    return six;
  };
  const sinkIt = items.find((x) => x.tag === 'sink');
  if (st.dish && sinkIt && !items.some((x) => x.tag === 'dish') && mods('dish')) {
    const dw = near600(sinkIt) ?? carve600(sinkIt);
    if (dw) {
      dw.key = 'dish'; dw.tag = 'dish'; dw.ov = undefined;
      for (let i = warnings.length - 1; i >= 0; i--) if (/식기세척기장을 뺐습니다/.test(warnings[i])) warnings.splice(i, 1);
      reasons.push(touching(dw, sinkIt) ? '식기세척기장 — 싱크 바로 옆' : '식기세척기장 — 싱크 옆엔 자리가 없어 가장 가까운 하부장 자리에');
    }
  }
  const hobOv = items.find((x) => x.tag === 'hob');
  const ovenSet = items.find((x) => x.key === 'oven');
  if (ovenSet && hobOv) reasons.push(touching(ovenSet, hobOv) ? '빌트인 오븐장 — 쿡탑 바로 옆' : '빌트인 오븐장 — 쿡탑 가까이');
  if (!ovenSet && hobOv && mods('oven') && W('oven').includes(600)) {
    const ov = near600(hobOv) ?? carve600(hobOv);
    if (ov) { ov.key = 'oven'; ov.ov = undefined; reasons.push(touching(ov, hobOv) ? '빌트인 오븐장 — 쿡탑 바로 옆' : '빌트인 오븐장 — 쿡탑 옆엔 자리가 없어 가장 가까운 하부장 자리에'); }
    else warnings.push('오븐장을 넣을 600 하부장 자리가 없어 뺐습니다');
  }
  // 3단 서랍장 — 어떤 구성이든 하나는 꼭(사용자 2026-11-05). 없으면 쿡탑 가까운 조리장(여닫이) 하나를 바꾼다 — 폭이 서랍장 규격이거나 비규격 범위 안
  if (!items.some((x) => x.key === 'drawer3') && mods('drawer3')) {
    const dm = mods('drawer3')!, dw = W('drawer3');
    const fits = (w: number) => dw.includes(w) || (!!dm.nstd && !!dm.wmin && !!dm.wmax && w >= dm.wmin && w <= dm.wmax);
    const hb = items.find((x) => x.tag === 'hob');
    const hc = hb ? hb.t + hb.w / 2 : 0;
    const cand = items.filter((x) => x.level === 'base' && x.wall != null && !x.tag && /^cook[12]$/.test(x.key) && fits(x.w));
    const pickD = cand.sort((a2, b2) => (hb && a2.frame === hb.frame ? 0 : 1) - (hb && b2.frame === hb.frame ? 0 : 1) || Math.abs(a2.t + a2.w / 2 - hc) - Math.abs(b2.t + b2.w / 2 - hc))[0];
    if (pickD) { pickD.key = 'drawer3'; reasons.push('3단 서랍장 — 쿡탑 가까이 수저 · 조리도구 서랍'); }
    // 바꿀 조리장이 없으면 — ① 쿡탑장을 서랍형으로(쿡탑 아래 3단 서랍, 흔한 구성) ② 넓은 조리장을 3단 서랍장 + 1도어 조리장으로 나눈다
    else if (hb && hb.wall != null && /^cook[12]$/.test(hb.key) && fits(hb.w)) { hb.key = 'drawer3'; reasons.push('쿡탑장을 3단 서랍장으로 — 쿡탑 아래 조리도구 서랍'); }
    else {
      const sw = dw.includes(600) ? 600 : dw.filter((w) => w <= 600).pop() ?? dw[0];
      const c1 = mods('cook1'), c1ok = (w: number) => W('cook1').includes(w) || (!!c1?.nstd && !!c1.wmin && !!c1.wmax && w >= c1.wmin && w <= c1.wmax);
      const big = items.filter((x) => x.level === 'base' && x.wall != null && !x.tag && /^cook[12]$/.test(x.key) && c1ok(x.w - sw))
        .sort((a2, b2) => Math.abs(a2.t + a2.w / 2 - hc) - Math.abs(b2.t + b2.w / 2 - hc))[0];
      if (big && sw) {
        // 서랍장은 쿡탑 쪽 끝에
        const nearStart = !hb || hb.frame !== big.frame || hc < big.t + big.w / 2;
        const rest: Item = { ...big, key: 'cook1', w: big.w - sw, t: nearStart ? big.t + sw : big.t, ov: undefined };
        big.key = 'drawer3'; big.t = nearStart ? big.t : big.t + big.w - sw; big.w = sw; big.ov = undefined;
        items.push(rest);
        reasons.push('3단 서랍장 — 넓은 조리장을 나눠 쿡탑 쪽에');
      }
    }
  }
  // (오븐장은 위 「식기세척기 · 오븐」에서 늘 구성)
  // 아일랜드를 붙인 자리에 상판이 이어지는지 — 코너장 자리가 냉장고 · 키큰장 · 창 · 문과 겹치거나 상판이 없으면 붙이지 않고 그 자리에 따로 둔다
  if (island?.corner && !noAttach) {
    const c = island.corner, rf = runs.find((r) => r.wall === c.wall)?.frame;
    const span: [number, number] = islandSpan(island, c.wall)!;
    const own = (x: Item) => /^corner/.test(x.key);   // 붙이면서 넣은 코너장
    const hit = (x: Item) => x.frame === rf && !own(x) && (x.level === 'tall' || x.level === 'base') && x.t < span[1] - 1 && x.t + x.w > span[0] + 1;
    const covered = counters.some((ct) => ct.frame === rf && ct.t0 <= span[0] + 1 && ct.t1 >= span[1] - 1);
    if (rf && (items.some(hit) || !covered) && (d.islandCfg.pos && ((d as { _islShift?: number })._islShift ?? 0) < 2)) {
      // 붙일 자리가 냉장고 묶음 · 기존 코너장 · 창 · 문 아래와 겹친다 — 따로 두지 않고 가장 가까운 빈 자리로 아일랜드를 밀어 붙인다(최대 1500)
      const deltas: number[] = [];
      for (const x of items.filter((x) => x.frame === rf && (x.level === 'tall' || x.level === 'base') && x.t < span[1] - 1 && x.t + x.w > span[0] + 1)) deltas.push(x.t + x.w + 20 - span[0], x.t - 20 - span[1]);
      for (const ct of counters.filter((ct) => ct.frame === rf && !ct.island && ct.t1 - ct.t0 >= span[1] - span[0])) {
        if (span[0] < ct.t0) deltas.push(ct.t0 - span[0]); else if (span[1] > ct.t1) deltas.push(ct.t1 - span[1]); else deltas.push(0);
      }
      for (const dl of [...new Set(deltas.map((x) => Math.round(x / 10) * 10))].filter((x) => x && Math.abs(x) <= 1500).sort((p0, p1) => Math.abs(p0) - Math.abs(p1))) {
        const pos = d.islandCfg.pos!;
        const d2 = { ...d, islandCfg: { ...d.islandCfg, pos: { ...pos, x: pos.x + rf.dir[0] * dl, z: pos.z + rf.dir[1] * dl } }, _islShift: ((d as { _islShift?: number })._islShift ?? 0) + 1 } as Design;
        const r = planOne(d2, cat, series, v, useFix, false);
        if (r?.island?.attached != null) { r.reasons.push(`아일랜드 붙일 자리가 장 · 냉장고와 겹쳐 ${Math.abs(dl)}mm 옮겨 코너장으로 연결`); return r; }
      }
    }
    if (!rf || items.some(hit) || !covered) {
      // 뒤 코너장(T자) 자리가 막혀서면 — 뒤 코너장 없이(앞 코너장만) 붙여 본다
      if (island.corner2 && !(d as { _noCorner2?: boolean })._noCorner2) {
        const r2 = planOne({ ...d, _noCorner2: true } as Design, cat, series, v, useFix, false);
        if (r2?.island?.attached != null) return r2;
      }
      const r = planOne(d, cat, series, v, useFix, true);
      r?.warnings.push('붙이려던 자리에 상판이 이어지지 않아(냉장고 · 키큰장 · 창 · 문) 아일랜드를 따로 두었습니다');
      return r;
    }
  }
  // 휠라는 장 줄 끝으로 — 벽과 이어지는 쪽(도어 열림 영역 확보)에 모은다. 하부장 · 상부장 줄마다. 그다음 후드장을 쿡탑 가운데로 다시 맞춘다
  const rangeOf = (x: Item): [number, number] | null => {
    const m = mods(x.key), o = W(x.key);
    if (!m || /fill/.test(x.key) || x.key === 'hood') return null;
    if (!m.nstd) return [x.w, x.w];   // 비규격이 안 되는 장(원본 STD_YN 고정) — 놓은 규격 폭 그대로(사용자 2026-11-26 EO T 폴딩카페장 900 고정)
    let lo = m.nstd && m.wmin ? m.wmin : Math.min(...o);
    const hi = m.nstd && m.wmax ? m.wmax : Math.max(...o);
    // 자동으로 줄일 때 쓸 만한 최소 — 장 300 (원본 최소 150 까지 줄면 문짝이 막대가 된다) · 쿡탑 조리장 600 (쿡탑 기기 폭). 이미 더 좁으면 그 폭
    lo = Math.min(x.w, Math.max(lo, x.tag === 'hob' ? 600 : 300));
    if (x.tag === 'dish') return [x.w, x.w];   // 식기세척기 기기 폭(600) 고정
    return Number.isFinite(lo) && Number.isFinite(hi) ? [lo, hi] : null;
  };
  // 짝 장 — 장 폭 범위를 넘으면 1도어 ↔ 2도어(쿡탑장 1도어 600 + 220 → 2도어 820, 상부장도), 서랍 3단 → 2단(유로 3단은 600 까지)으로 바꿔 받는다.
  //   예전엔 벽 끝이 없는 줄(ㄷ자 가운데 줄 · 냉장고 옆)에서 그 폭이 휠라로 장 사이에 남았다(사용자 2026-11-09 「휠라는 장사이에 배치하는게 아니야」)
  const SIB: Record<string, string> = { cook1: 'cook2', cook2: 'cook1', wall1: 'wall2', wall2: 'wall1', drawer3: 'drawer2' };
  const sibFor = (x: Item, w: number): string | null => {
    const s = SIB[x.key], m = s ? mods(s) : undefined;
    if (!s || !m || x.tag === 'dish') return null;
    const o = W(s), lo = Math.max(m.nstd && m.wmin ? m.wmin : Math.min(...o), x.tag === 'hob' ? 600 : 300), hi = m.nstd && m.wmax ? m.wmax : Math.max(...o);
    return (m.nstd ? w >= lo && w <= hi : o.includes(w)) ? s : null;   // 비규격이 안 되는 짝 장은 규격 폭일 때만
  };
  const swapTake = (list: Item[], left: number): number => {
    for (const x of byPriority(list, left > 0)) {
      const s = left ? sibFor(x, x.w + left) : null;
      if (!s) continue;
      x.key = s; x.w += left; left = 0;
    }
    return left;
  };
  /** 한 줄(빈틈없이 이어진 장들)의 휠라 정리 — 휠라는 벽과 닿는 끝(atStart · atEnd)에만 하나씩, 폭 50 ~ 150.
   *  모자라면 옆 장을 줄이고 남으면 장을 늘린다. 벽에 닿지 않는 끝(EP · 코너 · 창 · 문 · 아일랜드)에는 두지 않는다 — 그 폭은 장이 받고,
   *  장 범위를 넘으면 1도어 ↔ 2도어, 그래도 남으면(300 이상) 장을 하나 더 넣는다. mk = 그 줄 휠라 */
  const endFill = (g: Item[], atStart: boolean, atEnd: boolean, mk: (w: number, nb?: Item) => Item) => {
    const fills = g.filter((x) => /fill/.test(x.key)), rest = g.filter((x) => !fills.includes(x));
    if (!rest.length) return;
    const s0 = g[0].t, s1 = g[g.length - 1].t + g[g.length - 1].w;
    const k = (atStart ? 1 : 0) + (atEnd ? 1 : 0);
    const F = fills.reduce((sum, x) => sum + x.w, 0);
    // 장 폭 바꾸기 — 여닫이장 → 서랍장 → 식세 · 싱크 · 쿡탑장 순, 같은 등급이면 벽 끝에서 가까운 장부터
    const resizable = (x: Item) => !!rangeOf(x);
    const adjust = (order: Item[], delta: number) => {
      for (const x of byPriority(order, delta > 0)) {   // 키울 때는 역방향(식세 · 싱크 · 쿡탑장 먼저)
        if (!delta) break;
        if (!resizable(x)) continue;
        const r = rangeOf(x)!, nw = Math.max(r[0], Math.min(r[1], x.w + delta));
        delta -= nw - x.w; x.w = nw;
      }
      return delta;
    };
    const w0 = rest.map((x) => ({ key: x.key, w: x.w }));
    let per = k ? Math.max(50, Math.min(150, Math.round(F / k / 10) * 10)) : 0;
    let left = adjust(k && atStart && !atEnd ? rest : rest.slice().reverse(), F - per * k);   // 휠라와의 차이 → 장 폭
    // 장이 다 못 받은 만큼은 휠라가 (30 ~ 150), 그래도 남으면 1도어 ↔ 2도어
    if (left && k) { const p2 = Math.max(FILL_MIN, Math.min(FILL_MAX, per + Math.round(left / k / 10) * 10)); left -= (p2 - per) * k; per = p2; }
    if (left) left = swapTake(rest, left);
    let extra: Item | null = null;
    if (!k && left > 0 && left < 300) {
      // 줄 양 끝이 벽이 아니라(EP · 키큰장 · 후드) 휠라를 벽 끝으로 못 보내는데 장도 다 못 받으면 — 장 사이 휠라 대신(사용자 2026-11-09 「휠라는 장사이에 배치하는게 아니야」 ·
      // 2026-11-11 「휠라로 조절이 안될때 배치룰 순서대로 장의 사이즈를 조절」) 장들을 규칙 순서로 줄여 300 짜리 1도어장 하나를 더 넣는다. 못 줄이면 아래에서 그대로 둔다
      const back = adjust(rest.slice().reverse(), -(300 - left));
      if (!back) left = 300;
      else rest.forEach((x, i) => { x.key = w0[i].key; x.w = w0[i].w; });
    }
    if (!k && left >= 300) {
      const r0 = rest[rest.length - 1], key = r0.level === 'wall' ? (left > 600 ? 'wall2' : 'wall1') : left > 600 ? 'cook2' : 'cook1', m = mods(key);
      const hi = m ? (m.nstd && m.wmax ? m.wmax : Math.max(...W(key))) : 0;
      if (left <= hi) { extra = { key, level: r0.level, frame: r0.frame, t: 0, w: left, wall: r0.wall, ...(r0.tag === 'island' ? { tag: 'island' } : {}), ...(r0.ov?.NSTD_H ? { ov: { NSTD_H: r0.ov.NSTD_H } } : {}) }; left = 0; }
    }
    if (!k && left) { rest.forEach((x, i) => { x.key = w0[i].key; x.w = w0[i].w; }); return; }   // 벽 없는 줄인데 장이 못 받으면 그대로
    for (const f of fills) items.splice(items.indexOf(f), 1);
    if (extra) items.push(extra);
    const seq = [...(atStart ? [mk(per, rest[0])] : []), ...rest, ...(extra ? [extra] : []), ...(atEnd ? [mk(per, rest[rest.length - 1])] : [])];
    for (const x of seq) if (/fill/.test(x.key)) items.push(x);
    // 남은 몇 mm 는 끝 휠라에 더해 줄 길이를 맞춘다
    const sum = seq.reduce((a, x) => a + x.w, 0), gap = (s1 - s0) - sum;
    if (gap) { const f = seq.find((x) => /fill/.test(x.key)); if (f) f.w += gap; else { const r0 = rest.find(resizable); if (r0) r0.w += gap; } }
    let t = s0;
    for (const x of seq) { x.t = t; t += x.w; }
  };
  /** 빈틈없이 이어진 장끼리 묶기 */
  const runsOf = (pick: (x: Item) => boolean): Item[][] => {
    const groups: Item[][] = [];
    for (const x of items.filter(pick).sort((p, q) => p.t - q.t)) { const g = groups[groups.length - 1]; if (g && Math.abs(g[g.length - 1].t + g[g.length - 1].w - x.t) < 1) g.push(x); else groups.push([x]); }
    return groups;
  };
  for (const run of runs) {
    for (const lv of ['base', 'wall'] as const) {
      const pick = (x: Item) => x.frame === run.frame && x.level === lv && x.tag !== 'ep' && !/^corner|^wallCorner|^fridgeTop/.test(x.key);
      // 휠라 — 옆 장이 낮은 상부장(창 위)이면 그 높이를 따른다
      const mk = (w: number, nb?: Item): Item => ({ key: lv === 'wall' ? 'wfill50' : 'bfill50', level: lv, frame: run.frame, t: 0, w, wall: run.wall, ...(nb?.ov?.NSTD_H ? { ov: { STD_YN: 'true', NSTD_H: nb.ov.NSTD_H } } : {}) });
      const wallS = prevWall(run.wall) !== d.openWall || d.wing.b >= BASE_D, wallE = nextWall(run.wall) !== d.openWall || d.wing.a >= BASE_D;
      for (const g of runsOf(pick)) endFill(g, g[0].t <= 1 && wallS, g[g.length - 1].t + g[g.length - 1].w >= run.L - 1 && wallE, mk);
    }
    const hob = items.find((x) => x.tag === 'hob' && x.frame === run.frame), hood = items.find((x) => x.key === 'hood' && x.frame === run.frame);
    if (hob && hood) {
      const dd = Math.round(hob.t + hob.w / 2 - (hood.t + hood.w / 2));
      // 일부러 민 후드(빈틈 메우기)는 쿡탑을 덮는 한 가운데로 되돌리지 않는다
      if (dd && !(HOOD_SLID.has(hood) && Math.abs(dd) <= Math.max(0, (hood.w - hob.w) / 2))) {
        // 같은 높이 상부장끼리만 — 창 위 낮은 상부장(NSTD_H)까지 묶으면 그 사이에 키 큰 휠라가 끼었다
        const ug = rowGroup(items, hood, (x) => x.level === 'wall' && x.tag !== 'ep' && !x.key.startsWith('wallCorner') && x.key !== 'fridgeTop' && !x.ov?.NSTD_H);
        // 휠라는 벽에 닿는 끝에만 — 냉장고 윗장 · 코너 · EP 쪽 끝은 장이 받는다(예전엔 냉장고 윗장 옆에 휠라가 생겼다)
        const wallS = prevWall(run.wall) !== d.openWall || d.wing.b >= BASE_D, wallE = nextWall(run.wall) !== d.openWall || d.wing.a >= BASE_D;
        const fo: [boolean, boolean] = [ug[0].t <= 1 && wallS, ug[ug.length - 1].t + ug[ug.length - 1].w >= run.L - 1 && wallE];
        const pl = nudge(ug, hood, dd, rangeOf, (w) => ({ key: 'wfill50', level: 'wall', frame: run.frame, t: 0, w, wall: run.wall }), fo, sibFor);
        if (pl) {
          for (const x of pl.remove) items.splice(items.indexOf(x), 1);
          items.push(...pl.add);
          for (const [x, w] of pl.w) x.w = w;
          for (const [x, tt] of pl.t) x.t = tt;
        } else {
          // 줄 길이 그대로는 안 될 때 — 후드가 가는 쪽 반대 끝이 EP(창 · 문 옆 드러난 끝)면 EP 까지 함께 옮겨 그 빈 쪽을 넓히고,
          //   후드 앞쪽 장들이 그만큼 줄어든다(ㄷ자 좁은 방 — 쿡탑장이 2도어 820 으로 넓어지면 후드가 110 비켜 있었다)
          //   EP 없이 빈 곳(창 위 · 오픈 선반 자리)에 닿은 끝도 같다. 벽에 닿은 끝(줄 처음 · 끝)은 벽에서 떨어지므로 하지 않는다
          const i = ug.indexOf(hood), a = ug[0], z = ug[ug.length - 1];
          const at = dd > 0 ? a.t : z.t + z.w, onWall = dd > 0 ? at <= 1 : at >= run.L - 1;
          const touch = items.filter((x) => x.frame === run.frame && (x.level === 'wall' || x.level === 'tall') && !ug.includes(x) && (dd > 0 ? Math.abs(x.t + x.w - at) < 1 : Math.abs(x.t - at) < 1));
          const ep = touch.find((x) => x.tag === 'ep'), free = !onWall && (touch.length === 0 || (touch.length === 1 && !!ep));
          const give = dd > 0 ? ug.slice(i + 1) : ug.slice(0, i), keep = dd > 0 ? ug.slice(0, i + 1) : ug.slice(i);
          const w0 = give.map((x) => ({ key: x.key, w: x.w }));
          let rem = -Math.abs(dd);
          for (const x of byPriority(dd > 0 ? give : give.slice().reverse())) {
            const r = rem ? rangeOf(x) : null;
            if (!r) continue;
            const nw = Math.max(r[0], Math.min(r[1], x.w + rem));
            rem -= nw - x.w; x.w = nw;
          }
          if (rem) rem = swapTake(give, rem);
          if (!free || !give.length || rem) give.forEach((x, k) => { x.key = w0[k].key; x.w = w0[k].w; });
          else {
            if (ep) ep.t += dd;
            for (const x of keep) x.t += dd;
            let t = dd > 0 ? hood.t + hood.w : a.t;
            for (const x of give) { x.t = t; t += x.w; }
          }
        }
      }
    }
    if (hob) hobP = P(run.frame, hob.t + hob.w / 2, BASE_D / 2);
    const sk = items.find((x) => x.tag === 'sink' && x.frame === run.frame);
    if (sk) sinkP = P(run.frame, sk.t + sk.w / 2, BASE_D / 2);
  }
  applyNonStandard(items, mods);

  // 아일랜드 장 — 앞 줄 하부장 · 끝 EP · 뒤 FIX 도어(수납 많이 = 뒤에도 하부장)
  let islandNote = '';
  if (island) {
    const f = island.frame, len = island.len, attEnd = island.attachedEnd;
    island.style = islStyle;
    let c0 = 0, c1 = len;
    // 끝 — EP. 통판 마감은 그 자리를 상판 재질 판이 막는다(3D)
    if (attEnd !== 0) { if (islStyle !== 'waterfall') items.push(ep('epB', f, 0)); c0 = 20; }
    if (attEnd !== 1) { if (islStyle !== 'waterfall') items.push(ep('epB', f, len - 20)); c1 = len - 20; }
    // 붙인 끝 — 벽 코너처럼 코너장 휠라 꺾임판 자리(CORNER_D − BASE_D = 50)를 비우고 장을 놓는다. 꺾임판 · 그 위 찬넬이 벽 장 찬넬과 이 줄 찬넬을 잇는다
    //   (예전엔 600 에서 바로 시작해 꺾임판이 섬 장과 겹치고 찬넬은 덧댄 조각으로만 이어졌다). FIX 면은 끝까지(fx0 · fx1)
    const fx0 = c0, fx1 = c1, CG = CORNER_D - BASE_D;
    const bk0 = attEnd === 0 && island.corner2 ? CG : c0, bk1 = attEnd === 1 && island.corner2 ? len - CG : c1;
    if (island.corner) { if (attEnd === 0) c0 = CG; else c1 = len - CG; }
    // 코너장이 아일랜드 쪽 — 벽에서부터 코너장(틀 = 폭 + 100). 왼쪽 끝(t 0)이면 L · 오른쪽 끝이면 R (벽 줄 코너와 같은 규칙)
    if (island.cornerIn) {
      const w = island.cornerIn.w;
      if (attEnd === 0) { items.push({ key: 'cornerL', level: 'base', frame: f, t: 0, w }); c0 = w + 100; }
      else { items.push({ key: 'cornerR', level: 'base', frame: f, t: len - w - 100, w }); c1 = len - w - 100; }
      storageMM += w;
    }
    let cur = c0, i = 0;
    const front = (to: number) => {
      for (const w of fillGap(to - cur, baseOpts, baseMax)) {
        items.push({ key: w <= 150 ? pickBase(w, i) : i % 2 === 0 && W('drawer3').includes(w) ? 'drawer3' : pickBase(w, i), level: 'base', frame: f, t: cur, w, tag: 'island' });
        storageMM += w > 75 ? w : 0; cur += w; i++;
      }
    };
    // 아일랜드로 옮긴 싱크 · 식기세척기 · 쿡탑 — 가운데 자리(c) 순서로 놓고, 앞뒤 틈은 휠라 하나(150) 이하 · 장 하나(300) 이상이 되게 민다.
    //   식기세척기는 따로 옮기지 않았으면 싱크 옆 넓은 쪽(쿡탑이 있으면 그 반대쪽). 다 안 들어가면 식기세척기부터 뺀다
    {
      // 덩어리 — 따로 옮기지 않은 식기세척기는 싱크와 한 덩어리(늘 맞붙게)
      type Part = { key: string; w: number; tag: 'sink' | 'dish' | 'hob' };
      type Block = { parts: Part[]; c: number };
      const fxs = useFix ? d.fix ?? {} : {};
      const wOf = (b: Block) => b.parts.reduce((sum, x) => sum + x.w, 0);
      const sinkPart: Part = { key: 'sink', w: sinkW, tag: 'sink' }, dishPart: Part = { key: 'dish', w: 600, tag: 'dish' };
      const blocks: Block[] = [];
      const dishOk = dishOnIsland && !!mods('dish');
      if (sinkOnIsland) {
        const sc = fxs.sink!.c;
        if (dishOk && !fxs.dish?.island) {
          // 싱크 옆 넓은 쪽 — 쿡탑도 아일랜드면 쿡탑 반대쪽(열 나는 기기에서 떨어지게)
          const right = hobOnIsland ? fxs.hob!.c < sc : c1 - (sc + sinkW / 2) >= sc - sinkW / 2 - c0;
          blocks.push({ parts: right ? [sinkPart, dishPart] : [dishPart, sinkPart], c: sc + (right ? 300 : -300) });
        } else blocks.push({ parts: [sinkPart], c: sc });
      }
      if (hobOnIsland) blocks.push({ parts: [{ key: 'cook2', w: 900, tag: 'hob' }], c: fxs.hob!.c });
      if (dishOk && fxs.dish?.island) blocks.push({ parts: [dishPart], c: fxs.dish.c });
      const has = (tag: Part['tag']) => blocks.some((b) => b.parts.some((x) => x.tag === tag));
      const fits = () => blocks.reduce((sum, b) => sum + wOf(b), 0) + (has('sink') && has('hob') ? 300 : 0) <= c1 - c0;
      if (!fits() && has('dish')) {
        for (const b of blocks) { const i = b.parts.findIndex((x) => x.tag === 'dish'); if (i >= 0) { if (b.parts.length > 1) b.c += i === 0 ? 300 : -300; b.parts.splice(i, 1); } }
        for (let i = blocks.length - 1; i >= 0; i--) if (!blocks[i].parts.length) blocks.splice(i, 1);
        warnings.push('아일랜드가 짧아 식기세척기장을 뺐습니다 — 아일랜드 길이를 늘리면 싱크 옆에 들어갑니다');
      }
      // 그래도 넘치면 쿡탑부터 뺀다(이 안은 버려지고 autoPlan 이 쿡탑을 벽 줄로 다시 잡는다)
      for (const tag of ['hob', 'sink'] as const) if (!fits() && has(tag)) blocks.splice(blocks.findIndex((b) => b.parts.some((x) => x.tag === tag)), 1);
      blocks.sort((p1, p2) => p1.c - p2.c);
      const ok = (g: number) => g <= 150 || g >= 300;
      let x = c0;
      const placed: { b: Block; t: number }[] = [];
      blocks.forEach((b, i) => {
        const bw = wOf(b), rest = blocks.slice(i + 1).reduce((sum, q) => sum + wOf(q), 0), hi = c1 - rest - bw;
        let t = Math.max(x, Math.min(hi, Math.round((b.c - bw / 2) / 10) * 10));
        if (!ok(t - x)) t = t - x < 225 ? x : Math.min(hi, x + 300);
        if (i === blocks.length - 1 && !ok(c1 - t - bw)) t = c1 - t - bw < 225 ? c1 - bw : Math.max(x, c1 - bw - 300);
        t = Math.max(x, Math.min(hi, t));
        placed.push({ b, t }); x = t + bw;
      });
      for (const { b, t } of placed) {
        front(t);
        for (const it of b.parts) {
          items.push({ key: it.key, level: 'base', frame: f, t: cur, w: it.w, tag: it.tag });
          if (it.tag === 'sink') sinkP = P(f, cur + it.w / 2, BASE_D / 2);
          if (it.tag === 'hob') hobP = P(f, cur + it.w / 2, BASE_D / 2);
          cur += it.w;
        }
      }
      if (has('hob')) reasons.push('쿡탑을 아일랜드에 — 후드는 천장형으로 따로');
      if (has('sink')) reasons.push(`싱크를 아일랜드에${has('dish') ? ' · 식기세척기 옆에' : ''} — 급수 · 배수는 바닥 속으로(설비 보기)`);
    }
    front(c1);
    const bf: Frame = { o: P(f, len, 0), dir: [-f.dir[0], -f.dir[1]], n: [-f.n[0], -f.n[1]] };
    let bc = len - c1;
    if (twoSided) {
      // 뒤 줄 양끝 EP — 앞 줄 EP 와 등을 맞대 아일랜드 끝을 앞뒤 전체 깊이로 막는다(예전엔 뒤 줄 끝 20 이 비었다)
      //   뒤 줄은 거꾸로 선 줄이라 앞 t 0 끝 = 뒤 t len − 20
      if (attEnd !== 0) items.push(ep('epB', bf, len - 20));
      if (attEnd !== 1) items.push(ep('epB', bf, 0));
      let j = 1;
      bc = len - bk1;
      for (const w of fillGap(bk1 - bk0, baseOpts, baseMax)) {
        items.push({ key: w <= 150 ? pickBase(w, j) : W('drawer3').includes(w) && j % 2 ? 'drawer3' : pickBase(w, j), level: 'base', frame: bf, t: bc, w, tag: 'island' });
        storageMM += w > 75 ? w : 0; bc += w; j++;
      }
    } else {
      // 뒤 FIX 도어 — 원본 FIX 도어(도어 변수 = 지금 그레이드 도어). 원본 폭에 없는 끝 조각은 같은 재질 판
      const fixOpts = W('fix').filter((x) => x >= 200);
      bc = len - fx1;
      // 높이 — 섬 장 몸통(걸레받이 위 ~ 상판 밑 768)에 맞춘다. 원본은 규격 폭이면 H(EO −36 · KB −172), 비규격 폭(STD_YN)이면 NSTD_H(EO −178 · KB −172)로
      //   판 높이를 내서, 예전엔 비규격 한 장만 낮았고(사용자 「픽스도어 길이가 안 맞는다」) KB 는 전부 630 이었다 → 전부 비규격 높이로 통일(실측 tools/_probe-fixh.ts)
      const fixNH = String(768 + (series === 'KB' ? 172 : 178));
      for (const w of fillGap(fx1 - fx0, fixOpts, (x) => (x >= 200 ? 600 : 150))) {
        items.push({ key: w >= 150 ? 'fix' : 'fixFill', level: 'base', frame: bf, t: bc, w, tag: 'fix', ov: { NSTD_H: fixNH } });
        bc += w;
      }
    }
    // 아일랜드엔 벽 끝이 없다 — 휠라 없이 장이 그 폭을 받는다(쿡탑 앞뒤 틈 · 끝맞춤에 남던 휠라)
    const imk = (w: number): Item => ({ key: 'bfill50', level: 'base', frame: f, t: 0, w, tag: 'island' });
    for (const fr of twoSided ? [f, bf] : [f]) for (const g of runsOf((x) => x.frame === fr && x.level === 'base' && x.tag !== 'ep' && x.tag !== 'fix' && !/^corner/.test(x.key))) endFill(g, false, false, imk);
    for (const x of items) if (x.frame === f && (x.tag === 'sink' || x.tag === 'hob')) { const q = P(f, x.t + x.w / 2, BASE_D / 2); if (x.tag === 'sink') sinkP = q; else hobP = q; }
    // 싱크 · 쿡탑을 아일랜드에 둔 경우 — 벽 줄 단계에선 싱크 · 쿡탑이 아직 없어 식기세척기 · 오븐을 붙이지 못했다.
    //   섬에 자리가 없으면 가장 가까운 벽 줄 하부장 자리로(일반 장을 600 + 나머지로 나눠서라도 — 사용자 2026-12-04 「싱크장, 조리장, 오븐장, 식기세척기 등은 꼭 넣도록해」)
    {
      const iSink = items.find((x) => x.tag === 'sink' && x.frame === f), iHob = items.find((x) => x.tag === 'hob' && x.frame === f);
      if (iSink && st.dish && mods('dish') && !items.some((x) => x.tag === 'dish')) {
        const dw = near600(iSink) ?? carve600(iSink);
        if (dw) {
          dw.key = 'dish'; dw.tag = 'dish'; dw.ov = undefined;
          for (let k = warnings.length - 1; k >= 0; k--) if (/식기세척기장을 뺐습니다/.test(warnings[k])) warnings.splice(k, 1);
          reasons.push('식기세척기장 — 아일랜드엔 자리가 없어 가장 가까운 벽 줄 하부장 자리에');
        }
      }
      if (iHob && mods('oven') && W('oven').includes(600) && !items.some((x) => x.key === 'oven')) {
        const ov = near600(iHob) ?? carve600(iHob);
        if (ov) { ov.key = 'oven'; ov.ov = undefined; reasons.push('빌트인 오븐장 — 아일랜드엔 자리가 없어 가장 가까운 벽 줄 하부장 자리에'); }
        else warnings.push('오븐장을 넣을 600 하부장 자리가 없어 뺐습니다');
      }
    }
    const z0 = twoSided ? -COUNTER_D : -(20 + cfg.over);
    const cGap = island.cornerIn ? 0 : COUNTER_D - BASE_D;   // 코너장이 아일랜드 쪽이면 상판이 벽까지
    counters.push({ frame: f, t0: attEnd === 0 ? cGap : 0, t1: attEnd === 1 ? len - cGap : len, z0, z1: COUNTER_D, island: true });
    counterMM += len;
    if (island.corner) reasons.push(`아일랜드를 ${wallName(d.openWall, island.attached!)} 장에 붙임 — 붙인 자리에 코너장을 넣어 ㄱ자로 연결`);
    if (island.cornerIn) reasons.push(`아일랜드를 ${wallName(d.openWall, island.attached!)} 장 줄 끝에 붙임 — 아일랜드 첫 장을 코너장으로, 벽까지 이어 ㄱ자로 연결`);
    const styleNote = islStyle === 'waterfall' ? ' · 양끝 통판 마감' : islStyle === 'table' ? ` · 끝에 연계형 식탁 ${ISLAND_TABLE.len}×${ISLAND_TABLE.w}` : islStyle === 'round' ? ` · 끝에 원형 식탁 Ø${ISLAND_TABLE.round}` : '';
    islandNote = (twoSided ? `아일랜드 ${len}mm — 양면 수납` : `아일랜드 ${len}mm — 뒤 FIX 도어${cfg.over >= 200 ? `, 상판 ${cfg.over}mm 내밀어 의자 자리` : ''}`) + styleNote;
    // 식탁이 붙는 끝(붙지 않은 끝) — 방 밖 검사에 식탁 자리까지
    const ext = islStyle === 'table' ? ISLAND_TABLE.len : islStyle === 'round' ? ISLAND_TABLE.round - ISLAND_TABLE.overlap : 0;
    const te0 = attEnd === 1 ? -ext : 0, te1 = attEnd === 1 ? len : len + ext;
    const corners = [[te0, z0], [te1, z0], [te1, COUNTER_D], [te0, COUNTER_D]].map(([t, z]) => P(f, t, z));
    if (corners.some(([x, z]) => x < -1 || z < -1 || x > room.w + 1 || z > room.d + 1)) warnings.push('아일랜드가 방 밖으로 나갑니다');
    if (hobOnIsland && len < clear.hobIsland) warnings.push(`쿡탑을 넣은 아일랜드가 ${len}mm — 기준 ${clear.hobIsland}mm보다 짧습니다(방이 좁아 줄였어요)`);
  }

  // 30 미만 휠라 — 끝맞춤 몇 mm · 고정 장 사이 좁은 틈이 남긴 것. 옆 장을 줄여 30 으로, 안 되면 빼고 옆 장이 받는다(원본 휠라 모델이 30 미만이면 깨진다)
  widenThinFills(items, rangeOf, (x) => x.tag !== 'ep' && !/^corner|^wallCorner|^fridgeTop/.test(x.key));
  // 코너장 L — 원본 틀 폭은 W + 100 이고 몸통이 오른쪽(100 ~ W+100)에 있다(코너 쪽 100 은 빈 틈). R 은 몸통이 왼쪽(0 ~ W).
  // 자리 계산은 틀 시작 기준이므로 L 은 장 자리(t)를 몸통 시작으로 100 옮긴다 — 걸레받이 · 찬넬 · 고르기 상자가 몸통에 맞게
  for (const it of items) if (it.key === 'cornerL') it.t += 100;
  applyNonStandard(items, mods);
  // 쿡탑 양옆 · 싱크볼 좌우 상판 여유(기준 clearOf) — 모자라면 알림, 점수는 한 쪽마다 5% 깎는다(15% 까지)
  const short = sideGaps(d, { items, counters }).filter((g) => !g.ok);
  for (const what of ['hob', 'sink'] as const) {
    const gs = short.filter((g) => g.what === what);
    if (gs.length) warnings.push(`${what === 'hob' ? '쿡탑' : '싱크볼'} 옆 상판 여유 ${gs.map((g) => `${g.free}mm`).join(' · ')} — 기준 ${gs[0].need}mm`);
  }
  const clearPen = Math.max(0.85, 1 - 0.05 * short.length);
  // 점수
  const dist = (p?: [number, number], q?: [number, number]) => (p && q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : NaN);
  if (!sinkP) return null;
  const legs = [dist(sinkP, hobP), dist(hobP, fridgeP), dist(fridgeP, sinkP)];
  const tri = legs.every((x) => !Number.isNaN(x)) ? legs.reduce((s, x) => s + x, 0) : NaN;
  const triScore = Number.isNaN(tri) ? 0.6 : tri < 3600 ? 0.5 + 0.5 * tri / 3600 : tri <= 6600 ? 1 : Math.max(0, 1 - (tri - 6600) / 4000);
  const prep = sinkP && hobP ? Math.abs(dist(sinkP, hobP)) - 950 : 0;
  const prepScore = prep >= 600 ? 1 : Math.max(0, prep / 600);
  const door = d.openings.find((o) => o.kind === 'door' && isKitchenWall(o.wall));
  const doorP = door && isKitchenWall(door.wall) ? wallPoint(room, door.wall, door.t + door.w / 2, 0)
    : d.openWall != null ? wallPoint(room, d.openWall, wallLength(room, d.openWall) / 2, 0) : undefined;
  const flow = fridgeP && doorP ? Math.max(0, 1 - dist(fridgeP, doorP) / (room.w + room.d)) : 0.5;
  const storeNeed = { basic: 6000, cafe: 4000, storage: 11000 }[d.style];
  const storeScore = Math.min(1, storageMM / storeNeed);
  // 쿡탑 최종 자리로 다시 — 처음 자리로만 봐서, 구간 안으로 당겨지며 창 밑으로 들어간 쿡탑을 놓쳤다(2026-11-11 기본 냉장고 4도어에서 1위 안이
  // 쿡탑을 창 밑에 두고 후드도 없었다). 쿡탑 위에 후드를 달 수 없는 안(후드일체형 쿡탑 빼고)은 크게 감점 · 경고
  const hobIt = items.find((x) => x.tag === 'hob' && x.wall != null);
  if (hobIt && d.openings.some((o) => o.kind === 'window' && o.wall === hobIt.wall && hobIt.t < o.t + o.w + 300 && hobIt.t + hobIt.w > o.t - 300)) hobUnderWindow = true;
  const noHood = !!hobIt && !/후드일체형/.test(applianceOf('hob', d.appliance?.hob)?.name ?? '') && !items.some((x) => x.key === 'hood' && x.frame === hobIt.frame);
  if (noHood) warnings.push('쿡탑 위에 후드를 달 자리가 없습니다(창 · 문 · 상부장 자리) — 다른 배치안을 고르세요');
  const light = (sinkUnderWindow ? 1 : 0.4) * (hobUnderWindow ? 0.5 : 1);
  // 냉장고장을 일부러 뺐으면(noFridge) 감점 · 경고 없음
  const islandBonus = (d.island ? (islandNote ? 1 : 0.7) : 1) * (fridgeP || d.noFridge ? 1 : 0.95);
  if (!fridgeP && !d.noFridge) warnings.push('냉장고장은 빼고 배치했습니다 — 길이가 모자라 싱크 · 식기세척기 · 쿡탑을 먼저 넣었어요. 냉장고는 따로 두세요');
  const metrics = { 작업삼각형: Math.round(triScore * 100), 조리공간: Math.round(prepScore * 100), 수납: Math.round(storeScore * 100), 채광: Math.round(light * 100), 동선: Math.round(flow * 100) };
  const wts = [...{ basic: [0.3, 0.2, 0.2, 0.15, 0.15], cafe: [0.25, 0.2, 0.1, 0.25, 0.2], storage: [0.2, 0.15, 0.4, 0.1, 0.15] }[d.style], 0];
  // 바라는 것 — 그 항목 가중을 올린다. 답답하지 않게 = 채광 + 개방감(벽 길이 대비 상부장이 적을수록 · 아일랜드 둘레 통로)
  const wants = d.wants ?? [];
  const wallLen = runs.reduce((s2, r) => s2 + (r.b - r.a), 0) || 1;
  const upperLen = items.filter((x) => x.level === 'wall' && x.wall != null && !/^ep|fill/.test(x.key)).reduce((s2, x) => s2 + x.w, 0);
  const openness = Math.max(0, Math.min(1, 1 - upperLen / wallLen + (d.island ? -0.1 : 0.1)));
  if (wants.includes('storage')) wts[2] *= 1.8;
  if (wants.includes('open')) { wts[3] *= 1.5; wts[5] = 0.25; }
  if (wants.includes('flow')) { wts[0] *= 1.6; wts[4] *= 1.6; }
  if (wants.includes('cook')) wts[1] *= 1.8;
  const wsum = wts.reduce((a2, b2) => a2 + b2, 0);
  const score = Math.round(100 * islandBonus * clearPen * (noHood ? 0.8 : 1) * (wts[0] * triScore + wts[1] * prepScore + wts[2] * storeScore + wts[3] * light + wts[4] * flow + wts[5] * openness) / wsum);
  if (wants.includes('open')) (metrics as Record<string, number>)['개방감'] = Math.round(openness * 100);
  if (wants.length) reasons.push(`바라는 것을 점수에 반영 — ${wants.map((w) => WANT_LABEL[w]).join(' · ')}`);

  if (!Number.isNaN(tri)) reasons.push(`작업 삼각형(싱크·쿡탑·냉장고) ${(tri / 1000).toFixed(1)}m — 권장 3.6~6.6m${tri >= 3600 && tri <= 6600 ? ' 안' : ' 밖'}`);
  if (sinkUnderWindow) reasons.push('싱크를 창 아래에 — 낮에 설거지 자리가 밝음');
  if (hobUnderWindow) warnings.push('쿡탑이 창 가까이 — 후드 · 커튼 화재 주의');
  if (prep > 0) reasons.push(`싱크와 쿡탑 사이 조리대 ${Math.round(prep / 10) * 10}mm${prep >= 600 ? '' : ' (600 이상 권장)'}`);
  reasons.push(`하부 조리대 ${(counterMM / 1000).toFixed(1)}m · 수납 ${STYLE[d.style].label} 기준 ${metrics.수납}%`);
  if (islandNote) reasons.push(islandNote);
  for (const o of d.openings) if (o.kind !== 'window' && o.kind !== 'door' && isKitchenWall(o.wall)) reasons.push(o.kind === 'bump' ? '돌출된 벽 앞은 비우고 배치' : o.kind === 'open' ? '트인 자리를 비우고 배치' : `${OPENING_INFO[o.kind].label} 입구를 비우고 배치`);

  const title = `${{ I: 'ㅡ자', L: 'ㄱ자', Lr: 'ㄱ자', U: 'ㄷ자', II: '11자', walls: '벽 선택' }[d.layout]} · ${v.walls.map((w) => wallName(d.openWall, w, true)).join('+')}${v.sinkAtWindow && sinkUnderWindow ? ' · 창가 싱크' : ''}`;
  return {
    id: `${v.walls.join('')}-${v.sinkRun}${v.hobRun}${v.fridgeRun}${v.fridgeEnd[0]}${v.sinkAtWindow ? 'w' : ''}${v.flip ? 'f' : ''}`,
    title, layout: d.layout, walls: v.walls, items, counters, splashes, sink: sinkP, hob: hobP, fridge: fridgeP, island, score, metrics, reasons, warnings,
    skips: runs.flatMap((r) => [...(r.cornerStart === 'skip' ? [{ wall: r.wall, end: 0 as const }] : []), ...(r.cornerEnd === 'skip' ? [{ wall: r.wall, end: 1 as const }] : [])]),
  };
}

/** 원본 규격 폭에 없는 폭 → 비규격(STD_YN=true · NSTD_W). 범위 밖이면 범위 끝으로 */
export function applyNonStandard(items: Item[], mods: (k: string) => ModuleDef | undefined) {
  for (const it of items) {
    const m = mods(it.key);
    if (!m?.W || it.tag === 'ep' || it.key === 'fridgeTop') continue;
    const std = m.W.options?.length ? m.W.options.includes(it.w) : (m.W.min ?? 0) <= it.w && it.w <= (m.W.max ?? Infinity);
    const ov = { ...(it.ov ?? {}) };
    delete ov.STD_YN; delete ov.NSTD_W;
    if (!std && m.nstd) { ov.STD_YN = 'true'; ov.NSTD_W = String(it.w); }
    // 비규격 높이(창 위 상부장 · 냉장고 윗장)는 STD_YN 이 있어야 먹는다. STD_YN 을 켜면 폭도 NSTD_W 로만 읽혀서(없으면 원본 기본 800) 폭을 같이 넣는다
    if (ov.NSTD_H || ov.NSTD_D) { ov.STD_YN = 'true'; ov.NSTD_W = String(it.w); }
    it.ov = Object.keys(ov).length ? ov : undefined;
  }
}

/* ───────── 벽 조합 후보 ───────── */
function wallSets(d: Design): WallId[][] {
  const all: WallId[] = ([0, 1, 2, 3] as WallId[]).filter((w) => w !== d.openWall);
  const freeLen = (w: WallId) => subtract(0, wallLength(d.room, w), blocks(d.openings, w, d.room).base).reduce((s, [a, b]) => s + b - a, 0);
  // 정면 = 트인 쪽(거실)에 서서 마주 보는 벽 — ㅡ자는 정면, ㄱ자는 정면 + 왼쪽/오른쪽, ㄷ자는 정면 + 양옆, 11자는 양옆
  const v = viewWalls(d.openWall), F = v.front;
  switch (d.layout) {
    case 'I': {
      if (freeLen(F) >= 2400) return [[F]];
      // 정면이 막혔으면(다용도실 · 서브주방 입구 등) 옆 벽
      return [v.left, v.right].filter((w) => w !== d.openWall && freeLen(w) >= 2400).map((w) => [w]);
    }
    // ㄱ자 = 왼쪽 + 정면 · ㄱ자 반대 = 정면 + 오른쪽 (예전엔 ㄱ자가 둘 다 후보로 내서 고른 모양과 다른 쪽이 나오기도 했다)
    case 'L': return ([[prevWall(F), F]] as WallId[][]).filter((p) => p.every((w) => w !== d.openWall && freeLen(w) >= 1500));
    case 'Lr': return ([[F, nextWall(F)]] as WallId[][]).filter((p) => p.every((w) => w !== d.openWall && freeLen(w) >= 1500));
    case 'U': return ([[prevWall(F), F, nextWall(F)]] as WallId[][]).filter((p) => p.every((w) => w !== d.openWall && freeLen(w) >= 1200));
    case 'II': return ([[v.left, v.right]] as WallId[][]).filter((p) => wallLength(d.room, F) >= 600 * 2 + 1000 && p.every((w) => w !== d.openWall && freeLen(w) >= 1500)).map((p) => orderWalls(p));
    default: { const ws = d.walls.filter((w) => w !== d.openWall); return ws.length ? [orderWalls(ws)] : []; }
  }
}
/** 벽 선택을 시계 방향으로 이어지게 — 끊긴 곳에서 시작 */
function orderWalls(ws: WallId[]): WallId[] {
  const set = new Set(ws);
  const start = ws.find((w) => !set.has(prevWall(w))) ?? ws[0];
  const out: WallId[] = [];
  let w = start;
  for (let i = 0; i < 4; i++) { if (set.has(w)) out.push(w); w = nextWall(w); }
  return out;
}

export function autoPlan(d0: Design, cat: KitchenCatalog, series: Series, max = 4): Candidate[] {
  // 장은 mm 정수로만 — 설계 값(방 크기 · 싱크/쿡탑 자리 · 개구부)에 소수점이 섞이면 그 값을 물려받아 1117.5 같은 폭이 나왔다(사용자 2026-11-19 「장은 소수점으로 설계되면 안돼」).
  //   받은 설계는 건드리지 않고 정수로 고친 사본으로 배치한다
  // 주방 실내 벽 창(flex)은 낮은 창으로 보고 배치 — 장이 앞에 놓이면 낮은 창, 아니면 바닥 창(kitchenWindows, 사용자 2026-12-04)
  let d = roundDesign({ ...d0, room: { ...d0.room }, openings: flexLow(d0.openings), ...(d0.fix ? { fix: { ...d0.fix } } : {}), ...(d0.runLen ? { runLen: JSON.parse(JSON.stringify(d0.runLen)) } : {}) });
  // 아일랜드를 끄면 아일랜드에 둔 싱크 · 식세 · 쿡탑 자리는 자동(벽 줄)으로
  if (!d.island && d.fix && Object.values(d.fix).some((v) => v?.island)) d = { ...d, fix: Object.fromEntries(Object.entries(d.fix).filter(([, v]) => !v?.island)) };
  let out = collect(d, cat, series, true);
  // 싱크 · 쿡탑을 둘 다 아일랜드로 옮겼는데 아일랜드가 짧으면 — 싱크만 아일랜드에, 쿡탑은 벽 줄로
  if (!out.length && d.fix?.sink?.island && d.fix.hob?.island) {
    const d2 = { ...d, fix: { ...d.fix } };
    delete d2.fix.hob;
    out = collect(d2, cat, series, true);
    for (const c of out) c.warnings.unshift('아일랜드가 짧아 쿡탑은 벽 줄에 두었습니다 — 싱크와 쿡탑을 같이 두려면 아일랜드를 늘려 보세요');
  }
  // 도면 상판 길이(runLen)로는 정한 자리(싱크 · 쿡탑)가 안 들어가면 — 길이를 풀고 자리를 지킨다. 도면 상판은 실제 장(깊이 600)보다 얕게(400) 그려져
  //   구석장까지 넣으면 모자랐다(t3: 오른쪽 상판 1,642 에 구석장 + 싱크). 자리를 버리는 것보다 줄을 늘리는 쪽이 도면에 가깝다(사용자 2026-11-18)
  //   먼저 싱크 · 쿡탑이 든 벽 줄만 300 씩 늘려 본다(벽 끝까지) — 다른 벽 줄까지 다 풀면 도면에서 비워 둔 창 앞 · 벽 끝에도 장이 찼다
  //   (nine1: 구석 설비 칸을 코너장 자리로 넣자 오른쪽 줄 2,260 에 코너장 + 쿡탑 + 반도형이 140 모자라, 위 줄까지 벽 끝으로 늘어 창 앞을 막음 — 사용자 2026-12-04)
  if (!out.length && d.fix && Object.keys(d.fix).length && d.runLen && Object.keys(d.runLen).length) {
    const fw = [...new Set(Object.values(d.fix).filter((v) => v && !v.island).map((v) => v!.wall))].filter((w) => d.runLen?.[w]?.len);
    for (let add = 300; !out.length && fw.length && add <= 3000; add += 300) {
      const rl = JSON.parse(JSON.stringify(d.runLen)) as NonNullable<Design['runLen']>;
      let grew = false;
      for (const w of fw) { const [lo, hi] = cabSpan(d, w), full = hi - lo; if (rl[w]!.len < full) { rl[w]!.len = Math.min(full, rl[w]!.len + add); grew = true; } }
      if (!grew) break;
      out = collect({ ...d, runLen: rl }, cat, series, true);
      for (const c of out) c.warnings.unshift(`도면 상판 길이로는 싱크 · 쿡탑이 도면 자리에 안 들어가 그 벽 장 줄을 ${add}mm 늘렸습니다`);
    }
  }
  if (!out.length && d.fix && Object.keys(d.fix).length && d.runLen && Object.keys(d.runLen).length) {
    out = collect({ ...d, runLen: undefined }, cat, series, true);
    for (const c of out) c.warnings.unshift('도면 상판 길이로는 싱크 · 쿡탑이 도면 자리에 안 들어가 장 줄을 벽 끝까지 늘렸습니다');
  }
  // 옮긴 자리가 이 공간 구조와 맞지 않으면(그 벽에 장이 없음 · 아일랜드가 짧음) 무시하고 다시
  if (!out.length && d.fix && Object.keys(d.fix).length) {
    out = collect(d, cat, series, false);
    if (d.fix.sink?.island) for (const c of out) c.warnings.unshift('아일랜드에 싱크를 넣지 못해 벽 줄에 두었습니다 — 아일랜드 길이를 늘려 보세요');
  }
  // 코너 팬트리장을 켰는데 놓을 코너가 없으면(一자 · 코너 앞 문 · 창) 빼고 다시 — 배치 자체가 사라지지 않게
  if (!out.length && d.cornerPantry) {
    out = collect(d, cat, series, true, false);
    if (!out.length && d.fix && Object.keys(d.fix).length) out = collect(d, cat, series, false, false);
    for (const c of out) c.reasons.unshift('코너 팬트리장 — 놓을 수 있는 코너가 없어 뺐습니다(두 벽 모두 코너에서 1020 이 비어 있어야 함)');
  }
  // 끌어다 붙인 아일랜드 때문에 배치가 사라지면 — 붙이면 그 줄에 코너장(1,100)이 들어가 싱크 · 쿡탑 놓을 자리가 없는 좁은 주방.
  //   붙이지 않고 장 앞에 따로 두고 알린다(사용자 2026-11-16 「아일랜드를 붙여서 ㄷ자 형태를 만들려고했더니 오류가 났어」 — 배치안이 0개가 돼 화면이 비었다)
  if (!out.length && d.island && d.islandCfg.pos) {
    // 붙이면 그 줄 장이 코너장으로 바뀌며 붙어야 한다(사용자 2026-11-16 「아일랜드를 일반 밑장과 붙여서 연결할때는 코너장으로 바뀌고 붙어야해」)
    //   — 벽 줄에 자리가 없어진 싱크(안 되면 쿡탑)를 아일랜드로 옮겨서 붙인다. 옮긴 다른 자리(fix)와 안 맞으면 그 자리는 자동으로
    //   순서 — ① 장 줄을 따라 가까운 자리로 밀어서 ② 싱크를 아일랜드로 ③ 쿡탑을 아일랜드로(②③ 은 옮긴 다른 자리를 지키며)
    //   ④ ⑤ 그래도 안 되면 옮긴 다른 자리를 풀고 싱크 · 쿡탑 순서로. 뒤로 갈수록 사용자가 놓은 것에서 멀어진다
    //   미는 거리는 먼저 300 까지만 — 멀리(900) 밀면 놓은 자리의 모양(ㄷ자 끝 · 가운데)이 달라져서, 싱크 · 쿡탑을 옮기는 것보다 뒤에 둔다
    const pos = d.islandCfg.pos, n = ROT_N[pos.rot] ?? ROT_N[0];
    const at = { wall: 0 as WallId, c: 800, island: true };
    const NAME = { sink: '싱크를', hob: '쿡탑을' } as const;
    const others = (key: 'sink' | 'hob') => Object.keys(d.fix ?? {}).some((k) => k !== key);
    // 싱크 자리를 정해 뒀으면(도면 · 사용자) 쿡탑을 먼저 아일랜드로 — 싱크를 옮기면 정한 자리를 버리게 된다(사용자 2026-11-18 s0 도면 싱크가 아일랜드로 갔다)
    const sinkPinned = !!d.fix?.sink && !d.fix.sink.island;
    const order = (sinkPinned ? [[null, true], ['hob', true], ['sink', true], ['hob', false], ['sink', false]] : [[null, true], ['sink', true], ['hob', true], ['sink', false], ['hob', false]]) as [null | 'sink' | 'hob', boolean][];
    search: for (const far of [false, true]) for (const [key, keep] of order) {
      if (key && (d.fix?.[key]?.island || (!keep && !others(key)))) continue;
      for (const dl of far ? [450, -450, 600, -600, 750, -750, 900, -900] : [0, 150, -150, 300, -300]) {
        if (!key && !dl) continue;   // 그대로는 위에서 이미 해 봤다
        const dm = dl ? { ...d, islandCfg: { ...d.islandCfg, pos: { ...pos, x: pos.x + n[0] * dl, z: pos.z + n[1] * dl } } } : d;
        {
          const fix = !key ? d.fix : keep ? { ...(d.fix ?? {}), [key]: at } : { [key]: at };
          const got = collect({ ...dm, fix }, cat, series, true).filter((c) => c.island?.attached != null && (!key || c.items.some((x) => x.tag === key && x.wall == null)));
          if (!got.length) continue;
          const why = [dl ? `아일랜드를 장 줄 따라 ${Math.abs(dl)}mm 옮겨` : '', key ? `${NAME[key]} 아일랜드로 옮겨` : ''].filter(Boolean).join(' · ');
          for (const c of got) c.warnings.unshift(`아일랜드를 붙인 줄의 장이 코너장(1,100)으로 바뀌어 벽 줄에 싱크 · 쿡탑 · 냉장고 자리가 모자랍니다 — ${why} 붙였습니다`);
          out = got; break search;
        }
      }
    }
  }
  if (!out.length && d.island && d.islandCfg.pos) {
    out = collect(d, cat, series, true, undefined, true);
    if (!out.length && d.fix && Object.keys(d.fix).length) out = collect(d, cat, series, false, undefined, true);
    for (const c of out) c.warnings.unshift('아일랜드를 장에 붙이면 코너장(1,100)이 들어가 싱크 · 쿡탑 놓을 자리가 없어 붙이지 않고 따로 두었습니다 — 벽 줄이나 아일랜드를 늘려 보세요');
  }
  // 냉장고장 자리를 골랐으면 그 벽에 냉장고가 선 안만 — 점수가 낮다고 빠지면 고른 자리가 무시된 것처럼 보인다
  const fa = d.fridgeAt, honor = fa ? out.filter((c) => c.items.some((x) => x.tag === 'fridge' && x.wall === fa.wall)) : [];
  if (honor.length) out = honor;
  // 홀수 폭 장의 가운데 맞춤(c − w / 2)처럼 계산에서 생긴 0.5 도 남기지 않는다 — 자리 · 폭을 mm 정수로
  const top = pickTop(out, max);
  for (const c of top) for (const x of c.items) { const e = Math.round(x.t + x.w); x.t = Math.round(x.t); x.w = Math.max(1, e - x.t); }
  return top;
}
function collect(d: Design, cat: KitchenCatalog, series: Series, useFix: boolean, pantryOn = !!d.cornerPantry, noAttach = false): Candidate[] {
  const out: Candidate[] = [];
  const fx = useFix ? d.fix ?? {} : {};
  // 코너 팬트리장 — 체크(cornerPantry)한 대로만. 수납 많이를 고르면 체크가 켜진다(사용자 2026-11-05). 원본은 유로 계열에만 있다
  const hasPantry = cat.modules.some((m) => m.key === 'pantryCorner' && (m.series === series || m.series === '*'));
  const pantryOpts = hasPantry && pantryOn ? [true] : [false];
  for (const walls of wallSets(d)) {
    const n = walls.length;
    const tallI = walls.map((w, i) => ((d.tallOnly ?? []).includes(w) ? i : -1)).filter((i) => i >= 0);
    // 키큰장 줄만 있으면 싱크 · 쿡탑은 아일랜드에 — 「냉장고 · 키큰장 벽 + 싱크 · 쿡탑 아일랜드」 주방(u17 — 벽 줄이 키큰장뿐이라 안이 0개,
    //   사용자 2026-12-01 「부엌은 왜 배치 안하지?」). 아일랜드가 없으면 둘 곳이 없다
    const allTall = tallI.length >= n;
    if (allTall && !d.island) continue;
    const atIsland = { wall: 0 as WallId, c: 800, island: true };
    const dd = allTall ? { ...d, fix: { ...(d.fix ?? {}), sink: fx.sink?.island ? fx.sink : atIsland, hob: fx.hob?.island ? fx.hob : atIsland } } : d;
    const fxx = allTall ? dd.fix! : fx, useFixX = useFix || allTall;
    const sinkI = !!fxx.sink?.island;
    for (const sinkRun of sinkI ? [-1] : [...Array(n).keys()]) {
      if (!sinkI && fxx.sink && walls[sinkRun] !== fxx.sink.wall) continue;
      if (tallI.includes(sinkRun)) continue;
      // 쿡탑 — 싱크 줄 · 다음 줄 · 앞 줄(ㄷ자에서 싱크가 가운데 짧은 줄이면 쿡탑은 양옆 어느 쪽이든. 예전엔 다음 줄만 봐서
      //   다음 줄이 키큰장 줄이면 싱크를 도면 자리(가운데 줄)에 못 두고 아일랜드로 옮겼다 — 사용자 2026-11-18 s0 「새 공간에 맞춰서 새로 배치」)
      const hobRuns = fxx.hob?.island ? [-1] : fxx.hob ? walls.map((w, i) => (w === fxx.hob!.wall ? i : -1)).filter((i) => i >= 0) : n === 1 ? [0] : sinkI ? [...Array(n).keys()] : [...new Set([sinkRun, (sinkRun + 1) % n, (sinkRun + n - 1) % n])];
      for (const hobRun of hobRuns) {
        if (tallI.includes(hobRun)) continue;
        // 냉장고장 자리를 골랐으면 그 벽 · 그 끝만 (그 벽이 이 조합에 없으면 자동)
        const fa = useFix && d.fridgeAt && walls.includes(d.fridgeAt.wall) ? d.fridgeAt : null;
        for (const fridgeRun of fa ? [walls.indexOf(fa.wall)] : tallI.length ? tallI : [...new Set([0, n - 1])]) {
          for (const fridgeEnd of fa ? [fa.end] : (['start', 'end'] as const)) {
            for (const sinkAtWindow of fxx.sink ? [false] : [true, false]) {
              for (const flip of [false, true]) for (const pantry of pantryOpts) {
                const c = planOne(dd, cat, series, { walls, sinkRun, hobRun, fridgeRun, fridgeEnd, sinkAtWindow, flip, pantry }, useFixX, noAttach);
                if (c && c.items.some((x) => x.tag === 'hob') && (!pantry || c.items.some((x) => x.key === 'pantryCorner'))) out.push(c);
              }
            }
          }
        }
      }
    }
  }
  return out;
}
function pickTop(out: Candidate[], max: number): Candidate[] {
  // 점수순 · 벽 조합과 기능 배치가 겹치지 않게
  out.sort((a, b) => b.score - a.score);
  const seen = new Set<string>(), pick: Candidate[] = [];
  for (const c of out) {
    const sig = `${c.walls.join()}|${c.sink?.map((x) => Math.round(x / 300)).join()}|${c.hob?.map((x) => Math.round(x / 300)).join()}|${c.fridge?.map((x) => Math.round(x / 300)).join()}`;
    if (seen.has(sig)) continue;
    seen.add(sig); pick.push(c);
    if (pick.length >= max) break;
  }
  return pick;
}
