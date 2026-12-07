// 천장 조명 배치 — 공간의 가장 큰 빈 영역 가운데를 기준으로 메인 조명 · 다운라이트를 놓는다(집 방 · 부엌 공용, 좌표 mm).
// 사용자 2026-12-04 「라이트는 공간의 가장 큰 영역 가운데를 기준으로 배치한다」 · 「공간 크기를 보고 메인조명 하나만 넣을지 다운 라이트 까지 적용할지 체크해」
//   · 「거실 같이 큰 부분은 다운 라이트가 들어가야되고 침실정도 사이즈부터 일부 추가로 고려해」
//   · 「다운라이트들이 몰려있는데 적당히 거리둬야지 … 가운데 메인 라이트가 있으면 겹치치 않게 제외해」 · 「다운라이트 설치 특징을 검색해서 확인 적용해」
//
// 다운라이트 설치 기준(검색 확인 2026-12-04 — 해외 조명사 안내, 국내 공식 기준은 못 찾음):
//   등 사이 간격 ≈ 천장 높이 ÷ 2(2.4m 천장 → 1.2~1.5m), 최대 1.8m · 첫 등은 벽에서 간격의 절반(약 60cm)
//   (Kichler downlight placement tips · Simple Lighting spacing guide · Build.com recessed lighting layout)
import type { MmRect } from './plan';

type P2 = [number, number];

/** 다운라이트 간격 목표 · 최소 · 최대, 영역 가장자리(벽 · 큰 물건)에서 띄움(mm) */
export const DOWN_STEP = 1350, DOWN_MIN = 1000, DOWN_MAX = 1800, DOWN_EDGE = 600;
/** 메인 조명(600 평판) 반 폭 + 다운라이트를 띄울 거리 — 메인 가운데에서 이 거리(직선) 안이면 다운라이트를 뺀다 */
export const MAIN_KEEP = 300 + 600;
/** 공간 크기 기준(㎡) — 이보다 작으면 메인 조명만, 이상이면 다운라이트 일부(네 모서리), BIG 이상이면 격자 전부 */
export const SOME_AREA = 9, BIG_AREA = 16;
export type LampTier = 'none' | 'some' | 'full';

export const polyArea = (p: P2[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2 / 1e6;
function inPoly(poly: P2[], x: number, z: number) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}
const inRect = (r: MmRect, x: number, z: number) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;

/** 가장 큰 빈 영역 — 다각형 안이고 큰 물건 바닥 자리가 아닌 칸(cell mm 격자)으로 만들 수 있는 가장 넓은 축 정렬 사각형 */
export function biggestRect(poly: P2[], obs: MmRect[], cell = 100): MmRect {
  const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
  const x0 = Math.min(...xs), z0 = Math.min(...zs), nx = Math.max(1, Math.round((Math.max(...xs) - x0) / cell)), nz = Math.max(1, Math.round((Math.max(...zs) - z0) / cell));
  const dx = (Math.max(...xs) - x0) / nx, dz = (Math.max(...zs) - z0) / nz;
  const near = obs.filter((r) => r.x1 > x0 && r.x0 < x0 + nx * dx && r.z1 > z0 && r.z0 < z0 + nz * dz);
  // 히스토그램 방식 — 줄(z)마다 칸 위로 이어진 빈 칸 높이, 그 줄에서 가장 큰 사각형
  const h = new Array<number>(nx).fill(0);
  let best = { area: -1, i0: 0, i1: nx, k0: 0, k1: nz };
  for (let k = 0; k < nz; k++) {
    const cz = z0 + (k + 0.5) * dz;
    for (let i = 0; i < nx; i++) { const cx = x0 + (i + 0.5) * dx; h[i] = inPoly(poly, cx, cz) && !near.some((r) => inRect(r, cx, cz)) ? h[i] + 1 : 0; }
    const st: number[] = [];
    for (let i = 0; i <= nx; i++) {
      const hi = i < nx ? h[i] : 0;
      while (st.length && h[st[st.length - 1]] >= hi) {
        const top = st.pop()!, H = h[top], left = st.length ? st[st.length - 1] + 1 : 0, a = H * (i - left) * dx * dz;
        if (H > 0 && a > best.area) best = { area: a, i0: left, i1: i, k0: k - H + 1, k1: k + 1 };
      }
      st.push(i);
    }
  }
  if (best.area <= 0) return { x0, z0, x1: x0 + nx * dx, z1: z0 + nz * dz };
  return { x0: x0 + best.i0 * dx, x1: x0 + best.i1 * dx, z0: z0 + best.k0 * dz, z1: z0 + best.k1 * dz };
}

/** 한 축 자리들 — 길이 L 을 가장자리 DOWN_EDGE 띄우고 간격 DOWN_STEP 안팎(DOWN_MIN ~ DOWN_MAX)으로 고르게. 좁으면 가운데 하나 */
function axis(a: number, L: number): number[] {
  const avail = L - 2 * DOWN_EDGE;
  if (avail < DOWN_MIN) return [a + L / 2];
  let n = Math.max(2, Math.round(avail / DOWN_STEP) + 1);
  while (avail / (n - 1) > DOWN_MAX) n++;
  return Array.from({ length: n }, (_, i) => a + DOWN_EDGE + i * avail / (n - 1));
}

/** 공간 크기로 다운라이트 정도 — 메인 조명을 다는 공간(방 · 거실 · 부엌)일 때. 거실은 크기와 무관하게 격자 전부, 부엌은 작업 공간이라 격자 전부 */
export function tierOf(kind: string, areaM2: number): LampTier {
  if (kind === 'living' || kind === 'kitchen') return areaM2 < SOME_AREA * 0.6 ? 'none' : 'full';
  return areaM2 >= BIG_AREA ? 'full' : areaM2 >= SOME_AREA ? 'some' : 'none';
}

/** 메인 조명을 둘로 나누는 큰 영역 — 가장 큰 빈 영역이 이만큼(㎡) 넘고 긴 쪽이 짧은 쪽의 SPLIT_RATIO 배 이상이면 반으로 나눠 메인을 둘.
 *  가장 큰 영역 밖에 남은 빈 영역도 SECOND_AREA 넘고 짧은 쪽이 SECOND_SIDE 이상이면 그 가운데 메인 하나 더
 *  (사용자 2026-12-04 「지금 거실처럼 큰 공간이 2개로 나올 수 있으면 메인 조명을 2개 배치해」) */
export const SPLIT_AREA = 20, SPLIT_RATIO = 1.6, SECOND_AREA = 8, SECOND_SIDE = 2400;
/** 들어가는 통로(복도처럼 좁고 긴 남은 영역) — 짧은 쪽 STRIP_MIN ~ STRIP_MAX, 긴 쪽 STRIP_LEN 이상이면 가운데 줄을 따라 다운라이트
 *  (사용자 2026-12-04 「복도처럼 들어가는 입구가 있는 방에는 다운라이트를 추가해」) */
export const STRIP_MIN = 700, STRIP_MAX = 2000, STRIP_LEN = 1000, STRIP_STEP = 1200;
const rArea = (r: MmRect) => (r.x1 - r.x0) * (r.z1 - r.z0) / 1e6;
const rMid = (r: MmRect): P2 => [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2];
const rPoly = (r: MmRect): P2[] => [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]];

/** 가벽이 구역을 가르는 기준 — 사각형 안을 지나는 벽 길이가 그 방향 폭의 이만큼 넘으면 그 사각형은 한 구역이 아니다
 *  (짧게 튀어나온 벽 — ㄷ자 가벽의 날개 등 — 은 구역을 가르지 않는다) */
export const ZONE_WALL_CUT = 0.4;
/** 공간 나누기 — 꺾인 모서리 · 안쪽 가벽 좌표로 거친 격자를 만들고, 가벽에 갈리지 않는 사각형 중 넓고 반듯한 것부터 구역으로 잡는다.
 *  점수 = 넓이 × 반듯함(짧은 쪽 ÷ 긴 쪽, 0.6 이상이면 1). 짧은 쪽 STRIP_MIN · 넓이 0.8㎡ 미만 조각은 버린다.
 *  (사용자 2026-12-04 「이런경우 공간을 나눠서 메인조명 및 다운 라이트를 구분해서 배치해줘」 — 거실 위쪽 ㄷ자 가벽 옆 공간 · 꺾인 아래 큰 공간을 따로) */
export function splitZones(poly: P2[], walls: [P2, P2][]): MmRect[] {
  const merge = (vs: number[]) => { const s = [...vs].sort((a, b) => a - b), o: number[] = []; for (const v of s) if (!o.length || v - o[o.length - 1] > 50) o.push(v); return o; };
  const ax = walls.filter(([a, b]) => Math.abs(a[0] - b[0]) < 30 || Math.abs(a[1] - b[1]) < 30);
  const X = merge([...poly.map((p) => p[0]), ...ax.flatMap(([a, b]) => [a[0], b[0]])]);
  const Z = merge([...poly.map((p) => p[1]), ...ax.flatMap(([a, b]) => [a[1], b[1]])]);
  const nx = X.length - 1, nz = Z.length - 1;
  if (nx < 1 || nz < 1) return [];
  const free: boolean[][] = Array.from({ length: nx }, (_, i) => Array.from({ length: nz }, (_, k) => inPoly(poly, (X[i] + X[i + 1]) / 2, (Z[k] + Z[k + 1]) / 2)));
  const cut = (r: MmRect) => ax.some(([a, b]) => {
    if (Math.abs(a[0] - b[0]) < 30) {   // 세로 벽
      const x = (a[0] + b[0]) / 2; if (x <= r.x0 + 30 || x >= r.x1 - 30) return false;
      return Math.max(0, Math.min(Math.max(a[1], b[1]), r.z1) - Math.max(Math.min(a[1], b[1]), r.z0)) > ZONE_WALL_CUT * (r.z1 - r.z0);
    }
    const z = (a[1] + b[1]) / 2; if (z <= r.z0 + 30 || z >= r.z1 - 30) return false;
    return Math.max(0, Math.min(Math.max(a[0], b[0]), r.x1) - Math.max(Math.min(a[0], b[0]), r.x0)) > ZONE_WALL_CUT * (r.x1 - r.x0);
  });
  const out: MmRect[] = [];
  for (;;) {
    let best: { s: number; r: MmRect; i0: number; i1: number; k0: number; k1: number } | null = null;
    for (let i0 = 0; i0 < nx; i0++) for (let k0 = 0; k0 < nz; k0++) {
      if (!free[i0][k0]) continue;
      // 오른쪽 · 아래로 넓히며 모든 칸이 비어 있는 사각형
      let kMax = nz;
      for (let i1 = i0 + 1; i1 <= nx; i1++) {
        let k1 = k0;
        while (k1 < kMax && free[i1 - 1][k1]) k1++;
        kMax = k1;
        if (kMax <= k0) break;
        for (let kk = k0 + 1; kk <= kMax; kk++) {
          const r = { x0: X[i0], x1: X[i1], z0: Z[k0], z1: Z[kk] }, w = r.x1 - r.x0, d = r.z1 - r.z0, short = Math.min(w, d);
          if (short < STRIP_MIN || rArea(r) < 0.8) continue;
          const s = rArea(r) * Math.min(1, short / Math.max(w, d) / 0.6);
          if (best && s <= best.s) continue;
          if (cut(r)) continue;
          best = { s, r, i0, i1, k0, k1: kk };
        }
      }
    }
    if (!best) break;
    out.push(best.r);
    for (let i = best.i0; i < best.i1; i++) for (let k = best.k0; k < best.k1; k++) free[i][k] = false;
  }
  return out;
}

/** 메인 조명 + 다운라이트 자리. main = false 면 다운라이트만(욕실 · 현관 등 — 격자 전부, 메인 자리 비우지 않음).
 *  clear(p) = 그 자리에 달 수 있나(벽 · 큰 물건에서 띄움 — 부르는 쪽 기준). multi = 메인 둘 · 통로 다운라이트까지 볼지(집 방 — 부엌 엔진 조명은 칸이 정해져 안 본다) */
export function layoutLamps(poly: P2[], obs: MmRect[], opt: { main: boolean; tier: LampTier; clear?: (p: P2) => boolean; /** 메인을 사용자가 옮겼으면 그 자리 — 다운라이트는 그 둘레를 비운다 */ mainAt?: P2; multi?: boolean;
  /** 안쪽 가벽(집 방) — 주면 공간을 구역으로 나눠(splitZones) 구역마다 배치. zoneTier = 메인 구역 넓이(㎡)별 다운라이트 정도 */
  walls?: [P2, P2][]; zoneTier?: (areaM2: number) => LampTier }): { mains: P2[]; downs: P2[]; rect: MmRect } {
  const ok = (p: P2) => inPoly(poly, p[0], p[1]) && (opt.clear?.(p) ?? true);
  if (opt.main && opt.multi && opt.walls) {
    const zr = splitZones(poly, opt.walls);
    if (zr.length > 1) return zoneLamps(zr, obs, ok, opt.zoneTier ?? (() => opt.tier), opt.mainAt);
  }
  const r = biggestRect(poly, obs);
  // 메인 영역(많아야 둘) — 가장 큰 빈 영역 밖에 큰 영역이 따로 있으면 그 둘, 아니면 가장 큰 영역이 크고 길면 반으로 나눈 둘, 아니면 하나
  const zones: MmRect[] = [r], covered = [r];
  if (opt.main && opt.multi) {
    const r2 = biggestRect(poly, [...obs, r]), w = r.x1 - r.x0, dz = r.z1 - r.z0;
    if (rArea(r2) >= SECOND_AREA && Math.min(r2.x1 - r2.x0, r2.z1 - r2.z0) >= SECOND_SIDE) { zones.push(r2); covered.push(r2); }
    else if (rArea(r) >= SPLIT_AREA && Math.max(w, dz) >= SPLIT_RATIO * Math.min(w, dz))
      zones.splice(0, 1, w >= dz ? { ...r, x1: r.x0 + w / 2 } : { ...r, z1: r.z0 + dz / 2 }, w >= dz ? { ...r, x0: r.x0 + w / 2 } : { ...r, z0: r.z0 + dz / 2 });
  }
  const mains = opt.main ? zones.map(rMid) : [];
  if (opt.main && opt.mainAt) mains[0] = opt.mainAt;
  const downs: P2[] = [];
  if (!opt.main || opt.tier !== 'none') for (const z of zones) downs.push(...gridDowns(z, opt.main ? opt.tier : 'full'));
  // 들어가는 통로 — 메인 영역 밖에 남은 좁고 긴 빈 영역마다 가운데 줄
  if (opt.multi) for (let k = 0; k < 4; k++) {
    const s = biggestRect(poly, [...obs, ...covered]), short = Math.min(s.x1 - s.x0, s.z1 - s.z0), long = Math.max(s.x1 - s.x0, s.z1 - s.z0);
    if (short < STRIP_MIN || long < STRIP_LEN || rArea(s) < 0.8) break;
    covered.push(s);
    if (short > STRIP_MAX) continue;   // 넓은 남은 영역 — 통로가 아니다(메인 영역이 맡지 않으면 그대로 둔다)
    downs.push(...stripDowns(s));
  }
  const kept = settle(mains, downs, ok);
  const c = rMid(r);
  if (!opt.main && !kept.length && ok(c)) kept.push(c);
  return { mains, downs: kept, rect: r };
}

/** 영역 격자 다운라이트 — tier 'some' 이면 네 모서리만, 'none' 이면 없음 */
function gridDowns(z: MmRect, tier: LampTier): P2[] {
  if (tier === 'none') return [];
  const xs = axis(z.x0, z.x1 - z.x0), zs = axis(z.z0, z.z1 - z.z0);
  let ds: P2[] = xs.flatMap((x) => zs.map((q): P2 => [x, q]));
  if (tier === 'some') {
    const xe = xs.length > 1 ? [xs[0], xs[xs.length - 1]] : [], ze = zs.length > 1 ? [zs[0], zs[zs.length - 1]] : [];
    ds = ds.filter((p) => xe.some((x) => Math.abs(p[0] - x) < 1) && ze.some((q) => Math.abs(p[1] - q) < 1));
  }
  return ds;
}
/** 통로 다운라이트 — 긴 쪽 가운데 줄을 따라 STRIP_STEP 안팎 */
function stripDowns(s: MmRect): P2[] {
  const sw = s.x1 - s.x0, sd = s.z1 - s.z0, long = Math.max(sw, sd), n = Math.max(1, Math.round(long / STRIP_STEP)), m = rMid(s);
  return Array.from({ length: n }, (_, i): P2 => { const t = (i + 0.5) * long / n; return sw >= sd ? [s.x0 + t, m[1]] : [m[0], s.z0 + t]; });
}
/** 달 수 있는 자리만 · 메인 둘레(MAIN_KEEP)는 비우고 · 다운라이트끼리 너무 붙은 것(DOWN_MIN 의 0.7 안)은 하나만 */
function settle(mains: P2[], downs: P2[], ok: (p: P2) => boolean): P2[] {
  const kept: P2[] = [];
  for (const p of downs) {
    if (!ok(p) || mains.some((m) => Math.hypot(p[0] - m[0], p[1] - m[1]) < MAIN_KEEP)) continue;
    if (kept.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) >= DOWN_MIN * 0.7)) kept.push(p);
  }
  return kept;
}
/** 구역별 배치 — 첫 구역(가장 넓고 반듯한 곳)과 SECOND_AREA · SECOND_SIDE 넘는 구역은 메인 + 다운라이트(크고 길면 메인 둘),
 *  좁고 긴 구역은 통로 다운라이트 줄, 나머지 넓은 구역은 다운라이트 격자. 구역 안 큰 물건을 뺀 가장 큰 빈 영역 가운데를 기준으로 */
function zoneLamps(zr: MmRect[], obs: MmRect[], ok: (p: P2) => boolean, tierFn: (a: number) => LampTier, mainAt?: P2) {
  const mains: P2[] = [], downs: P2[] = [];
  let first: MmRect | null = null;
  zr.forEach((z, i) => {
    const w = z.x1 - z.x0, d = z.z1 - z.z0, short = Math.min(w, d), long = Math.max(w, d), a = rArea(z);
    const fr = biggestRect(rPoly(z), obs);
    if (i === 0 || (a >= SECOND_AREA && short >= SECOND_SIDE)) {
      first ??= fr;
      const fw = fr.x1 - fr.x0, fd = fr.z1 - fr.z0;
      const parts = rArea(fr) >= SPLIT_AREA && Math.max(fw, fd) >= SPLIT_RATIO * Math.min(fw, fd)
        ? (fw >= fd ? [{ ...fr, x1: fr.x0 + fw / 2 }, { ...fr, x0: fr.x0 + fw / 2 }] : [{ ...fr, z1: fr.z0 + fd / 2 }, { ...fr, z0: fr.z0 + fd / 2 }])
        : [fr];
      mains.push(...parts.map(rMid));
      for (const p of parts) downs.push(...gridDowns(p, tierFn(a)));
    } else if (short <= STRIP_MAX && long >= STRIP_LEN) downs.push(...stripDowns(z));
    else downs.push(...gridDowns(fr, 'full'));
  });
  if (mainAt) mains[0] = mainAt;
  return { mains, downs: settle(mains, downs, ok), rect: first ?? zr[0] };
}
