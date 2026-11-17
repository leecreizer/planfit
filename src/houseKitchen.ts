// 집 → 부엌 엔진 — 평면도에서 읽은 집(house.ts)의 주방 · 식당 방을 지금 부엌 엔진의 설계(Design)로 바꾼다.
// 주방 방의 바깥 테두리 네모 = 엔진 방(Design.room, 안쪽 크기). 엔진 원점 = 그 네모 안쪽 왼쪽 위(houseAt). 회전은 없다(집 축 = 엔진 축).
// 네모 안으로 튀어나온 칸 → 돌출(bump), 벽 없이 트인 곳 → 트인 쪽(openWall · 거실) 또는 트임(open), 도면 부엌 기호 → 배치 손잡이.
// 사용자 2026-11-16 「초기 셋팅은 도면에 맞춰서 배치 구성해줘」 · 설계 문서 6.3 · 6.4
import type { HouseInfo, HouseWall, P2 } from './house';
import { newId, nextWall, prevWall, wallLength, type Design, type MepPin, type Opening, type WallId } from './plan';
import { BASE_D } from './autoplan';

const TOL = 60;
const MARK_TOL = 300;
type Rect = { x0: number; z0: number; x1: number; z1: number };
type Iv = [number, number];

/** 다각형 안 점(짝홀 규칙) */
function inside(poly: P2[], x: number, z: number): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
const area = (poly: P2[]) => Math.abs(poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
/** 구간 빼기 */
function minus(a: Iv[], cut: Iv[]): Iv[] {
  let out = a;
  for (const [c0, c1] of cut) out = out.flatMap(([s0, s1]) => (c1 <= s0 || c0 >= s1 ? [[s0, s1] as Iv] : ([[s0, c0], [c1, s1]] as Iv[]).filter(([x, y]) => y - x > 1)));
  return out;
}
const horiz = (w: HouseWall) => Math.abs(w.a[1] - w.b[1]) < 1;
/** 가로(axis z = c) 또는 세로(axis x = c) 선 위 벽들 — 그 선을 따라 덮는 구간과 두께 */
function wallsOnLine(h: HouseInfo, axis: 'z' | 'x', c: number, lo: number, hi: number): { iv: Iv; w: HouseWall }[] {
  const out: { iv: Iv; w: HouseWall }[] = [];
  for (const w of h.walls) {
    if (axis === 'z' ? !horiz(w) || Math.abs(w.a[1] - c) > TOL : horiz(w) || Math.abs(w.a[0] - c) > TOL) continue;
    const k = axis === 'z' ? 0 : 1, a = Math.max(lo, Math.min(w.a[k], w.b[k])), b = Math.min(hi, Math.max(w.a[k], w.b[k]));
    if (b - a > 1) out.push({ iv: [a, b], w });
  }
  return out;
}
/** 개구부의 그 선 위 구간(집 좌표) */
function openingIv(w: HouseWall, at: number, len: number): Iv {
  const k = horiz(w) ? 0 : 1, s = Math.sign(w.b[k] - w.a[k]) || 1, p0 = w.a[k] + s * at, p1 = p0 + s * len;
  return [Math.min(p0, p1), Math.max(p0, p1)];
}

export interface KitchenLink { design: Design; notes: string[] }

/** 집의 주방 · 식당 → 엔진 설계. base 의 마감 · 그레이드 · 스타일 등은 그대로 두고 공간 · 배치 손잡이만 바꾼다 */
export function kitchenOf(h: HouseInfo, base: Design): KitchenLink | { error: string } {
  const kitchens = h.rooms.filter((r) => r.kind === 'kitchen').sort((a, b) => area(b.poly) - area(a.poly));
  const kr = kitchens[0];
  if (!kr) return { error: '주방(주방 · 식당 · 키친 · DK)을 찾지 못했습니다' };
  const notes: string[] = [];
  const xs = kr.poly.map((p) => p[0]), zs = kr.poly.map((p) => p[1]);
  const R: Rect = { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) };
  // 네 변 — 0 위(z0) · 1 오른쪽(x1) · 2 아래(z1) · 3 왼쪽(x0). 엔진 벽 번호와 같다
  const side = (s: WallId) => (s === 0 ? { axis: 'z' as const, c: R.z0, lo: R.x0, hi: R.x1 } : s === 1 ? { axis: 'x' as const, c: R.x1, lo: R.z0, hi: R.z1 } : s === 2 ? { axis: 'z' as const, c: R.z1, lo: R.x0, hi: R.x1 } : { axis: 'x' as const, c: R.x0, lo: R.z0, hi: R.z1 });
  const SIDES = [0, 1, 2, 3] as WallId[];
  const onSide = SIDES.map((s) => { const q = side(s); return wallsOnLine(h, q.axis, q.c, q.lo, q.hi); });
  const inset = onSide.map((ws) => Math.max(0, ...ws.map((x) => x.w.t / 2)));
  const at = { x: R.x0 + inset[3], z: R.z0 + inset[0] };
  const W = Math.round(R.x1 - inset[1] - at.x), D = Math.round(R.z1 - inset[2] - at.z);
  const room = { w: W, d: D, h: base.room.h || 2400 };
  /** 집 점 → 엔진 점 */
  const E = (p: P2): P2 => [p[0] - at.x, p[1] - at.z];
  /** 엔진 점 → 벽 s 위 t · 벽에서 거리 */
  const tOn = (s: WallId, p: P2) => (s === 0 ? p[0] : s === 1 ? p[1] : s === 2 ? W - p[0] : D - p[1]);
  const distTo = (s: WallId, p: P2) => (s === 0 ? p[1] : s === 1 ? W - p[0] : s === 2 ? D - p[1] : p[0]);
  /** 변 위 구간(집 좌표) → 엔진 벽 t 구간 */
  const ivToT = (s: WallId, [a, b]: Iv): Iv => {
    const off = s % 2 === 0 ? at.x : at.z, L = s % 2 === 0 ? W : D;
    const t0 = a - off, t1 = b - off;
    const r: Iv = s === 0 || s === 1 ? [t0, t1] : [L - t1, L - t0];
    return [Math.max(0, r[0]), Math.min(L, r[1])];
  };
  const openings: Opening[] = [];

  // ── 돌출 — 테두리 네모 안에서 방 다각형이 아닌 칸. 닿은 변 중 얕은 쪽 벽에 붙인다
  const gx = [...new Set([...xs, R.x0, R.x1])].sort((a, b) => a - b), gz = [...new Set([...zs, R.z0, R.z1])].sort((a, b) => a - b);
  const halfAt = (axis: 'x' | 'z', c: number, lo: number, hi: number) => Math.max(0, ...wallsOnLine(h, axis, c, lo, hi).map((x) => x.w.t / 2));
  const bumpCover: Iv[][] = [[], [], [], []];
  for (let i = 0; i + 1 < gx.length; i++) for (let j = 0; j + 1 < gz.length; j++) {
    const c: Rect = { x0: gx[i], x1: gx[i + 1], z0: gz[j], z1: gz[j + 1] };
    if (inside(kr.poly, (c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2)) continue;
    const touch = SIDES.filter((s) => (s === 0 ? c.z0 <= R.z0 + 1 : s === 1 ? c.x1 >= R.x1 - 1 : s === 2 ? c.z1 >= R.z1 - 1 : c.x0 <= R.x0 + 1));
    if (!touch.length) { notes.push('주방 가운데 떠 있는 기둥 · 덩어리는 아직 담지 못해 뺐습니다'); continue; }
    // 엔진 사각형 — 방 쪽 면은 그 면 벽 두께 절반만큼 방으로 나온다
    const ex0 = c.x0 <= R.x0 + 1 ? 0 : c.x0 - halfAt('x', c.x0, c.z0, c.z1) - at.x, ex1 = c.x1 >= R.x1 - 1 ? W : c.x1 + halfAt('x', c.x1, c.z0, c.z1) - at.x;
    const ez0 = c.z0 <= R.z0 + 1 ? 0 : c.z0 - halfAt('z', c.z0, c.x0, c.x1) - at.z, ez1 = c.z1 >= R.z1 - 1 ? D : c.z1 + halfAt('z', c.z1, c.x0, c.x1) - at.z;
    const into = (s: WallId) => (s === 0 ? ez1 : s === 1 ? W - ex0 : s === 2 ? D - ez0 : ex1);
    const s = touch.sort((a, b) => into(a) - into(b))[0];
    const [t0, t1] = s === 0 ? [ex0, ex1] : s === 1 ? [ez0, ez1] : s === 2 ? [W - ex1, W - ex0] : [D - ez1, D - ez0];
    const prev = openings.find((o) => o.kind === 'bump' && o.wall === s && Math.abs(o.into! - into(s)) < 1 && Math.abs(o.t + o.w - t0) < 1);
    if (prev) prev.w = Math.round(t1 - prev.t);
    else openings.push({ id: newId('o'), kind: 'bump', wall: s, t: Math.round(t0), w: Math.round(t1 - t0), h: room.h, sill: 0, into: Math.round(into(s)) });
    for (const q of touch) bumpCover[q].push(q % 2 === 0 ? [c.x0, c.x1] : [c.z0, c.z1]);
  }

  // ── 벽 없이 트인 구간 — 변 길이 − 벽 − 돌출
  const openIv = SIDES.map((s) => { const q = side(s); return minus([[q.lo, q.hi]], [...onSide[s].map((x) => x.iv), ...bumpCover[s]]).filter(([a, b]) => b - a > 300); });
  // 트인 쪽 = 거실과 맞닿은 가장 긴 트임(없으면 가장 긴 트임)
  const living = h.rooms.filter((r) => r.kind === 'living');
  const outPt = (s: WallId, m: number): P2 => (s === 0 ? [m, R.z0 - 300] : s === 1 ? [R.x1 + 300, m] : s === 2 ? [m, R.z1 + 300] : [R.x0 - 300, m]);
  const toLiving = (s: WallId) => openIv[s].some(([a, b]) => living.some((r) => inside(r.poly, ...outPt(s, (a + b) / 2))));
  const openLen = (s: WallId) => openIv[s].reduce((x, [a, b]) => x + b - a, 0);
  const cand = SIDES.filter((s) => openLen(s) > 0).sort((a, b) => Number(toLiving(b)) - Number(toLiving(a)) || openLen(b) - openLen(a));
  const openWall = cand[0] ?? null;
  const wing = { a: 0, b: 0 };
  if (openWall != null) {
    const L = wallLength(room, openWall), ivs = openIv[openWall].map((iv) => ivToT(openWall, iv)).sort((p, q) => p[0] - q[0]);
    // 트인 벽의 양 끝에 남은 벽 = 날개벽, 가운데 남은 벽은 담지 못함(트임 하나로 본다)
    if (ivs.length) { wing.a = Math.max(0, Math.round(ivs[0][0])); wing.b = Math.max(0, Math.round(L - ivs[ivs.length - 1][1])); }
    if (ivs.length > 1) notes.push('거실 쪽 트인 면 가운데 벽은 담지 못해 한 번에 트인 것으로 놓았습니다');
  }
  for (const s of SIDES) if (s !== openWall) for (const iv of openIv[s]) {
    const [t0, t1] = ivToT(s, iv);
    openings.push({ id: newId('o'), kind: 'open', wall: s, t: Math.round(t0), w: Math.round(t1 - t0), h: 2100, sill: 0 });
  }
  // ── 변 위 벽의 창 · 문 → 창 · 트임
  for (const s of SIDES) if (s !== openWall) for (const { w } of onSide[s]) for (const o of h.openings.filter((x) => x.wall === w.id)) {
    const q = side(s), iv = openingIv(w, o.at, o.w);
    if (iv[1] <= q.lo + 1 || iv[0] >= q.hi - 1) continue;
    const [t0, t1] = ivToT(s, [Math.max(q.lo, iv[0]), Math.min(q.hi, iv[1])]);
    if (o.kind === 'window') openings.push({ id: newId('o'), kind: 'window', wall: s, t: Math.round(t0), w: Math.round(t1 - t0), h: o.h ?? 1200, sill: o.sill ?? 1000 });
    else openings.push({ id: newId('o'), kind: 'open', wall: s, t: Math.round(t0), w: Math.round(t1 - t0), h: o.h ?? 2100, sill: 0 });
  }

  const design: Design = {
    ...base, room, house: h, houseAt: at, openWall, wing, openings,
    fix: {}, fridgeAt: undefined, tallOnly: [], runLen: undefined, island: false, cornerFlip: undefined, living: undefined,
    mep: { ...(base.mep ?? {}), inlets: {} },
  };

  // ── 도면 부엌 기호 → 장 줄 · 싱크 · 쿡탑 · 냉장고 · 반도형
  const m = h.marks;
  if (!m.counter.length && !m.sink && !m.hob && !m.fridge) {
    notes.push('도면에 부엌이 그려져 있지 않아 자동 배치로 놓았습니다');
    return { design, notes };
  }
  const rectE = (poly: P2[]): Rect => { const ps = poly.map(E); return { x0: Math.min(...ps.map((p) => p[0])), z0: Math.min(...ps.map((p) => p[1])), x1: Math.max(...ps.map((p) => p[0])), z1: Math.max(...ps.map((p) => p[1])) }; };
  // 벽에 붙은 상판 — 벽 안쪽 면에서 300mm 안. 도면은 상판을 벽에서 띄워 그린다(부동산 평면도 양식 실측 200mm — 60mm 기준이면 벽 상판이 모두 「떠 있는 상판」으로 빠졌다, 2026-11-16)
  const touchSides = (r: Rect) => SIDES.filter((s) => (s === 0 ? r.z0 : s === 1 ? W - r.x1 : s === 2 ? D - r.z1 : r.x0) <= MARK_TOL);
  const runIv = new Map<WallId, Iv>();
  const addRun = (s: WallId, r: Rect) => {
    const iv: Iv = s % 2 === 0 ? [Math.min(tOn(s, [r.x0, 0]), tOn(s, [r.x1, 0])), Math.max(tOn(s, [r.x0, 0]), tOn(s, [r.x1, 0]))] : [Math.min(tOn(s, [0, r.z0]), tOn(s, [0, r.z1])), Math.max(tOn(s, [0, r.z0]), tOn(s, [0, r.z1]))];
    const L = wallLength(room, s), cl: Iv = [Math.max(0, iv[0]), Math.min(L, iv[1])], p = runIv.get(s);
    runIv.set(s, p ? [Math.min(p[0], cl[0]), Math.max(p[1], cl[1])] : cl);
  };
  const penins: { r: Rect; s: WallId }[] = [];
  for (const poly of m.counter) {
    const r = rectE(poly), alongX = r.x1 - r.x0 >= r.z1 - r.z0, ts = touchSides(r);
    const runSide = ts.find((s) => (alongX ? s % 2 === 0 : s % 2 === 1));
    if (runSide != null) addRun(runSide, r);
    else if (ts.length) penins.push({ r, s: ts[0] });
    else notes.push('벽에 붙지 않은 상판(아일랜드)은 아직 도면대로 놓지 못해 뺐습니다');
  }
  let tallWall: WallId | undefined;
  if (m.fridge?.length) {
    const r = rectE(m.fridge), alongX = r.x1 - r.x0 >= r.z1 - r.z0, s = touchSides(r).find((q) => (alongX ? q % 2 === 0 : q % 2 === 1));
    if (s != null) {
      const L = wallLength(room, s), c = s % 2 === 0 ? tOn(s, [(r.x0 + r.x1) / 2, 0]) : tOn(s, [0, (r.z0 + r.z1) / 2]);
      if (runIv.has(s)) design.fridgeAt = { wall: s, end: c < L / 2 ? 'start' : 'end' };
      else { tallWall = s; addRun(s, r); design.tallOnly = [s]; design.fridgeAt = { wall: s, end: 'start' }; }
    } else notes.push('냉장고 자리가 벽에 붙어 있지 않아 자동으로 놓았습니다');
  }
  const walls = [...runIv.keys()].filter((s) => s !== openWall).sort((a, b) => a - b);
  if (!walls.length) { notes.push('도면의 상판을 벽에 맞추지 못해 자동 배치로 놓았습니다'); return { design, notes }; }
  design.layout = 'walls'; design.walls = walls;
  // 줄 길이 — 구석이 이어진 쪽에서 잰다(makeRuns 의 runLen 규칙)
  const set = new Set(walls), runLen: NonNullable<Design['runLen']> = {};
  for (const s of walls) {
    const [t0, t1] = runIv.get(s)!, L = wallLength(room, s), cS = set.has(prevWall(s)), cE = set.has(nextWall(s));
    if (cS && cE) continue;
    const cfg = cS ? { len: t1 } : cE ? { len: L - t0 } : t0 < TOL ? { len: t1, from: 'start' as const } : { len: L - t0, from: 'end' as const };
    if (cfg.len < L - TOL) runLen[s] = { len: Math.round(cfg.len), ...('from' in cfg ? { from: cfg.from } : {}) };
  }
  if (Object.keys(runLen).length) design.runLen = runLen;
  // 반도형 — 벽 줄에서 나온 팔. 붙는 줄의 장 깊이만큼은 그 줄이 맡고, 나머지가 아일랜드(최소 1200)
  if (penins.length) {
    const { r, s } = penins[0];
    const alongX = r.x1 - r.x0 >= r.z1 - r.z0, raw = (alongX ? r.x1 - r.x0 : r.z1 - r.z0) - (set.has(s) ? BASE_D : 0), len = Math.max(1200, Math.round(raw));
    const start = s === 3 ? r.x0 + (set.has(s) ? BASE_D : 0) : s === 1 ? r.x1 - (set.has(s) ? BASE_D : 0) : s === 0 ? r.z0 + (set.has(s) ? BASE_D : 0) : r.z1 - (set.has(s) ? BASE_D : 0);
    const sign = s === 3 || s === 0 ? 1 : -1, mid = start + sign * len / 2;
    const cx = alongX ? mid : (r.x0 + r.x1) / 2, cz = alongX ? (r.z0 + r.z1) / 2 : mid;
    // 앞면 — 다른 줄이 있는 쪽(ㄷ 안쪽)
    const rot = alongX ? (set.has(0) && cz > D / 2 ? 0 : set.has(2) ? 180 : 0) : (set.has(1) && cx < W / 2 ? 90 : 270);
    design.island = true;
    design.islandCfg = { ...base.islandCfg, len, over: 0, pos: { x: Math.round(cx), z: Math.round(cz), rot } };
    if (len - raw > 50) notes.push(`반도형 길이를 도면 ${Math.round(raw)}mm 대신 최소 ${len}mm 로`);
  }
  // 싱크 · 쿡탑 — 가장 가까운 장 줄 벽(키큰장 줄 빼고)
  const fixOf = (p?: P2) => {
    if (!p) return undefined;
    const q = E(p), cands = walls.filter((s) => s !== tallWall);
    const s = cands.sort((a, b) => distTo(a, q) - distTo(b, q))[0];
    return s == null ? undefined : { wall: s, c: Math.round(tOn(s, q)) };
  };
  const sink = fixOf(m.sink), hob = fixOf(m.hob);
  design.fix = { ...(sink ? { sink } : {}), ...(hob ? { hob } : {}) };
  // 설비 인입점 — 싱크 자리 = 급수 · 배수, 쿡탑 자리 = 가스(설계 문서 6.4)
  const pin = (p: P2): MepPin => { const q = E(p); return { x: Math.round(q[0]), z: Math.round(q[1]) }; };
  design.mep = { ...design.mep, inlets: { ...(m.sink ? { water: pin(m.sink), drain: pin(m.sink) } : {}), ...(m.hob ? { gas: pin(m.hob) } : {}) } };
  return { design, notes };
}
