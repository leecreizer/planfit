// 도면 그림에서 부엌 읽기(AI 없이) — 상판 줄 · 반도형 길이, 싱크 · 쿡탑 기호, 냉장고(X 상자) 자리를 화소로 재서 집 정보의 부엌 기호(marks)로.
// 사용자 2026-11-18 「평면도를 인식해서 부엌의 필수 정보인 싱크, 화구(쿡탑) … 냉장고 위치를 인식해서 배치」 · 「도면의 벽 길이에 맞춰서 장배치」 ·
//   「AI는 안써도 그림 위치 찾기는 되는건가?」 → 그림 처리만. 식기세척기 · 오븐은 도면에서 읽지 않고 장 배치가 싱크 · 쿡탑 옆에 구성한다.
// 도면 양식(부동산 분양 평면도) 실측 2026-11-18 · 8개 도면(s0 · t1 ~ t4 · n9 · n11 · n12):
//   상판 = 벽을 따라 선 흰 띠(앞 선 너머는 바닥 나무색) · 쿡탑 화구 = ⊗(한 변 150 ~ 290mm, 선이 촘촘 · 안에 닫힌 칸 2 ~ 4) ·
//   싱크볼 = 성긴 둥근 네모(300 ~ 750mm) · 식기 건조대 = 가는 평행선 3개 이상 · 냉장고 = 대각선 X 상자
import type { HouseInfo, KitchenMarks, P2 } from './house';

type Rect = { x0: number; z0: number; x1: number; z1: number };
export interface Px { w: number; h: number; data: Uint8ClampedArray }
export interface KitchenRead {
  marks: KitchenMarks;
  /** 찾은 것 · 못 찾은 것 — 사용자에게 알릴 말 */
  notes: string[];
  /** 확인용 — 화소 좌표의 기호 상자 · 상판 · X 상자(도면 겹쳐 보기에 그려 볼 수 있다) */
  found: { kind: 'burner' | 'bowl' | 'rack' | 'xbox' | 'counter' | 'upper' | 'tall' | 'island'; px: Rect }[];
  /** 벽 장 줄(벽 면 → 앞 끝 흰 띠)마다 깊이 · 길이(화소) — 반도형 · 아일랜드 빼고. 치수 없는 도면 축척 맞추기(houseScale)가 쓴다 */
  runs?: { depth: number; len: number }[];
}

/** 그림 화소 ↔ 집 좌표(mm) — house.axis 의 처음 · 끝 짝으로(도면 겹쳐 보기와 같은 식) */
export function pxMap(h: HouseInfo) {
  const ax = (h as { axis?: { x: [number, number][]; z: [number, number][] } }).axis;
  const lin = (pts: [number, number][] | undefined) => {
    if (!pts || pts.length < 2) return { a: 0, s: h.scale };
    const p = pts[0], q = pts[pts.length - 1], s = (q[1] - p[1]) / (q[0] - p[0] || 1);
    return { a: p[1] - p[0] * s, s };
  };
  const X = lin(ax?.x), Z = lin(ax?.z);
  return { X, Z, toMM: (px: number, pz: number): P2 => [X.a + px * X.s, Z.a + pz * Z.s], toPx: (x: number, z: number): P2 => [(x - X.a) / X.s, (z - Z.a) / Z.s] };
}

/** 주방 네모(집 좌표, 벽 중심선 근처) 둘레 그림을 읽어 부엌 기호로 */
export function readKitchenPx(img: Px, h: HouseInfo, R: Rect): KitchenRead {
  const M = pxMap(h), s = (M.X.s + M.Z.s) / 2;
  const [ax0, az0] = M.toPx(R.x0, R.z0), [ax1, az1] = M.toPx(R.x1, R.z1);
  // 둘레 여유 1,500 — 거실 쪽 가름선 밖에 걸친 아일랜드까지 보이게(예전 600 — 가름선이 위로 잡힌 날은 아일랜드가 잘려 안 읽혔다, 사용자 도면 2026-11-19)
  const mg = Math.round(1500 / s);
  const X0 = Math.max(0, Math.floor(ax0) - mg), Z0 = Math.max(0, Math.floor(az0) - mg), X1 = Math.min(img.w, Math.ceil(ax1) + mg), Z1 = Math.min(img.h, Math.ceil(az1) + mg);
  const W = X1 - X0, H = Z1 - Z0, N = W * H;
  // 화소 종류 — 흰색(상판 · 기기 상자) · 바닥(나무 · 주황) · 어두운 선
  const white = new Uint8Array(N), floor = new Uint8Array(N), dark = new Uint8Array(N);
  // 방 바닥이 밝은 회색 타일이면(다용도실 · 세탁실) 그 회색이 바닥이고 그보다 밝은 것만 상판 — 회색(229)이 흰색 범위(200 넘음)에 들어
  //   상판 끝(바닥)을 못 찾아 다용도실 부엌장이 하나도 안 읽혔다(u17, 사용자 2026-12-02 「다용도실에 부엌장이 있으면 거기도 주방으로」). 나무 바닥은 예전 그대로
  const gray = floorGrayOf(img, Math.round(ax0), Math.round(az0), Math.round(ax1), Math.round(az1));
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    const i = ((Z0 + z) * img.w + X0 + x) * 4, r = img.data[i], g = img.data[i + 1], b = img.data[i + 2], k = z * W + x;
    const mn = Math.min(r, g, b), mx = Math.max(r, g, b);
    const g0 = gray != null && mx - mn < 12 && Math.abs((r + g + b) / 3 - gray) <= 7;
    white[k] = mn > 200 && mx - mn < 30 && !g0 && (gray == null || mn > gray + 10) ? 1 : 0;
    floor[k] = (r - b > 50 && r > 120) || g0 ? 1 : 0;
    dark[k] = (r + g + b) / 3 < 150 ? 1 : 0;
  }
  // 회색 바닥은 넓게 이어진 것만 — 기호(가스레인지 · 볼) 안 회색 그늘이 바닥으로 잡혀 기호가 「바닥에 닿음」으로 버려졌다(u17 다용도실). 0.15㎡ 미만 회색 조각은 바닥 아님
  if (gray != null) for (const cp of label8(floor, W, H)) if (cp.px.length * s * s < 150000) for (const k of cp.px) floor[k] = 0;
  // 벽 = 굵은 어두운 덩어리(4 × 4 열림), 가는 선 = 그 밖의 어두운 화소
  const wall = dilate(erode(dark, W, H, 2, 2), W, H, 2, 2);
  // 짧은 굵은 덩어리(800mm 미만)는 벽이 아니다 — 촘촘한 건조대 줄 · 화구가 흐려져 굵게 읽혀 상판 띠가 끊겼다(n9 실측)
  for (const cp of label8(wall, W, H)) {
    const xs = cp.px.map((k) => k % W), zs = cp.px.map((k) => Math.floor(k / W));
    if (Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) * s < 800) for (const k of cp.px) wall[k] = 0;
  }
  const wallNear = dilate(wall, W, H, 1, 1);
  const thin = new Uint8Array(N); for (let k = 0; k < N; k++) thin[k] = dark[k] && !wallNear[k] ? 1 : 0;
  const at = (x: number, z: number) => (x >= 0 && z >= 0 && x < W && z < H ? z * W + x : -1);

  // ── 벽마다 깊이 재기 — 벽 면에서 방 안으로 흰 띠가 이어지는 길이(앞 끝 너머가 바닥이어야 상판)
  type Side = { s: 0 | 1 | 2 | 3; line: number; lo: number; hi: number; dir: 1 | -1; alongX: boolean };
  const sides: Side[] = [
    { s: 0, line: Math.round(az0) - Z0, lo: Math.round(ax0) - X0, hi: Math.round(ax1) - X0, dir: 1, alongX: true },
    { s: 1, line: Math.round(ax1) - X0, lo: Math.round(az0) - Z0, hi: Math.round(az1) - Z0, dir: -1, alongX: false },
    { s: 2, line: Math.round(az1) - Z0, lo: Math.round(ax0) - X0, hi: Math.round(ax1) - X0, dir: -1, alongX: true },
    { s: 3, line: Math.round(ax0) - X0, lo: Math.round(az0) - Z0, hi: Math.round(az1) - Z0, dir: 1, alongX: false },
  ];
  const P = (sd: Side, u: number, v: number) => (sd.alongX ? at(u, sd.line + sd.dir * v) : at(sd.line + sd.dir * v, u));
  const reach = Math.round(400 / s);
  type Prof = { face: number; depth: number }[];
  const profOf = (sd: Side): Prof => {
    // 벽 면 — 선 근처(±400mm)에서 첫 벽 화소, 그 벽을 지나 처음 벽 아닌 곳. 창 자리는 굵은 벽이 없어(가는 창 선) 못 찾는다 → 가까운 칸의 벽 면을 쓴다(n9 위 벽 창)
    const faces: number[] = [];
    for (let u = sd.lo; u <= sd.hi; u++) {
      let v = -reach, face = -1;
      while (v <= reach) { const k = P(sd, u, v); if (k >= 0 && wall[k]) break; v++; }
      if (v <= reach) { while (v <= reach * 2) { const k = P(sd, u, v); if (k < 0 || !wall[k]) break; v++; } face = v; }
      faces.push(face);
    }
    const lim = Math.round(3000 / s);
    const filled = faces.map((f, i) => {
      if (f >= 0) return f;
      // 양쪽에서 가장 가까운 벽 면을 따로 찾는다 — 예전엔 같은 거리(d)에 양쪽 다 있어야 해서, 창이 벽 끝 가까이 있으면 창 구간 뒤쪽이 안 채워져
      //   상판 띠가 창 가운데서 끊겼다(사용자 도면 2026-11-19 — 오른쪽 벽 싱크 상판이 정사각에 가깝게 짧아져 반도형으로 읽힘)
      let a = -1, b = -1;
      for (let d = 1; d <= lim && (a < 0 || b < 0); d++) { const fa = faces[i - d], fb = faces[i + d]; if (a < 0 && fa != null && fa >= 0) a = fa; if (b < 0 && fb != null && fb >= 0) b = fb; }
      return a >= 0 && b >= 0 ? Math.round((a + b) / 2) : -1;   // 한쪽만 있으면(벽 끝 · 트인 쪽) 채우지 않는다
    });
    const out: Prof = [];
    filled.forEach((face, i) => {
      const u = sd.lo + i;
      if (face < 0) { out.push({ face: -1, depth: -1 }); return; }
      // 바닥(나무색 2 화소 연속)이 나올 때까지 — 기호(화구 · 볼 · 건조대 선)는 지나간다. 굵은 벽(3 화소 이상)을 만나거나 3,600 넘으면 상판 아님.
      //   지나온 길의 절반 이상이 흰색이어야(다른 방 · 무늬 바닥을 상판으로 보지 않게)
      //   화구가 빽빽한 자리는 흰색이 절반이 안 된다 — 흰색 20% 이상이고 흰색 + 가는 선(기호)이 70% 이상이면 상판(u17 다용도실 가스레인지 자리가 끊겨 아래 상판이 안 읽혔다)
      let n = 0, wl = 0, wh = 0, th = 0, ok = false;
      while (n * s <= 3600) {
        const k = P(sd, u, face + n); if (k < 0) break;
        if (floor[k]) { const k2 = P(sd, u, face + n + 1); if (k2 >= 0 && floor[k2]) { ok = true; break; } }
        if (wall[k]) { if (++wl >= 3) break; } else wl = 0;
        if (white[k]) wh++; else if (thin[k]) th++;
        n++;
      }
      out.push({ face, depth: ok && n > 0 && (wh >= n * 0.5 || (wh >= n * 0.2 && wh + th >= n * 0.7)) ? n * s : -1 });
    });
    return out;
  };
  const profs = sides.map(profOf);
  if ((globalThis as { DEBUG_READ?: boolean }).DEBUG_READ) profs.forEach((pr, i) => console.log('벽', i, '선', sides[i].line, sides[i].lo, sides[i].hi, pr.map((p) => (p.face < 0 ? 'x' : p.depth < 0 ? '-' : Math.round(p.depth / 100))).join(' '), (globalThis as { DEBUG_FACE?: boolean }).DEBUG_FACE ? pr.map((p) => p.face).join(' ') : ''));
  /** 깊이 조건에 맞는 연속 구간(틈 3 화소까지 이음) */
  const groups = (pr: Prof, ok: (d: number) => boolean) => {
    const out: { u0: number; u1: number; ds: number[]; faces: number[] }[] = [];
    let cur: (typeof out)[number] | null = null, gap = 0;
    pr.forEach((p, i) => {
      if (p.depth >= 0 && ok(p.depth)) { if (cur && gap <= 3) { cur.u1 = i; cur.ds.push(p.depth); cur.faces.push(p.face); } else { cur = { u0: i, u1: i, ds: [p.depth], faces: [p.face] }; out.push(cur); } gap = 0; }
      else gap++;
    });
    return out;
  };
  const med = (xs: number[]) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  const counterPx: Rect[] = [], found: KitchenRead['found'] = [], notes: string[] = [];
  /** 벽 쪽 구간(u0 ~ u1) · 벽 면 · 깊이(mm) → 화소 네모 */
  const rectOf = (sd: Side, u0: number, u1: number, face: number, depthMM: number): Rect => {
    const v0 = face, v1 = face + depthMM / s;
    const a = sd.line + sd.dir * v0, b = sd.line + sd.dir * v1;
    return sd.alongX ? { x0: u0 + sd.lo, x1: u1 + sd.lo + 1, z0: Math.min(a, b), z1: Math.max(a, b) } : { z0: u0 + sd.lo, z1: u1 + sd.lo + 1, x0: Math.min(a, b), x1: Math.max(a, b) };
  };
  const runs: { sd: Side; r: Rect; len: number }[] = [];
  sides.forEach((sd, i) => {
    for (const g of groups(profs[i], (d) => d >= 250 && d <= 950)) {
      if ((g.u1 - g.u0 + 1) * s < 300) continue;
      runs.push({ sd, r: rectOf(sd, g.u0, g.u1, med(g.faces), med(g.ds)), len: (g.u1 - g.u0 + 1) * s });
    }
  });
  // 반도형 — 벽 면에서 950 넘게 나온 흰 띠(폭 250 ~ 1,100). 구석에서 시작해 옆 벽 장 줄을 길게 본 것은 뺀다
  const pens: Rect[] = [];
  sides.forEach((sd, i) => {
    for (const g of groups(profs[i], (d) => d > 950 && d <= 3500)) {
      const wd = (g.u1 - g.u0 + 1) * s;
      if (wd < 250 || wd > 1100) continue;
      const r = rectOf(sd, g.u0, g.u1, med(g.faces), med(g.ds));
      const along = runs.some((q) => q.sd.alongX !== sd.alongX && overlap(q.r, r) > 0.6 * area(r));
      if (along) continue;
      // 방 안으로 나온 팔이면 긴 두 변 바깥(벽에서 먼 쪽 절반)이 바닥 — 발코니 타일 · 장 줄 끝 X 상자를 반도형으로 보지 않게(t4 · t1 실측)
      const sideFloor = (edge: 'a' | 'b') => {
        let f = 0, n = 0;
        for (let t = 0.5; t <= 0.95; t += 0.05) {
          const x = sd.alongX ? (edge === 'a' ? r.x0 - 2 : r.x1 + 1) : r.x0 + (sd.dir > 0 ? t : 1 - t) * (r.x1 - r.x0);
          const z = sd.alongX ? r.z0 + (sd.dir > 0 ? t : 1 - t) * (r.z1 - r.z0) : edge === 'a' ? r.z0 - 2 : r.z1 + 1;
          const k = at(Math.round(x), Math.round(z)); n++; if (k >= 0 && floor[k]) f++;
        }
        return f / n;
      };
      if (sideFloor('a') < 0.6 || sideFloor('b') < 0.6) continue;
      pens.push(r);
    }
  });

  // ── 기호 — 상판 안 가는 선 덩어리(바닥 · 벽에 안 닿음)
  const inCounter = new Uint8Array(N);
  for (const r of [...runs.map((q) => q.r), ...pens]) for (let z = Math.floor(r.z0); z < Math.ceil(r.z1); z++) for (let x = Math.floor(r.x0); x < Math.ceil(r.x1); x++) { const k = at(x, z); if (k >= 0) inCounter[k] = 1; }
  const block = dilate(floor, W, H, 2, 2), wb = dilate(wall, W, H, 1, 1);
  const comps = label8(thin, W, H);
  type Sym = { r: Rect; n: number; fill: number; holes: number; c: P2 };
  const syms: Sym[] = [];
  for (const cp of comps) {
    if (!cp.px.some((k) => inCounter[k])) continue;
    if (cp.px.some((k) => block[k] || wb[k])) continue;
    const xs = cp.px.map((k) => k % W), zs = cp.px.map((k) => Math.floor(k / W));
    const r = { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs) + 1, z1: Math.max(...zs) + 1 };
    const bw = r.x1 - r.x0, bh = r.z1 - r.z0;
    syms.push({ r, n: cp.px.length, fill: cp.px.length / (bw * bh), holes: holesOf(cp.px, r, W), c: [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2] });
  }
  const sz = (q: Sym) => [(q.r.x1 - q.r.x0) * s, (q.r.z1 - q.r.z0) * s];
  if ((globalThis as { DEBUG_FACE?: boolean }).DEBUG_FACE) for (const q of syms) console.log('기호', JSON.stringify(q.r), sz(q).map(Math.round), q.n, q.fill.toFixed(2), q.holes);
  const burners = syms.filter((q) => { const [a, b] = sz(q); return Math.max(a, b) >= 110 && Math.max(a, b) <= 330 && Math.max(a, b) / Math.min(a, b) <= 1.4 && q.fill >= 0.3 && q.holes >= 2; });
  const racks = syms.filter((q) => { const [a, b] = sz(q); return Math.min(a, b) <= 2.5 * s && Math.max(a, b) >= 120 && Math.max(a, b) <= 520; });
  const bowls = syms.filter((q) => { const [a, b] = sz(q); return Math.min(a, b) >= 180 && Math.max(a, b) >= 250 && Math.max(a, b) <= 900 && q.fill <= 0.3 && !burners.some((u) => inRect(q.r, u.c)); });
  for (const q of burners) found.push({ kind: 'burner', px: q.r });
  for (const q of racks) found.push({ kind: 'rack', px: q.r });
  for (const q of bowls) found.push({ kind: 'bowl', px: q.r });
  const dist = (a: P2, b: P2) => Math.hypot(a[0] - b[0], a[1] - b[1]) * s;
  // 쿡탑 — 화구 2개 이상이 500mm 안에 모인 무리 중 가장 큰 것
  let hob: P2 | undefined;
  {
    const left = burners.slice(), gs: Sym[][] = [];
    while (left.length) { const g = [left.pop()!]; for (let i = left.length - 1; i >= 0; i--) if (g.some((q) => dist(q.c, left[i].c) <= 500)) g.push(...left.splice(i, 1)); gs.push(g); }
    const g = gs.filter((x) => x.length >= 2).sort((a, b) => b.length - a.length)[0];
    if (g) hob = [g.reduce((t, q) => t + q.c[0], 0) / g.length, g.reduce((t, q) => t + q.c[1], 0) / g.length];
    // 한 덩어리 쿡탑 — 화구가 테두리(타원 · 둥근 네모)와 붙어 한 기호로 읽힌 것: 긴 변 400 ~ 900 · 가로세로 1.4 ~ 3.5배 · 구멍 3개 이상 · 채움 40% 이상
    //   (u17 다용도실 가스레인지 574 × 316 · 구멍 15 · 채움 56% — 낱개 화구 규칙에 안 걸려 쿡탑이 없었다). 볼은 채움 30% 이하라 겹치지 않는다
    if (!hob) {
      const one = syms.filter((q) => { const [a, b] = sz(q), L = Math.max(a, b), S = Math.min(a, b); return L >= 400 && L <= 900 && L / S >= 1.4 && L / S <= 3.5 && q.holes >= 3 && q.fill >= 0.4; }).sort((p, q) => q.holes - p.holes)[0];
      if (one) { hob = one.c; found.push({ kind: 'burner', px: one.r }); }
    }
  }
  // 건조대 — 가는 선 3개 이상이 400mm 안에
  let rack: P2 | undefined;
  {
    const left = racks.slice(), gs: Sym[][] = [];
    while (left.length) { const g = [left.pop()!]; for (let i = left.length - 1; i >= 0; i--) if (g.some((q) => dist(q.c, left[i].c) <= 250)) g.push(...left.splice(i, 1)); gs.push(g); }
    const g = gs.filter((x) => x.length >= 3).sort((a, b) => b.length - a.length)[0];
    if (g) rack = [g.reduce((t, q) => t + q.c[0], 0) / g.length, g.reduce((t, q) => t + q.c[1], 0) / g.length];
  }
  // 싱크 — 건조대 가까운 볼이 먼저, 없으면 가장 큰 볼(쿡탑 무리와 떨어진 것), 볼이 없으면 건조대 자리
  let sink: P2 | undefined;
  {
    const cand = bowls.filter((q) => !hob || dist(q.c, hob) > 300);
    const b = rack ? cand.sort((p, q) => dist(p.c, rack!) - dist(q.c, rack!))[0] : cand.sort((p, q) => q.n - p.n)[0];
    if (b && (!rack || dist(b.c, rack) < 1200)) sink = b.c; else if (rack) sink = rack;
  }

  // ── 냉장고 — 상판 띠 안의 X 상자(두 대각선이 어두운 정사각 칸). 찾으면 그 구간은 상판에서 뺀다
  const diag = (r: Rect) => {
    const w = r.x1 - r.x0, hh = r.z1 - r.z0, n = Math.max(6, Math.round(Math.max(w, hh)));
    let a = 0, b = 0;
    for (let t = 1; t < n; t++) {
      const f = t / n, x1 = Math.round(r.x0 + f * w), z1 = Math.round(r.z0 + f * hh), z2 = Math.round(r.z1 - f * hh);
      const hit = (x: number, z: number) => { for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const k = at(x + dx, z + dz); if (k >= 0 && dark[k]) return true; } return false; };
      if (hit(x1, z1)) a++; if (hit(x1, z2)) b++;
    }
    return Math.min(a, b) / (n - 1);
  };
  const xboxes: Rect[] = [];
  for (const q of runs) {
    const dpx = q.sd.alongX ? q.r.z1 - q.r.z0 : q.r.x1 - q.r.x0, L0 = q.sd.alongX ? q.r.x0 : q.r.z0, L1 = q.sd.alongX ? q.r.x1 : q.r.z1;
    if (dpx * s < 550) continue;
    for (let u = L0; u + dpx * 0.8 <= L1; u += 1) {
      for (const wd of [dpx, dpx * 0.8, dpx * 1.2]) {
        if (u + wd > L1 + 1) continue;
        const r = q.sd.alongX ? { x0: u, x1: u + wd, z0: q.r.z0, z1: q.r.z1 } : { z0: u, z1: u + wd, x0: q.r.x0, x1: q.r.x1 };
        // 냉장고 상자 — 한 변 550 이상 · 안에 화구 · 볼 · 건조대가 없어야(t2: 쿡탑 둥근 상자의 ⊗ 를 X 로 봤다)
        if ((q.sd.alongX ? r.x1 - r.x0 : r.z1 - r.z0) * s < 550 || [...burners, ...bowls, ...racks].some((y) => inRect(r, y.c))) continue;
        if (diag(r) >= 0.75) { if (!xboxes.some((b) => overlap(b, r) > 0.3 * area(r))) xboxes.push(r); }
      }
    }
  }
  for (const b of xboxes) found.push({ kind: 'xbox', px: b });
  // 키큰장 상자 — 싱크 · 쿡탑이 든 띠의 끝 조각이 「띠를 벽 면에서 앞 끝까지 가로지른 선」으로 나뉘고 그 조각에 기호가 없으면 상판이 아니라 키큰장 · 냉장고 자리.
  //   (사용자 도면 2026-11-19 「전면장에 키큰장이고 ㄱ자형태로 하부 상부장」 — 위 벽 흰 띠의 왼쪽 2.4m 가 선 하나로 나뉜 키큰장 상자인데 깊이가 상판과 같아 한 줄 상판으로 읽혔다)
  const symPts = [...burners, ...bowls, ...racks].map((q) => q.c);
  const tallEnds: Rect[] = [];
  /** 상부장 선 — 띠 안에서 벽과 나란히 길게 그어진 가는 선(벽 면에서 3 화소 밖 ~ 깊이의 70%). 벽 ↔ 이 선 사이가 상부장, 띠 전체가 하부장(상판)이다.
   *  키큰장 상자에는 이 선이 없다(사용자 2026-11-19 그림 표시 「상부장 · 하부장」 · 「상,하부장과 연계되서 배치되면 키큰장」). 돌려주는 값 = 벽 쪽 끝에서 선까지 화소(없으면 -1) */
  const upperLine = (p: Rect, alongX: boolean, wallAtLow: boolean): number => {
    const L0 = Math.ceil(alongX ? p.x0 : p.z0) + 2, L1 = Math.floor(alongX ? p.x1 : p.z1) - 2, D0 = Math.round(alongX ? p.z0 : p.x0), D1 = Math.round(alongX ? p.z1 : p.x1), dep = D1 - D0;
    if (L1 - L0 < 6 || dep < 8) return -1;
    let best = -1, bestF = 0.7;
    for (let e = 3; e <= dep * 0.7; e++) {
      const v = wallAtLow ? D0 + e : D1 - 1 - e; let g = 0;
      for (let u = L0; u < L1; u++) { const x = alongX ? u : v, z = alongX ? v : u; if (x < 0 || z < 0 || x >= W || z >= H) continue; const i = ((Z0 + z) * img.w + X0 + x) * 4; if ((img.data[i] + img.data[i + 1] + img.data[i + 2]) / 3 < 215) g++; }
      if (g / (L1 - L0) > bestF) { bestF = g / (L1 - L0); best = e; }
    }
    return best;
  };
  const peelTall = (p: Rect, alongX: boolean, wallAtLow: boolean): Rect => {
    const L0 = Math.ceil(alongX ? p.x0 : p.z0), L1 = Math.floor(alongX ? p.x1 : p.z1), D0 = Math.ceil(alongX ? p.z0 : p.x0) + 2, D1 = Math.floor(alongX ? p.z1 : p.x1) - 2;
    const sub = (a: number, b: number): Rect => (alongX ? { ...p, x0: a, x1: b } : { ...p, z0: a, z1: b });
    if (D1 - D0 < 6 || !symPts.some((c) => inRect(p, c))) return p;
    const cuts: number[] = [];
    for (let u = L0 + 3; u < L1 - 3; u++) {
      let dk = 0;
      for (let v = D0; v < D1; v++) { const k = alongX ? at(u, v) : at(v, u); if (k >= 0 && dark[k]) dk++; }
      if (dk >= (D1 - D0) * 0.9 && (!cuts.length || u - cuts[cuts.length - 1] > 2)) cuts.push(u);
    }
    let a = L0, b = L1;
    const first = cuts[0], last = cuts[cuts.length - 1];
    // 끝 조각 = 기호도 상부장 선도 없는 흰 상자
    const plain = (q: Rect) => !symPts.some((c) => inRect(q, c)) && upperLine(q, alongX, wallAtLow) < 0;
    if (first != null && (first - L0) * s >= 500 && plain(sub(L0, first))) { tallEnds.push(sub(L0, first)); a = first + 1; }
    if (last != null && last > a && (L1 - last) * s >= 500 && plain(sub(last + 1, L1))) { tallEnds.push(sub(last + 1, L1)); b = last; }
    return a === L0 && b === L1 ? p : sub(a, b);
  };
  // 상판 = 장 줄 − X 상자 − 키큰장 상자
  for (const q of runs) {
    let parts: Rect[] = [q.r];
    for (const b of xboxes) parts = parts.flatMap((p) => (overlap(p, b) > 0 ? cutAlong(p, b, q.sd.alongX) : [p]));
    for (const p0 of parts) {
      const p = peelTall(p0, q.sd.alongX, q.sd.dir > 0); if ((q.sd.alongX ? p.x1 - p.x0 : p.z1 - p.z0) * s < 300) continue;
      counterPx.push(p);
      // 확인용 — 상부장 띠(벽 ↔ 상부장 선)
      const e = upperLine(p, q.sd.alongX, q.sd.dir > 0);
      if (e > 0) found.push({ kind: 'upper', px: q.sd.alongX ? (q.sd.dir > 0 ? { ...p, z1: p.z0 + e } : { ...p, z0: p.z1 - e }) : (q.sd.dir > 0 ? { ...p, x1: p.x0 + e } : { ...p, x0: p.x1 - e }) });
    }
  }
  counterPx.push(...pens);
  // 따로 선 아일랜드 — 벽 줄 · 반도형이 아닌 흰 네모(짧은 변 450 ~ 1,300 · 긴 변 900 ~ 3,600)로, 긴 두 변 바깥이 바닥이고 가운데가 주방 네모 안.
  //   (사용자 도면 2026-11-19 「ㄱ자이고 아일랜드 추가형」 — 거실 쪽에 따로 선 흰 상자를 읽지 않아 아일랜드가 빠졌다)
  const isles: Rect[] = [];
  {
    const free = new Uint8Array(N); for (let k = 0; k < N; k++) free[k] = white[k] && !wall[k] ? 1 : 0;
    const floorAt = (x: number, z: number) => { const k = at(Math.round(x), Math.round(z)); return k >= 0 && floor[k] ? 1 : 0; };
    for (const cp of label8(free, W, H)) {
      if (cp.px.length * s * s < 450 * 900 * 0.85) continue;
      const xs = cp.px.map((k) => k % W), zs = cp.px.map((k) => Math.floor(k / W));
      const r = { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs) + 1, z1: Math.max(...zs) + 1 };
      const bw = r.x1 - r.x0, bh = r.z1 - r.z0, lg = Math.max(bw, bh) * s, sh = Math.min(bw, bh) * s;
      if (sh < 450 || sh > 1300 || lg < 900 || lg > 3600 || cp.px.length < bw * bh * 0.85) continue;
      const mx = (r.x0 + r.x1) / 2, mz = (r.z0 + r.z1) / 2;
      if (r.x0 <= 0 || r.z0 <= 0 || r.x1 >= W || r.z1 >= H) continue;
      // 가운데가 주방 네모 안이거나, 네모 밖 1,500 안이면서 네모까지 벽이 없어야(거실과 트인 쪽 가름선 밖에 걸친 아일랜드 — 가름선은 벽이 아니다)
      const qx = Math.min(Math.max(mx, ax0 - X0), ax1 - X0), qz = Math.min(Math.max(mz, az0 - Z0), az1 - Z0), gap = Math.hypot(mx - qx, mz - qz);
      if (gap * s > 1500) continue;
      let cut = false;
      for (let t = 0; t <= gap && !cut; t++) { const k = at(Math.round(mx + (qx - mx) * (gap ? t / gap : 0)), Math.round(mz + (qz - mz) * (gap ? t / gap : 0))); if (k >= 0 && wall[k]) cut = true; }
      if (cut) continue;
      if ([...runs.map((q) => q.r), ...pens, ...xboxes].some((q) => overlap(q, r) > 0.3 * area(r))) continue;
      // 긴 두 변 바깥(3 화소 밖)이 바닥 — 벽에 붙은 흰 상자 · 다른 방의 흰 바닥을 아일랜드로 보지 않게
      const n = 12; let fa = 0, fb = 0;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        if (bw >= bh) { fa += floorAt(r.x0 + t * bw, r.z0 - 3); fb += floorAt(r.x0 + t * bw, r.z1 + 2); }
        else { fa += floorAt(r.x0 - 3, r.z0 + t * bh); fb += floorAt(r.x1 + 2, r.z0 + t * bh); }
      }
      if (fa < n * 0.6 || fb < n * 0.6) continue;
      isles.push(r);
    }
  }
  counterPx.push(...isles);
  // 따로 선 X 상자 — 장 줄로 안 잡힌 냉장고 자리(t4: X 상자 안 대각선 때문에 흰색이 절반 아래라 띠로 안 읽힘). 가는 선 덩어리 상자가 550 ~ 1,500 ·
  //   두 대각선이 어둡고 · 한 변 이상이 주방 바닥에 닿고 · 가운데가 주방 네모 안
  const touchFloor = (r: Rect) => {
    const edge = (pts: [number, number][]) => pts.filter(([x, z]) => { for (let e = 1; e <= 3; e++) { const k = at(x, z); if (k >= 0 && floor[k]) return true; } return false; }).length / pts.length;
    const n = 12, L = (f: (t: number) => [number, number]) => Array.from({ length: n }, (_, i) => f((i + 0.5) / n)).map(([x, z]) => [Math.round(x), Math.round(z)] as [number, number]);
    return Math.max(edge(L((t) => [r.x0 + t * (r.x1 - r.x0), r.z0 - 2])), edge(L((t) => [r.x0 + t * (r.x1 - r.x0), r.z1 + 1])), edge(L((t) => [r.x0 - 2, r.z0 + t * (r.z1 - r.z0)])), edge(L((t) => [r.x1 + 1, r.z0 + t * (r.z1 - r.z0)])));
  };
  const kin = (p: P2) => p[0] >= ax0 - X0 && p[0] <= ax1 - X0 && p[1] >= az0 - Z0 && p[1] <= az1 - Z0;
  for (const cp of label8(dark.map((v, k) => (v && !wall[k] ? 1 : 0)) as Uint8Array, W, H)) {
    if (cp.px.length < 20) continue;
    const xs = cp.px.map((k) => k % W), zs = cp.px.map((k) => Math.floor(k / W));
    const r = { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs) + 1, z1: Math.max(...zs) + 1 };
    const a = (r.x1 - r.x0) * s, b = (r.z1 - r.z0) * s;
    if (Math.min(a, b) < 500 || Math.max(a, b) > 1500 || !kin([(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2])) continue;
    if (xboxes.some((q) => overlap(q, r) > 0.3 * area(r)) || diag(r) < 0.75 || touchFloor(r) < 0.3) continue;
    xboxes.push(r); found.push({ kind: 'xbox', px: r });
  }
  // 기호 없는 흰 띠 — 싱크 · 쿡탑이 든 상판과 이어지지 않았으면 키큰장 · 수납(상판 아님). s0 오른쪽 · n11 왼쪽 · n12 오른쪽 흰 상자
  const tall: Rect[] = [...tallEnds];
  {
    const pts = [sink, hob, ...burners.map((q) => q.c), ...bowls.map((q) => q.c)].filter(Boolean) as P2[];
    if (pts.length) {
      const g = Math.round(150 / s), grow = (r: Rect): Rect => ({ x0: r.x0 - g, z0: r.z0 - g, x1: r.x1 + g, z1: r.z1 + g });
      const reach = new Set<number>(counterPx.map((r, i) => (pts.some((p) => inRect(r, p)) ? i : -1)).filter((i) => i >= 0));
      for (let more = true; more;) { more = false; counterPx.forEach((r, i) => { if (!reach.has(i) && [...reach].some((j) => overlap(grow(r), counterPx[j]) > 0)) { reach.add(i); more = true; } }); }
      if ((globalThis as { DEBUG_READ?: boolean }).DEBUG_READ) console.log('상판', JSON.stringify(counterPx.map((r) => [r.x0, r.z0, r.x1, r.z1].map(Math.round))), '닿음', [...reach], '기호', JSON.stringify(pts.map((p) => p.map(Math.round))));
      // 반도형 · 아일랜드(방 안으로 나온 상판)는 키큰장일 수 없다 — 기호가 없어도 상판(n9 아일랜드)
      for (let i = counterPx.length - 1; i >= 0; i--) if (!reach.has(i) && !pens.includes(counterPx[i]) && !isles.includes(counterPx[i])) { tall.push(counterPx[i]); counterPx.splice(i, 1); }
    }
  }

  // ── 집 좌표로
  const toMM = (p: P2): P2 => { const q = M.toMM(p[0] + X0, p[1] + Z0); return [Math.round(q[0]), Math.round(q[1])]; };
  const poly = (r: Rect): P2[] => [toMM([r.x0, r.z0]), toMM([r.x1, r.z0]), toMM([r.x1, r.z1]), toMM([r.x0, r.z1])];
  const marks: KitchenMarks = { counter: counterPx.map(poly) };
  if (sink) marks.sink = toMM(sink);
  if (hob) marks.hob = toMM(hob);
  // 냉장고 자리 — X 상자(가장 큰 것), 없으면 키큰장 흰 띠(가장 큰 것)
  const fr = xboxes.slice().sort((p, q) => area(q) - area(p))[0] ?? tall.slice().sort((p, q) => area(q) - area(p))[0];
  if (fr) marks.fridge = poly(fr);
  const nPen = pens.filter((p) => counterPx.includes(p)).length, nIsl = isles.length;
  for (const r of counterPx) found.push({ kind: isles.includes(r) ? 'island' : 'counter', px: { ...r } });
  if (!xboxes.length && fr) found.push({ kind: 'tall', px: { ...fr } });
  notes.push(`도면 그림에서 읽음 — 상판 ${counterPx.length - nPen - nIsl}줄${nPen ? ` · 반도형 ${nPen}` : ''}${nIsl ? ` · 아일랜드 ${nIsl}` : ''}${sink ? ' · 싱크' : ''}${hob ? ' · 쿡탑' : ''}${xboxes.length ? ' · 냉장고(X 상자)' : tall.length ? ' · 키큰장 · 냉장고 자리' : ''}`);
  for (const f of found) f.px = { x0: f.px.x0 + X0, x1: f.px.x1 + X0, z0: f.px.z0 + Z0, z1: f.px.z1 + Z0 };
  return { marks, notes, found, runs: runs.map((q) => ({ depth: q.sd.alongX ? q.r.z1 - q.r.z0 : q.r.x1 - q.r.x0, len: q.len / s })) };
}

/** 설비 공간(PS · AD) 후보 읽기 — 이름 없는 방 칸 가운데 두 대각선이 모두 어두운 선인 것(도면의 X 상자). 집 좌표 네모로 돌려준다 */
export function readShaftsPx(img: Px, h: HouseInfo): P2[][] {
  const M = pxMap(h), out: P2[][] = [];
  const dark = (x: number, z: number) => {
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      const xx = Math.round(x) + dx, zz = Math.round(z) + dz;
      if (xx < 0 || zz < 0 || xx >= img.w || zz >= img.h) continue;
      const i = (zz * img.w + xx) * 4;
      if ((img.data[i] + img.data[i + 1] + img.data[i + 2]) / 3 < 150) return true;
    }
    return false;
  };
  for (const r of h.rooms) {
    if (r.name && !r.blocked) continue;
    const xs = r.poly.map((q) => q[0]), zs = r.poly.map((q) => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    if (r.poly.length !== 4 || x1 - x0 > 3000 || z1 - z0 > 3000) continue;
    const [a0, b0] = M.toPx(x0, z0), [a1, b1] = M.toPx(x1, z1), w = a1 - a0 - 10, hh = b1 - b0 - 10, n = 24;
    if (w < 16 || hh < 16) continue;
    let da = 0, db = 0;
    for (let t = 1; t < n; t++) { if (dark(a0 + 5 + w * t / n, b0 + 5 + hh * t / n)) da++; if (dark(a0 + 5 + w * t / n, b1 - 5 - hh * t / n)) db++; }
    if (Math.min(da, db) / (n - 1) >= 0.7) out.push([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
  }
  return out;
}

/** 도면 그림(data URL) → 화소 — 브라우저 전용(캔버스). 못 열면 null */
export async function pixelsOfUrl(dataUrl: string): Promise<Px | null> {
  try {
    const im = new Image();
    const ok = await new Promise<boolean>((res) => { const tm = setTimeout(() => res(false), 8000); im.onload = () => { clearTimeout(tm); res(true); }; im.onerror = () => { clearTimeout(tm); res(false); }; im.src = dataUrl; });
    if (!ok || !im.naturalWidth) return null;
    const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const cx = cv.getContext('2d', { willReadFrequently: true })!; cx.drawImage(im, 0, 0);
    const id = cx.getImageData(0, 0, cv.width, cv.height);
    return { w: id.width, h: id.height, data: id.data };
  } catch { return null; }
}
/** 도면 그림에서 설비 공간(X 상자) 읽기 — 못 열면 빈 목록 */
export async function readShaftsImage(h: HouseInfo, dataUrl: string): Promise<P2[][]> {
  const px = await pixelsOfUrl(dataUrl);
  return px ? readShaftsPx(px, h) : [];
}

/** 욕실 후보 읽기 — 이름 없는 방 가운데 바닥이 하늘색인 것(부동산 평면도는 물 쓰는 공간 바닥을 하늘색으로 칠한다). 방 id 목록.
 *  실측 2026-11-19 사용자 도면: 욕실 세 칸의 하늘색 비율 0.28 · 0.45 · 0.93, 나머지 방은 모두 0 */
export function readBathsPx(img: Px, h: HouseInfo): string[] {
  const M = pxMap(h), out: string[] = [];
  for (const r of h.rooms) {
    if (r.name || r.kind !== 'other' || r.blocked) continue;
    const xs = r.poly.map((q) => q[0]), zs = r.poly.map((q) => q[1]);
    const [a0, b0] = M.toPx(Math.min(...xs), Math.min(...zs)), [a1, b1] = M.toPx(Math.max(...xs), Math.max(...zs));
    let n = 0, blue = 0;
    for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) {
      const x = Math.round(a0 + 6 + (a1 - a0 - 12) * i / 12), z = Math.round(b0 + 6 + (b1 - b0 - 12) * j / 12);
      if (x < 0 || z < 0 || x >= img.w || z >= img.h) continue;
      const k = (z * img.w + x) * 4, R = img.data[k], G = img.data[k + 1], B = img.data[k + 2];
      n++; if (B - R >= 10 && B > 215 && G > 205) blue++;
    }
    if (n >= 20 && blue / n >= 0.2) out.push(r.id);
  }
  return out;
}
/** 도면 그림에서 욕실(하늘색 바닥) 읽기 — 못 열면 빈 목록 */
export async function readBathsImage(h: HouseInfo, dataUrl: string): Promise<string[]> {
  const px = await pixelsOfUrl(dataUrl);
  return px ? readBathsPx(px, h) : [];
}

/** 도면 그림(data URL)을 읽어 부엌 기호로 — 브라우저 전용(캔버스) */
export async function readKitchenImage(h: HouseInfo, dataUrl: string, R: Rect): Promise<KitchenRead | null> {
  try {
    // decode() 는 화면 뒤에 숨은 탭에서 끝나지 않는다(5220 탭 불러오기가 멈춤) — onload 로 받고 8초 넘으면 그림 읽기 없이 간다
    const im = new Image();
    const ok = await new Promise<boolean>((res) => { const tm = setTimeout(() => res(false), 8000); im.onload = () => { clearTimeout(tm); res(true); }; im.onerror = () => { clearTimeout(tm); res(false); }; im.src = dataUrl; });
    if (!ok || !im.naturalWidth) return null;
    const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const cx = cv.getContext('2d', { willReadFrequently: true })!; cx.drawImage(im, 0, 0);
    const id = cx.getImageData(0, 0, cv.width, cv.height);
    return readKitchenPx({ w: id.width, h: id.height, data: id.data }, h, R);
  } catch { return null; }
}

/** 도면 읽기 기호와 그림에서 읽은 기호 합치기 — 그림이 찾은 것이 우선, 못 찾은 것은 도면 읽기 것 */
export function mergeMarks(base: KitchenMarks, read: KitchenMarks): KitchenMarks {
  // 냉장고 · 키큰장 자리(도면 읽기 표시 또는 X 상자)에 절반 넘게 든 흰 띠는 상판이 아니다(s0 오른쪽 키큰장 띠 — 흰 상자라 상판처럼 읽힘)
  const bb = (p: P2[]) => ({ x0: Math.min(...p.map((q) => q[0])), z0: Math.min(...p.map((q) => q[1])), x1: Math.max(...p.map((q) => q[0])), z1: Math.max(...p.map((q) => q[1])) });
  // 싱크 · 쿡탑이 든 상자는 냉장고 · 키큰장 자리가 아니다 — 도면 읽기(AI)가 ㄱ자 상판 전체를 감싼 상자를 냉장고로 골라, 그림에서 제대로 읽은 오른쪽 벽 상판(싱크 자리)이
  //   「냉장고 자리에 든 띠」로 지워지고 싱크가 위 벽 줄로 갔다(사용자 도면 2026-11-19 「싱크볼 위치가 제대로 인식 안됐어」)
  const pts = [read.sink ?? base.sink, read.hob ?? base.hob].filter(Boolean) as P2[];
  const baseFr = base.fridge && !pts.some((p) => inRect(bb(base.fridge!), p)) ? base.fridge : undefined;
  const fr = read.fridge ?? baseFr;
  const counter = read.counter.filter((c) => !fr || pts.some((p) => inRect(bb(c), p)) || overlap(bb(c), bb(fr)) <= 0.5 * area(bb(c)));
  // 도면 읽기 상판 중 그림 읽기가 놓친 것(겹침 30% 이하)도 더한다 — 예전엔 그림 읽기 상판이 하나라도 있으면 도면 읽기 상판을 통째로 버려,
  //   싱크가 든 반도형 상판이 빠지고 싱크가 위 벽 줄로 갔다(나인원한남 — 사용자 2026-12-03 「주방 배치된게 도면하고 다르다」)
  const extra = counter.length ? base.counter.filter((c) => !counter.some((r) => overlap(bb(c), bb(r)) > 0.3 * Math.min(area(bb(c)), area(bb(r)))) && (!fr || overlap(bb(c), bb(fr)) <= 0.5 * area(bb(c)))) : [];
  return {
    counter: counter.length ? [...counter, ...extra] : base.counter,
    ...(read.sink ?? base.sink ? { sink: read.sink ?? base.sink } : {}),
    ...(read.hob ?? base.hob ? { hob: read.hob ?? base.hob } : {}),
    ...(fr ? { fridge: fr } : {}),
  };
}

/* ───────── 작은 그림 처리 도구 ───────── */
const area = (r: Rect) => Math.max(0, r.x1 - r.x0) * Math.max(0, r.z1 - r.z0);
const overlap = (a: Rect, b: Rect) => area({ x0: Math.max(a.x0, b.x0), z0: Math.max(a.z0, b.z0), x1: Math.min(a.x1, b.x1), z1: Math.min(a.z1, b.z1) });
const inRect = (r: Rect, p: P2) => p[0] >= r.x0 && p[0] <= r.x1 && p[1] >= r.z0 && p[1] <= r.z1;
/** 띠 p 에서 b 구간을 길이 방향으로 잘라 낸 나머지 */
function cutAlong(p: Rect, b: Rect, alongX: boolean): Rect[] {
  return alongX
    ? [{ ...p, x1: Math.min(p.x1, b.x0) }, { ...p, x0: Math.max(p.x0, b.x1) }].filter((q) => q.x1 - q.x0 > 1)
    : [{ ...p, z1: Math.min(p.z1, b.z0) }, { ...p, z0: Math.max(p.z0, b.z1) }].filter((q) => q.z1 - q.z0 > 1);
}
export function erode(m: Uint8Array, W: number, H: number, rx: number, rz: number): Uint8Array {
  const a = new Uint8Array(m.length), o = new Uint8Array(m.length);
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { let ok = 1; for (let d = -rx; d <= rx && ok; d++) { const xx = x + d; if (xx < 0 || xx >= W || !m[z * W + xx]) ok = 0; } a[z * W + x] = ok; }
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { let ok = 1; for (let d = -rz; d <= rz && ok; d++) { const zz = z + d; if (zz < 0 || zz >= H || !a[zz * W + x]) ok = 0; } o[z * W + x] = ok; }
  return o;
}
export function dilate(m: Uint8Array, W: number, H: number, rx: number, rz: number): Uint8Array {
  const a = new Uint8Array(m.length), o = new Uint8Array(m.length);
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { let on = 0; for (let d = -rx; d <= rx && !on; d++) { const xx = x + d; if (xx >= 0 && xx < W && m[z * W + xx]) on = 1; } a[z * W + x] = on; }
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { let on = 0; for (let d = -rz; d <= rz && !on; d++) { const zz = z + d; if (zz >= 0 && zz < H && a[zz * W + x]) on = 1; } o[z * W + x] = on; }
  return o;
}
/** 8 방향 이웃 덩어리 */
export function label8(m: Uint8Array, W: number, H: number): { px: number[] }[] {
  const seen = new Uint8Array(m.length), out: { px: number[] }[] = [];
  for (let k0 = 0; k0 < m.length; k0++) {
    if (!m[k0] || seen[k0]) continue;
    const px: number[] = [], st = [k0]; seen[k0] = 1;
    while (st.length) {
      const k = st.pop()!; px.push(k); const x = k % W, z = (k - x) / W;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, zz = z + dz; if (xx < 0 || zz < 0 || xx >= W || zz >= H) continue;
        const q = zz * W + xx; if (m[q] && !seen[q]) { seen[q] = 1; st.push(q); }
      }
    }
    out.push({ px });
  }
  return out;
}
/** 덩어리 상자 안 닫힌 칸 수(상자 테두리에 닿지 않는 빈 칸 덩어리, 4 방향) */
export function holesOf(px: number[], r: Rect, W: number): number {
  const w = r.x1 - r.x0, h = r.z1 - r.z0, m = new Uint8Array(w * h);
  for (const k of px) { const x = (k % W) - r.x0, z = Math.floor(k / W) - r.z0; m[z * w + x] = 1; }
  const seen = new Uint8Array(w * h); let n = 0;
  for (let k0 = 0; k0 < w * h; k0++) {
    if (m[k0] || seen[k0]) continue;
    let edge = false; const st = [k0]; seen[k0] = 1;
    while (st.length) {
      const k = st.pop()!, x = k % w, z = (k - x) / w;
      if (x === 0 || z === 0 || x === w - 1 || z === h - 1) edge = true;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, zz = z + dz; if (xx < 0 || zz < 0 || xx >= w || zz >= h) continue; const q = zz * w + xx; if (!m[q] && !seen[q]) { seen[q] = 1; st.push(q); } }
    }
    if (!edge) n++;
  }
  return n;
}

/** 방 네모(화소) 안에서 가장 흔한 색이 밝은 무채색(회색 타일 170 ~ 244)이면 그 밝기, 아니면 null(나무 · 흰 바닥 등 — 예전 규칙을 쓴다) */
export function floorGrayOf(img: Px, x0: number, z0: number, x1: number, z1: number): number | null {
  const hist = new Map<string, number>(); let n = 0;
  for (let z = Math.max(0, z0 + 2); z < Math.min(img.h, z1 - 2); z++) for (let x = Math.max(0, x0 + 2); x < Math.min(img.w, x1 - 2); x++) {
    const i = (z * img.w + x) * 4, r = img.data[i], g = img.data[i + 1], b = img.data[i + 2];
    const key = `${r >> 2},${g >> 2},${b >> 2}`; hist.set(key, (hist.get(key) ?? 0) + 1); n++;
  }
  let best = '', bn = 0; for (const [k, c] of hist) if (c > bn) { bn = c; best = k; }
  if (!best || bn < n * 0.2) return null;
  const [r, g, b] = best.split(',').map((v) => Number(v) * 4 + 2);
  const mn = Math.min(r, g, b), mx = Math.max(r, g, b), L = (r + g + b) / 3;
  return mx - mn < 10 && L >= 170 && L < 245 ? L : null;
}
