// 집 → 부엌 엔진 — 평면도에서 읽은 집(house.ts)의 주방 · 식당 방을 지금 부엌 엔진의 설계(Design)로 바꾼다.
// 주방 방의 바깥 테두리 네모 = 엔진 방(Design.room, 안쪽 크기). 엔진 원점 = 그 네모 안쪽 왼쪽 위(houseAt). 회전은 없다(집 축 = 엔진 축).
// 네모 안으로 튀어나온 칸 → 돌출(bump), 벽 없이 트인 곳 → 트인 쪽(openWall · 거실) 또는 트임(open), 도면 부엌 기호 → 배치 손잡이.
// 사용자 2026-11-16 「초기 셋팅은 도면에 맞춰서 배치 구성해줘」 · 설계 문서 6.3 · 6.4
import type { HouseRoom, HouseInfo, HouseWall, KitchenMarks, P2 } from './house';
import { cabSpan, newId, nextWall, prevWall, viewWalls, wallLength, type Design, type MepCfg, type MepPin, type Opening, type WallId, OUTDOOR_UNIT } from './plan';
import { BASE_D, tallAway } from './autoplan';
import { isExterior } from '@floorplan/houseEdit';

const TOL = 60;
const MARK_TOL = 300;
/** 잇지 않은 벽 끝에서 도면 상판이 이만큼(장 하나) 넘게 못 미치면 줄을 도면대로 끝낸다 — 덜 못 미친 것은 도면을 얕고 짧게 그린 것 */
const RUN_GAP = 600;
type Rect = { x0: number; z0: number; x1: number; z1: number };
type Iv = [number, number];

/** 다각형 안 점(짝홀 규칙) */
export function inside(poly: P2[], x: number, z: number): boolean {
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
export function wallsOnLine(h: HouseInfo, axis: 'z' | 'x', c: number, lo: number, hi: number): { iv: Iv; w: HouseWall }[] {
  const out: { iv: Iv; w: HouseWall }[] = [];
  for (const w of h.walls) {
    if (axis === 'z' ? !horiz(w) || Math.abs(w.a[1] - c) > TOL : horiz(w) || Math.abs(w.a[0] - c) > TOL) continue;
    const k = axis === 'z' ? 0 : 1, a = Math.max(lo, Math.min(w.a[k], w.b[k])), b = Math.min(hi, Math.max(w.a[k], w.b[k]));
    if (b - a > 1) out.push({ iv: [a, b], w });
  }
  return out;
}
/** 개구부의 그 선 위 구간(집 좌표) */
/** 방문 문틀(문선) 폭 — 문 구멍 밖으로 나온 몰딩(floorplan houseOpenings3d doorModel cw 0.07) */
const DOOR_CASING = 70;
function openingIv(w: HouseWall, at: number, len: number): Iv {
  const k = horiz(w) ? 0 : 1, s = Math.sign(w.b[k] - w.a[k]) || 1, p0 = w.a[k] + s * at, p1 = p0 + s * len;
  return [Math.min(p0, p1), Math.max(p0, p1)];
}

export interface KitchenLink { design: Design; notes: string[] }

/** 주방 방 안(둘레 pad 포함)에 든 부엌 기호만 — 방 밖 기호는 주방의 증거가 아니다. 도면 읽기가 욕실 위 X자 덕트 칸을 상판으로 줘서
 *  주방 범위 자르기가 그쪽(복도 끝 1.3m 칸)을 주방으로 남기고 장 줄도 그쪽 벽으로 잡아 장이 0개였다(사용자 2026-11-20 「공간 구분이 부엌이 안되서 장 배치가 안된걸까?」) */
export function marksIn(m: KitchenMarks, room: P2[], pad = 300): KitchenMarks {
  const near = (poly: P2[]) => {
    const cx = poly.reduce((s, q) => s + q[0], 0) / poly.length, cz = poly.reduce((s, q) => s + q[1], 0) / poly.length;
    return [[0, 0], [pad, 0], [-pad, 0], [0, pad], [0, -pad]].some(([dx, dz]) => inside(room, cx + dx, cz + dz));
  };
  return {
    counter: m.counter.filter(near),
    ...(m.sink && near([m.sink]) ? { sink: m.sink } : {}),
    ...(m.hob && near([m.hob]) ? { hob: m.hob } : {}),
    ...(m.fridge?.length && near(m.fridge) ? { fridge: m.fridge } : {}),
    ...(m.island ? { island: m.island.filter(near) } : {}),
  };
}

/** 엔진이 맡는 주방 — 가장 큰 주방 방과 그 테두리 네모(중심선, 집 좌표). 집 3D 는 이 네모 둘레 벽 · 바닥을 빼고 그린다 */
export function kitchenRoomOf(h: HouseInfo): { room: HouseInfo['rooms'][number]; rect: Rect } | null {
  const kr = h.rooms.filter((r) => r.kind === 'kitchen').sort((a, b) => area(b.poly) - area(a.poly))[0];
  if (!kr) return null;
  const xs = kr.poly.map((p) => p[0]), zs = kr.poly.map((p) => p[1]);
  return { room: kr, rect: { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) } };
}

/** 주방이 따로 나뉘지 않은 집(거실과 한 공간 — 도면 읽기가 주방 · 거실 경계를 못 그은 경우) — 도면 부엌 기호(상판 · 냉장고 · 싱크 · 쿡탑)로 주방 네모를 잡아 주방 방을 넣는다.
 *  장 줄 쪽 · 줄 끝 쪽은 800 안 벽까지(벽 중심선), 없으면 기호 끝에서 멈춤. 장 앞쪽(트인 쪽)은 장 앞에서 통로 1,200 또는 「주방」 글자 자리까지.
 *  사용자 2026-11-17 「t1공간 최신기준으로 공간 다시 그려서 가져와」(최신 읽기에 주방 공간 없음) */
export function withKitchenRoom(h: HouseInfo): { house: HouseInfo; note?: string } {
  if (h.rooms.some((r) => r.kind === 'kitchen')) return { house: h };
  const m = h.marks, rs: Rect[] = m.counter.map((poly) => ({ x0: Math.min(...poly.map((p) => p[0])), z0: Math.min(...poly.map((p) => p[1])), x1: Math.max(...poly.map((p) => p[0])), z1: Math.max(...poly.map((p) => p[1])) }));
  if (m.fridge?.length) rs.push({ x0: Math.min(...m.fridge.map((p) => p[0])), z0: Math.min(...m.fridge.map((p) => p[1])), x1: Math.max(...m.fridge.map((p) => p[0])), z1: Math.max(...m.fridge.map((p) => p[1])) });
  for (const p of [m.sink, m.hob]) if (p) rs.push({ x0: p[0] - 300, z0: p[1] - 300, x1: p[0] + 300, z1: p[1] + 300 });
  if (!rs.length) return { house: h };
  const M: Rect = { x0: Math.min(...rs.map((r) => r.x0)), z0: Math.min(...rs.map((r) => r.z0)), x1: Math.max(...rs.map((r) => r.x1)), z1: Math.max(...rs.map((r) => r.z1)) };
  // 변마다 바깥쪽 800 안 벽(그 변과 나란하고 변 구간에 걸친 것) — 가장 가까운 것의 중심선
  const SIDES = [0, 1, 2, 3] as WallId[];
  const wallBeyond = (s: WallId): number | null => {
    let best: number | null = null;
    for (const w of h.walls) {
      const hz = horiz(w);
      if (s % 2 === 0 ? !hz : hz) continue;
      const c = hz ? w.a[1] : w.a[0], lo = Math.min(hz ? w.a[0] : w.a[1], hz ? w.b[0] : w.b[1]), hi = Math.max(hz ? w.a[0] : w.a[1], hz ? w.b[0] : w.b[1]);
      const [m0, m1] = s % 2 === 0 ? [M.x0, M.x1] : [M.z0, M.z1];
      if (Math.min(hi, m1) - Math.max(lo, m0) < Math.min(300, (m1 - m0) / 2)) continue;
      const edge = s === 0 ? M.z0 : s === 1 ? M.x1 : s === 2 ? M.z1 : M.x0, out = s === 0 || s === 3 ? edge - c : c - edge;
      if (out >= -50 && out <= 800 && (best == null || Math.abs(c - edge) < Math.abs(best - edge))) best = c;
    }
    return best;
  };
  const W = SIDES.map(wallBeyond);
  const R: Rect = { x0: W[3] ?? M.x0, z0: W[0] ?? M.z0, x1: W[1] ?? M.x1, z1: W[2] ?? M.z1 };
  // 장 앞쪽 — 상판이 벽에 붙은 변의 맞은편. 통로 1,200 또는 주방 글자까지
  const label = h.labels?.find((l) => /주방|식당|키친|부엌|kitchen|dk/i.test(l.name.replace(/\s/g, '')))?.at;
  const opp = (s: WallId) => ((s + 2) % 4) as WallId;
  for (const s of SIDES) {
    if (W[s] == null) continue;
    const f = opp(s);
    if (W[f] != null) continue;
    const front = f === 0 ? M.z0 : f === 1 ? M.x1 : f === 2 ? M.z1 : M.x0, sg = f === 0 || f === 3 ? -1 : 1;
    let edge = front + sg * 1200;
    if (label) { const lv = f % 2 === 0 ? label[1] : label[0]; if ((lv - edge) * sg > 0) edge = lv; }
    if (f === 0) R.z0 = Math.min(R.z0, edge); else if (f === 1) R.x1 = Math.max(R.x1, edge); else if (f === 2) R.z1 = Math.max(R.z1, edge); else R.x0 = Math.min(R.x0, edge);
  }
  const room = { id: 'kitchen-auto', name: '주방/식당', kind: 'kitchen' as const, poly: [[R.x0, R.z0], [R.x1, R.z0], [R.x1, R.z1], [R.x0, R.z1]] as P2[] };
  return { house: { ...h, rooms: [...h.rooms, room] }, note: '도면에 주방 공간이 나뉘어 있지 않아 상판 · 냉장고 자리로 주방 범위를 잡았습니다' };
}

/** 다각형 안의 가장 넓은 축 정렬 네모 — 꼭짓점 격자 칸으로(축에 맞는 방). 없으면 null */
export function largestRect(poly: P2[]): Rect | null {
  const gx = [...new Set(poly.map((p) => p[0]))].sort((a, b) => a - b), gz = [...new Set(poly.map((p) => p[1]))].sort((a, b) => a - b);
  const nx = gx.length - 1, nz = gz.length - 1;
  if (nx < 1 || nz < 1 || nx * nz > 2500) return null;
  const ok = (i: number, j: number) => inside(poly, (gx[i] + gx[i + 1]) / 2, (gz[j] + gz[j + 1]) / 2);
  let best: Rect | null = null, bestA = 0;
  for (let i0 = 0; i0 < nx; i0++) for (let j0 = 0; j0 < nz; j0++) {
    if (!ok(i0, j0)) continue;
    let jMax = nz;
    for (let i1 = i0; i1 < nx && ok(i1, j0); i1++) {
      let j1 = j0; while (j1 + 1 < jMax && ok(i1, j1 + 1)) j1++;
      jMax = j1 + 1;
      const a = (gx[i1 + 1] - gx[i0]) * (gz[j1 + 1] - gz[j0]);
      if (a > bestA) { bestA = a; best = { x0: gx[i0], x1: gx[i1 + 1], z0: gz[j0], z1: gz[j1 + 1] }; }
    }
  }
  return best;
}

/** 칸 묶음(격자 번호 "i,j")의 바깥 테두리 — 시계 방향, 곧은 줄 가운데 꼭짓점은 뺀다 */
export function cellOutline(cells: Set<string>, gx: number[], gz: number[]): P2[] {
  const edges = new Map<string, [number, number]>(), key = (p: [number, number]) => `${p[0]},${p[1]}`;
  for (const k of cells) {
    const [i, j] = k.split(',').map(Number), has = (a: number, b: number) => cells.has(`${a},${b}`);
    if (!has(i, j - 1)) edges.set(key([i, j]), [i + 1, j]);
    if (!has(i + 1, j)) edges.set(key([i + 1, j]), [i + 1, j + 1]);
    if (!has(i, j + 1)) edges.set(key([i + 1, j + 1]), [i, j + 1]);
    if (!has(i - 1, j)) edges.set(key([i, j + 1]), [i, j]);
  }
  const start = [...edges.keys()][0];
  if (!start) return [];
  const loop: [number, number][] = [];
  let cur = start.split(',').map(Number) as [number, number];
  for (let n = 0; n < 10000; n++) { loop.push(cur); const nx = edges.get(key(cur)); if (!nx) break; edges.delete(key(cur)); cur = nx; if (key(cur) === start) break; }
  return loop.filter((p, i) => { const a = loop[(i - 1 + loop.length) % loop.length], b = loop[(i + 1) % loop.length]; return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1])); }).map(([i, j]) => [gx[i], gz[j]] as P2);
}

/** 주방 구석의 작은 막힌 칸(설비 공간 X 상자 등, 한 변 500 ~ 1,000) — 주방에 넣어 장 자리(코너)로 쓴다. 그 칸 둘레 안쪽 벽 · 칸 방을 뺀다.
 *  사용자 2026-12-04 「왜 코너 부분은 안만들고 기둥으로 하는거야? 거기는 짧은쪽이 코너장을 포함하게해」 — nine1 오른쪽 위 700 × 710 설비 칸이 돌출(기둥)이 되어
 *  위 줄 · 오른쪽 줄이 구석에서 끊겼다. 이름 있는 방 · 문이 난 칸(벽장 등)은 그대로. corners — 넣은 구석(엔진 벽 A → B = nextWall(A)) */
export function absorbCornerNotches(h: HouseInfo, krId: string): { house: HouseInfo; corners: [WallId, WallId][] } {
  const kr = h.rooms.find((r) => r.id === krId);
  if (!kr) return { house: h, corners: [] };
  const gx = [...new Set(kr.poly.map((p) => p[0]))].sort((a, b) => a - b), gz = [...new Set(kr.poly.map((p) => p[1]))].sort((a, b) => a - b);
  const nx = gx.length - 1, nz = gz.length - 1;
  if (nx < 2 || nz < 2 || nx * nz > 2500) return { house: h, corners: [] };
  const cells = new Set<string>();
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (inside(kr.poly, (gx[i] + gx[i + 1]) / 2, (gz[j] + gz[j + 1]) / 2)) cells.add(`${i},${j}`);
  // 구석 칸 → 엔진 벽 쌍: 왼쪽 위 3→0 · 오른쪽 위 0→1 · 오른쪽 아래 1→2 · 왼쪽 아래 2→3
  const CORNERS: { i: number; j: number; ab: [WallId, WallId]; right: boolean; top: boolean }[] = [
    { i: 0, j: 0, ab: [3, 0], right: false, top: true }, { i: nx - 1, j: 0, ab: [0, 1], right: true, top: true },
    { i: nx - 1, j: nz - 1, ab: [1, 2], right: true, top: false }, { i: 0, j: nz - 1, ab: [2, 3], right: false, top: false },
  ];
  const drop = new Set<string>(), dropRooms = new Set<string>(), corners: [WallId, WallId][] = [];
  for (const c of CORNERS) {
    if (cells.has(`${c.i},${c.j}`)) continue;
    // 구석에서 이어진 바깥 칸들 — 네모여야 한다
    const notch = new Set<string>([`${c.i},${c.j}`]), todo = [[c.i, c.j]];
    while (todo.length) {
      const [i, j] = todo.pop()!;
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= 0 && b >= 0 && a < nx && b < nz && !cells.has(`${a},${b}`) && !notch.has(`${a},${b}`)) { notch.add(`${a},${b}`); todo.push([a, b]); }
    }
    const ij = [...notch].map((k) => k.split(',').map(Number));
    const i0 = Math.min(...ij.map((p) => p[0])), i1 = Math.max(...ij.map((p) => p[0])), j0 = Math.min(...ij.map((p) => p[1])), j1 = Math.max(...ij.map((p) => p[1]));
    if (notch.size !== (i1 - i0 + 1) * (j1 - j0 + 1)) continue;
    const x0 = gx[i0], x1 = gx[i1 + 1], z0 = gz[j0], z1 = gz[j1 + 1];
    if (Math.min(x1 - x0, z1 - z0) < 500 || Math.max(x1 - x0, z1 - z0) > 1000) continue;
    // 칸 안 방 — 막힌 칸 · 이름 없는 칸만(욕실 · 벽장 등 이름 있는 방이면 그대로)
    const inRooms = h.rooms.filter((r) => r.id !== krId && inside([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], ...(r.poly.reduce((s, p) => [s[0] + p[0] / r.poly.length, s[1] + p[1] / r.poly.length], [0, 0]) as [number, number])));
    if (inRooms.some((r) => !r.blocked && (r.name ?? '').trim() !== '')) continue;
    // 안쪽 두 변(방 쪽) 위 벽 — 칸 길이 안에 든 것만
    const xe = c.right ? x0 : x1, ze = c.top ? z1 : z0;
    const inner = h.walls.filter((w) => {
      const vert = Math.abs(w.a[0] - w.b[0]) < 1, hor = Math.abs(w.a[1] - w.b[1]) < 1;
      if (vert && Math.abs(w.a[0] - xe) <= w.t / 2 + 20) return Math.min(w.a[1], w.b[1]) >= z0 - 60 && Math.max(w.a[1], w.b[1]) <= z1 + 60;
      if (hor && Math.abs(w.a[1] - ze) <= w.t / 2 + 20) return Math.min(w.a[0], w.b[0]) >= x0 - 60 && Math.max(w.a[0], w.b[0]) <= x1 + 60;
      return false;
    });
    if (!inner.length || h.openings.some((o) => o.kind === 'door' && inner.some((w) => w.id === o.wall))) continue;
    for (const w of inner) drop.add(w.id);
    for (const r of inRooms) dropRooms.add(r.id);
    for (const k of notch) cells.add(k);
    corners.push(c.ab);
  }
  if (!corners.length) return { house: h, corners };
  const poly = cellOutline(cells, gx, gz);
  return {
    house: {
      ...h,
      walls: h.walls.filter((w) => !drop.has(w.id)),
      openings: h.openings.filter((o) => !drop.has(o.wall)),
      rooms: h.rooms.filter((r) => !dropRooms.has(r.id)).map((r) => (r.id === krId ? { ...r, poly } : r)),
    },
    corners,
  };
}

/** 주방 방에 붙은 팔(복도 등) 떼기 — 도면 읽기는 벽 없이 이어진 복도 · 주방을 한 방으로 준다. 그 테두리 네모를 엔진 방으로 쓰면 팔 옆 방(침실 등)이 통째로 「돌출」이 되고
 *  진짜 주방 벽은 돌출 옆면이 되어 장을 못 놓는다. 테두리 네모의 가장자리 띠를 하나씩 본다 — 띠의 절반 넘게가 주방 방이 아니고 부엌 기호(상판 · 냉장고 · 싱크 · 쿡탑 · 주방 글자)가
 *  없으면 그 띠는 팔이다. 팔은 「복도」 방으로 따로 두고 주방과 사이에 가름선을 넣는다(공간은 벽 · 가름선으로만 나뉜다). 뗄 것이 없으면 받은 집 그대로.
 *  사용자 도면 2026-11-18 — 「정면 벽 1,250」(복도 끝)에 장은 오른쪽 벽 쿡탑 · 싱크뿐 */
export function splitKitchenArm(h: HouseInfo): { house: HouseInfo; note?: string } {
  const kr = h.rooms.filter((r) => r.kind === 'kitchen').sort((a, b) => area(b.poly) - area(a.poly))[0];
  if (!kr || kr.poly.length <= 4) return { house: h };
  const bb = (poly: P2[]): Rect => ({ x0: Math.min(...poly.map((p) => p[0])), z0: Math.min(...poly.map((p) => p[1])), x1: Math.max(...poly.map((p) => p[0])), z1: Math.max(...poly.map((p) => p[1])) });
  const m = h.marks, marks: Rect[] = m.counter.map(bb);
  if (m.fridge?.length) marks.push(bb(m.fridge));
  for (const p of [m.sink, m.hob]) if (p) marks.push({ x0: p[0] - 300, z0: p[1] - 300, x1: p[0] + 300, z1: p[1] + 300 });
  for (const l of h.labels ?? []) if (/주방|식당|키친|부엌|kitchen|dk/i.test(l.name.replace(/\s/g, '')) && inside(kr.poly, l.at[0], l.at[1])) marks.push({ x0: l.at[0] - 300, z0: l.at[1] - 300, x1: l.at[0] + 300, z1: l.at[1] + 300 });
  if (!marks.length) return { house: h };          // 어느 쪽이 주방인지 가릴 증거가 없다
  const gx = [...new Set(kr.poly.map((p) => p[0]))].sort((a, b) => a - b), gz = [...new Set(kr.poly.map((p) => p[1]))].sort((a, b) => a - b);
  const inCell = (i: number, j: number) => inside(kr.poly, (gx[i] + gx[i + 1]) / 2, (gz[j] + gz[j + 1]) / 2);
  // 지금 네모 = 격자 번호 [i0, i1) × [j0, j1)
  let i0 = 0, i1 = gx.length - 1, j0 = 0, j1 = gz.length - 1;
  const hasMark = (r: Rect) => marks.some((q) => Math.min(q.x1, r.x1) - Math.max(q.x0, r.x0) > 100 && Math.min(q.z1, r.z1) - Math.max(q.z0, r.z0) > 100);
  /** 띠 — 가로 띠면 줄 j, 세로 띠면 칸 i. 방인 넓이 비율 */
  const strip = (horizStrip: boolean, k: number) => {
    let inA = 0, all = 0;
    for (let a = horizStrip ? i0 : j0; a < (horizStrip ? i1 : j1); a++) {
      const i = horizStrip ? a : k, j = horizStrip ? k : a, ar = (gx[i + 1] - gx[i]) * (gz[j + 1] - gz[j]);
      all += ar; if (inCell(i, j)) inA += ar;
    }
    const r: Rect = horizStrip ? { x0: gx[i0], x1: gx[i1], z0: gz[k], z1: gz[k + 1] } : { x0: gx[k], x1: gx[k + 1], z0: gz[j0], z1: gz[j1] };
    return { frac: all ? inA / all : 0, mark: hasMark(r) };
  };
  for (let moved = true; moved;) {
    moved = false;
    const tries: [boolean, number, () => void][] = [[true, j0, () => { j0++; }], [true, j1 - 1, () => { j1--; }], [false, i0, () => { i0++; }], [false, i1 - 1, () => { i1--; }]];
    for (const [hz, k, cut] of tries) {
      if ((hz ? j1 - j0 : i1 - i0) <= 1) continue;
      // 300 안 되는 얇은 띠(벽 두께만큼 꺾인 자리)는 팔이 아니다 — 55mm 짜리 「복도」 방이 생겼다(사용자 도면 2026-11-19)
      if ((hz ? gz[k + 1] - gz[k] : gx[k + 1] - gx[k]) < 300) continue;
      const s = strip(hz, k);
      if (s.frac < 0.5 && !s.mark) { cut(); moved = true; break; }
    }
  }
  if (i0 === 0 && j0 === 0 && i1 === gx.length - 1 && j1 === gz.length - 1) return { house: h };
  const keep = new Set<string>(), rest = new Set<string>();
  for (let i = 0; i + 1 < gx.length; i++) for (let j = 0; j + 1 < gz.length; j++) if (inCell(i, j)) (i >= i0 && i < i1 && j >= j0 && j < j1 ? keep : rest).add(`${i},${j}`);
  if (!keep.size || !rest.size) return { house: h };
  // 팔 — 이어진 칸끼리 한 방
  const arms: Set<string>[] = [];
  for (const c of rest) {
    if (arms.some((a) => a.has(c))) continue;
    const a = new Set([c]), q = [c];
    while (q.length) { const [i, j] = q.pop()!.split(',').map(Number); for (const n of [`${i - 1},${j}`, `${i + 1},${j}`, `${i},${j - 1}`, `${i},${j + 1}`]) if (rest.has(n) && !a.has(n)) { a.add(n); q.push(n); } }
    arms.push(a);
  }
  // 가름선 — 주방 칸과 팔 칸이 맞닿은 변. 한 줄에 이어진 것은 하나로
  const cutsH = new Map<number, Iv[]>(), cutsV = new Map<number, Iv[]>();
  for (const c of keep) {
    const [i, j] = c.split(',').map(Number);
    if (rest.has(`${i},${j - 1}`)) cutsH.set(gz[j], [...(cutsH.get(gz[j]) ?? []), [gx[i], gx[i + 1]]]);
    if (rest.has(`${i},${j + 1}`)) cutsH.set(gz[j + 1], [...(cutsH.get(gz[j + 1]) ?? []), [gx[i], gx[i + 1]]]);
    if (rest.has(`${i - 1},${j}`)) cutsV.set(gx[i], [...(cutsV.get(gx[i]) ?? []), [gz[j], gz[j + 1]]]);
    if (rest.has(`${i + 1},${j}`)) cutsV.set(gx[i + 1], [...(cutsV.get(gx[i + 1]) ?? []), [gz[j], gz[j + 1]]]);
  }
  const joinIv = (ivs: Iv[]) => ivs.sort((a, b) => a[0] - b[0]).reduce<Iv[]>((o, iv) => { const p = o[o.length - 1]; if (p && iv[0] <= p[1] + 1) p[1] = Math.max(p[1], iv[1]); else o.push([iv[0], iv[1]]); return o; }, []);
  const splits: [P2, P2][] = [...(h.splits ?? [])];
  for (const [z, ivs] of cutsH) for (const [a, b] of joinIv(ivs)) splits.push([[a, z], [b, z]]);
  for (const [x, ivs] of cutsV) for (const [a, b] of joinIv(ivs)) splits.push([[x, a], [x, b]]);
  const labels = [...(h.labels ?? [])];
  const armRooms = arms.map((a, n) => {
    // 이름 글자 — 가장 넓은 칸 가운데(도면 편집에서 방을 다시 계산해도 이름이 남게)
    const big = [...a].map((c) => c.split(',').map(Number)).sort((p, q) => (gx[q[0] + 1] - gx[q[0]]) * (gz[q[1] + 1] - gz[q[1]]) - (gx[p[0] + 1] - gx[p[0]]) * (gz[p[1] + 1] - gz[p[1]]))[0];
    labels.push({ name: '복도', at: [(gx[big[0]] + gx[big[0] + 1]) / 2, (gz[big[1]] + gz[big[1] + 1]) / 2] });
    return { id: `${kr.id}-arm${n + 1}`, name: '복도', kind: 'other' as const, poly: cellOutline(a, gx, gz) };
  });
  const rooms = h.rooms.flatMap((r) => (r === kr ? [{ ...kr, poly: cellOutline(keep, gx, gz) }, ...armRooms] : [r]));
  return { house: { ...h, rooms, splits, labels }, note: '주방에 이어진 복도는 주방에서 떼어 따로 공간으로 두었습니다 — 도면 편집에서 가름선을 옮기거나 지울 수 있습니다' };
}

/** 구역 기록 — 거실 본체(합치기 전 거실 다각형)는 한 번만, 합친 조각은 이름과 함께 */
const zoneAdd = (zs: NonNullable<HouseInfo['zones']>, room: string, main: P2[], name: string, poly: P2[]) => { if (!zs.some((z) => z.room === room && z.name === '거실')) zs.push({ room, name: '거실', poly: main }); zs.push({ room, name, poly }); };

/** 주방 범위를 부엌 기호 쪽 벽 끝에서 자르기 — 주방 방 안으로 들어와 끝난 벽(복도 벽 끝 등)이 부엌 기호(상판 · 키큰장 · 싱크 · 쿡탑)와 방 가장자리 사이에 있으면,
 *  그 벽 줄 너머(기호 반대쪽)는 주방이 아니라 지나다니는 통로다. 그 띠를 주방에서 떼어, 맞닿은 거실이 있으면 거실에 붙이고(없으면 「복도」 방) 벽 줄에 가름선을 넣는다.
 *  사용자 2026-11-19 「거실은 모든 복도와 연결된다 끊어지면 안돼」 · 「지금 부엌 공간을 잘못 설정했어」 — 주방 네모가 화장실 앞 통로(폭 1.3m)까지 덮어 복도와 거실이 주방으로 끊겼다 */
export function trimKitchenToMarks(h: HouseInfo): { house: HouseInfo; note?: string } {
  const kr = h.rooms.filter((r) => r.kind === 'kitchen').sort((a, b) => area(b.poly) - area(a.poly))[0];
  if (!kr) return { house: h };
  // 증거는 주방 방 안의 것만(marksIn) — 방 밖 상판 표시를 따라 「주방/식당」 글자가 있는 띠를 통로로 떼는 일이 있었다. 방 안의 주방 글자도 증거로 넣는다
  const m = marksIn(h.marks, kr.poly), pts: P2[] = [...m.counter.flat(), ...(m.fridge ?? []), ...(m.island ?? []).flat()];
  for (const q of [m.sink, m.hob]) if (q) pts.push([q[0] - 300, q[1] - 300], [q[0] + 300, q[1] + 300]);
  for (const l of h.labels ?? []) if (/주방|식당|키친|부엌|kitchen|dk/i.test(l.name.replace(/\s/g, '')) && inside(kr.poly, l.at[0], l.at[1])) pts.push([l.at[0] - 300, l.at[1] - 300], [l.at[0] + 300, l.at[1] + 300]);
  if (!pts.length) return { house: h };
  const M: Rect = { x0: Math.min(...pts.map((q) => q[0])), z0: Math.min(...pts.map((q) => q[1])), x1: Math.max(...pts.map((q) => q[0])), z1: Math.max(...pts.map((q) => q[1])) };
  const kx = kr.poly.map((q) => q[0]), kz = kr.poly.map((q) => q[1]);
  const K: Rect = { x0: Math.min(...kx), z0: Math.min(...kz), x1: Math.max(...kx), z1: Math.max(...kz) };
  // 자를 선 — 변마다 하나. 방 안으로 들어온 벽(양쪽이 주방) 가운데 기호에 가장 가까운 것, 떼는 띠는 600 이상
  type Cut = { vert: boolean; c: number; keepPlus: boolean };
  const cuts: Cut[] = [];
  for (const [vert, keepPlus] of [[true, true], [true, false], [false, true], [false, false]] as [boolean, boolean][]) {
    const edge = vert ? (keepPlus ? K.x0 : K.x1) : (keepPlus ? K.z0 : K.z1), mark = vert ? (keepPlus ? M.x0 : M.x1) : (keepPlus ? M.z0 : M.z1);
    let best: number | null = null;
    for (const w of h.walls) {
      if (horiz(w) === vert) continue;
      const c = vert ? w.a[0] : w.a[1], lo = Math.min(vert ? w.a[1] : w.a[0], vert ? w.b[1] : w.b[0]), hi = Math.max(vert ? w.a[1] : w.a[0], vert ? w.b[1] : w.b[0]);
      if (keepPlus ? !(c >= edge + 600 && c <= mark + 150) : !(c <= edge - 600 && c >= mark - 150)) continue;
      const a = Math.max(lo, vert ? K.z0 : K.x0), b = Math.min(hi, vert ? K.z1 : K.x1);
      if (b - a < 300) continue;
      const mid = (a + b) / 2, off = w.t / 2 + 60;
      const both = vert ? inside(kr.poly, c - off, mid) && inside(kr.poly, c + off, mid) : inside(kr.poly, mid, c - off) && inside(kr.poly, mid, c + off);
      if (!both) continue;
      if (best == null || (keepPlus ? c > best : c < best)) best = c;
    }
    if (best != null) cuts.push({ vert, c: best, keepPlus });
  }
  if (!cuts.length) return { house: h };
  let rooms = h.rooms, splits = [...(h.splits ?? [])], kpoly = kr.poly, toLiving = false, made = 0;
  const zones = [...(h.zones ?? [])];
  const labels = [...(h.labels ?? [])];
  for (const cut of cuts) {
    const gx = [...new Set([...kpoly.map((q) => q[0]), ...(cut.vert ? [cut.c] : [])])].sort((a, b) => a - b), gz = [...new Set([...kpoly.map((q) => q[1]), ...(cut.vert ? [] : [cut.c])])].sort((a, b) => a - b);
    const keep = new Set<string>(), rest = new Set<string>();
    for (let i = 0; i + 1 < gx.length; i++) for (let j = 0; j + 1 < gz.length; j++) {
      const cx = (gx[i] + gx[i + 1]) / 2, cz = (gz[j] + gz[j + 1]) / 2;
      if (!inside(kpoly, cx, cz)) continue;
      const v = cut.vert ? cx : cz;
      ((cut.keepPlus ? v > cut.c : v < cut.c) ? keep : rest).add(`${i},${j}`);
    }
    if (!keep.size || !rest.size) continue;
    const restPoly = cellOutline(rest, gx, gz), keepPoly = cellOutline(keep, gx, gz);
    if (restPoly.length < 4 || keepPoly.length < 4) continue;
    // 가름선 — 자른 선 위 주방 ↔ 띠 경계
    const los = keepPoly.filter((q) => Math.abs((cut.vert ? q[0] : q[1]) - cut.c) < 1).map((q) => (cut.vert ? q[1] : q[0]));
    if (los.length >= 2) splits.push(cut.vert ? [[cut.c, Math.min(...los)], [cut.c, Math.max(...los)]] : [[Math.min(...los), cut.c], [Math.max(...los), cut.c]]);
    // 붙일 거실 — 띠와 변을 나눠 가진 거실(두 다각형의 꼭짓점 격자에서 칸이 맞닿음)
    const krNow = rooms.find((r) => r.id === kr.id)!;
    let merged = false;
    for (const lv of rooms.filter((r) => r.kind === 'living')) {
      const ux = [...new Set([...restPoly.map((q) => q[0]), ...lv.poly.map((q) => q[0])])].sort((a, b) => a - b), uz = [...new Set([...restPoly.map((q) => q[1]), ...lv.poly.map((q) => q[1])])].sort((a, b) => a - b);
      const inR = new Set<string>(), inL = new Set<string>();
      for (let i = 0; i + 1 < ux.length; i++) for (let j = 0; j + 1 < uz.length; j++) {
        const cx = (ux[i] + ux[i + 1]) / 2, cz = (uz[j] + uz[j + 1]) / 2;
        if (inside(restPoly, cx, cz)) inR.add(`${i},${j}`); else if (inside(lv.poly, cx, cz)) inL.add(`${i},${j}`);
      }
      const touch = [...inR].some((k) => { const [i, j] = k.split(',').map(Number); return inL.has(`${i - 1},${j}`) || inL.has(`${i + 1},${j}`) || inL.has(`${i},${j - 1}`) || inL.has(`${i},${j + 1}`); });
      if (!touch) continue;
      const uni = cellOutline(new Set([...inR, ...inL]), ux, uz);
      if (uni.length < 4) continue;
      // 띠 ↔ 거실 사이에 있던 가름선 조각은 지운다(이제 한 방 안이다)
      const rb = { x0: Math.min(...restPoly.map((q) => q[0])), z0: Math.min(...restPoly.map((q) => q[1])), x1: Math.max(...restPoly.map((q) => q[0])), z1: Math.max(...restPoly.map((q) => q[1])) };
      splits = splits.flatMap((sp): [P2, P2][] => {
        const [a, b] = sp, hzS = Math.abs(a[1] - b[1]) < 1;
        if (!hzS && Math.abs(a[0] - b[0]) >= 1) return [sp];
        const c = hzS ? a[1] : a[0], lo = Math.min(hzS ? a[0] : a[1], hzS ? b[0] : b[1]), hi = Math.max(hzS ? a[0] : a[1], hzS ? b[0] : b[1]);
        const onEdge = hzS ? (Math.abs(c - rb.z0) < 1 || Math.abs(c - rb.z1) < 1) : (Math.abs(c - rb.x0) < 1 || Math.abs(c - rb.x1) < 1);
        if (!onEdge) return [sp];
        const mid = (Math.max(lo, hzS ? rb.x0 : rb.z0) + Math.min(hi, hzS ? rb.x1 : rb.z1)) / 2;
        const sideA: P2 = hzS ? [mid, c - 50] : [c - 50, mid], sideB: P2 = hzS ? [mid, c + 50] : [c + 50, mid];
        const between = (inside(restPoly, ...sideA) && inside(lv.poly, ...sideB)) || (inside(restPoly, ...sideB) && inside(lv.poly, ...sideA));
        if (!between) return [sp];
        return minus([[lo, hi]], [[hzS ? rb.x0 : rb.z0, hzS ? rb.x1 : rb.z1]]).filter(([u, v]) => v - u > 50).map(([u, v]): [P2, P2] => (hzS ? [[u, c], [v, c]] : [[c, u], [c, v]]));
      });
      zoneAdd(zones, lv.id, lv.poly, '통로', restPoly);
      rooms = rooms.map((r) => (r === lv ? { ...lv, poly: uni } : r === krNow ? { ...krNow, poly: keepPoly } : r));
      merged = true; toLiving = true;
      break;
    }
    if (!merged) {
      made++;
      const cxs = restPoly.map((q) => q[0]), czs = restPoly.map((q) => q[1]);
      labels.push({ name: '복도', at: [(Math.min(...cxs) + Math.max(...cxs)) / 2, (Math.min(...czs) + Math.max(...czs)) / 2] });
      rooms = rooms.flatMap((r) => (r === krNow ? [{ ...krNow, poly: keepPoly }, { id: `${kr.id}-hall${made}`, name: '복도', kind: 'other' as const, poly: restPoly }] : [r]));
    }
    kpoly = keepPoly;
  }
  if (kpoly === kr.poly) return { house: h };
  return { house: { ...h, rooms, splits, labels, ...(zones.length ? { zones } : {}) }, note: toLiving ? '주방 옆 통로는 주방에서 떼어 거실에 붙였습니다(복도 ~ 거실이 이어지게) — 도면 편집에서 가름선을 옮길 수 있습니다' : '주방 옆 통로는 주방에서 떼어 복도로 두었습니다 — 도면 편집에서 가름선을 옮길 수 있습니다' };
}

/** 복도도 거실로 — 주방에서 떼어 낸 복도 · 통로 방(splitKitchenArm · trimKitchenToMarks 가 만든 것)이 벽 없이 거실과 맞닿아 있으면 거실에 합친다.
 *  사용자 2026-11-19 「복도도 거실로 봐야함」 · 「거실은 모든 복도와 연결된다 끊어지면 안돼」 — 복도를 따로 방으로 두면 거실이 복도에서 끊긴다 */
function joinHallsToLiving(h: HouseInfo, krId: string): { house: HouseInfo; joined: boolean } {
  let rooms = h.rooms, splits = [...(h.splits ?? [])], labels = [...(h.labels ?? [])], joined = false;
  const zones = [...(h.zones ?? [])];
  for (let again = true; again;) {
    again = false;
    search: for (const hall of rooms.filter((r) => r.id.startsWith(`${krId}-arm`) || r.id.startsWith(`${krId}-hall`))) {
      for (const lv of rooms.filter((r) => r.kind === 'living')) {
        const ux = [...new Set([...hall.poly.map((q) => q[0]), ...lv.poly.map((q) => q[0])])].sort((a, b) => a - b), uz = [...new Set([...hall.poly.map((q) => q[1]), ...lv.poly.map((q) => q[1])])].sort((a, b) => a - b);
        const inR = new Set<string>(), inL = new Set<string>();
        for (let i = 0; i + 1 < ux.length; i++) for (let j = 0; j + 1 < uz.length; j++) {
          const cx = (ux[i] + ux[i + 1]) / 2, cz = (uz[j] + uz[j + 1]) / 2;
          if (inside(hall.poly, cx, cz)) inR.add(`${i},${j}`); else if (inside(lv.poly, cx, cz)) inL.add(`${i},${j}`);
        }
        // 벽 없이 맞닿은 변이 300 이상 있어야
        let open = false;
        for (const k of inR) {
          const [i, j] = k.split(',').map(Number);
          const tries: ['x' | 'z', number, number, number, string][] = [['x', ux[i], uz[j], uz[j + 1], `${i - 1},${j}`], ['x', ux[i + 1], uz[j], uz[j + 1], `${i + 1},${j}`], ['z', uz[j], ux[i], ux[i + 1], `${i},${j - 1}`], ['z', uz[j + 1], ux[i], ux[i + 1], `${i},${j + 1}`]];
          for (const [axis, c, lo, hi, nb] of tries) {
            if (!inL.has(nb) || hi - lo < 300) continue;
            const cov = wallsOnLine(h, axis, c, lo, hi).reduce((t, x) => t + Math.max(0, Math.min(hi, x.iv[1]) - Math.max(lo, x.iv[0])), 0);
            if (cov < (hi - lo) * 0.5) open = true;
          }
        }
        if (!open) continue;
        const uni = cellOutline(new Set([...inR, ...inL]), ux, uz);
        if (uni.length < 4) continue;
        splits = splits.filter(([a, b]) => {
          const hzS = Math.abs(a[1] - b[1]) < 1, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
          if (!hzS && Math.abs(a[0] - b[0]) >= 1) return true;
          const sA: P2 = hzS ? [mx, mz - 50] : [mx - 50, mz], sB: P2 = hzS ? [mx, mz + 50] : [mx + 50, mz];
          return !((inside(hall.poly, ...sA) && inside(lv.poly, ...sB)) || (inside(hall.poly, ...sB) && inside(lv.poly, ...sA)));
        });
        labels = labels.filter((l) => !(l.name === '복도' && inside(hall.poly, l.at[0], l.at[1])));
        zoneAdd(zones, lv.id, lv.poly, '복도', hall.poly);
        rooms = rooms.flatMap((r) => (r === hall ? [] : r === lv ? [{ ...lv, poly: uni }] : [r]));
        joined = true; again = true;
        break search;
      }
    }
  }
  return joined ? { house: { ...h, rooms, splits, labels, zones }, joined } : { house: h, joined };
}

/** 주방 범위를 가름선 밖에 걸친 상판(따로 선 아일랜드)까지 넓히기 — 거실과 트인 주방은 벽이 없어 도면 읽기가 가름선을 어디에 긋느냐가 그때그때 다르다
 *  (같은 도면에서 발코니 벽 줄 · 침실 벽 줄 두 가지가 나왔다). 가름선이 아일랜드 앞에 그어지면 아일랜드가 주방 밖(거실)에 남아 빠지거나 방 안으로 밀려 장 줄에 붙는다.
 *  주방 변인 가름선을 넘어 1,500 안에 걸친 상판이 있으면 그 가름선을 상판 끝까지 민다(건너편 방도 같이). 사용자 도면 2026-11-19 「ㄱ자이고 아일랜드 추가형」 */
export function growKitchenToMarks(h: HouseInfo): { house: HouseInfo; note?: string } {
  const kr0 = h.rooms.filter((r) => r.kind === 'kitchen').sort((a, b) => area(b.poly) - area(a.poly))[0];
  if (!kr0 || !h.splits?.length || !h.marks.counter.length) return { house: h };
  const bbs = h.marks.counter.map((poly): Rect => ({ x0: Math.min(...poly.map((p) => p[0])), z0: Math.min(...poly.map((p) => p[1])), x1: Math.max(...poly.map((p) => p[0])), z1: Math.max(...poly.map((p) => p[1])) }));
  let rooms = h.rooms, kr = kr0, grew = false;
  const splits = h.splits.map((sp): [P2, P2] => {
    const [a, b] = sp, horizL = Math.abs(a[1] - b[1]) < 1, vertL = Math.abs(a[0] - b[0]) < 1;
    if (horizL === vertL) return sp;
    const ax = horizL ? 1 : 0, al = horizL ? 0 : 1, c = a[ax], lo = Math.min(a[al], b[al]), hi = Math.max(a[al], b[al]);
    const onLine = (p: P2) => Math.abs(p[ax] - c) < 1 && p[al] >= lo - 1 && p[al] <= hi + 1;
    const mid = (lo + hi) / 2, pt = (off: number): [number, number] => (horizL ? [mid, c + off] : [c + off, mid]);
    const sign = inside(kr.poly, ...pt(-10)) ? 1 : inside(kr.poly, ...pt(10)) ? -1 : 0;   // 주방 바깥 쪽
    if (!sign) return sp;
    let far = 0;
    for (const r of bbs) {
      const r0 = horizL ? r.x0 : r.z0, r1 = horizL ? r.x1 : r.z1, n0 = horizL ? r.z0 : r.x0, n1 = horizL ? r.z1 : r.x1;
      if (Math.min(r1, hi) - Math.max(r0, lo) < (r1 - r0) * 0.5) continue;      // 선 구간 밖
      const out = sign > 0 ? n1 - c : c - n0, near = sign > 0 ? n0 - c : c - n1;   // 선 밖으로 먼 끝 · 가까운 끝
      if (out > 1 && out <= 1500 && near < 900) far = Math.max(far, out);
    }
    if (far <= 1) return sp;
    const to = c + sign * far;
    // 넓힐 네모(가름선 ~ 상판 끝) 가운데 건너편 방(선 바로 밖의 방)에 든 칸만 주방으로 옮긴다 — 칸(격자)으로 다시 테두리를 뜬다.
    //   예전엔 가름선 위 꼭짓점을 밀었는데, 가름선 끝이 주방 변 가운데에 있으면(주방이 네모이고 가름선은 그 변의 일부) 꼭짓점이 없어 넓히지 못했다(AI 없이 읽은 집 2026-11-19)
    void onLine;
    const rect: Rect = horizL ? { x0: lo, x1: hi, z0: Math.min(c, to), z1: Math.max(c, to) } : { x0: Math.min(c, to), x1: Math.max(c, to), z0: lo, z1: hi };
    const inR = (x: number, z: number) => x > rect.x0 && x < rect.x1 && z > rect.z0 && z < rect.z1;
    const others = rooms.filter((r) => r !== kr && inside(r.poly, ...pt(sign * 10)));
    if (!others.length) return sp;
    const polys = [kr.poly, ...others.map((r) => r.poly)];
    const ux = [...new Set([...polys.flat().map((q) => q[0]), rect.x0, rect.x1])].sort((p, q) => p - q), uz = [...new Set([...polys.flat().map((q) => q[1]), rect.z0, rect.z1])].sort((p, q) => p - q);
    const cellsOf = (test: (x: number, z: number) => boolean) => { const out = new Set<string>(); for (let i = 0; i + 1 < ux.length; i++) for (let k = 0; k + 1 < uz.length; k++) if (test((ux[i] + ux[i + 1]) / 2, (uz[k] + uz[k + 1]) / 2)) out.add(`${i},${k}`); return out; };
    const nkPoly = cellOutline(cellsOf((x, z) => inside(kr.poly, x, z) || (inR(x, z) && others.some((r) => inside(r.poly, x, z)))), ux, uz);
    const nOthers = others.map((r) => cellOutline(cellsOf((x, z) => inside(r.poly, x, z) && !inR(x, z)), ux, uz));
    if (nkPoly.length < 4 || nOthers.some((q) => q.length < 4)) return sp;
    const nk = { ...kr, poly: nkPoly };
    rooms = rooms.map((r) => (r === kr ? nk : others.includes(r) ? { ...r, poly: nOthers[others.indexOf(r)] } : r)); kr = nk; grew = true;
    return horizL ? [[a[0], to], [b[0], to]] : [[to, a[1]], [to, b[1]]];
  });
  return grew ? { house: { ...h, rooms, splits }, note: '따로 선 상판(아일랜드)이 거실 쪽 가름선 밖에 걸쳐 있어 주방 범위를 그 끝까지 넓혔습니다' } : { house: h };
}

/** 주방 방 준비 — 주방 방이 없으면 부엌 기호로 잡고(withKitchenRoom), 복도 팔이 붙었으면 떼고(splitKitchenArm), 가름선 밖에 걸친 아일랜드까지 넓힌다(growKitchenToMarks). 고칠 것이 없으면 받은 집 그대로 */
export function kitchenHouse(h: HouseInfo): { house: HouseInfo; notes: string[] } {
  const a = withKitchenRoom(h), b = splitKitchenArm(a.house), t = trimKitchenToMarks(b.house);
  const krId = t.house.rooms.filter((r) => r.kind === 'kitchen').sort((p, q) => area(q.poly) - area(p.poly))[0]?.id;
  const j = krId ? joinHallsToLiving(t.house, krId) : { house: t.house, joined: false }, c = growKitchenToMarks(j.house);
  const mid = j.joined ? ['주방에 이어진 복도 · 통로는 주방에서 떼어 거실로 보았습니다(복도 ~ 거실이 한 공간) — 도면 편집에서 가름선을 옮길 수 있습니다'] : [b.note, t.note];
  return { house: c.house, notes: [a.note, ...mid, c.note].filter((s): s is string => !!s) };
}

/** 집의 주방 · 식당 → 엔진 설계. base 의 마감 · 그레이드 · 스타일 등은 그대로 두고 공간 · 배치 손잡이만 바꾼다 */
/** fromImage — 부엌 기호를 도면 그림에서 잰 것(houseRead): 상판 띠를 직접 쟀으므로 「빠진 벽 상판 메우기」를 하지 않는다(n9: 위 상판 · 아일랜드가 왼쪽 벽에 닿아 없는 왼쪽 상판을 지어냄) */
export function kitchenOf(h0: HouseInfo, base: Design, opts: { fromImage?: boolean } = {}): KitchenLink | { error: string } {
  const wk = kitchenHouse(h0);
  let h = wk.house;
  const kitchens = h.rooms.filter((r) => r.kind === 'kitchen').sort((a, b) => area(b.poly) - area(a.poly));
  let kr = kitchens[0];
  if (!kr) return { error: '주방(주방 · 식당 · 키친 · DK)을 찾지 못했습니다 — 도면에 주방 이름도 상판 표시도 없습니다' };
  const notes: string[] = [...wk.notes];
  // 구석의 작은 막힌 칸(설비 공간)은 주방에 넣어 코너 장 자리로 — 아래 코너장 주인(짧은 줄)과 함께
  const ab = absorbCornerNotches(h, kr.id);
  if (ab.corners.length) { h = ab.house; kr = h.rooms.find((r) => r.id === kr.id)!; notes.push(`주방 구석 설비 칸 ${ab.corners.length}곳을 장 자리로 넣었습니다 — 짧은 쪽 장 줄이 코너장을 맡습니다`); }
  // 장 줄 · 싱크 · 쿡탑 · 냉장고는 주방 방 안 기호로만 — 방 밖 상판이 엔진 좌표로 음수가 되어 왼쪽 벽 장 줄로 잡혔다(같은 도면)
  h = { ...h, marks: marksIn(h.marks, kr.poly) };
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
    // 깊이가 거의 없는 칸(방 다각형이 벽 두께만큼 꺾인 자리)은 돌출이 아니다 — 벽이 없으면 트임으로 남긴다.
    //   s0: 왼쪽 벽이 2,390 에서 끝나고 현관과 트였는데 60 꺾임을 「깊이 0 돌출」로 읽어 엔진 벽이 옛 네모 길이로 남았다(사용자 2026-11-18 「기존 벽 정보가 남아있나본데?」)
    if (into(s) < 100) continue;
    const [t0, t1] = s === 0 ? [ex0, ex1] : s === 1 ? [ez0, ez1] : s === 2 ? [W - ex1, W - ex0] : [D - ez1, D - ez0];
    const prev = openings.find((o) => o.kind === 'bump' && o.wall === s && Math.abs(o.into! - into(s)) < 1 && Math.abs(o.t + o.w - t0) < 1);
    if (prev) prev.w = Math.round(t1 - prev.t);
    else openings.push({ id: newId('o'), kind: 'bump', wall: s, t: Math.round(t0), w: Math.round(t1 - t0), h: room.h, sill: 0, into: Math.round(into(s)) });
    for (const q of touch) bumpCover[q].push(q % 2 === 0 ? [c.x0, c.x1] : [c.z0, c.z1]);
  }

  // ── 벽 없이 트인 구간 — 변 길이 − 벽 − 돌출 − 이 변에 끝이 닿은 직각 벽의 두께(교차 자리도 벽이다).
  //   s0: 왼쪽 벽이 현관 벽 중심(2,390)에서 끝나 트임이 현관 벽 두께 절반(60)만큼 벽 쪽으로 들어왔다(사용자 2026-11-18 「교차영역의 벽 두께도 합쳐서 벽으로 인식」)
  const crossOn = (s: WallId): Iv[] => {
    const q = side(s), out: Iv[] = [];
    for (const w of h.walls) {
      const hz = horiz(w);
      if (q.axis === 'z' ? hz : !hz) continue;                      // 이 변과 나란한 벽은 onSide
      const k = q.axis === 'z' ? 1 : 0, lo = Math.min(w.a[k], w.b[k]), hi = Math.max(w.a[k], w.b[k]);
      if (q.c < lo - TOL || q.c > hi + TOL) continue;                // 이 변까지 안 옴
      const m = q.axis === 'z' ? w.a[0] : w.a[1];
      if (m < q.lo - w.t || m > q.hi + w.t) continue;
      out.push([m - w.t / 2, m + w.t / 2]);
    }
    return out;
  };
  const openIv = SIDES.map((s) => { const q = side(s); return minus([[q.lo, q.hi]], [...onSide[s].map((x) => x.iv), ...bumpCover[s], ...crossOn(s)]).filter(([a, b]) => b - a > 300); });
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
    // 벽 없이 트인 곳 — 천장까지 트임(인방 없음). 2,100 으로 두면 그 위에 엔진 벽 띠가 남았다(도면엔 벽이 없다)
    openings.push({ id: newId('o'), kind: 'open', wall: s, t: Math.round(t0), w: Math.round(t1 - t0), h: room.h, sill: 0 });
  }
  // ── 변 위 벽의 창 · 문 → 창 · 트임
  for (const s of SIDES) if (s !== openWall) for (const { w } of onSide[s]) for (const o of h.openings.filter((x) => x.wall === w.id)) {
    const q = side(s), iv = openingIv(w, o.at, o.w);
    if (iv[1] <= q.lo + 1 || iv[0] >= q.hi - 1) continue;
    const [t0, t1] = ivToT(s, [Math.max(q.lo, iv[0]), Math.min(q.hi, iv[1])]);
    // 실내 벽 창(발코니 · 다용도실 쪽)은 장 따라 높이가 바뀐다(flex) — 장이 앞에 놓이면 낮은 창, 아니면 바닥부터 드나드는 창(kitchenWindows, 사용자 2026-12-04)
    if (o.kind === 'window') openings.push({ id: newId('o'), kind: 'window', wall: s, t: Math.round(t0), w: Math.round(t1 - t0), h: o.h ?? 1200, sill: o.sill ?? 1000, hid: o.id, ...(isExterior(h as unknown as Parameters<typeof isExterior>[0], w as unknown as Parameters<typeof isExterior>[1]) ? {} : { flex: true }) });
    else openings.push({ id: newId('o'), kind: 'open', wall: s, t: Math.round(t0), w: Math.round(t1 - t0), h: o.h ?? 2100, sill: 0 });
  }

  // ── 방 안으로 나온 벽 끝 — 변에서 직각으로 300 넘게 나온 벽(복도 벽이 주방 안으로 조금 들어와 끝난 자리 등). 돌출(벽 두께 × 나온 길이)로 담는다.
  //   안 담으면 그 자리는 「트임 끝」일 뿐이라 장이 벽 끝과 겹치고, 그 벽에 붙는 냉장고장 문이 열릴 틈도 따지지 못한다
  //   (사용자 도면 2026-11-19 「냉장고장이 벽에 딱 붙어서 냉장고가 열리지 않을거 같아」 — 키큰장 왼쪽 끝이 복도 벽 끝 760 에 닿는 주방)
  for (const s of SIDES) {
    if (s === openWall) continue;
    const q = side(s), L = wallLength(room, s);
    for (const w of h.walls) {
      const hz = horiz(w);
      if (q.axis === 'z' ? hz : !hz) continue;
      const k = q.axis === 'z' ? 1 : 0, lo = Math.min(w.a[k], w.b[k]), hi = Math.max(w.a[k], w.b[k]);
      if (q.c < lo - TOL || q.c > hi + TOL) continue;
      const m = q.axis === 'z' ? w.a[0] : w.a[1];
      if (m < q.lo + 300 || m > q.hi - 300) continue;                 // 구석 벽은 옆 변이 맡는다
      const into = (s === 0 || s === 3 ? hi - q.c : q.c - lo) - inset[s];
      if (into < 300 || into > (s % 2 === 0 ? D : W) - 600) continue;   // 방을 가로지른 벽은 돌출이 아니다
      // 양쪽이 모두 주방이어야 벽 끝 — 꺾인 방(돌출 칸)의 옆 벽은 한쪽이 주방 밖이라 이미 돌출로 담겼다
      const mid = (s === 0 || s === 3 ? q.c + inset[s] + into / 2 : q.c - inset[s] - into / 2), off = w.t / 2 + 30;
      const both = q.axis === 'z' ? inside(kr.poly, m - off, mid) && inside(kr.poly, m + off, mid) : inside(kr.poly, mid, m - off) && inside(kr.poly, mid, m + off);
      if (!both) continue;
      const [t0, t1] = ivToT(s, [m - w.t / 2, m + w.t / 2]);
      if (t1 - t0 < 30 || t0 < 0 || t1 > L) continue;
      if (openings.some((o) => o.kind === 'bump' && o.wall === s && o.t < t1 && o.t + o.w > t0)) continue;
      openings.push({ id: newId('o'), kind: 'bump', wall: s, t: Math.round(t0), w: Math.round(t1 - t0), h: room.h, sill: 0, into: Math.round(into) });
    }
  }

  // ── 집 구조 → 설비 인입점(사용자 2026-11-19 「각 설비별 배치위치를 다시 검토해 — 설비관련 기본 구조 정보가 없나?」 → 「수정해」).
  //   예전엔 부엌 네모 안에서만 정해 공용 배기 덕트가 침실 벽에, 보일러가 주방 상판 위에, 분전반이 발코니 칸 안에 찍혔다. 도면 관례로 잡은 자리다(원문 기준 미확인):
  //   ① 주방에 맞닿은 X 상자(설비 공간) → 공용 배기 덕트는 그 벽 ② 주방에 문으로 이어진 발코니 · 다용도실 → 보일러 · 가스 인입은 그 벽(발코니 쪽에서 들어온다)
  //   ③ 분전반은 현관에 가장 가까운 주방 벽(장 줄이 없는 벽 먼저)
  const pinAt = (p: P2): MepPin => { const q = E(p); return { x: Math.round(q[0]), z: Math.round(q[1]) }; };
  const structPins = (runWalls: WallId[]): NonNullable<MepCfg['inlets']> => {
    const out: NonNullable<MepCfg['inlets']> = {}, mr: NonNullable<Design['mepRooms']> = [];
    const bbOf = (poly: P2[]): Rect => ({ x0: Math.min(...poly.map((q) => q[0])), z0: Math.min(...poly.map((q) => q[1])), x1: Math.max(...poly.map((q) => q[0])), z1: Math.max(...poly.map((q) => q[1])) });
    const ptOn = (s: WallId, m: number): P2 => (s % 2 === 0 ? [m, side(s).c] : [side(s).c, m]);
    // ① 공용 배기 덕트 — 주방 변에 맞닿은 설비 공간(겹친 길이 300 이상). 여럿이면 쿡탑에 가까운 것
    const hobAt = h.marks.hob;
    let best: { p: P2; d: number } | null = null;
    for (const poly of h.shafts ?? []) {
      const S = bbOf(poly);
      for (const s of SIDES) {
        if (s === openWall) continue;
        const q = side(s), near = s === 0 ? S.z1 - q.c : s === 1 ? q.c - S.x0 : s === 2 ? q.c - S.z0 : S.x1 - q.c;   // 변 ↔ 설비 공간 가까운 면(음수 = 벽 너머로 떨어짐)
        if (near < -400 || near > 150) continue;
        const lo = Math.max(q.lo, s % 2 === 0 ? S.x0 : S.z0), hi = Math.min(q.hi, s % 2 === 0 ? S.x1 : S.z1);
        if (hi - lo < 300) continue;
        const p = ptOn(s, (lo + hi) / 2), dd = hobAt ? Math.hypot(p[0] - hobAt[0], p[1] - hobAt[1]) : 0;
        if (!best || dd < best.d) best = { p, d: dd };
      }
    }
    if (best) out.duct = pinAt(best.p);
    // ② 보일러 · 가스 인입 — 주방에서 문으로 이어진 공간 **안**에(사용자 2026-11-19 「발코니가 아니더라도 부엌과 연결된 공간이 있으면 거기에 배치해야돼」).
    //   다용도실 · 보조주방 · 세탁실 먼저 → 발코니 → 그 밖의 칸(이름 없는 칸 등). 거실 · 침실 · 욕실 · 현관 · 드레스룸과 설비 공간(X 상자) · 막힌 칸은 뺀다.
    //   그 공간의 벽 가운데 바깥벽(너머에 방이 없는 벽)을 먼저, 문 · 창을 피한 가장 긴 구간의 「문에서 먼 끝」에 보일러, 그 옆 500 에 가스 인입
    {
      const rank = (r: HouseRoom) => (r.kind === 'utility' || /다용도|보조주방|세탁/.test(r.name) ? 0 : r.kind === 'balcony' ? 1 : r.kind === 'other' ? 2 : 9);
      const isShaft = (r: HouseRoom) => !!r.blocked || (h.shafts ?? []).some((sp) => { const a = bbOf(sp), b = bbOf(r.poly); return Math.abs(a.x0 - b.x0) + Math.abs(a.z0 - b.z0) + Math.abs(a.x1 - b.x1) + Math.abs(a.z1 - b.z1) < 40; });
      let pick: { room: HouseRoom; door: P2; rk: number } | null = null;
      for (const o of h.openings) {
        if (o.kind !== 'door') continue;
        const w = h.walls.find((x) => x.id === o.wall); if (!w) continue;
        const hz = horiz(w), iv = openingIv(w, o.at, o.w), mid = (iv[0] + iv[1]) / 2, c = hz ? w.a[1] : w.a[0], off = w.t / 2 + 200;
        const A: P2 = hz ? [mid, c - off] : [c - off, mid], B: P2 = hz ? [mid, c + off] : [c + off, mid];
        const far = inside(kr.poly, ...A) ? B : inside(kr.poly, ...B) ? A : null;
        if (!far) continue;
        const room = h.rooms.find((r) => r !== kr && inside(r.poly, ...far));
        if (!room || isShaft(room) || rank(room) > 2) continue;
        const rk = rank(room);
        if (!pick || rk < pick.rk || (rk === pick.rk && area(room.poly) > area(pick.room.poly))) pick = { room, door: hz ? [mid, c] : [c, mid], rk };
      }
      if (pick) {
        const { room, door } = pick, RP = room.poly, name = room.name || '연결 공간';
        let bestE: { score: number; hzE: boolean; c: number; free: Iv; t: number; n: P2 } | null = null;
        for (let i = 0; i < RP.length; i++) {
          const a = RP[i], b = RP[(i + 1) % RP.length], hzE = Math.abs(a[1] - b[1]) < 1;
          if (!hzE && Math.abs(a[0] - b[0]) >= 1) continue;
          const c = hzE ? a[1] : a[0], lo = Math.min(hzE ? a[0] : a[1], hzE ? b[0] : b[1]), hi = Math.max(hzE ? a[0] : a[1], hzE ? b[0] : b[1]);
          if (hi - lo < 700) continue;
          const ws = wallsOnLine(h, hzE ? 'z' : 'x', c, lo, hi);
          if (!ws.length) continue;                                  // 가름선 변(벽 없음)
          const cuts: Iv[] = ws.flatMap(({ w }) => h.openings.filter((x) => x.wall === w.id).map((x) => { const v = openingIv(w, x.at, x.w); return [v[0] - 150, v[1] + 150] as Iv; }));
          const free = minus(ws.map((x) => [Math.max(lo, x.iv[0]), Math.min(hi, x.iv[1])] as Iv).filter(([u, v]) => v - u > 1), cuts).sort((u, v) => (v[1] - v[0]) - (u[1] - u[0]))[0];
          if (!free || free[1] - free[0] < 700) continue;
          const mid = (lo + hi) / 2, t = Math.max(...ws.map((x) => x.w.t));
          const inPlus = hzE ? inside(RP, mid, c + 150) : inside(RP, c + 150, mid);
          const n: P2 = hzE ? [0, inPlus ? 1 : -1] : [inPlus ? 1 : -1, 0];
          const ox = hzE ? mid : c - n[0] * (t / 2 + 250), oz = hzE ? c - n[1] * (t / 2 + 250) : mid;
          const exterior = !h.rooms.some((r) => inside(r.poly, ox, oz));
          const score = (exterior ? 10000 : 0) + (free[1] - free[0]);
          if (!bestE || score > bestE.score) bestE = { score, hzE, c, free, t, n };
        }
        if (bestE) {
          const e = bestE, dk = e.hzE ? door[0] : door[1];
          const farEnd = Math.abs(e.free[0] - dk) > Math.abs(e.free[1] - dk) ? e.free[0] : e.free[1], dir = farEnd === e.free[0] ? 1 : -1;
          const face = e.c + (e.hzE ? e.n[1] : e.n[0]) * (e.t / 2);       // 그 공간 쪽 벽 면
          const onFace = (m: number): P2 => (e.hzE ? [m, face] : [face, m]);
          const mB = farEnd + dir * 350, mG = mB + dir * 500;
          out.boiler = pinAt(onFace(mB));
          if ((mG - e.free[0]) * (e.free[1] - mG) > 0 && Math.abs(mG - (dir > 0 ? e.free[1] : e.free[0])) >= 150) out.gas = pinAt(onFace(mG));
          // 환기장치(전열교환기)는 그 공간의 천장 가운데에(벽에 달지 않는다 — 사용자 2026-11-19 「환기장치는 천장에 배치하고」). 가운데가 방 밖(꺾인 방)이면 꼭짓점 평균
          { const rb = bbOf(RP); let ec: P2 = [(rb.x0 + rb.x1) / 2, (rb.z0 + rb.z1) / 2]; if (!inside(RP, ec[0], ec[1])) ec = [RP.reduce((t, q) => t + q[0], 0) / RP.length, RP.reduce((t, q) => t + q[1], 0) / RP.length]; out.erv = pinAt(ec); }
          mr.push({ name, poly: RP.map(E), inset: Math.round(e.t / 2) });
          const msg = `보일러 · 가스 인입 · 환기장치는 주방과 문으로 이어진 ${name} 안에 두었습니다 — 실제 자리는 확인 필요`;
          if (!notes.includes(msg)) notes.push(msg);
        }
      }
    }
    // ③ 분전반 — 현관 벽에(사용자 2026-11-19 「분전반은 현관쪽으로 배치해」. 처음엔 「현관에 가장 가까운 주방 벽」이라 현관과 떨어진 욕실 옆 주방 벽에 찍혔다).
    //   현관 방의 벽 가운데 문 · 창을 피한 구간(600 이상)이 있는 벽 중 주방에 가장 가까운 벽, 그 구간에서 주방 쪽으로 가까운 자리(끝에서 300 안쪽). 현관이 없으면 자동 자리
    const entry = h.rooms.find((r) => r.kind === 'entry');
    if (entry) {
      const RP = entry.poly, kc: P2 = [(R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2];
      let bp: { p: P2; d: number; t: number } | null = null;
      for (let i = 0; i < RP.length; i++) {
        const a = RP[i], b = RP[(i + 1) % RP.length], hzE = Math.abs(a[1] - b[1]) < 1;
        if (!hzE && Math.abs(a[0] - b[0]) >= 1) continue;
        const c = hzE ? a[1] : a[0], lo = Math.min(hzE ? a[0] : a[1], hzE ? b[0] : b[1]), hi = Math.max(hzE ? a[0] : a[1], hzE ? b[0] : b[1]);
        const ws = wallsOnLine(h, hzE ? 'z' : 'x', c, lo, hi);
        if (!ws.length) continue;
        const cuts: Iv[] = ws.flatMap(({ w }) => h.openings.filter((x) => x.wall === w.id).map((x) => { const v = openingIv(w, x.at, x.w); return [v[0] - 150, v[1] + 150] as Iv; }));
        const t = Math.max(...ws.map((x) => x.w.t)), mid = (lo + hi) / 2;
        const inPlus = hzE ? inside(RP, mid, c + 150) : inside(RP, c + 150, mid), sg = inPlus ? 1 : -1, face = c + sg * (t / 2);
        for (const iv of minus(ws.map((x) => [Math.max(lo, x.iv[0]), Math.min(hi, x.iv[1])] as Iv).filter(([u, v]) => v - u > 1), cuts)) {
          if (iv[1] - iv[0] < 600) continue;
          const want = hzE ? kc[0] : kc[1], m = Math.min(iv[1] - 300, Math.max(iv[0] + 300, want));
          const q: P2 = hzE ? [m, face] : [face, m], dd = Math.hypot(q[0] - kc[0], q[1] - kc[1]);
          if (!bp || dd < bp.d) bp = { p: q, d: dd, t };
        }
      }
      if (bp) {
        out.panel = pinAt(bp.p);
        mr.push({ name: entry.name || '현관', poly: RP.map(E), inset: Math.round(bp.t / 2) });
        const msg = '분전반은 현관 벽에 두었습니다 — 실제 자리는 확인 필요';
        if (!notes.includes(msg)) notes.push(msg);
      }
    }
    design.mepRooms = mr.length ? mr : undefined;
    return out;
  };

  // ── 집 전체 설비 자리(방마다) — 침실 · 거실: 에어컨(바깥벽의 가장 긴 빈 구간 가운데 — 냉매 · 배수관이 바깥으로 나간다) · 랜 단자(안쪽 벽, 거실은 TV 자리 = 가장 긴 안쪽 벽 가운데)
  //   · 온도조절기(문에 가장 가까운 벽 끝에서 200). 욕실: 천장 환기구 → 가장 가까운 설비 공간(X 상자). 자리는 모두 도면 관례로 잡은 가정이다(사용자 2026-11-19)
  const houseMep = (): NonNullable<Design['houseMep']> => {
    type Sg = { hzE: boolean; face: number; n: P2; iv: Iv; ext: boolean };
    /** 창 후보 — 그 방 변에 난 창(score 3) · 발코니로 난 문/트임(2). face = 방 쪽 벽 면, n = 방 안쪽, v = 변 위 구간 */
    type Wn = { hzE: boolean; face: number; n: P2; v: Iv; score: number };
    const rooms: NonNullable<Design['houseMep']>['rooms'] = [], baths: NonNullable<Design['houseMep']>['baths'] = [];
    const acH: P2[] = [];   // 에어컨 자리(집 좌표) — 실외기를 가까운 곳에 놓는다
    const ctr = (poly: P2[]): P2 => { const px = poly.map((q) => q[0]), pz = poly.map((q) => q[1]); return [(Math.min(...px) + Math.max(...px)) / 2, (Math.min(...pz) + Math.max(...pz)) / 2]; };
    for (const rm of h.rooms) {
      if (rm.blocked) continue;
      if (rm.kind === 'bath') {
        const c = ctr(rm.poly);
        const sh = (h.shafts ?? []).map(ctr).sort((a, b) => Math.hypot(a[0] - c[0], a[1] - c[1]) - Math.hypot(b[0] - c[0], b[1] - c[1]))[0];
        baths.push({ name: rm.name || '욕실', c: E(c), ...(sh && Math.hypot(sh[0] - c[0], sh[1] - c[1]) < 6000 ? { shaft: E(sh) } : {}) });
        continue;
      }
      if (rm.kind !== 'bed' && rm.kind !== 'living') continue;
      // 거실은 본체 구역에만 놓는다 — 복도 · 통로를 합친 다각형으로 잡으면 에어컨이 복도 끝 벽에, 환기구가 주방 안(테두리 네모 가운데)에 찍혔다
      // 문 — 손잡이 쪽 끝(latch: 경첩 반대 끝, 트임은 가운데) · 들어오는 문인가(main: 건너편이 욕실 · 드레스룸 · 발코니 · 다용도실이 아닌 문)
      const RP = (rm.kind === 'living' ? h.zones?.find((z) => z.room === rm.id && z.name === '거실')?.poly : undefined) ?? rm.poly, sgs: Sg[] = [], sgsM: Sg[] = [], doors: { latch: P2; main: boolean }[] = [], wins: Wn[] = [];
      for (let i = 0; i < RP.length; i++) {
        const a = RP[i], b = RP[(i + 1) % RP.length], hzE = Math.abs(a[1] - b[1]) < 1;
        if (!hzE && Math.abs(a[0] - b[0]) >= 1) continue;
        const c = hzE ? a[1] : a[0], lo = Math.min(hzE ? a[0] : a[1], hzE ? b[0] : b[1]), hi = Math.max(hzE ? a[0] : a[1], hzE ? b[0] : b[1]);
        const ws = wallsOnLine(h, hzE ? 'z' : 'x', c, lo, hi);
        if (!ws.length) continue;
        const ops = ws.flatMap(({ w }) => h.openings.filter((x) => x.wall === w.id).map((x) => ({ x, v: openingIv(w, x.at, x.w) }))).filter(({ v }) => v[1] > lo && v[0] < hi);
        const t = Math.max(...ws.map((x) => x.w.t)), mid = (lo + hi) / 2;
        const sg = (hzE ? inside(RP, mid, c + 150) : inside(RP, c + 150, mid)) ? 1 : -1;
        const ox = hzE ? mid : c - sg * (t / 2 + 250), oz = hzE ? c - sg * (t / 2 + 250) : mid;
        const ext = !h.rooms.some((r) => inside(r.poly, ox, oz));
        for (const { x, v } of ops) {
          const cv: Iv = [Math.max(lo, v[0]), Math.min(hi, v[1])], vm = (cv[0] + cv[1]) / 2;
          const beyond = h.rooms.find((r) => r !== rm && (hzE ? inside(r.poly, vm, c - sg * (t / 2 + 250)) : inside(r.poly, c - sg * (t / 2 + 250), vm)));
          if (x.kind !== 'window') {
            const w = h.walls.find((q) => q.id === x.wall)!, k = horiz(w) ? 0 : 1, s0 = Math.sign(w.b[k] - w.a[k]) || 1, p0 = w.a[k] + s0 * x.at, p1 = p0 + s0 * x.w;
            const lm = x.kind === 'door' && x.hinge !== undefined ? (x.hinge === 1 ? p0 : p1) : (p0 + p1) / 2;
            doors.push({ latch: hzE ? [lm, c] : [c, lm], main: !beyond || !['bath', 'dress', 'balcony', 'utility'].includes(beyond.kind) });
          }
          const score = x.kind === 'window' ? 3 : beyond?.kind === 'balcony' ? 2 : 0;
          if (score && cv[1] - cv[0] >= 600) wins.push({ hzE, face: c + sg * (t / 2), n: hzE ? [0, sg] : [sg, 0], v: cv, score });
        }
        const wsIv = ws.map((x) => [Math.max(lo, x.iv[0]), Math.min(hi, x.iv[1])] as Iv).filter(([u, v]) => v - u > 1), gaps = ops.map(({ v }) => [v[0] - 150, v[1] + 150] as Iv);
        for (const iv of minus(wsIv, gaps)) {
          if (iv[1] - iv[0] >= 400) sgs.push({ hzE, face: c + sg * (t / 2), n: hzE ? [0, sg] : [sg, 0], iv, ext });
        }
        // 패널 자리용은 한 줄로 이어진 벽 토막을 먼저 합친다 — 도면이 문 옆에서 벽을 둘로 끊어 두면(문 손잡이 쪽 290mm 토막) 그 토막이 400 미만으로 빠져
        //   패널이 다음 토막 끝(문에서 1.5m)에 섰다. 에어컨 · 랜 자리(위 sgs)는 예전 그대로 둔다
        const merged: Iv[] = [];
        for (const v of wsIv.slice().sort((p, q2) => p[0] - q2[0])) { const last = merged[merged.length - 1]; if (last && v[0] <= last[1] + 1) last[1] = Math.max(last[1], v[1]); else merged.push([v[0], v[1]]); }
        for (const iv of minus(merged, gaps)) {
          if (iv[1] - iv[0] >= 400) sgsM.push({ hzE, face: c + sg * (t / 2), n: hzE ? [0, sg] : [sg, 0], iv, ext });
        }
      }
      if (!sgs.length) continue;
      const len = (q: Sg) => q.iv[1] - q.iv[0], ptOf = (q: Sg, m: number): P2 => (q.hzE ? [m, q.face] : [q.face, m]);
      const spot = (q: Sg, m: number) => ({ p: E(ptOf(q, m)), n: q.n });
      const byLen = sgs.slice().sort((a, b) => len(b) - len(a));
      const acS = byLen.find((q) => q.ext && len(q) >= 900) ?? byLen[0];
      const lanS = byLen.find((q) => q !== acS && !q.ext && len(q) >= 600) ?? byLen.find((q) => q !== acS) ?? acS;
      let th: { q: Sg; m: number } | null = null, td = Infinity;
      // 거실 멀티 패널 — 가장 넓은 거실 공간에만, 현관에 가장 가까운 벽에(사용자 2026-11-20 「거실 멀티 패널은 가장큰 거실공간 면적에서 현관과 가까운 벽에 배치」).
      //   현관이 없는 도면이면 방들처럼 문 가까운 벽 끝. 다른 거실 공간에는 두지 않는다
      const entry = rm.kind === 'living' ? h.rooms.filter((r) => r.kind === 'entry' && !r.blocked).sort((a, b) => area(b.poly) - area(a.poly))[0] : undefined;
      const toEntry = (p: P2) => { const P = entry!.poly; let best = Infinity; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2)); best = Math.min(best, Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t)); } return best; };
      const mainLiving = rm.kind !== 'living' || h.rooms.filter((r) => r.kind === 'living' && !r.blocked).every((r) => r === rm || area(r.poly) <= area(rm.poly));
      // 「가장 큰 거실 공간」 = 거실 다각형 안의 가장 넓은 네모(본체). 복도 · 통로 띠가 붙은 거실이면 띠 쪽 벽이 현관에 가까워 패널이 복도에 섰다
      let cand = sgsM;
      if (rm.kind === 'living' && entry) {
        const B = largestRect(RP);
        if (B) {
          const onB = sgsM.flatMap((q): Sg[] => {
            const c = q.face, near = q.hzE ? Math.min(Math.abs(c - B.z0), Math.abs(c - B.z1)) : Math.min(Math.abs(c - B.x0), Math.abs(c - B.x1));
            if (near > 300) return [];
            const iv: Iv = q.hzE ? [Math.max(q.iv[0], B.x0), Math.min(q.iv[1], B.x1)] : [Math.max(q.iv[0], B.z0), Math.min(q.iv[1], B.z1)];
            return iv[1] - iv[0] >= 400 ? [{ ...q, iv }] : [];
          });
          if (onB.length) cand = onB;
        }
      }
      if (mainLiving) for (const q of cand) for (const end of [0, 1] as const) {
        const m = q.iv[end] + (end ? -200 : 200), pt = ptOf(q, m);
        if (entry) { const dd = toEntry(pt); if (dd < td) { td = dd; th = { q, m }; } continue; }
        // 들어오는 문의 손잡이 쪽 옆 — 문 가운데 기준이면 경첩 쪽 벽(문을 열면 문짝이 가리는 곳)에 섰다
        //   (사용자 2026-11-23 「방마다 스위치와 패널 등은 문열리는 방향 문이 가리는 벽이 아닌 열고 들어가는 문 옆에 있어야해」). 욕실 · 드레스룸 문은 들어오는 문이 있으면 보지 않는다
        //   문틀(문선 70) 바깥에서 50 만 띄운다 — 벽 구간 끝(문에서 150) + 200 이면 문에서 한참 떨어져 보였다(사용자 2026-11-23 「너무 멀리 배치하지말고 문하고 50mm만 떨어져서」)
        for (const dq of doors.some((q) => q.main) ? doors.filter((q) => q.main) : doors) {
          const dd = Math.hypot(pt[0] - dq.latch[0], pt[1] - dq.latch[1]); if (dd >= td) continue;
          td = dd;
          const lm = q.hzE ? dq.latch[0] : dq.latch[1], onLine = Math.abs((q.hzE ? dq.latch[1] : dq.latch[0]) - q.face) < 400;
          th = { q, m: onLine && Math.abs(lm - q.iv[end]) <= 200 ? lm + (end ? -1 : 1) * (DOOR_CASING + 50 + (rm.kind === 'living' ? 130 : 60)) : m };   // 판 절반 — 방 패널 120 · 거실 월패드 260(houseDevices)
        }
      }
      // 천장형 시스템 에어컨 자리 — 붙박이장 플래너 룰: 창문 앞 천장 · 긴 쪽을 창과 나란히 · 바람 나오는 쪽이 방 안 · 창 벽에서 가운데까지 750
      //   (커튼박스 200 + 몸체 절반 250 + 300). 창이 여럿이면 넓은 창. 창을 못 읽은 방은 발코니로 난 문 앞, 그것도 없으면 바깥벽(가장 긴 빈 구간) 앞.
      //   사용자 2026-11-19 「천장형 시스템 에어컨은 붙박이장플래너에서 가져오고 배치위치는 창문 앞쪽이야 룰을 따라」
      const AC_OFF = 750, AC_HALF = 705;
      const acAt = (hzE: boolean, face: number, n: P2, iv: Iv): P2 | null => {
        // 긴 쪽(1,410)이 방 안에 들게 창 가운데에서 변 안쪽으로 당긴다 — 변이 몸체보다 짧으면 변 가운데
        const edge = RP.map((a, i) => [a, RP[(i + 1) % RP.length]] as [P2, P2]).filter(([a, b]) => (hzE ? Math.abs(a[1] - b[1]) < 1 && Math.abs(a[1] - (face - n[1] * 1)) < 400 : Math.abs(a[0] - b[0]) < 1 && Math.abs(a[0] - (face - n[0] * 1)) < 400))
          .map(([a, b]) => [Math.min(hzE ? a[0] : a[1], hzE ? b[0] : b[1]), Math.max(hzE ? a[0] : a[1], hzE ? b[0] : b[1])] as Iv).find((e) => e[0] <= (iv[0] + iv[1]) / 2 && e[1] >= (iv[0] + iv[1]) / 2);
        let m = (iv[0] + iv[1]) / 2;
        if (edge) m = edge[1] - edge[0] < AC_HALF * 2 + 200 ? (edge[0] + edge[1]) / 2 : Math.max(edge[0] + AC_HALF + 100, Math.min(edge[1] - AC_HALF - 100, m));
        for (const off of [AC_OFF, 600, 450]) { const q: P2 = hzE ? [m, face + n[1] * off] : [face + n[0] * off, m]; if (inside(RP, q[0], q[1]) && inside(RP, q[0] + n[0] * 260, q[1] + n[1] * 260)) return q; }
        return null;
      };
      let acC: { p: P2; n: P2; win: boolean } | null = null;
      for (const w of wins.slice().sort((a, b) => b.score - a.score || (b.v[1] - b.v[0]) - (a.v[1] - a.v[0]))) { const q = acAt(w.hzE, w.face, w.n, w.v); if (q) { acC = { p: q, n: w.n, win: true }; break; } }
      if (!acC) { const q = acAt(acS.hzE, acS.face, acS.n, acS.iv); if (q) acC = { p: q, n: acS.n, win: false }; }
      acH.push(acC?.p ?? ctr(RP));
      rooms.push({
        name: rm.name || '방', kind: rm.kind, c: E(ctr(RP)), ...(acC ? { acC: { p: E(acC.p), n: acC.n, win: acC.win } } : {}), ac: spot(acS, (acS.iv[0] + acS.iv[1]) / 2),
        lan: spot(lanS, rm.kind === 'living' ? (lanS.iv[0] + lanS.iv[1]) / 2 : lanS.iv[0] + Math.min(600, len(lanS) / 2)),
        ...(th ? { thermo: spot(th.q, th.m) } : {}),
      });
    }
    // ── 실외기 — 놓는 곳: ① 실외기실(이름에 「실외기」) ② 발코니 · 베란다 ③ 둘 다 없으면 바깥벽에 닿은 이름 없는(공간 설정이 안 된) 공간.
    //   같은 순위가 여럿이면 에어컨들에서 가장 가까운 곳. 그 공간의 바깥벽(가장 긴 빈 구간) 안쪽에 붙여 바닥에 놓는다(벽에서 100 띄움 — 가정).
    //   사용자 2026-11-19 「실외기는 실외기실, 발코니, 베란다 등에 배치해 정 없으면 외벽과 가까운 공간에 공간설정이 안된 공간에 추가해」
    let outdoor: NonNullable<Design['houseMep']>['outdoor'];
    if (rooms.length) {
      type Og = { hzE: boolean; face: number; n: P2; iv: Iv; ext: boolean };
      const segsOf = (rm: HouseRoom): Og[] => {
        const RP = rm.poly, out: Og[] = [];
        for (let i = 0; i < RP.length; i++) {
          const a = RP[i], b = RP[(i + 1) % RP.length], hzE = Math.abs(a[1] - b[1]) < 1;
          if (!hzE && Math.abs(a[0] - b[0]) >= 1) continue;
          const c = hzE ? a[1] : a[0], lo = Math.min(hzE ? a[0] : a[1], hzE ? b[0] : b[1]), hi = Math.max(hzE ? a[0] : a[1], hzE ? b[0] : b[1]);
          const ws = wallsOnLine(h, hzE ? 'z' : 'x', c, lo, hi);
          if (!ws.length) continue;
          const ops = ws.flatMap(({ w }) => h.openings.filter((x) => x.wall === w.id).map((x) => openingIv(w, x.at, x.w))).filter((v) => v[1] > lo && v[0] < hi);
          const t = Math.max(...ws.map((x) => x.w.t)), mid = (lo + hi) / 2;
          const sg = (hzE ? inside(RP, mid, c + 150) : inside(RP, c + 150, mid)) ? 1 : -1;
          const ox = hzE ? mid : c - sg * (t / 2 + 250), oz = hzE ? c - sg * (t / 2 + 250) : mid;
          const ext = !h.rooms.some((r) => inside(r.poly, ox, oz));
          // 문 자리만 뺀다(창 아래 벽에는 놓을 수 있다 — 실외기는 창 · 루버 쪽을 본다)
          const doors = ws.flatMap(({ w }) => h.openings.filter((x) => x.wall === w.id && x.kind !== 'window').map((x) => openingIv(w, x.at, x.w))).map((v) => [v[0] - 100, v[1] + 100] as Iv);
          void ops;
          for (const iv of minus(ws.map((x) => [Math.max(lo, x.iv[0]), Math.min(hi, x.iv[1])] as Iv).filter(([u, v]) => v - u > 1), doors)) if (iv[1] - iv[0] >= 400) out.push({ hzE, face: c + sg * (t / 2), n: hzE ? [0, sg] : [sg, 0], iv, ext });
        }
        return out;
      };
      const inShaft = (c: P2) => (h.shafts ?? []).some((sb) => { const xs = sb.map((q) => q[0]), zs = sb.map((q) => q[1]); return c[0] > Math.min(...xs) && c[0] < Math.max(...xs) && c[1] > Math.min(...zs) && c[1] < Math.max(...zs); });
      const tierOf = (rm: HouseRoom) => (/실외기/.test(rm.name) ? 0 : rm.kind === 'balcony' ? 1 : !rm.name.trim() && rm.kind === 'other' && !inShaft(ctr(rm.poly)) ? 2 : 9);
      const U = OUTDOOR_UNIT, half = U.gap + U.d / 2;
      let best: { tier: number; dist: number; p: P2; n: P2; where: string } | null = null;
      for (const rm of h.rooms) {
        if (rm.blocked) continue;
        const tier = tierOf(rm);
        if (tier > 2) continue;
        const sgs = segsOf(rm).sort((a, b) => Number(b.ext) - Number(a.ext) || (b.iv[1] - b.iv[0]) - (a.iv[1] - a.iv[0]));
        // 이름 없는 공간은 바깥벽에 닿은 것만. 몸통(폭 940 · 깊이 330 + 띄움 100)이 들어가야 한다
        const sg = sgs.find((q) => (tier < 2 || q.ext) && q.iv[1] - q.iv[0] >= U.w + 100) ?? (tier < 2 ? sgs[0] : undefined);
        if (!sg) continue;
        const m = (sg.iv[0] + sg.iv[1]) / 2, p: P2 = sg.hzE ? [m, sg.face + sg.n[1] * half] : [sg.face + sg.n[0] * half, m];
        if (!inside(rm.poly, p[0], p[1])) continue;
        const dist = acH.reduce((t, q) => t + Math.hypot(q[0] - p[0], q[1] - p[1]), 0);
        if (!best || tier < best.tier || (tier === best.tier && dist < best.dist)) best = { tier, dist, p, n: sg.n, where: tier === 0 ? rm.name.replace(/\s+/g, ' ').trim() : tier === 1 ? rm.name.trim() || '발코니' : '이름 없는 공간' };
      }
      if (best) {
        outdoor = { p: E(best.p), n: best.n, where: best.where };
        const msg = best.tier === 2 ? '실외기는 바깥벽에 닿은 이름 없는 공간에 두었습니다(실외기실 · 발코니가 없습니다) — 실제 자리는 확인 필요' : `실외기는 ${best.where}에 두었습니다 — 실제 자리는 확인 필요`;
        if (!notes.includes(msg)) notes.push(msg);
      } else {
        const msg = '실외기를 놓을 곳(실외기실 · 발코니 · 바깥벽에 닿은 빈 공간)을 찾지 못했습니다 — 에어컨 배관은 바깥벽까지만 그렸습니다';
        if (!notes.includes(msg)) notes.push(msg);
      }
    }
    return { rooms, baths, ...(outdoor ? { outdoor } : {}) };
  };

  const design: Design = {
    ...base, room, house: h, houseAt: at, openWall, wing, openings,
    fix: {}, fridgeAt: undefined, tallLen: undefined, mepRooms: undefined, tallOnly: [], runLen: undefined, island: false, cornerFlip: undefined, living: undefined,
    mep: { ...(base.mep ?? {}), inlets: {} },
  };
  design.mep = { ...design.mep, inlets: structPins([]) };
  { const hm = houseMep(); design.houseMep = hm.rooms.length || hm.baths.length ? hm : undefined; }

  // ── 도면 부엌 기호 → 장 줄 · 싱크 · 쿡탑 · 냉장고 · 반도형
  // 상판 조각 잇기 — 도면 읽기는 한 줄 상판을 싱크 · 쿡탑 기호 자리에서 끊어 여러 조각으로 준다. 같은 폭으로 한 줄에 선 조각(사이 1,100 이하)은 한 상판으로.
  //   조각 하나는 짧아 방향을 거꾸로 읽었다(t1: 오른쪽 벽 상판 첫 조각 640 × 400 이 위 벽 상판으로 — 사용자 2026-11-17 t1 시험)
  const m = { ...h.marks, counter: joinCounters(h.marks.counter) };
  if (!m.counter.length && !m.sink && !m.hob && !m.fridge) {
    notes.push('도면에 부엌이 그려져 있지 않아 자동 배치로 놓았습니다');
    return { design, notes };
  }
  const rectE = (poly: P2[]): Rect => { const ps = poly.map(E); return { x0: Math.min(...ps.map((p) => p[0])), z0: Math.min(...ps.map((p) => p[1])), x1: Math.max(...ps.map((p) => p[0])), z1: Math.max(...ps.map((p) => p[1])) }; };
  // 벽에 붙은 상판 — 벽 안쪽 면에서 300mm 안. 도면은 상판을 벽에서 띄워 그린다(부동산 평면도 양식 실측 200mm — 60mm 기준이면 벽 상판이 모두 「떠 있는 상판」으로 빠졌다, 2026-11-16)
  const touchSides = (r: Rect, tol = MARK_TOL) => SIDES.filter((s) => (s === 0 ? r.z0 : s === 1 ? W - r.x1 : s === 2 ? D - r.z1 : r.x0) <= tol);
  const runIv = new Map<WallId, Iv>();
  const addRun = (s: WallId, r: Rect) => {
    const iv: Iv = s % 2 === 0 ? [Math.min(tOn(s, [r.x0, 0]), tOn(s, [r.x1, 0])), Math.max(tOn(s, [r.x0, 0]), tOn(s, [r.x1, 0]))] : [Math.min(tOn(s, [0, r.z0]), tOn(s, [0, r.z1])), Math.max(tOn(s, [0, r.z0]), tOn(s, [0, r.z1]))];
    const L = wallLength(room, s), cl: Iv = [Math.max(0, iv[0]), Math.min(L, iv[1])], p = runIv.get(s);
    runIv.set(s, p ? [Math.min(p[0], cl[0]), Math.max(p[1], cl[1])] : cl);
  };
  const penins: { r: Rect; s: WallId }[] = [];
  /** 따로 선 아일랜드 — 어느 벽에도 안 붙은 상판, 또는 트인 쪽(벽이 없는 변)에만 나란히 닿은 상판.
   *  예전엔 「아직 못 놓아 뺐습니다」 · 트인 쪽에 닿은 것은 알림도 없이 사라졌다(사용자 도면 2026-11-19 「ㄱ자이고 아일랜드 추가형」) */
  const frees: Rect[] = [];
  for (const poly of m.counter) {
    const r = rectE(poly), alongX = r.x1 - r.x0 >= r.z1 - r.z0, ts = touchSides(r);
    // 벽에 붙은 정사각에 가까운 조각(긴 변 / 짧은 변 1.25 미만 · 950 안)은 닿은 벽의 줄 — 긴 쪽만 보면 방향을 거꾸로 읽어 반도형이 됐다
    const lg = Math.max(r.x1 - r.x0, r.z1 - r.z0), sh = Math.min(r.x1 - r.x0, r.z1 - r.z0);
    const runSide = ts.find((s) => (alongX ? s % 2 === 0 : s % 2 === 1)) ?? (lg < sh * 1.25 && lg <= 950 ? ts.find((s) => s !== openWall) : undefined);
    if (runSide != null && !(runSide === openWall && ts.length === 1)) addRun(runSide, r);
    else if (ts.length && runSide == null) penins.push({ r, s: ts[0] });
    else frees.push(r);
  }
  // 상판 띠가 빠진 벽 — 상판 두 개 이상이 끝으로 같은 벽에 닿으면(ㄱ · ㄷ 의 꺾인 자리) 그 사이도 장 줄. 도면 읽기가 세로 상판 띠를 놓친 일
  //   (s0: 위 상판 · 반도형 끝이 왼쪽 벽에 닿는데 왼쪽 벽 상판 · 쿡탑이 안 읽힘 — 사용자 2026-11-17 확인된 도면 시험)
  const ends = new Map<WallId, Iv[]>();
  for (const poly of m.counter) {
    const r = rectE(poly), alongX = r.x1 - r.x0 >= r.z1 - r.z0;
    for (const s of touchSides(r)) if (s !== openWall && (alongX ? s % 2 === 1 : s % 2 === 0)) ends.set(s, [...(ends.get(s) ?? []), alongX ? [r.z0, r.z1] : [r.x0, r.x1]]);
  }
  for (const [s, ivs] of ends) {
    if (opts.fromImage || runIv.has(s) || ivs.length < 2) continue;
    const lo = Math.min(...ivs.map((x) => x[0])), hi = Math.max(...ivs.map((x) => x[1]));
    addRun(s, s % 2 === 0 ? { x0: lo, x1: hi, z0: 0, z1: 0 } : { x0: 0, x1: 0, z0: lo, z1: hi });
    notes.push(`도면에 ${['위', '오른쪽', '아래', '왼쪽'][s]} 벽 상판이 안 그려져 있어, 양 끝 상판 사이를 장 줄로 놓았습니다`);
  }
  // 반도형 — 그 벽이 장 줄이 됐으면 줄에서 나온 팔
  let tallWall: WallId | undefined;
  if (m.fridge?.length) {
    // 냉장고 자리 표시(X 상자)는 벽에서 더 띄워 그린다(t1 실측 520) — 600 안이면 벽에 붙은 것으로
    const r = rectE(m.fridge), alongX = r.x1 - r.x0 >= r.z1 - r.z0, s = touchSides(r, 600).find((q) => (alongX ? q % 2 === 0 : q % 2 === 1));
    if (s != null) {
      const L = wallLength(room, s), c = s % 2 === 0 ? tOn(s, [(r.x0 + r.x1) / 2, 0]) : tOn(s, [0, (r.z0 + r.z1) / 2]);
      if (runIv.has(s)) {
        design.fridgeAt = { wall: s, end: c < L / 2 ? 'start' : 'end' };
        // 하부 · 상부장 줄에 이어 선 키큰장 상자(냉장고 + 냉장고장 + 키큰장) — 상자 길이만큼 키큰장을 채운다. 냉장고만 한 상자(1,500 미만)는 스타일 기본대로
        const tl = Math.round(s % 2 === 0 ? r.x1 - r.x0 : r.z1 - r.z0);
        if (tl >= 1500) { design.tallLen = tl; notes.push(`키큰장 — 도면 길이 ${tl}mm 안에 냉장고장 · 키큰장`); }
      }
      // 키큰장 줄 — 냉장고는 도면 상자가 선 쪽 끝에(예전엔 늘 시작 끝 → n12 오른쪽 아래 키큰장이 위 구석을 차지해 위 상판 쿡탑 자리가 없어짐)
      else { tallWall = s; addRun(s, r); design.tallOnly = [s]; design.fridgeAt = { wall: s, end: c < L / 2 ? 'start' : 'end' }; }
    } else notes.push('냉장고 자리가 벽에 붙어 있지 않아 자동으로 놓았습니다');
  }
  const walls = [...runIv.keys()].filter((s) => s !== openWall).sort((a, b) => a - b);
  if (!walls.length) { notes.push('도면의 상판을 벽에 맞추지 못해 자동 배치로 놓았습니다'); return { design, notes }; }
  design.layout = 'walls'; design.walls = walls;
  // 줄 길이 — 구석이 이어진 쪽에서 잰다(makeRuns 의 runLen 규칙)
  const set = new Set(walls), runLen: NonNullable<Design['runLen']> = {};
  // 키큰장 줄 먼저 — 도면 상자 구간만. 옆 줄과 구석이 이어져도 구석부터 채우지 않는다(n12: 오른쪽 아래 키큰장이 위 구석까지 차 위 상판이 짧아짐).
  //   옆 줄이 그 구석에서 이어졌는지(tallAway)가 이 길이에 달려 있어 다른 줄보다 먼저 정한다
  if (tallWall != null && set.has(tallWall)) {
    const [t0, t1] = runIv.get(tallWall)!, L = wallLength(room, tallWall);
    const cfg = t0 < TOL ? { len: t1, from: 'start' as const } : { len: L - t0, from: 'end' as const };
    if (cfg.len < L - TOL) runLen[tallWall] = { len: Math.round(cfg.len), from: cfg.from };
  }
  // 다른 줄은 벽 길이를 다 쓴다(사용자 2026-11-18 「벽 길이에 맞춰서 장 배치해」 — 도면 상판은 실제 장보다 얕고 짧게 그려진다).
  //   단 잇지 않은 끝에서 도면 상판이 장 하나(600) 넘게 못 미쳐 끝나면 도면대로 거기서 끝낸다(사용자 2026-12-04 「도면에는 끝까지 부엌장을 배치하는게 아니잖아」 —
  //   위 벽 상판이 창 너머부터 그려졌는데 벽 끝까지 깔아 창 앞을 막았다). 벽 끝 돌출(설비 공간 등)은 빼고 잰다
  const tl = design.tallOnly ?? [];
  // 줄에 바로 이어 그려진 것(300 안)도 줄 — 꺾인 구석 상판을 옆 벽 조각이 맡은 것(p4 · p7), 줄 끝 냉장고 · X 상자(t1 · t4).
  //   벽 면에서 1,000 안에 선 상판 · 냉장고 · 주방 안 X 상자만. 떨어져 선 것(nine1 왼쪽 키큰장 — 위 상판과 842 떨어짐)은 잇지 않는다
  const nearR = [...m.counter.map(rectE), ...(m.fridge?.length ? [rectE(m.fridge)] : []),
    ...(h.shafts ?? []).map(rectE).filter((r) => { const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2; return cx > 0 && cx < W && cz > 0 && cz < D; })];
  const drawnIv = (s: WallId): Iv => {
    let [a, b] = runIv.get(s)!;
    const ivs = nearR.filter((r) => (s === 0 ? r.z0 : s === 1 ? W - r.x1 : s === 2 ? D - r.z1 : r.x0) <= 1000)
      .map((r): Iv => { const p = s % 2 === 0 ? [tOn(s, [r.x0, 0]), tOn(s, [r.x1, 0])] : [tOn(s, [0, r.z0]), tOn(s, [0, r.z1])]; return [Math.min(...p), Math.max(...p)]; });
    for (let grew = true; grew;) { grew = false; for (const [p, q] of ivs) if (q >= a - 300 && p <= b + 300 && (p < a || q > b)) { a = Math.min(a, p); b = Math.max(b, q); grew = true; } }
    return [a, b];
  };
  for (const s of walls) {
    if (s === tallWall) continue;
    const [t0, t1] = drawnIv(s);
    const cS = set.has(prevWall(s)) && !tallAway(prevWall(s), s, tl, runLen), cE = set.has(nextWall(s)) && !tallAway(s, nextWall(s), tl, runLen);
    // 장 놓을 구간(cabSpan — 끝 돌출 · 트임 뺀 도면 벽 구간)에서 잰다. 자동 배치(makeRuns)가 줄 길이를 이 구간 끝에서 잰다
    const [lo, hi] = cabSpan(design, s);
    const gS = cS ? 0 : t0 - lo, gE = cE ? 0 : hi - t1;
    if (Math.max(gS, gE) < RUN_GAP) continue;
    const cutEnd = gE >= gS;   // 둘 다 못 미치면 더 많이 빈 쪽을 자른다(줄 길이는 한쪽 끝에서만 잰다)
    const cfg = cutEnd ? { len: t1 - lo, ...(cS ? {} : { from: 'start' as const }) } : { len: hi - t0, ...(cE ? {} : { from: 'end' as const }) };
    if (cfg.len >= 600 && cfg.len < hi - lo - TOL) {
      runLen[s] = { ...cfg, len: Math.round(cfg.len) };
      notes.push(`${['위', '오른쪽', '아래', '왼쪽'][s]} 벽 장 줄은 도면대로 ${cutEnd ? '끝' : '시작'} 쪽 ${Math.round(cutEnd ? gE : gS)}mm 를 비움`);
    }
  }
  if (Object.keys(runLen).length) design.runLen = runLen;
  /** 아일랜드로 놓은 도면 상판 — 그 위에 그려진 싱크 · 쿡탑은 아일랜드에 둔다(아래 fixOf) */
  let islOf: { r: Rect; cx: number; cz: number; len: number; alongX: boolean; rot: number } | null = null;
  // 반도형 — 벽 줄에서 나온 팔. 붙는 줄의 장 깊이만큼은 그 줄이 맡고, 나머지가 아일랜드(최소 1200)
  if (penins.length) {
    const { r, s } = penins[0];
    const alongX = r.x1 - r.x0 >= r.z1 - r.z0, raw = (alongX ? r.x1 - r.x0 : r.z1 - r.z0) - (set.has(s) ? BASE_D : 0), len = Math.max(600, Math.round(raw));   // 도면 길이대로(예전 하한 1,200 — 사용자 2026-11-18 「도면의 벽 길이에 맞춰서」)
    // 시작 = 붙는 줄 앞면(벽 + 장 깊이) — 도면은 상판을 벽에서 띄워 그려 상판 끝(r.x0 …)에서 재면 줄 앞면과 떨어져 붙지 않았다
    const start = set.has(s) ? (s === 3 ? BASE_D : s === 1 ? W - BASE_D : s === 0 ? BASE_D : D - BASE_D) : s === 3 ? r.x0 : s === 1 ? r.x1 : s === 0 ? r.z0 : r.z1;
    const sign = s === 3 || s === 0 ? 1 : -1, mid = start + sign * len / 2;
    const cx = alongX ? mid : (r.x0 + r.x1) / 2, cz = alongX ? (r.z0 + r.z1) / 2 : mid;
    // 앞면 — 다른 줄이 있는 쪽(ㄷ 안쪽)
    const rot = alongX ? (set.has(0) && cz > D / 2 ? 0 : set.has(2) ? 180 : 0) : (set.has(1) && cx < W / 2 ? 90 : 270);
    design.island = true;
    design.islandCfg = { ...base.islandCfg, len, over: 0, pos: { x: Math.round(cx), z: Math.round(cz), rot } };
    islOf = { r, cx, cz, len, alongX, rot };
    // 반도형이 붙는 벽 줄 — 도면 상판이 반도형에서 끝나면(그 너머로 상판이 300 넘게 안 이어짐) 벽 줄도 반도형 뒤 끝에서 끝낸다.
    //   벽 끝까지 깔면 반도형이 「줄 가운데」에 붙은 것이 되어 코너장(1,000)이 벽 줄에 서고, 도면의 쿡탑 자리를 덮어 쿡탑이 밀렸다
    //   (나인원한남 오른쪽 벽 — 사용자 2026-12-03 「주방 배치된게 도면하고 다르다」). 줄 끝에 붙으면 엔진이 코너장을 반도형 쪽에 둔다(autoplan cornerIn)
    if (set.has(s) && s !== tallWall) {
      const iv = runIv.get(s)!, L = wallLength(room, s);
      const ps = s % 2 === 0 ? [tOn(s, [r.x0, 0]), tOn(s, [r.x1, 0])] : [tOn(s, [0, r.z0]), tOn(s, [0, r.z1])], p0 = Math.min(...ps), p1 = Math.max(...ps);
      if (iv[1] <= p1 + 300 && L - p1 >= 300 && iv[0] < p0) { design.runLen = { ...design.runLen, [s]: { len: Math.round(p1), ...(set.has(prevWall(s)) ? {} : { from: 'start' as const }) } }; notes.push(`${['위', '오른쪽', '아래', '왼쪽'][s]} 벽 장 줄은 도면대로 반도형에서 끝냄`); }
      else if (iv[0] >= p0 - 300 && p0 >= 300 && iv[1] > p1) { design.runLen = { ...design.runLen, [s]: { len: Math.round(L - p0), ...(set.has(nextWall(s)) ? {} : { from: 'end' as const }) } }; notes.push(`${['위', '오른쪽', '아래', '왼쪽'][s]} 벽 장 줄은 도면대로 반도형에서 끝냄`); }
    }
    if (len - raw > 50) notes.push(`반도형 길이를 도면 ${Math.round(raw)}mm 대신 최소 ${len}mm 로`);
    else notes.push(`반도형 — 도면 길이 ${len}mm`);
  } else if (frees.length) {
    // 따로 선 아일랜드 — 도면 자리 · 길이 그대로(가장 큰 것 하나). 방 밖으로 나간 만큼은 자동 배치가 방 안으로 밀어 넣는다(autoPlan inRoom)
    const r = frees.slice().sort((a, b) => (b.x1 - b.x0) * (b.z1 - b.z0) - (a.x1 - a.x0) * (a.z1 - a.z0))[0];
    const alongX = r.x1 - r.x0 >= r.z1 - r.z0, len = Math.max(600, Math.round(alongX ? r.x1 - r.x0 : r.z1 - r.z0));
    const cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    // 앞면(수납 쪽) — 장 줄을 마주 보게
    const rot = alongX ? (set.has(0) && cz > D / 2 ? 0 : set.has(2) ? 180 : 0) : (set.has(1) && cx < W / 2 ? 90 : 270);
    design.island = true;
    design.islandCfg = { ...base.islandCfg, len, over: 0, pos: { x: Math.round(cx), z: Math.round(cz), rot } };
    islOf = { r, cx, cz, len, alongX, rot };
    notes.push(`아일랜드 — 도면 자리 · 길이 ${len}mm`);
    if (frees.length > 1) notes.push('도면에 따로 선 상판이 여러 개라 가장 큰 것만 아일랜드로 놓았습니다');
  }
  // 싱크 · 쿡탑 — 아일랜드(반도형) 상판 위에 그려졌으면 아일랜드에, 아니면 가장 가까운 장 줄 벽(키큰장 줄 빼고).
  //   예전엔 늘 벽 줄로 보내 반도형 위 싱크가 위 벽으로 갔다(나인원한남 — 사용자 2026-12-03 「주방 배치된게 도면하고 다르다」)
  const fixOf = (p?: P2): { wall: WallId; c: number; island?: boolean } | undefined => {
    if (!p) return undefined;
    const q = E(p);
    if (islOf) {
      const { r, cx, cz, len, alongX, rot } = islOf, pad = 150;
      if (q[0] >= r.x0 - pad && q[0] <= r.x1 + pad && q[1] >= r.z0 - pad && q[1] <= r.z1 + pad) {
        // 아일랜드 줄 자리 — 가운데에서 떨어진 만큼(줄 방향은 돌림에 따라: 0 · 270 = +, 90 · 180 = −)
        const off = alongX ? q[0] - cx : q[1] - cz, sg = rot === 0 || rot === 270 ? 1 : -1;
        return { wall: 0 as WallId, c: Math.round(Math.max(300, Math.min(len - 300, len / 2 + sg * off))), island: true };
      }
    }
    const cands = walls.filter((s) => s !== tallWall);
    const s = cands.sort((a, b) => distTo(a, q) - distTo(b, q))[0];
    return s == null ? undefined : { wall: s, c: Math.round(tOn(s, q)) };
  };
  const sink = fixOf(m.sink), hob = fixOf(m.hob);
  design.fix = { ...(sink ? { sink } : {}), ...(hob ? { hob } : {}) };
  // 코너장 — 도면 싱크 · 쿡탑이 코너 가까이(코너장 1000 + 기기 반 폭 안)면 그 코너는 옆 벽 줄이 맡게(엔진 기본은 정면 줄이 코너)
  const front = viewWalls(openWall).front, CORNER_ZONE = 1450;
  for (const f of [sink, hob]) {
    if (!f || f.island) continue;
    const L = wallLength(room, f.wall), pv = prevWall(f.wall), nx = nextWall(f.wall);
    const flip = (A: WallId, B: WallId, want: 'A' | 'B') => {
      const onA0 = A === front ? true : B === front ? false : wallLength(room, A) >= wallLength(room, B);
      if ((want === 'A') !== onA0) design.cornerFlip = { ...design.cornerFlip, [`${A}-${B}`]: true };
    };
    if (set.has(pv) && f.c < CORNER_ZONE) flip(pv, f.wall, 'A');
    if (set.has(nx) && L - f.c < CORNER_ZONE) flip(f.wall, nx, 'B');
  }
  // 설비 칸을 넣은 구석 — 짧은 쪽 줄이 코너장을 맡는다(사용자 2026-12-04 「거기는 짧은쪽이 코너장을 포함하게해」). 위 싱크 · 쿡탑 규칙보다 앞선다
  for (const [A, B] of ab.corners) {
    if (!set.has(A) || !set.has(B)) continue;
    const lenOf = (s: WallId) => { const [lo, hi] = cabSpan(design, s); return design.runLen?.[s]?.len ?? hi - lo; };
    const onA0 = A === front ? true : B === front ? false : wallLength(room, A) >= wallLength(room, B), wantA = lenOf(A) <= lenOf(B), key = `${A}-${B}`;
    const cf = { ...(design.cornerFlip ?? {}) };
    if (wantA !== onA0) cf[key] = true; else delete cf[key];
    design.cornerFlip = Object.keys(cf).length ? cf : undefined;
    // 코너장을 맡은 줄의 도면 싱크 · 쿡탑이 코너장 자리(1,000)에 걸리면 코너장 바로 옆으로 — 안 옮기면 자리가 안 들어가 자동 배치가 도면 줄 길이를 통째로 푼다(autoPlan)
    const own = wantA ? A : B, LA = wallLength(room, own), CLEAR = 1000 + 350;
    for (const k of ['sink', 'hob'] as const) {
      const f: NonNullable<Design['fix']>['hob'] = design.fix?.[k];
      if (!f || f.island || f.wall !== own) continue;
      const c: number = wantA ? Math.min(f.c, LA - CLEAR) : Math.max(f.c, CLEAR);
      if (c !== f.c) { design.fix = { ...design.fix, [k]: { ...f, c } }; notes.push(`${k === 'sink' ? '싱크' : '쿡탑'}를 코너장 옆으로 옮겼습니다(${Math.abs(c - f.c)}mm)`); }
    }
  }
  // 설비 인입점 — 싱크 자리 = 배수, 급수는 싱크 벽을 따라 300 옆(예전엔 둘 다 싱크 기호 한 점에 겹쳤다). 가스는 쿡탑 기호 한가운데에 고정하지 않는다
  //   — 쿡탑 전용 콘센트와 겹쳐 「가스관 30cm 안」 경고가 났다. 발코니 · 다용도실이 있으면 그 벽(structPins), 없으면 자동(쿡탑 옆)
  const sp = structPins(walls), pins: NonNullable<MepCfg['inlets']> = { ...sp };
  if (m.sink) {
    const q = E(m.sink), sw = sink?.wall;
    pins.drain = { x: Math.round(q[0]), z: Math.round(q[1]) };
    // 벽을 따라 방 가운데 쪽으로 300 — 싱크 벽을 모르면 x 쪽
    const alongX = sw == null || sw % 2 === 0, L = alongX ? W : D, cur = alongX ? q[0] : q[1], to = cur + (cur < L / 2 ? 300 : -300);
    pins.water = alongX ? { x: Math.round(to), z: Math.round(q[1]) } : { x: Math.round(q[0]), z: Math.round(to) };
  }
  design.mep = { ...design.mep, inlets: pins };
  return { design, notes };
}

/** 한 줄에 선 상판 조각 잇기 — 가로 · 세로 폭이 같고(±80) 사이가 1,100 이하인 조각끼리 */
function joinCounters(polys: P2[][]): P2[][] {
  let rs = polys.map((poly) => ({ x0: Math.min(...poly.map((p) => p[0])), z0: Math.min(...poly.map((p) => p[1])), x1: Math.max(...poly.map((p) => p[0])), z1: Math.max(...poly.map((p) => p[1])) }));
  const GAP = 1100, SAME = 80;
  for (let changed = true; changed;) {
    changed = false;
    outer: for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
      const a = rs[i], b = rs[j];
      const col = Math.abs(a.x0 - b.x0) <= SAME && Math.abs(a.x1 - b.x1) <= SAME && Math.max(a.z0, b.z0) - Math.min(a.z1, b.z1) <= GAP;
      const row = Math.abs(a.z0 - b.z0) <= SAME && Math.abs(a.z1 - b.z1) <= SAME && Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1) <= GAP;
      if (!col && !row) continue;
      rs[i] = { x0: Math.min(a.x0, b.x0), z0: Math.min(a.z0, b.z0), x1: Math.max(a.x1, b.x1), z1: Math.max(a.z1, b.z1) };
      rs.splice(j, 1); changed = true; break outer;
    }
  }
  return rs.map((r) => [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]] as P2[]);
}

/* ───────── 보조주방 ───────── */
/** 주방 말고 주방 종류인 공간(보조주방 · 세컨드 키친 등) — 가장 큰 주방(kitchenOf 가 고르는 주방)을 뺀 나머지. 집 모드 설계의 집(d.house)에서 부른다 */
export function subKitchenRooms(h: HouseInfo): HouseRoom[] {
  const ks = h.rooms.filter((r) => r.kind === 'kitchen' && !r.blocked).sort((a, b) => area(b.poly) - area(a.poly));
  // 주방 종류가 아닌 방(다용도실 · 이름 없는 칸)이라도 그림에 상판 + 싱크 · 쿡탑이 그려져 있으면 보조주방(도면 불러오기가 subMarks 에 넣은 것 — subKitchenMarks).
  //   사용자 2026-12-02 「다용도실에 부엌장이 있으면 거기도 주방으로 인식해서 장을 배치해」(u17 다용도실 ㄱ자 장 · 개수대 · 가스레인지)
  const drawn = h.rooms.filter((r) => r.kind !== 'kitchen' && !r.blocked && isSubKitchenMarks(h.subMarks?.[r.id]));
  return [...ks.slice(1), ...drawn].filter((r) => area(r.poly) >= 1.5e6);   // 1.5㎡ 미만은 장 한 줄도 안 들어간다
}
/** 주방 아닌 방이 보조주방 후보인가 — 다용도실 · 세탁실 · 보조주방 · 이름 없는 칸(1.5㎡ 이상). 그림을 읽어 볼 방 */
export function subKitchenCandidates(h: HouseInfo): HouseRoom[] {
  const main = kitchenRoomOf(h)?.room.id;
  return h.rooms.filter((r) => r.id !== main && !r.blocked && area(r.poly) >= 1.5e6 &&
    (r.kind === 'kitchen' || r.kind === 'utility' || (r.kind === 'other' && (!r.name || /다용도|세탁|보조|키친|주방/.test(r.name)))));
}
/** 주방 아닌 방을 보조주방으로 볼 만큼 그려져 있나 — 상판 한 줄 이상 + 싱크나 쿡탑(상판만 있는 칸은 선반 · 수납장일 때가 많다) */
export function isSubKitchenMarks(m?: KitchenMarks): boolean {
  return !!m && m.counter.length > 0 && !!(m.sink || m.hob);
}
/** 보조주방 하나 → 그 공간만의 엔진 설계. 그 방만 주방으로 두고 그 방 안에 그려진 기호(subMarks)로 kitchenOf 를 다시 돈다 —
 *  그림에 상판 · 싱크 · 쿡탑이 그려져 있으면 그 모양대로, 없으면 자동 배치. 아일랜드 · 식탁은 두지 않는다 */
export function subKitchenOf(h: HouseInfo, roomId: string, base: Design): KitchenLink | { error: string } {
  const room = h.rooms.find((r) => r.id === roomId);
  if (!room) return { error: '보조주방 공간이 없습니다' };
  const h2: HouseInfo = {
    ...h,
    rooms: h.rooms.map((r) => (r.id === roomId ? { ...r, kind: 'kitchen' as const } : r.kind === 'kitchen' ? { ...r, kind: 'other' as const } : r)),   // 다용도실도 이 계산 안에서는 주방
    marks: h.subMarks?.[roomId] ?? { counter: [] },
  };
  delete (h2 as { subMarks?: unknown }).subMarks; delete (h2 as { render?: unknown }).render;
  const r = kitchenOf(h2, { ...base, dining: undefined, lamps: undefined, islandCfg: { ...base.islandCfg } }, { fromImage: true });
  if ('error' in r) return r;
  r.design.island = false; r.design.dining = undefined;
  return r;
}
