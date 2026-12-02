// AI 없이 집 알아보기 — 도면 읽기(floorplan)는 글자(방 이름 · 치수)를 AI 로 읽는다. AI 를 쓰지 않으면 방 이름이 없어 주방을 못 찾는다.
// 여기서는 그림만으로 가린다(부동산 분양 평면도 양식 — 실측 2026-11-19 사용자 도면, 방 19칸):
//   ① 바닥 색 — 나무색(빨강 − 파랑 ≥ 90) = 거실 · 주방, 연노랑(40 ~ 90) = 침실(5㎡ 미만은 드레스룸), 크림색(12 ~ 40) = 발코니. 하늘색(욕실)은 houseRead readBathsPx
//   ② 주방 자리 — 쿡탑 기호(⊗ 가 둘 이상 500mm 안에 모인 것)를 그림 전체에서 찾는다
//   ③ 주방 범위 — 쿡탑에서 네 방향으로 가장 가까운 벽까지. 4.5m 안에 벽이 없는 쪽은 트인 쪽이라 부엌 기호(상판 · 아일랜드)가 끝나는 데까지
//   ④ 쿡탑이 든 큰 방(거실 + 주방 + 복도가 한 칸)을 주방과 거실로 가른다. 거실 본체 구역 = 거실 칸에서 가장 큰 네모
// 이미 이름이 있는 방 · 이미 주방이 있는 집은 건드리지 않는다(AI 를 켜서 읽은 결과가 우선).
// 사용자 2026-11-19 「우선 AI없이 진행가능한 방법으로 테스트 확인하고 … 기본은 사용 안하는거야」
import type { HouseInfo, HouseRoom, P2 } from './house';
import { cellOutline, inside, wallsOnLine } from './houseKitchen';
import { dilate, erode, holesOf, label8, mergeMarks, pxMap, readKitchenPx, type Px } from './houseRead';
import { readRenderKitchens } from './houseRender';

type Rect = { x0: number; z0: number; x1: number; z1: number };

/** 방 바닥 색 중간값 — 방 안 15 × 15 점에서(어두운 선 · 글자는 뺀다) */
function floorColor(img: Px, h: HouseInfo, r: HouseRoom): [number, number, number] | null {
  const M = pxMap(h), xs = r.poly.map((q) => q[0]), zs = r.poly.map((q) => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const R: number[] = [], G: number[] = [], B: number[] = [];
  for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) {
    const x = x0 + (x1 - x0) * i / 16, z = z0 + (z1 - z0) * j / 16;
    if (!inside(r.poly, x, z)) continue;
    const [px, pz] = M.toPx(x, z), a = Math.round(px), b = Math.round(pz);
    if (a < 0 || b < 0 || a >= img.w || b >= img.h) continue;
    const k = (b * img.w + a) * 4;
    if ((img.data[k] + img.data[k + 1] + img.data[k + 2]) / 3 < 120) continue;
    R.push(img.data[k]); G.push(img.data[k + 1]); B.push(img.data[k + 2]);
  }
  if (R.length < 12) return null;
  const med = (v: number[]) => v.sort((p, q) => p - q)[v.length >> 1];
  return [med(R), med(G), med(B)];
}
const areaOf = (poly: P2[]) => Math.abs(poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

/** 쿡탑 기호 — 그림 전체에서. 집 좌표(mm) 가운데 점, 없으면 null */
function findHob(img: Px, h: HouseInfo): P2 | null {
  const M = pxMap(h), s = (M.X.s + M.Z.s) / 2, W = img.w, H = img.h, N = W * H;
  const dark = new Uint8Array(N);
  for (let k = 0; k < N; k++) dark[k] = (img.data[k * 4] + img.data[k * 4 + 1] + img.data[k * 4 + 2]) / 3 < 150 ? 1 : 0;
  // 벽 = 굵은 어두운 덩어리. 짧은 굵은 덩어리(800mm 미만)는 벽이 아니다(화구가 흐려져 굵게 읽힌 것 — houseRead 와 같은 규칙)
  const wall = dilate(erode(dark, W, H, 2, 2), W, H, 2, 2);
  for (const cp of label8(wall, W, H)) {
    let ax = Infinity, bx = -1, az = Infinity, bz = -1;
    for (const k of cp.px) { const x = k % W, z = (k - x) / W; if (x < ax) ax = x; if (x > bx) bx = x; if (z < az) az = z; if (z > bz) bz = z; }
    if (Math.max(bx - ax, bz - az) * s < 800) for (const k of cp.px) wall[k] = 0;
  }
  const near = dilate(wall, W, H, 1, 1), thin = new Uint8Array(N);
  for (let k = 0; k < N; k++) thin[k] = dark[k] && !near[k] ? 1 : 0;
  // 화구 후보 — 닫힌 칸 수(holes)도 같이 든다. ⊗ 는 닫힌 칸이 넷, 치수 숫자 「8」 · 「0」이나 방 이름 글자는 하나 ~ 둘
  const burners: (P2 & { holes?: number })[] = [];
  for (const cp of label8(thin, W, H)) {
    if (cp.px.length < 12 || cp.px.length > 4000) continue;
    let ax = Infinity, bx = -1, az = Infinity, bz = -1;
    for (const k of cp.px) { const x = k % W, z = (k - x) / W; if (x < ax) ax = x; if (x > bx) bx = x; if (z < az) az = z; if (z > bz) bz = z; }
    const r = { x0: ax, z0: az, x1: bx + 1, z1: bz + 1 }, a = (r.x1 - r.x0) * s, b = (r.z1 - r.z0) * s;
    if (Math.max(a, b) < 110 || Math.max(a, b) > 330 || Math.max(a, b) / Math.min(a, b) > 1.4) continue;
    const holes = holesOf(cp.px, r, W);
    if (cp.px.length / ((r.x1 - r.x0) * (r.z1 - r.z0)) < 0.3 || holes < 2) continue;
    // 방 밖(도면 둘레의 치수 글자)은 화구가 아니다 — 「3,600」 같은 숫자의 8 · 0 · 6 이 화구 크기 · 닫힌 칸 조건에 걸렸다(n12 · t2 실측 2026-11-19)
    const cm = M.toMM((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2);
    if (!h.rooms.some((rm) => inside(rm.poly, cm[0], cm[1]))) continue;
    const b0: P2 & { holes?: number } = [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2]; b0.holes = holes;
    burners.push(b0);
  }
  // 둘 이상이 500mm 안에 모인 무리 가운데 가장 큰 것
  // 닫힌 칸이 셋 이상인 것(⊗)끼리 먼저 묶어 보고, 없으면 둘 이상(방 이름 글자가 섞일 수 있다)
  const pick = (min: number) => {
    const left = burners.filter((q) => (q.holes ?? 0) >= min), groups: P2[][] = [];
    while (left.length) { const gg: P2[] = [left.pop()!]; for (let i = left.length - 1; i >= 0; i--) if (gg.some((q) => Math.hypot(q[0] - left[i][0], q[1] - left[i][1]) * s <= 500)) gg.push(...left.splice(i, 1)); groups.push(gg); }
    return groups.filter((x) => x.length >= 2).sort((a, b) => b.length - a.length)[0];
  };
  const g = pick(3) ?? pick(2);
  if (!g) return null;
  const c = M.toMM(g.reduce((t, q) => t + q[0], 0) / g.length, g.reduce((t, q) => t + q[1], 0) / g.length);
  return [Math.round(c[0]), Math.round(c[1])];
}

/** AI 없이 방 종류 · 주방 · 거실을 그림에서 가린다 */
export function guessHousePx(img: Px, h0: HouseInfo): { house: HouseInfo; notes: string[] } {
  const notes: string[] = [];
  let h = h0, nBed = 0, nBal = 0;
  // ① 바닥 색으로 방 종류 — 이름 없는 방만
  const wood = new Set<string>();
  const rooms1 = h.rooms.map((r): HouseRoom => {
    // AI 없이 읽은 집의 「현관」 — 도면 읽기는 글자가 없으면 바깥으로 문이 난 방을 현관으로 본다. 바닥이 크림색 타일이면 발코니다
    //   (사용자 도면 2026-11-19: 주방 옆 발코니가 현관으로 잡혀 분전반이 그 벽에 놓이고, 보일러 놓을 「연결 공간」에서 빠졌다. 이 양식의 현관 바닥은 흰색 · 회색 무늬)
    if (r.kind === 'entry' && !(h.labels ?? []).some((l) => /현관/.test(l.name))) {
      const ce = floorColor(img, h, r);
      if (ce && ce[0] - ce[2] >= 12 && ce[0] - ce[2] < 40 && Math.min(...ce) >= 200) { nBal++; return { ...r, kind: 'balcony', name: '발코니' }; }
      return r;
    }
    if (r.name || r.kind !== 'other' || r.blocked) return r;
    const c = floorColor(img, h, r);
    if (!c) return r;
    const rb = c[0] - c[2], sq = areaOf(r.poly) / 1e6;
    if (rb >= 90) { wood.add(r.id); return r; }
    if (rb >= 40 && Math.min(...c) >= 150) { nBed++; return sq >= 5 ? { ...r, kind: 'bed', name: '침실' } : { ...r, kind: 'dress', name: '드레스룸' }; }
    if (rb >= 12 && Math.min(...c) >= 200) { nBal++; return { ...r, kind: 'balcony', name: '발코니' }; }
    return r;
  });
  if (nBed || nBal) { h = { ...h, rooms: rooms1 }; notes.push(`바닥 색으로 방을 알아봤습니다 — 침실 · 드레스룸 ${nBed}칸 · 발코니 ${nBal}칸`); }
  if (h.rooms.some((r) => r.kind === 'kitchen')) return { house: h, notes };

  // ② 쿡탑 기호 → ③ 주방 범위
  let seed = findHob(img, h);
  // 쿡탑 기호가 없으면 3D 렌더 평면도(실사 그림)로 보고 상판 · 쿡탑 · 싱크를 그림에서 찾는다(사용자 2026-11-30 「새로운 도면을 열면 왜 주방가구 배치를 못하지?」)
  let render: ReturnType<typeof readRenderKitchens> | null = null;
  if (!seed) {
    render = readRenderKitchens(img, h);
    const k0 = render.kitchens[0];
    if (k0) {
      const all = k0.marks.counter.flat();
      seed = k0.marks.hob ?? k0.marks.sink ?? [Math.round(all.reduce((t, p) => t + p[0], 0) / all.length), Math.round(all.reduce((t, p) => t + p[1], 0) / all.length)];
      h = { ...h, render: { kitchens: render.kitchens.map((k) => k.marks) } };
    } else render = null;
  }
  if (!seed) { notes.push('쿡탑 기호(⊗⊗)도 상판 그림도 찾지 못해 주방 자리를 알 수 없습니다 — 도면 편집에서 주방이 될 공간 이름을 「주방」으로 정해 주세요(또는 「AI 읽기」를 켜고 다시 불러오기)'); return { house: h, notes }; }
  const big = h.rooms.filter((r) => inside(r.poly, seed[0], seed[1])).sort((a, b) => areaOf(b.poly) - areaOf(a.poly))[0];
  if (!big) { notes.push('쿡탑 기호가 방 밖에 있어 주방 자리를 잡지 못했습니다'); return { house: h, notes }; }
  const REACH = 4500;
  const ray = (vert: boolean, dir: 1 | -1): number | null => {   // vert = 세로 벽을 찾는다(좌우로 쏜다)
    let best: number | null = null;
    for (const w of h.walls) {
      const wv = Math.abs(w.a[0] - w.b[0]) < 1;
      if (wv !== vert) continue;
      const c = vert ? w.a[0] : w.a[1], lo = Math.min(vert ? w.a[1] : w.a[0], vert ? w.b[1] : w.b[0]), hi = Math.max(vert ? w.a[1] : w.a[0], vert ? w.b[1] : w.b[0]);
      const at = vert ? seed[1] : seed[0], from = vert ? seed[0] : seed[1], dist = (c - from) * dir;
      if (at < lo - w.t || at > hi + w.t || dist < 200 || dist > REACH) continue;
      if (best == null || dist < (best - from) * dir) best = c;
    }
    return best;
  };
  const wl = ray(true, -1), wr = ray(true, 1), wt = ray(false, -1), wb = ray(false, 1);
  // 그림 읽기용 네모 — 벽이 없는 쪽은 넉넉히(3.5m)
  const R0: Rect = { x0: wl ?? seed[0] - 3500, x1: wr ?? seed[0] + 3500, z0: wt ?? seed[1] - 3500, z1: wb ?? seed[1] + 3500 };
  const rd = render ? { marks: render.kitchens[0].marks } : readKitchenPx(img, h, R0);
  const marks = mergeMarks(h.marks, rd.marks), mp: P2[] = [...marks.counter.flat(), ...(marks.fridge ?? []), ...(marks.sink ? [marks.sink] : []), seed];
  const mb: Rect = { x0: Math.min(...mp.map((q) => q[0])), z0: Math.min(...mp.map((q) => q[1])), x1: Math.max(...mp.map((q) => q[0])), z1: Math.max(...mp.map((q) => q[1])) };
  // 트인 쪽 — 부엌 기호가 끝나는 데(쿡탑 쪽에서 적어도 상판 깊이 + 통로 1,900)
  const R: Rect = { x0: wl ?? Math.min(mb.x0, seed[0] - 1900), x1: wr ?? Math.max(mb.x1, seed[0] + 1900), z0: wt ?? Math.min(mb.z0, seed[1] - 1900), z1: wb ?? Math.max(mb.z1, seed[1] + 1900) };

  // ④ 큰 방을 주방 · 거실로
  const bx = big.poly.map((q) => q[0]), bz = big.poly.map((q) => q[1]), clampX = (v: number) => Math.min(Math.max(v, Math.min(...bx)), Math.max(...bx)), clampZ = (v: number) => Math.min(Math.max(v, Math.min(...bz)), Math.max(...bz));
  const gx = [...new Set([...bx, clampX(R.x0), clampX(R.x1)])].sort((a, b) => a - b), gz = [...new Set([...bz, clampZ(R.z0), clampZ(R.z1)])].sort((a, b) => a - b);
  const keep = new Set<string>(), rest = new Set<string>();
  for (let i = 0; i + 1 < gx.length; i++) for (let j = 0; j + 1 < gz.length; j++) {
    const cx = (gx[i] + gx[i + 1]) / 2, cz = (gz[j] + gz[j + 1]) / 2;
    if (!inside(big.poly, cx, cz)) continue;
    (cx > R.x0 && cx < R.x1 && cz > R.z0 && cz < R.z1 ? keep : rest).add(`${i},${j}`);
  }
  if (!keep.size) { notes.push('주방 범위를 잡지 못했습니다'); return { house: h, notes }; }
  const comps: Set<string>[] = [];
  for (const c of rest) {
    if (comps.some((a) => a.has(c))) continue;
    const a = new Set([c]), q = [c];
    while (q.length) { const [i, j] = q.pop()!.split(',').map(Number); for (const n of [`${i - 1},${j}`, `${i + 1},${j}`, `${i},${j - 1}`, `${i},${j + 1}`]) if (rest.has(n) && !a.has(n)) { a.add(n); q.push(n); } }
    comps.push(a);
  }
  const cellArea = (k: string) => { const [i, j] = k.split(',').map(Number); return (gx[i + 1] - gx[i]) * (gz[j + 1] - gz[j]); };
  const compArea = (a: Set<string>) => [...a].reduce((t, k) => t + cellArea(k), 0);
  comps.sort((a, b) => compArea(b) - compArea(a));
  const kitchen: HouseRoom = { ...big, name: '주방/식당', kind: 'kitchen', poly: cellOutline(keep, gx, gz) };
  const made: HouseRoom[] = [kitchen], labels = [...(h.labels ?? [])], zones = [...(h.zones ?? [])];
  labels.push({ name: '주방/식당', at: [(Math.max(R.x0, gx[0]) + Math.min(R.x1, gx[gx.length - 1])) / 2, (Math.max(R.z0, gz[0]) + Math.min(R.z1, gz[gz.length - 1])) / 2] });
  comps.forEach((a, n) => {
    const living = n === 0 && compArea(a) >= 8e6, id = `${big.id}-${living ? 'lv' : `x${n}`}`;
    made.push({ id, name: living ? '거실' : '', kind: living ? 'living' : 'other', poly: cellOutline(a, gx, gz) });
    if (!living) return;
    // 거실 본체 구역 — 가장 큰 칸에서 시작해 네모를 유지하며 넓힌다(복도 · 통로는 빠진다)
    let [i0, j0] = [...a].sort((p, q) => cellArea(q) - cellArea(p))[0].split(',').map(Number), i1 = i0 + 1, j1 = j0 + 1;
    const all = (ia: number, ib: number, ja: number, jb: number) => { for (let i = ia; i < ib; i++) for (let j = ja; j < jb; j++) if (!a.has(`${i},${j}`)) return false; return true; };
    for (let grew = true; grew;) {
      grew = false;
      if (i0 > 0 && all(i0 - 1, i0, j0, j1)) { i0--; grew = true; }
      if (i1 < gx.length - 1 && all(i1, i1 + 1, j0, j1)) { i1++; grew = true; }
      if (j0 > 0 && all(i0, i1, j0 - 1, j0)) { j0--; grew = true; }
      if (j1 < gz.length - 1 && all(i0, i1, j1, j1 + 1)) { j1++; grew = true; }
    }
    zones.push({ room: id, name: '거실', poly: [[gx[i0], gz[j0]], [gx[i1], gz[j0]], [gx[i1], gz[j1]], [gx[i0], gz[j1]]] });
    labels.push({ name: '거실', at: [(gx[i0] + gx[i1]) / 2, (gz[j0] + gz[j1]) / 2] });
  });
  // 가름선 — 주방 칸과 다른 칸이 벽 없이 맞닿은 변
  const splits: [P2, P2][] = [...(h.splits ?? [])];
  const lines = new Map<string, [number, number][]>();
  for (const k of keep) {
    const [i, j] = k.split(',').map(Number);
    for (const [axis, c, lo, hi, nb] of [['x', gx[i], gz[j], gz[j + 1], `${i - 1},${j}`], ['x', gx[i + 1], gz[j], gz[j + 1], `${i + 1},${j}`], ['z', gz[j], gx[i], gx[i + 1], `${i},${j - 1}`], ['z', gz[j + 1], gx[i], gx[i + 1], `${i},${j + 1}`]] as ['x' | 'z', number, number, number, string][]) {
      if (!rest.has(nb)) continue;
      const cov = wallsOnLine(h, axis, c, lo, hi).reduce((t, x) => t + Math.max(0, Math.min(hi, x.iv[1]) - Math.max(lo, x.iv[0])), 0);
      if (cov >= (hi - lo) * 0.5) continue;
      const key = `${axis}:${c}`; lines.set(key, [...(lines.get(key) ?? []), [lo, hi]]);
    }
  }
  for (const [key, ivs] of lines) {
    const [axis, cs] = key.split(':'), c = Number(cs);
    ivs.sort((p, q) => p[0] - q[0]);
    const joined: [number, number][] = [];
    for (const iv of ivs) { const last = joined[joined.length - 1]; if (last && iv[0] <= last[1] + 1) last[1] = Math.max(last[1], iv[1]); else joined.push([iv[0], iv[1]]); }
    for (const [lo, hi] of joined) splits.push(axis === 'x' ? [[c, lo], [c, hi]] : [[lo, c], [hi, c]]);
  }
  h = { ...h, rooms: h.rooms.flatMap((r) => (r === big ? made : [r])), marks, splits, labels, zones };
  notes.push(`${render ? '그림 속 상판 · 쿡탑 · 싱크로' : '쿡탑 기호로'} 주방 자리를 찾아 주방 · 거실을 나눴습니다(AI 없이) — 범위가 다르면 도면 편집에서 가름선을 옮겨 주세요`);
  return { house: h, notes };
}

/** 도면 그림(data URL)으로 — 브라우저 전용(캔버스). 못 열면 받은 집 그대로 */
export async function guessHouseImage(h: HouseInfo, dataUrl: string): Promise<{ house: HouseInfo; notes: string[] }> {
  try {
    const im = new Image();
    const ok = await new Promise<boolean>((res) => { const tm = setTimeout(() => res(false), 8000); im.onload = () => { clearTimeout(tm); res(true); }; im.onerror = () => { clearTimeout(tm); res(false); }; im.src = dataUrl; });
    if (!ok || !im.naturalWidth) return { house: h, notes: [] };
    const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    const cx = cv.getContext('2d', { willReadFrequently: true })!; cx.drawImage(im, 0, 0);
    const id = cx.getImageData(0, 0, cv.width, cv.height);
    return guessHousePx({ w: id.width, h: id.height, data: id.data }, h);
  } catch { return { house: h, notes: [] }; }
}
