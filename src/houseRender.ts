// 3D 렌더 평면도(네이버 부동산 3D 평면도처럼 위에서 내려다본 실사 그림)에서 부엌 찾기.
// 선 그림 평면도는 쿡탑이 ⊗ 기호 · 상판이 흰 띠라 houseRead / houseGuess 가 읽는다. 3D 렌더는 그 기호가 없다 —
//   상판 = 얼룩 무늬 돌 질감(밝은 회색 + 잔무늬), 쿡탑 = 상판 위 어두운 덩어리(화구 받침), 싱크 = 상판 안 매끈한 밝은 칸.
//   바닥(나무) · 벽 면(매끈한 흰 회색) · 욕실 타일과는 「회색인데 잔무늬가 촘촘한 띠」로 갈린다(실측 2026-11-30 n1 ~ n10).
// 찾은 상판 무리마다 부엌 하나 — 쿡탑이 든 무리(없으면 가장 큰 것)가 주방, 나머지는 보조주방 후보.
// 사용자 2026-11-30 「새로운 도면을 열면 왜 주방가구 배치를 못하지?」 · 「도면 이미지의 형태를 보고 맞춰서 배치하는거야」
import type { HouseInfo, KitchenMarks, P2 } from './house';
import { dilate, erode, label8, pxMap, type Px } from './houseRead';

type Rect = { x0: number; z0: number; x1: number; z1: number };
/** 상판 무리 하나 — 집 좌표(mm) */
export interface RenderKitchen { marks: KitchenMarks; /** 무리 둘레 네모 */ box: Rect; /** 상판 넓이(㎡) */ area: number }
export interface RenderRead { kitchens: RenderKitchen[]; /** 확인용 화소 상자 */ found: { kind: 'counter' | 'burner' | 'bowl'; px: Rect }[] }

/** 3D 렌더 평면도인가 — 렌더의 벽 윗면은 굵은 검정 띠(긴 변 2048px 그림에서 15 ~ 25px), 선 그림 평면도의 검정 선은 4 ~ 6px(샘플 25장 실측 2026-11-30).
 *  렌더면 그 띠 두께(px, 중간값)를, 아니면 0 을 돌려준다 */
export function renderWallPx(img: Px): number {
  const { w, h, data } = img, runs: number[] = [];
  const blk = (x: number, y: number) => { const i = (y * w + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2]; return (r + g + b) / 3 < 45 && Math.max(r, g, b) - Math.min(r, g, b) < 20; };
  for (let x = 0; x < w; x += 7) { let run = 0; for (let y = 0; y <= h; y++) { if (y < h && blk(x, y)) { run++; continue; } if (run >= 3) runs.push(run); run = 0; } }
  for (let y = 0; y < h; y += 7) { let run = 0; for (let x = 0; x <= w; x++) { if (x < w && blk(x, y)) { run++; continue; } if (run >= 3) runs.push(run); run = 0; } }
  if (runs.length < 50) return 0;
  runs.sort((a, b) => a - b);
  const med = runs[runs.length >> 1];
  return med >= 12 ? med : 0;
}
/** 도면 읽기가 다루는 벽 두께(3 ~ 14px, floorplan walls.ts)로 — 렌더 그림을 이만큼 줄여 읽는다 */
export const RENDER_WALL_PX = 8;

/** 그림 줄이기(상자 평균) — 작업자 · 시험 도구용(캔버스 없이) */
export function shrinkPx(img: Px, f: number): Px {
  const W = Math.max(1, Math.round(img.w * f)), H = Math.max(1, Math.round(img.h * f)), out = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const x0 = Math.floor(x / f), x1 = Math.max(x0 + 1, Math.floor((x + 1) / f)), y0 = Math.floor(y / f), y1 = Math.max(y0 + 1, Math.floor((y + 1) / f));
    let r = 0, g = 0, b = 0, n = 0;
    for (let yy = y0; yy < Math.min(img.h, y1); yy++) for (let xx = x0; xx < Math.min(img.w, x1); xx++) { const i = (yy * img.w + xx) * 4; r += img.data[i]; g += img.data[i + 1]; b += img.data[i + 2]; n++; }
    const o = (y * W + x) * 4; out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n; out[o + 3] = 255;
  }
  return { w: W, h: H, data: out };
}

export function readRenderKitchens(img: Px, h: HouseInfo): RenderRead {
  const M = pxMap(h), s = (Math.abs(M.X.s) + Math.abs(M.Z.s)) / 2;
  // 집 둘레 화소 범위 + 2.5m — 3D 렌더는 도면 읽기가 벽을 일부만 잡는 일이 있어(n1: 위쪽 주방 벽이 빠져 상판이 집 네모 밖) 넉넉히 본다
  const xs = h.walls.flatMap((w) => [w.a[0], w.b[0]]), zs = h.walls.flatMap((w) => [w.a[1], w.b[1]]);
  const [ax0, az0] = M.toPx(Math.min(...xs), Math.min(...zs)), [ax1, az1] = M.toPx(Math.max(...xs), Math.max(...zs));
  void ax0; void az0; void ax1; void az1;
  const X0 = 0, Z0 = 0, X1 = img.w, Z1 = img.h;
  const W = X1 - X0, H = Z1 - Z0, N = W * H;
  const found: RenderRead['found'] = [];
  if (W < 20 || H < 20) return { kitchens: [], found };
  const sat = new Uint8Array(N), mean = new Float32Array(N), gray = new Uint8Array(N), wood = new Uint8Array(N), slate = new Uint8Array(N);
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    const i = ((Z0 + z) * img.w + X0 + x) * 4, r = img.data[i], g = img.data[i + 1], b = img.data[i + 2], k = z * W + x;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), m = (r + g + b) / 3;
    mean[k] = m; sat[k] = mx - mn;
    gray[k] = mx - mn <= 22 && m >= 150 && m <= 218 ? 1 : 0;
    wood[k] = r - b >= 40 && r >= 110 ? 1 : 0;
    // 장 앞면 — 위에서 비스듬히 보여 상판 앞에 짙은 회색 띠로 그려진다(벽은 거의 검정 40 미만)
    slate[k] = mx - mn <= 25 && m >= 50 && m <= 130 ? 1 : 0;
  }
  // 5 × 5 밝기 표준편차 — 적분 영상으로
  const box = (src: Float32Array | Uint8Array, rad: number) => {
    const I = new Float64Array((W + 1) * (H + 1));
    for (let z = 0; z < H; z++) { let row = 0; for (let x = 0; x < W; x++) { row += src[z * W + x]; I[(z + 1) * (W + 1) + x + 1] = I[z * (W + 1) + x + 1] + row; } }
    const out = new Float32Array(N);
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
      const xa = Math.max(0, x - rad), xb = Math.min(W, x + rad + 1), za = Math.max(0, z - rad), zb = Math.min(H, z + rad + 1);
      out[z * W + x] = (I[zb * (W + 1) + xb] - I[za * (W + 1) + xb] - I[zb * (W + 1) + xa] + I[za * (W + 1) + xa]) / ((xb - xa) * (zb - za));
    }
    return out;
  };
  const sq = new Float32Array(N); for (let k = 0; k < N; k++) sq[k] = mean[k] * mean[k];
  const m1 = box(mean, 2), m2 = box(sq, 2), sd = new Float32Array(N);
  for (let k = 0; k < N; k++) sd[k] = Math.sqrt(Math.max(0, m2[k] - m1[k] * m1[k]));
  // 잔무늬 회색 → 둘레 120mm 안에 그런 화소가 절반 넘게 있는 자리 = 상판 후보(창틀 · 소파 · 타일 줄눈 같은 가는 무늬는 빠진다)
  const speck = new Uint8Array(N); for (let k = 0; k < N; k++) speck[k] = gray[k] && sd[k] >= 4.5 ? 1 : 0;
  // 길이 기준 — 도면 읽기 축척은 3D 렌더에서 자주 틀린다(벽을 일부만 읽음 · n5 방 1칸). 그림 크기에 맞춘 상판 깊이 어림 D(화소)로 잰다:
  //   네이버 3D 평면도 실측 상판 깊이 ≈ 그림 긴 변의 2.5%(n1 2048px → 52px · n6 · n7 같음)
  const D = Math.max(img.w, img.h) * 0.025;
  const rr = Math.max(2, Math.round(D * 0.2)), dens = box(speck, rr), cand = new Uint8Array(N);
  for (let k = 0; k < N; k++) cand[k] = dens[k] >= 0.45 ? 1 : 0;
  // 싱크 · 쿡탑 자리에서 상판 띠가 끊기지 않게 메운다(닫기). 싱크 볼이 뒤 벽 면에 닿으면 구멍이 아니라 틈이 되어 띠가 둘로 갈렸다(n1)
  { const r = Math.max(2, Math.round(D * 0.45)); const c = erode(dilate(cand, W, H, r, r), W, H, r, r); cand.set(c); }

  const toMM = (p: P2): P2 => { const q = M.toMM(p[0] + X0, p[1] + Z0); return [Math.round(q[0]), Math.round(q[1])]; };
  const pxArea = s * s / 1e6;
  const kitchens: RenderKitchen[] = [];
  for (const cp of label8(cand, W, H)) {
    if (cp.px.length < D * D * 1.2) continue;
    let bx0 = Infinity, bz0 = Infinity, bx1 = -1, bz1 = -1;
    for (const k of cp.px) { const x = k % W, z = (k - x) / W; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (z < bz0) bz0 = z; if (z > bz1) bz1 = z; }
    const cw = bx1 - bx0 + 1, ch = bz1 - bz0 + 1;
    // 무리 안 구멍(싱크 · 쿡탑)을 메운 마스크 — 둘레 바깥에서 들어가 닿지 않는 칸은 구멍
    const mk = new Uint8Array(cw * ch);
    for (const k of cp.px) { const x = k % W, z = (k - x) / W; mk[(z - bz0) * cw + x - bx0] = 1; }
    {
      const out = new Uint8Array(cw * ch), q: number[] = [];
      for (let x = 0; x < cw; x++) for (const z of [0, ch - 1]) { const k = z * cw + x; if (!mk[k] && !out[k]) { out[k] = 1; q.push(k); } }
      for (let z = 0; z < ch; z++) for (const x of [0, cw - 1]) { const k = z * cw + x; if (!mk[k] && !out[k]) { out[k] = 1; q.push(k); } }
      while (q.length) { const k = q.pop()!, x = k % cw, z = (k - x) / cw; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = z + dz; if (a < 0 || b < 0 || a >= cw || b >= ch) continue; const j = b * cw + a; if (!mk[j] && !out[j]) { out[j] = 1; q.push(j); } } }
      for (let k = 0; k < cw * ch; k++) if (!out[k]) mk[k] = 1;
    }
    // 네모로 나누기 — 가장 큰 네모를 차례로 떼어 낸다(ㄱ자 · ㄷ자 상판 → 벽마다 띠 하나)
    const rects: Rect[] = [], left = mk.slice();
    const minSide = D * 0.55, minLong = D * 1.3, maxSide = D * 2.2;
    for (let it = 0; it < 4; it++) {
      const r = maxRect(left, cw, ch);
      if (!r) break;
      const a = r.x1 - r.x0, b = r.z1 - r.z0;
      if (Math.min(a, b) < minSide || Math.max(a, b) < minLong) break;
      for (let z = r.z0; z < r.z1; z++) for (let x = r.x0; x < r.x1; x++) left[z * cw + x] = 0;
      if (Math.min(a, b) > maxSide) continue;          // 넓은 판(방 바닥 타일 등)은 상판이 아니다
      rects.push({ x0: r.x0 + bx0, z0: r.z0 + bz0, x1: r.x1 + bx0, z1: r.z1 + bz0 });
    }
    if (!rects.length) continue;
    // 상판 띠는 한 긴 변 앞에 장 앞면(짙은 회색 띠)이 보인다 — 위에서 비스듬히 내려다본 그림이라 상판 앞 아래로 문짝 면이 그려진다.
    //   소파 · TV장 · 욕실 타일 · 현관 타일처럼 잔무늬 회색이지만 장이 아닌 것은 이 띠가 없다(n3 · n7 · n10 거실 소파가 상판으로 잡혔다)
    const front = (r: Rect) => {
      const dep = Math.max(2, Math.round(D * 0.35)), alongX = r.x1 - r.x0 >= r.z1 - r.z0;
      const bands: Rect[] = alongX ? [{ ...r, z0: r.z0 - dep, z1: r.z0 }, { ...r, z0: r.z1, z1: r.z1 + dep }] : [{ ...r, x0: r.x0 - dep, x1: r.x0 }, { ...r, x0: r.x1, x1: r.x1 + dep }];
      // 장 앞면 띠 너머는 나무 바닥이어야 — 욕실 세면대 장은 앞이 회색 타일이라 짙은 띠만 보면 상판처럼 잡혔다(n3 · n7 · n8 · n10)
      const far = Math.round(D * 1.3), frac = (q: Rect, m: Uint8Array) => { let n = 0, t = 0; for (let z = Math.max(0, q.z0); z < Math.min(H, q.z1); z++) for (let x = Math.max(0, q.x0); x < Math.min(W, q.x1); x++) { t++; n += m[z * W + x]; } return t ? n / t : 0; };
      const beyond: Rect[] = alongX ? [{ ...r, z0: r.z0 - far, z1: r.z0 - dep }, { ...r, z0: r.z1 + dep, z1: r.z1 + far }] : [{ ...r, x0: r.x0 - far, x1: r.x0 - dep }, { ...r, x0: r.x1 + dep, x1: r.x1 + far }];
      // 장 앞면 띠가 안 보이는 그림도 있다(n7 — 상판 앞이 바로 나무 바닥). 그때는 바로 앞이 나무 바닥이면 된다
      return Math.max(...bands.map((q, i) => Math.max(frac(q, slate) * (frac(beyond[i], wood) >= 0.3 ? 1 : 0), frac(q, wood) >= 0.7 ? 0.5 : 0)));
    };
    if ((globalThis as { DBG?: number }).DBG) console.log('무리', bx0 + X0, bz0 + Z0, cw, ch, 'D', D.toFixed(1), JSON.stringify(rects.map((r) => [r.x0 + X0, r.z0 + Z0, r.x1 - r.x0, r.z1 - r.z0, +front(r).toFixed(2)])));
    const fr = rects.map(front), keep = fr.some((f) => f >= 0.35) ? rects.filter((_, i) => fr[i] >= 0.12) : [];
    if (!keep.length) continue;
    const f0 = found.length;
    for (const r of keep) found.push({ kind: 'counter', px: { x0: r.x0 + X0, z0: r.z0 + Z0, x1: r.x1 + X0, z1: r.z1 + Z0 } });
    // 쿡탑 — 상판 띠 안 어두운 덩어리(화구 받침 · 유리 상판). 크기 250 ~ 900mm
    let hob: P2 | undefined, sink: P2 | undefined, hobN = 0, sinkN = 0;
    for (const r of keep) {
      const rw = r.x1 - r.x0, rh = r.z1 - r.z0, dm = new Uint8Array(rw * rh), sm = new Uint8Array(rw * rh);
      for (let z = 0; z < rh; z++) for (let x = 0; x < rw; x++) {
        const k = (r.z0 + z) * W + r.x0 + x;
        // 화구 받침 · 유리 상판은 무채색 — 소파 위 갈색 쿠션은 아니다(n7)
        dm[z * rw + x] = mean[k] < 120 && sat[k] <= 18 ? 1 : 0;
        // 싱크 볼 — 상판 안 매끈한(잔무늬 없는) 밝은 회색 · 흰색
        sm[z * rw + x] = mean[k] >= 160 && !speck[k] ? 1 : 0;
      }
      for (const c of label8(dm, rw, rh)) {
        const bb = bboxOf(c.px, rw), a = bb.x1 - bb.x0, b = bb.z1 - bb.z0;
        // 화구 받침은 네모에 가깝다 — 상판 위 TV(가늘고 긴 검은 띠)는 아니다(n7 거실 TV장)
        if (Math.max(a, b) < D * 0.4 || Math.max(a, b) > D * 1.6 || Math.max(a, b) / Math.max(1, Math.min(a, b)) > 1.8 || c.px.length < D * D * 0.08) continue;
        if (c.px.length > hobN) { hobN = c.px.length; hob = toMM([r.x0 + (bb.x0 + bb.x1) / 2, r.z0 + (bb.z0 + bb.z1) / 2]); found.push({ kind: 'burner', px: { x0: r.x0 + bb.x0 + X0, z0: r.z0 + bb.z0 + Z0, x1: r.x0 + bb.x1 + X0, z1: r.z0 + bb.z1 + Z0 } }); }
      }
      for (const c of label8(sm, rw, rh)) {
        const bb = bboxOf(c.px, rw), a = bb.x1 - bb.x0, b = bb.z1 - bb.z0;
        if (Math.min(a, b) < D * 0.4 || Math.max(a, b) > D * 1.9 || c.px.length / ((bb.x1 - bb.x0) * (bb.z1 - bb.z0)) < 0.45) continue;
        // 배수구 — 볼 가운데쯤 작은 어두운 점. 소파 방석 · 현관 타일의 밝은 칸은 이게 없다(n3 · n5 · n7)
        { let drain = 0; const cx0 = r.x0 + bb.x0 + Math.round(a * 0.2), cx1 = r.x0 + bb.x1 - Math.round(a * 0.2), cz0 = r.z0 + bb.z0 + Math.round(b * 0.2), cz1 = r.z0 + bb.z1 - Math.round(b * 0.2);
          for (let z = cz0; z < cz1; z++) for (let x = cx0; x < cx1; x++) if (mean[z * W + x] < 120) drain++;
          if (drain < 3 || drain > D * D * 0.06) continue; }
        if (c.px.length > sinkN) { sinkN = c.px.length; sink = toMM([r.x0 + (bb.x0 + bb.x1) / 2, r.z0 + (bb.z0 + bb.z1) / 2]); found.push({ kind: 'bowl', px: { x0: r.x0 + bb.x0 + X0, z0: r.z0 + bb.z0 + Z0, x1: r.x0 + bb.x1 + X0, z1: r.z0 + bb.z1 + Z0 } }); }
      }
    }
    // 쿡탑 · 싱크가 하나도 없는 띠는 부엌이 아니다(소파 · 수납장 · 창가 선반)
    if (!hob && !sink) { found.length = f0; continue; }
    const counter = keep.map((r) => [toMM([r.x0, r.z0]), toMM([r.x1, r.z0]), toMM([r.x1, r.z1]), toMM([r.x0, r.z1])]);
    const all = counter.flat();
    const boxMM = { x0: Math.min(...all.map((p) => p[0])), z0: Math.min(...all.map((p) => p[1])), x1: Math.max(...all.map((p) => p[0])), z1: Math.max(...all.map((p) => p[1])) };
    const ar = keep.reduce((t, r) => t + (r.x1 - r.x0) * (r.z1 - r.z0), 0) * pxArea;
    kitchens.push({ marks: { counter, ...(sink ? { sink } : {}), ...(hob ? { hob } : {}) }, box: boxMM, area: ar });
  }
  // 쿡탑이 든 무리가 먼저(주방), 그다음 넓은 순
  // 쿡탑 · 싱크가 다 있는 무리가 먼저(주방), 그다음 쿡탑 · 넓은 순. 보조주방 후보는 싱크가 있어야 한다(쿡탑만 있는 무리는 소파 쿠션 · TV 일 때가 많았다 — n7)
  const score = (k: RenderKitchen) => (k.marks.hob ? 2 : 0) + (k.marks.sink ? 1 : 0);
  kitchens.sort((a, b) => score(b) - score(a) || b.area - a.area);
  for (let i = kitchens.length - 1; i >= 1; i--) if (!kitchens[i].marks.sink) kitchens.splice(i, 1);
  return { kitchens, found };
}

function bboxOf(px: number[], W: number): Rect {
  let x0 = Infinity, z0 = Infinity, x1 = -1, z1 = -1;
  for (const k of px) { const x = k % W, z = (k - x) / W; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  return { x0, z0, x1: x1 + 1, z1: z1 + 1 };
}

/** 마스크 안 가장 큰 네모(넓이) — 막대 그래프 방식 */
function maxRect(m: Uint8Array, W: number, H: number): Rect | null {
  const hgt = new Int32Array(W);
  let best = 0, out: Rect | null = null;
  for (let z = 0; z < H; z++) {
    for (let x = 0; x < W; x++) hgt[x] = m[z * W + x] ? hgt[x] + 1 : 0;
    const st: number[] = [];
    for (let x = 0; x <= W; x++) {
      const cur = x < W ? hgt[x] : 0;
      while (st.length && hgt[st[st.length - 1]] >= cur) {
        const top = st.pop()!, ht = hgt[top], left = st.length ? st[st.length - 1] + 1 : 0, a = ht * (x - left);
        if (a > best && ht > 0) { best = a; out = { x0: left, x1: x, z0: z - ht + 1, z1: z + 1 }; }
      }
      st.push(x);
    }
  }
  return out;
}

/** 3D 렌더 평면도 → 선 그림처럼(벽만 검정, 나머지 흰색). 도면 읽기(floorplan)는 선 그림 평면도용이라 실사 그림에서는 가구 · 그림자 가장자리를 벽으로 읽고
 *  굵은 검정 벽은 놓쳤다(n1 · n5 · n7 — 2026-11-30 실측). 렌더의 벽 윗면은 거의 검정(밝기 40 미만 · 무채색) 띠라 그것만 남기면 된다 */
export function renderToLines(img: Px): Px {
  const { w, h, data } = img, out = new Uint8ClampedArray(w * h * 4);
  for (let k = 0; k < w * h; k++) {
    const r = data[k * 4], g = data[k * 4 + 1], b = data[k * 4 + 2];
    const v = (r + g + b) / 3 < 45 && Math.max(r, g, b) - Math.min(r, g, b) < 20 ? 0 : 255;
    out[k * 4] = out[k * 4 + 1] = out[k * 4 + 2] = v; out[k * 4 + 3] = 255;
  }
  return { w, h, data: out };
}
