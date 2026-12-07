// 치수 없는 도면의 축척 맞추기 — 크기가 거의 정해진 것(욕조 · 주방 벽 상판 · 문짝)을 도면 그림에서 화소로 재서 축척을 고친다.
// 사용자 2026-12-04 「도면 축척을 판단할때 주방이나 침실의 주방장, 수납장 깊이 기준으 600이니 600기준으로 배치된 공간의 깊이를 추론해서
//   공간 축척을 만들면 되지 않을까? 비율이나 이런게 말이 안되서 말이야」 → 상판 하나로는 도면마다 들쭉날쭉 → 「여러 기준 함께」.
// 도면 읽기(floorplan)는 치수 숫자가 없으면 벽 선 굵기 → 문 폭 · 침실 넓이로 축척을 짐작한다(실제와 20% 안팎). 사용자 도면(bath-plan)은
//   23.05mm/픽셀로 잡혀 위쪽 벽 상판이 484mm · 문 틈 가운데값 600mm · 욕실 안쪽 폭 687mm 로 작게 읽혔다.
//
// 기준값 — 치수 숫자가 있어 축척이 맞는 네이버 도면 10장(n11 · n12 · p4 · p5 · p6 · p8 · s0 · t1 · t2 · t4)에서 같은 방법으로 잰 값(2026-12-04):
//   욕조 안쪽 길이  1,501 ~ 1,725(가운데 1,630 · ±6%)   ← 가장 고르다. 욕실 벽에서 벽까지 걸친 것만(방 폭의 85% 이상 — 세면대 · 샤워 받침은 30 ~ 40%)
//   벽 상판 깊이    366 ~ 750(가운데 600 · ±25%)        ← 개략도라 상판 굵기가 들쭉날쭉
//   문짝 길이       618 ~ 974(가운데 767 · ±25%)        ← 문 열림 그림의 문짝 선(벽 면에서 수직으로 이어진 가는 선, 굵은 벽 선 빼고)
//   셋의 가운데값(욕조는 두 번 셈)이 10장 중 8장 10% 안(t1 −12% · t2 +16% 만 밖). 상판만 쓰면 5장이 16 ~ 20% 틀렸다.
//   사용자 도면(nine1): 욕조 없음(정사각 욕조) · 상판 484 · 문짝 680 → ×1.18(23.05 → 27.2mm/픽셀)
import { buildHouse, type scanPlan } from '@floorplan/planread/index';
import type { AiLabels } from '@floorplan/planread/ai';
import type { HouseInfo, HouseOpening } from './house';
import { guessHousePx } from './houseGuess';
import { kitchenHouse, kitchenRoomOf } from './houseKitchen';
import { label8, pxMap, readBathsPx, readKitchenPx, type Px } from './houseRead';
import { windowHeights } from './houseWindows';
import { withPlainMarks } from './houseMarksFill';

/** 기준 크기(mm) — 위 실측 가운데값 */
export const REF = { counter: 600, tub: 1630, leaf: 760 };
/** 이만큼(비율) 넘게 어긋날 때만 고친다 — 기준 자체가 ±6 ~ 25% 흩어진다 */
const MIN_OFF = 0.1;
/** 이 밖이면 잘못 잰 것으로 보고 고치지 않는다 */
const F_LO = 0.7, F_HI = 1.5;

/** 치수 숫자를 못 읽고 짐작한 축척인가 — 도면 읽기 경고 글로 가린다(치수 숫자를 읽은 도면 · 3D 렌더 그림은 고치지 않는다) */
export function guessedScale(h: HouseInfo, warnings: string[] = h.notes): boolean {
  return !h.render && warnings.some((w) => /치수 숫자를 읽지 못했습니다/.test(w));
}

const median = (xs: number[]) => { const a = xs.slice().sort((p, q) => p - q), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };

/** 벽 장 줄 깊이(화소, 길이로 무게를 준 가운데값) · 길이 합(화소) */
export function runDepthPx(runs: { depth: number; len: number }[]): { depth: number; len: number } | null {
  const rs = runs.filter((r) => r.depth > 0 && r.len > 0).sort((a, b) => a.depth - b.depth);
  const tot = rs.reduce((s, r) => s + r.len, 0);
  if (!tot) return null;
  let acc = 0;
  for (const r of rs) { acc += r.len; if (acc >= tot / 2) return { depth: r.depth, len: tot }; }
  return null;
}

/** 욕조 안쪽 길이(mm, 지금 축척) — 욕실(하늘색 바닥 · 욕실 종류)마다 하늘색도 어두운 선도 아닌 덩어리 중 길쭉하고(1.6 ~ 3.2배) 꽉 찬(70%) 것으로,
 *  긴 변이 그 방 폭의 85% 이상(벽에서 벽까지 걸친 욕조). 세면대 · 샤워 받침 · 변기는 30 ~ 40% 라 빠진다 */
export function tubLengths(img: Px, h: HouseInfo): number[] {
  const wet = new Set(readBathsPx(img, h)), M = pxMap(h), out: number[] = [];
  for (const r of h.rooms.filter((q) => !q.blocked && (wet.has(q.id) || q.kind === 'bath'))) {
    const ps = r.poly.map((p) => M.toPx(p[0], p[1])), xs = ps.map((p) => p[0]), zs = ps.map((p) => p[1]);
    const X0 = Math.max(0, Math.floor(Math.min(...xs)) - 3), Z0 = Math.max(0, Math.floor(Math.min(...zs)) - 3);
    const X1 = Math.min(img.w, Math.ceil(Math.max(...xs)) + 3), Z1 = Math.min(img.h, Math.ceil(Math.max(...zs)) + 3);
    const W = X1 - X0, H = Z1 - Z0;
    if (W < 10 || H < 10) continue;
    const m = new Uint8Array(W * H);
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
      const i = ((Z0 + z) * img.w + X0 + x) * 4, R = img.data[i], G = img.data[i + 1], B = img.data[i + 2];
      m[z * W + x] = !(B - R >= 10 && B > 200 && G > 190) && (R + G + B) / 3 >= 110 ? 1 : 0;
    }
    let best = 0;
    for (const cp of label8(m, W, H)) {
      const cx = cp.px.map((k) => k % W), cz = cp.px.map((k) => Math.floor(k / W));
      const x0 = Math.min(...cx), x1 = Math.max(...cx), z0 = Math.min(...cz), z1 = Math.max(...cz);
      const bw = x1 - x0 + 1, bh = z1 - z0 + 1, L = Math.max(bw, bh), S = Math.min(bw, bh);
      if (S < 8 || L / S < 1.6 || L / S > 3.2 || cp.px.length < bw * bh * 0.7) continue;
      if (x0 <= 0 || z0 <= 0 || x1 >= W - 1 || z1 >= H - 1) continue;   // 방 밖으로 이어진 것(복도 · 다른 방)
      if (L < ((bw >= bh ? W : H) - 6) * 0.85) continue;
      best = Math.max(best, L);
    }
    if (best) out.push(best * h.scale);
  }
  return out;
}

/** 문짝 길이(mm, 지금 축척) — 문 자리마다 벽 면에서 수직으로 이어진 어두운 가는 선(문 열림 그림의 문짝)의 가장 긴 것. 문 틈의 0.9 ~ 1.8배만(벽 · 가구 선 빼기) */
export function leafLengths(img: Px, h: HouseInfo): number[] {
  const M = pxMap(h), s = h.scale, byId = new Map(h.walls.map((w) => [w.id, w])), out: number[] = [];
  const dark = (x: number, z: number) => { x = Math.round(x); z = Math.round(z); if (x < 0 || z < 0 || x >= img.w || z >= img.h) return false; const i = (z * img.w + x) * 4; return (img.data[i] + img.data[i + 1] + img.data[i + 2]) / 3 < 160; };
  for (const o of h.openings) {
    if (o.kind !== 'door') continue;
    const w = byId.get(o.wall);
    if (!w) continue;
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, u = [(w.b[0] - w.a[0]) / L, (w.b[1] - w.a[1]) / L], nr = [-u[1], u[0]];
    let run = 0;
    for (const sd of [1, -1]) for (let a = o.at - 120; a <= o.at + o.w + 120; a += s * 0.5) {
      const [cx, cz] = M.toPx(w.a[0] + u[0] * a + nr[0] * sd * w.t / 2, w.a[1] + u[1] * a + nr[1] * sd * w.t / 2), dx = nr[0] * sd, dz = nr[1] * sd;
      let k0 = -1; for (let k = 0; k <= 3; k++) if (dark(cx + dx * k, cz + dz * k)) { k0 = k; break; }
      if (k0 < 0) continue;
      let k = k0; while (k < 400 && dark(cx + dx * k, cz + dz * k)) k++;
      if (k - k0 <= run) continue;
      // 가는 선이어야 문짝 — 벽(굵은 선)을 따라 내려간 것은 빼기. 선 가운데 · 3/4 자리에서 벽 방향으로 ±4 화소 중 어두운 것이 4개 이하
      const thin = [0.5, 0.75].every((t) => { const kk = k0 + (k - k0) * t; let n = 0; for (let j = -4; j <= 4; j++) if (dark(cx + dx * kk + u[0] * j, cz + dz * kk + u[1] * j)) n++; return n <= 4; });
      if (thin) run = k - k0;
    }
    const mm = run * s;
    if (mm >= o.w * 0.9 && mm <= o.w * 1.8) out.push(mm);
  }
  return out;
}

/** 기준마다 잰 배율과 합친 배율 — 고칠 필요가 없거나 믿을 수 없으면 f 없음 */
export function planScale(px: Px, h0: HouseInfo): { f?: number; parts: { tub?: number; counter?: number; leaf?: number }; note?: string } {
  const h = guessHousePx(px, h0).house, parts: { tub?: number; counter?: number; leaf?: number } = {};
  const k = kitchenRoomOf(kitchenHouse(h).house);
  const d = k ? runDepthPx(readKitchenPx(px, h, k.rect).runs ?? []) : null;
  if (d && d.len * h.scale >= 1200) parts.counter = REF.counter / (d.depth * h.scale);
  const tubs = tubLengths(px, h);
  if (tubs.length) parts.tub = REF.tub / median(tubs);
  const leaves = leafLengths(px, h);
  if (leaves.length >= 2) parts.leaf = REF.leaf / median(leaves);
  const vs = [...(parts.tub ? [parts.tub, parts.tub] : []), ...(parts.counter ? [parts.counter] : []), ...(parts.leaf ? [parts.leaf] : [])];
  if (vs.length < 2) return { parts };
  const f = median(vs);
  if (Math.abs(f - 1) < MIN_OFF || f < F_LO || f > F_HI) return { parts };
  const said = [parts.tub && `욕조 ${Math.round(REF.tub / parts.tub)}`, parts.counter && `상판 ${Math.round(REF.counter / parts.counter)}`, parts.leaf && `문짝 ${Math.round(REF.leaf / parts.leaf)}`].filter(Boolean).join(' · ');
  return { f, parts, note: `욕조 · 주방 상판 · 문짝 크기로 축척을 고쳤습니다(${said}mm 로 읽힘 → ${h.scale.toFixed(1)} → ${(h.scale * f).toFixed(1)}mm/픽셀 · ×${f.toFixed(2)})` };
}

/** 집 만들기 + 크기 기준 축척 — 치수 없는 도면이면 배율을 재서, 어긋나면 고친 축척으로 한 번 다시 만든다(도면 읽기 문 · 창 · 방 판정이
 *  축척에 기대므로 다 만든 집을 늘리지 않고 다시 읽는다). 도면 읽기 작업자(planRead.worker) · 화면 스레드 읽기(planUpload)와 시험(probe-scale)이 같이 쓴다 */
export function buildScaled(scan: ReturnType<typeof scanPlan>, ai: AiLabels, px: Px): { house: HouseInfo; warnings: string[] } {
  const b = buildHouse(scan, ai);
  const h = b.house as unknown as HouseInfo;
  // AI 상자 종류를 썼으면 AI 가 빠뜨린 상판 · 싱크를 AI 없이 읽은 것으로 채운다(houseMarksFill) — 창 높이(상판 옆 창)보다 먼저
  const aiUsed = Object.keys(ai.boxes ?? {}).length > 0;
  // 창 높이는 마지막에 다시 맞춘다(houseWindows) — 축척 · 문 되돌리기 뒤의 상판 · 방 자리로
  const done = (x: HouseInfo, warnings: string[]) => {
    const f = withPlainMarks(x, scan, aiUsed), w = f === x ? warnings : [...warnings, f.notes[f.notes.length - 1]];
    return { house: windowHeights(f).house, warnings: w };
  };
  if (!guessedScale(h, b.warnings)) return done(h, b.warnings);
  const ps = planScale(px, h);
  if (!ps.f || !ps.note) return done(h, b.warnings);
  const b2 = buildHouse(scan, ai, h.scale * ps.f), h2 = keepDoors(h, b2.house as unknown as HouseInfo);
  return done({ ...h2, notes: [...h2.notes, ps.note] }, [...b2.warnings, ps.note]);
}

/** 다시 읽은 집에서 문이 창 · 트임이 된 것을 문으로 되돌린다 — 도면 읽기의 문 · 창 판정 일부가 축척에 기대어, 같은 그림인데 축척만 바꾸면
 *  문이 창으로 바뀌었다(사용자 도면: 주방 → 발코니 문 · 파우더룸 문, ×1.18 에서 둘 다 700mm 창). 그림 자리(화소)가 3 화소 안 · 폭 비율이 30% 안인 것만(다시 읽으면 틈 끝이 몇 화소 달라진다 — 주방 → 발코니 문 590 → 700) */
export function keepDoors(h0: HouseInfo, h1: HouseInfo): HouseInfo {
  const M0 = pxMap(h0), M1 = pxMap(h1), f = h1.scale / h0.scale;
  const midPx = (h: HouseInfo, M: ReturnType<typeof pxMap>, o: HouseOpening) => {
    const w = h.walls.find((q) => q.id === o.wall);
    if (!w) return null;
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, t = (o.at + o.w / 2) / L;
    return M.toPx(w.a[0] + (w.b[0] - w.a[0]) * t, w.a[1] + (w.b[1] - w.a[1]) * t);
  };
  const doors = h0.openings.filter((o) => o.kind === 'door').map((o) => ({ o, p: midPx(h0, M0, o) })).filter((x) => x.p);
  let n = 0;
  const openings = h1.openings.map((o) => {
    if (o.kind === 'door') return o;
    const p = midPx(h1, M1, o);
    const d = p && doors.find((x) => Math.hypot(x.p![0] - p[0], x.p![1] - p[1]) <= 3 && Math.abs(o.w / (x.o.w * f) - 1) <= 0.3);
    if (!d) return o;
    n++;
    const { sill: _s, h: _h, ...rest } = o;
    // 경첩(0 = 벽 a 쪽)은 벽 방향 기준 — 다시 읽은 벽이 거꾸로면 뒤집는다. 열리는 쪽(side)은 좌표 기준이라 그대로
    const w0 = h0.walls.find((q) => q.id === d.o.wall)!, w1 = h1.walls.find((q) => q.id === o.wall)!;
    const same = (w0.b[0] - w0.a[0]) * (w1.b[0] - w1.a[0]) + (w0.b[1] - w0.a[1]) * (w1.b[1] - w1.a[1]) >= 0;
    const hinge = d.o.hinge == null ? undefined : same ? d.o.hinge : ((1 - d.o.hinge) as 0 | 1);
    return { ...rest, kind: 'door' as const, ...(hinge != null ? { hinge } : {}), ...(d.o.side != null ? { side: d.o.side } : {}) };
  });
  return n ? { ...h1, openings } : h1;
}
