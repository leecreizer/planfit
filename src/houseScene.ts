// 집 모드 3D — 도면 읽기 프로젝트(floorplan)의 집 3D(buildHouse3D)를 부엌 엔진 둘레에 세운다.
// 부엌 벽 · 바닥 · 천장도 도면 그대로 집 3D 가 그린다 — 엔진(room3d)은 집 모드에서 자기 상자를 세우지 않고 장만 놓는다(사용자 2026-11-18).
// 사용자 2026-11-17 「도면생성 기능의 공간을 가져와서 부엌을 자동으로 배치」
//
// 공간 라이트맵(render/spaceao)이 방마다 굽게 집 3D 의 면을 방별로 나누고 이름을 붙인다(2026-11-19 — 예전엔 이름이 없어 집 모드에서는 안 구워졌다):
//   house-wall(방 하나의 벽 면 · userData.houseRoom) · house-floor(방 바닥) · ceiling(방 천장) = 라이트맵을 받는 면. 방별로 나눠야 벽 밑으로 옆방 빛이 번지지 않는다
//   house-out(집 바깥 · 방 아닌 곳을 보는 벽 면) · house-cap(벽 윗면) · house-base(방 없는 자리 바닥 · 천장) · house-solid(사선 벽 · 막힌 덩어리) = 받지 않는 면(가리기만)
//   userData.lmCell = 텍셀 배율 — 주방이 든 방 1, 나머지 방 2(굽는 시간을 줄인다. 주방 밖은 그늘 경계가 조금 무르다)
import * as THREE from 'three';
import { buildHouse3D } from '@floorplan/house3d';
import { restyleDoors, restyleWindows } from './houseDoorModels';
import { cellOutline, inside, largestRect } from './houseKitchen';
import { roomCeiling } from './houseCeil';
import { openAirIds, terraceIds, type HouseInfo, type HouseWall, type P2 } from './house';

/** 문 자리 바닥 — 문을 밀어서 여는 쪽 방(문짝이 넘어가는 방의 반대편)이 문 자리(문 폭 × 벽 두께)를 다 갖는다. 방 다각형은 벽 중심선이라 문 자리 바닥이 벽 한가운데에서
 *  두 방(마루 · 타일)으로 갈렸다(사용자 2026-11-20 「공간이 구분될때 벽가운데로 잘리는데 도어 열림방향을 보고 벽을 포함해서 만들어」).
 *  처음엔 문짝이 넘어가는 쪽 방에 주어, 안으로 열리는 욕실 문을 거실에서 보면 닫힌 문짝 앞 문턱에 욕실 타일이 드러났다
 *  (사용자 2026-11-23 「문을 밀고 여는 곳 기준의 바닥이 되어야해」 — 욕실 · 발코니도 같은 규칙).
 *  집 3D 를 세울 때만 쓴다(방 다각형 원본 — 주방 판정 · 라이트맵 묶음 — 은 그대로). 축에 맞는 벽 · 방만(사선은 그대로) */
export function doorwayRooms(h: HouseInfo): HouseInfo {
  const rect = (poly: P2[]) => poly.every((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.abs(p[0] - q[0]) < 1 || Math.abs(p[1] - q[1]) < 1; });
  /** 방 다각형에 네모를 더하거나(add) 빼기 — 꼭짓점 격자 칸으로 다시 테두리를 뜬다 */
  const edit = (poly: P2[], r: { x0: number; z0: number; x1: number; z1: number }, add: boolean): P2[] => {
    const gx = [...new Set([...poly.map((p) => p[0]), r.x0, r.x1])].sort((a, b) => a - b), gz = [...new Set([...poly.map((p) => p[1]), r.z0, r.z1])].sort((a, b) => a - b);
    const cells = new Set<string>();
    for (let i = 0; i + 1 < gx.length; i++) for (let j = 0; j + 1 < gz.length; j++) {
      const cx = (gx[i] + gx[i + 1]) / 2, cz = (gz[j] + gz[j + 1]) / 2, inR = cx > r.x0 && cx < r.x1 && cz > r.z0 && cz < r.z1;
      if (add ? inside(poly, cx, cz) || inR : inside(poly, cx, cz) && !inR) cells.add(`${i},${j}`);
    }
    const out = cellOutline(cells, gx, gz);
    return out.length >= 4 ? out : poly;
  };
  let rooms = h.rooms;
  for (const o of h.openings) {
    if (o.kind !== 'door' || !o.side) continue;
    const w = h.walls.find((q) => q.id === o.wall); if (!w) continue;
    const hz = Math.abs(w.a[1] - w.b[1]) < 1, vt = Math.abs(w.a[0] - w.b[0]) < 1; if (hz === vt) continue;
    const k = hz ? 0 : 1, sg = Math.sign(w.b[k] - w.a[k]) || 1, p0 = w.a[k] + sg * o.at, p1 = p0 + sg * o.w, lo = Math.min(p0, p1), hi = Math.max(p0, p1);
    const c = hz ? w.a[1] : w.a[0], half = w.t / 2, mid = (lo + hi) / 2;
    const at = (off: number): [number, number] => (hz ? [mid, c + off] : [c + off, mid]);
    const swing = rooms.find((r) => !r.blocked && inside(r.poly, ...at(o.side! * (half + 150))));
    const other = rooms.find((r) => !r.blocked && inside(r.poly, ...at(-o.side! * (half + 150))));
    if (!swing || !other || swing === other || !rect(swing.poly) || !rect(other.poly)) continue;
    const r = hz ? { x0: lo, x1: hi, z0: c - half, z1: c + half } : { x0: c - half, x1: c + half, z0: lo, z1: hi };
    rooms = rooms.map((q) => (q === other ? { ...q, poly: edit(q.poly, r, true) } : q === swing ? { ...q, poly: edit(q.poly, r, false) } : q));
  }
  return rooms === h.rooms ? h : { ...h, rooms };
}
/** 기둥(막힌 공간) — 둘레를 따라 그어진 벽(두께가 제각각)과 속 채움이 따로 서서 면이 계단처럼 꺾이고 윗면이 테 + 속으로 갈렸다
 *  (사용자 2026-12-08 「기둥 벽이 이상하게 생성됨」 「서재 기둥 얘기다」). 네모 기둥은 둘레 벽 바깥 면(가장 두꺼운 벽 기준)까지 한 상자로 맞추고,
 *  둘레를 따라가던 벽은 상자 밖으로 나간 부분만 남긴 뒤, 상자 둘레를 같은 두께(RING)의 벽 고리로 다시 세운다 — 면은 벽이라 마감(욕실 타일 · 벽지) · 라이트맵을 그대로 받고, 속은 막힌 덩어리.
 *  개구부가 달린 벽은 그대로 두고 그 변엔 고리를 세우지 않는다. 집 3D 를 세울 때만 쓴다 */
/** 기둥 둘레 벽 고리 두께(mm) */
const RING = 100;
/** 이보다 작은 기둥 · 벽 면 어긋남은 단차로 두지 않고 평평하게 맞춘다(mm) */
const SNAP = 50;
export function solidColumns(h: HouseInfo): HouseInfo {
  let walls = h.walls, changed = false;
  const rooms = h.rooms.map((r) => {
    if (!r.blocked || r.poly.length !== 4) return r;
    const xs = r.poly.map((p) => p[0]), zs = r.poly.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    if (!r.poly.every((p) => (Math.abs(p[0] - x0) < 1 || Math.abs(p[0] - x1) < 1) && (Math.abs(p[1] - z0) < 1 || Math.abs(p[1] - z1) < 1))) return r;
    // 둘레 네 변(가로 변 = z 고정, 세로 변 = x 고정)마다 그 위를 지나는 벽
    const edges = [{ hz: true, c: z0, lo: x0, hi: x1, out: -1 }, { hz: true, c: z1, lo: x0, hi: x1, out: 1 }, { hz: false, c: x0, lo: z0, hi: z1, out: -1 }, { hz: false, c: x1, lo: z0, hi: z1, out: 1 }];
    const grow = [0, 0, 0, 0];   // z0 · z1 · x0 · x1 쪽으로 키울 만큼
    const along: { w: HouseWall; e: typeof edges[number]; ov: number }[] = [];
    for (const w of walls) {
      const hz = Math.abs(w.a[1] - w.b[1]) < 1, vt = Math.abs(w.a[0] - w.b[0]) < 1;
      if (hz === vt) continue;
      for (const [i, e] of edges.entries()) {
        if (e.hz !== hz || Math.abs((hz ? w.a[1] : w.a[0]) - e.c) > 1) continue;
        const k = hz ? 0 : 1, a = Math.min(w.a[k], w.b[k]), b = Math.max(w.a[k], w.b[k]);
        const ov = Math.min(b, e.hi) - Math.max(a, e.lo);
        if (ov < -1) continue;
        if (ov >= 50) grow[i] = Math.max(grow[i], w.t / 2);   // 변을 따라 겹치는 벽만 두께를 더한다(같은 줄로 모서리에 닿기만 한 벽은 잘라 내기만)
        along.push({ w, e, ov });
      }
    }
    if (!along.length) return r;
    let bx0 = x0 - grow[2], bx1 = x1 + grow[3], bz0 = z0 - grow[0], bz1 = z1 + grow[1];
    // 눈에 안 띄는 단차는 평평하게 — 기둥 끝에서 같은 방향으로 이어 나가는 벽의 면이 기둥 면과 SNAP 이하로 어긋나면 기둥 면을 그 벽 면에 맞춘다
    //   (사용자 2026-12-08 「단차가 있는게 맞아?」 「눈에 확실한 단차가 아니면 평평하게 이어져야」 — 드레스룸 벽 140 · 기둥 쪽 벽 270 이라 15mm 어긋났다)
    const snap = (vert: boolean, side: -1 | 1, f: number) => {
      const lo = vert ? bz0 : bx0, hi = vert ? bz1 : bx1;
      let best = f, bd = Infinity;
      for (const w of walls) {
        if (along.some((q) => q.w === w)) continue;
        const wv = Math.abs(w.a[0] - w.b[0]) < 1, wh = Math.abs(w.a[1] - w.b[1]) < 1;
        if (wv === wh || wv !== vert) continue;                    // 면과 나란한 벽
        const k = vert ? 1 : 0, a = Math.min(w.a[k], w.b[k]), b = Math.max(w.a[k], w.b[k]);
        if (a > hi + 1 || b < lo - 1 || (a >= lo - 1 && b <= hi + 1)) continue;   // 기둥에 닿고 기둥 밖으로 이어 나가는 벽만
        const wf = (vert ? w.a[0] : w.a[1]) + side * w.t / 2, d = Math.abs(wf - f);
        if (d > 0.5 && d <= SNAP && d < bd) { best = wf; bd = d; }
      }
      return best;
    };
    [bx0, bx1, bz0, bz1] = [snap(true, -1, bx0), snap(true, 1, bx1), snap(false, -1, bz0), snap(false, 1, bz1)];
    // 둘레 벽 — 키운 기둥 밖으로 나간 부분만 남긴다(벽 방향 구간 [bx0, bx1] 또는 [bz0, bz1] 을 잘라 냄)
    const out: HouseWall[] = [];
    for (const w of walls) {
      const hit = along.find((q) => q.w === w);
      if (!hit || h.openings.some((o) => o.wall === w.id)) { out.push(w); continue; }
      const hz = hit.e.hz, k = hz ? 0 : 1, cut0 = hz ? bx0 : bz0, cut1 = hz ? bx1 : bz1;
      const a = Math.min(w.a[k], w.b[k]), b = Math.max(w.a[k], w.b[k]);
      const at = (v: number): P2 => (hz ? [v, w.a[1]] : [w.a[0], v]);
      // 남는 조각 — 원래 끝은 원래 연장값, 잘린 끝(기둥 속)은 0
      const fwd = w.a[k] <= w.b[k], extLo = fwd ? w.ea : w.eb, extHi = fwd ? w.eb : w.ea;
      // 짧은 조각(두께 이하)은 바깥 끝이 다른 벽과 이어질 때만 남긴다 — 버리면 벽에 틈이 나고(부엌 뒤 85mm), 끝이 막힌 자투리는 기둥 밑에 튀어나온다
      const joins = (v: number) => walls.some((q) => q !== w && !along.some((g) => g.w === q) && [q.a, q.b].some((p) => Math.hypot(p[0] - at(v)[0], p[1] - at(v)[1]) <= w.t / 2));
      if (cut0 - a > w.t || (cut0 - a > 1 && joins(a))) out.push({ ...w, id: w.id + '~a', a: at(a), b: at(Math.min(cut0, b)), ea: extLo, eb: 0 });
      if (b - cut1 > w.t || (b - cut1 > 1 && joins(b))) out.push({ ...w, id: w.id + '~b', a: at(Math.max(cut1, a)), b: at(b), ea: 0, eb: extHi });
      changed = true;
    }
    // 상자 둘레 벽 고리(개구부 벽이 남은 변 제외) — 가로 벽이 모서리까지 덮고 세로 벽은 그 사이
    const T = Math.min(RING, (bx1 - bx0) / 2, (bz1 - bz0) / 2), hT = T / 2;
    // 변을 따라 겹치는 벽(ov ≥ 50)에 개구부가 있을 때만 둘레 벽을 안 세운다 — 모서리에 끝만 닿은 옆 벽의 문은 이 변과 무관
    const keep = (i: number) => !along.some((q) => q.e === edges[i] && q.ov >= 50 && h.openings.some((o) => o.wall === q.w.id));
    const ring: HouseWall[] = [];
    if (keep(0)) ring.push({ id: r.id + '~z0', a: [bx0 + hT, bz0 + hT], b: [bx1 - hT, bz0 + hT], t: T, ea: hT, eb: hT });
    if (keep(1)) ring.push({ id: r.id + '~z1', a: [bx0 + hT, bz1 - hT], b: [bx1 - hT, bz1 - hT], t: T, ea: hT, eb: hT });
    if (keep(2)) ring.push({ id: r.id + '~x0', a: [bx0 + hT, bz0 + hT], b: [bx0 + hT, bz1 - hT], t: T, ea: 0, eb: 0 });
    if (keep(3)) ring.push({ id: r.id + '~x1', a: [bx1 - hT, bz0 + hT], b: [bx1 - hT, bz1 - hT], t: T, ea: 0, eb: 0 });
    walls = [...out, ...ring];
    changed = true;
    // 속 덩어리는 고리 벽 면과 겹치지 않게 1mm 안쪽(윗면 뚜껑은 상자 전체를 덮는다)
    return { ...r, poly: [[bx0 + 1, bz0 + 1], [bx1 - 1, bz0 + 1], [bx1 - 1, bz1 - 1], [bx0 + 1, bz1 - 1]] as P2[] };
  });
  return changed ? { ...h, walls, rooms } : h;
}
import { textureOwn } from './cabinet3d';
import { wallpaperOf, type Design, type WallSpace } from './plan';

const S = 0.001;

type Surf = { map: string; size: number[] };
/** 마감 — 사용자 2026-11-20 「바닥엔 마루」 → 「욕실 바닥과 벽에 타일, 현관은 바닥에 타일, 나머지 일반 공간의 벽은 하얀색 페인트」.
 *  바닥: 마루(고른 바닥재) · 물 쓰는 곳 · 바깥 공간(욕실 · 현관 · 발코니 · 다용도실)은 바닥 타일
 *  벽: 욕실은 벽 타일 · 나머지는 흰 페인트(벽지를 고르면 그 벽지) */
export type HouseSurf = { floor?: Surf; wallOf?: (space: WallSpace, key: string) => Surf | undefined; tileFloor?: Surf; tileWall?: Surf; /** 테라스(난간 달린 바깥 공간) 바닥 — 회색 타일 */ terraceFloor?: Surf };
const TILE_FLOOR = new Set(['bath', 'balcony', 'utility', 'entry']);
/** 이름으로 보는 타일 바닥 — 종류는 기타지만 물 · 바깥 공기가 닿는 곳(실외기실 · 보일러실 · 세탁실 · 창고). 사용자 2026-12-01 「마루바닥 외의 바닥은 회색 타일을 배치하라고」 */
const TILE_NAME = /실외기|보일러|세탁|창고|다용도|발코니|베란다|테라스|욕실|화장실|파우더|현관/;
const TILE_WALL = new Set(['bath']);
/** 흰 페인트 — 벽지를 고르지 않은 벽 */
const PAINT = '#f6f6f4';

/** 부엌 엔진 둘레 집 3D(엔진 좌표, m). 집 모드가 아니면 null */
export function houseAround(d: Design, surf?: HouseSurf, base = ''): THREE.Group | null {
  if (!d.house || !d.houseAt) return null;
  const at = d.houseAt, h = solidColumns(doorwayRooms(d.house as HouseInfo)) as typeof d.house, H = d.room.h;
  const g = buildHouse3D(h as Parameters<typeof buildHouse3D>[0], d.houseAt, { H, labels: true });
  // 막힌 덩어리(기둥) 윗면 뚜껑엔 벽 윗면 표시가 없어 따로 빛을 받아 회색으로 떴다(검은 벽 윗면 테 안에 회색 속) — 벽 윗면과 같게
  for (const c of g.children) { const m = c as THREE.Mesh; if (m.isMesh && !m.userData.house && m.geometry.type === 'ShapeGeometry' && Math.abs(m.position.y - (H + 4) * S) < 1e-6) m.userData.house = 'wall-top'; }
  // 문 종류 — 양여닫이 · 미닫이 모델로 바꿔 끼우고, 모든 문 바닥에 열림 영역(사용자 2026-12-04)
  restyleDoors(g, h as HouseInfo, at);
  // 창 · 유리 미닫이 — 바깥벽 이중창 · 실내 단창(블렌더 부품)
  restyleWindows(g, h as HouseInfo, at);
  const marks = g.getObjectByName('plan-marks');
  if (marks) marks.visible = false;      // 도면 표기(문 · 창 기호 · 방 이름)는 위에서 볼 때만 — 우선 숨김
  const rooms = h.rooms.filter((r) => !r.blocked);
  // 테라스 — 난간(rail 벽)이 둘레에 붙은 방. 지붕 없는 바깥 공간이라 천장 · 그림자 지붕판을 덮지 않고 바닥은 회색 타일
  //   사용자 2026-12-01 「테라스 공간도 만들어」 · 「낮은 유리벽으로 1500mm높이로」 · 「바닥 타일 재질도 회색 타일로 바꾸고」
  // 테라스(난간 달린 발코니)는 회색 타일 바닥 · 그중 바깥이 난간인 것(openAir)만 천장 없음 — 바깥이 벽인 테라스는 천장을 덮는다
  const terraces = terraceIds(h as HouseInfo), openAir = openAirIds(h as HouseInfo);
  g.userData.openAir = [...openAir];
  const roomById = new Map(rooms.map((r) => [r.id, r]));
  // 주방이 든 방(엔진 방 가운데가 든 방) — 가장 촘촘하게 굽는다
  const kc: [number, number] = [at.x + d.room.w / 2, at.z + d.room.d / 2];
  const kRoom = rooms.find((r) => inside(r.poly, kc[0], kc[1])) ?? rooms.find((r) => r.kind === 'kitchen');
  // 벽 없이 이어진 방들 — 가름선(벽 아닌 방 경계) · 천장까지 트인 곳(open)으로 맞닿은 방은 한 공간으로 묶는다. 라이트맵 텍셀 크기를 같게 하고(spaceao 튄 빛 고르기도 이 묶음끼리),
  //   예전엔 부엌(텍셀 1배) · 거실(2배)로 나뉘어 둘 경계를 지나는 기둥 앞면 · 바닥이 반씩 밝기가 달랐다(사용자 2026-11-20 「벽 바닥 천장 공간별로 연결되는 부분」)
  const par = new Map(rooms.map((r) => [r.id, r.id]));
  const root = (id: string): string => { let x = id; while (par.get(x) !== x) x = par.get(x)!; return x; };
  const join = (a?: string, b?: string) => { if (a && b && a !== b) par.set(root(a), root(b)); };
  const roomAtMm = (x: number, z: number) => rooms.find((r) => inside(r.poly, x, z))?.id;
  const across = (a: [number, number], b: [number, number], off: number) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) return;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    for (let s = 100; s < L; s += 300) { const x = a[0] + ux * s, z = a[1] + uz * s; join(roomAtMm(x - uz * off, z + ux * off), roomAtMm(x + uz * off, z - ux * off)); }
  };
  for (const [a, b] of h.splits ?? []) across(a, b, 150);
  for (const o of h.openings) {
    if (o.kind !== 'open') continue;
    const w = h.walls.find((q) => q.id === o.wall); if (!w) continue;
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, ux = (w.b[0] - w.a[0]) / L, uz = (w.b[1] - w.a[1]) / L;
    across([w.a[0] + ux * o.at, w.a[1] + uz * o.at], [w.a[0] + ux * (o.at + o.w), w.a[1] + uz * (o.at + o.w)], w.t / 2 + 150);
  }
  // 도면에 가름선 · 트인 곳으로 적히지 않은 경계도 — 방 다각형의 변을 따라가며 그 자리에 벽이 없으면(벽 중심선에서 두께 절반 + 20 밖) 건너편 방과 묶는다.
  //   어떤 도면이든 같은 규칙이 되게(사용자 2026-11-20 「어떤 도면이 와도 다 적용되서 생성되어야해」). 문 · 창이 난 벽은 벽으로 본다(문이 두 공간을 가른다)
  const wallAt = (x: number, z: number) => h.walls.some((w) => {
    const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - w.a[0]) * dx + (z - w.a[1]) * dz) / L2));
    if (Math.hypot(x - w.a[0] - dx * t, z - w.a[1] - dz * t) > w.t / 2 + 20) return false;
    const s = t * Math.sqrt(L2);   // 벽 위 자리 — 트인 곳(open)이면 벽 없음
    return !h.openings.some((o) => o.wall === w.id && o.kind === 'open' && s >= o.at - 1 && s <= o.at + o.w + 1);
  });
  for (const r of rooms) for (let i = 0; i < r.poly.length; i++) {
    const a = r.poly[i], b = r.poly[(i + 1) % r.poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 50) continue;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    for (let s = 100; s < L - 50; s += 250) {
      const x = a[0] + ux * s, z = a[1] + uz * s;
      if (wallAt(x, z)) continue;
      join(roomAtMm(x - uz * 150, z + ux * 150), roomAtMm(x + uz * 150, z - ux * 150));
    }
  }
  const kGroup = kRoom ? root(kRoom.id) : null;
  // 텍셀 크기는 모든 방 같게(1배) — 예전엔 주방 밖 방을 2배(저사양 160mm)로 구워 바닥 · 벽 · 천장 경계에서 가장자리 텍셀이 모서리에서 8cm 떨어지고
  //   메운 칸이 커져 경계가 뭉개지고 고르지 않았다(사용자 2026-11-20 「부엌 거실은 잘 적용되는데 다른 공간들은 … 바닥 벽 천장 경계면」).
  //   굽는 시간은 주방 밖 공간을 「먼 곳」(lmFar)으로 두어 빛 · 형상이 같으면 앞서 구운 값을 다시 쓰는 것으로 줄인다(spaceao farOf)
  const cellOf = (_id: string) => 1;
  const farOf = (id: string) => root(id) !== kGroup;
  const groupOf = (id: string) => root(id);
  // 굽기 순위 — 불러오기 때 라이트맵을 공간 순서대로 나눠 굽는다(spaceao 단계). 생성 애니메이션과 같은 순서: 거실 · 부엌 · 침실 · 욕실 · 드레스룸 · 나머지.
  //   벽 없이 이어진 묶음은 그 안에서 가장 앞선 순위(사용자 2026-11-20 「라이트맵도 공간별로 우선순위 정해준 기준으로 먼저 돌려서 실시간 반영」)
  const KIND_RANK = ['living', 'kitchen', 'bed', 'bath', 'dress'];
  const gRank = new Map<string, number>();
  for (const r of rooms) { const k = KIND_RANK.indexOf(r.kind), rk = k < 0 ? KIND_RANK.length : k, g = root(r.id); gRank.set(g, Math.min(gRank.get(g) ?? 99, rk)); }
  const rankOf = (id: string) => gRank.get(root(id)) ?? KIND_RANK.length;
  const roomAt = (x: number, z: number) => rooms.find((r) => inside(r.poly, x / S + at.x, z / S + at.z));
  /** 집 안 바닥 위인가(엔진 좌표 m) — 바닥 사각형들, 없으면 방 다각형 */
  const floorPolys = h.floor?.length ? h.floor : rooms.map((r) => r.poly);
  const inHouse = (x: number, z: number) => floorPolys.some((f) => inside(f, x / S + at.x, z / S + at.z));
  // 텍스처 재질 — 같은 그림 · 같은 거칠기는 하나(무늬는 실제 위치(m) 기준 UV 로 — 방이 달라도 이어진다 · 엔진 바닥 joinPlanes 와 같은 방식)
  const texMats = new Map<string, THREE.MeshStandardMaterial>();
  const texMat = (sf: Surf, rough: number) => {
    const k = sf.map + '|' + rough;
    let mt = texMats.get(k);
    if (!mt) { mt = new THREE.MeshStandardMaterial({ map: textureOwn(base + sf.map), roughness: rough }); texMats.set(k, mt); }
    return mt;
  };
  const paint = new THREE.MeshStandardMaterial({ color: PAINT, roughness: 0.92 });
  /** 방 바닥 — 타일 자리면 바닥 타일, 아니면 마루. 없으면 null(도면 색) */
  const floorOf = (rid: string): { mat: THREE.MeshStandardMaterial; size: number[] } | null => {
    const r = roomById.get(rid);
    if (!r) return null;
    const tile = TILE_FLOOR.has(r.kind) || terraces.has(rid) || TILE_NAME.test(r.name ?? ''), sf = terraces.has(rid) ? surf?.terraceFloor ?? surf?.tileFloor : tile ? surf?.tileFloor : surf?.floor;
    return sf ? { mat: texMat(sf, tile ? 0.35 : 0.55), size: sf.size } : null;
  };
  /** 방 벽 — 욕실은 벽 타일, 나머지는 고른 벽지(주방이 든 방 = 부엌 · 거실 = 거실 · 나머지 = 벽 너머 공간 고르기) 또는 흰 페인트 */
  const wallMatOf = (rid: string): { mat: THREE.MeshStandardMaterial; size: number[] | null } | null => {
    const r = roomById.get(rid);
    if (!r) return null;
    if (TILE_WALL.has(r.kind)) return surf?.tileWall ? { mat: texMat(surf.tileWall, 0.3), size: surf.tileWall.size } : null;
    const sp: WallSpace = rid === kRoom?.id ? 'kitchen' : r.kind === 'living' ? 'living' : 'room';
    const sf = surf?.wallOf?.(sp, `h${rid}`);
    return sf ? { mat: texMat(sf, 0.92), size: sf.size } : { mat: paint, size: null };
  };

  // 벽 마디(도면 벽 하나 — 중심선 · 두께, 엔진 좌표 m) — 화면에서 카메라와 보는 곳 사이 벽을 숨길 때 벽마다 따로 숨긴다(scene). 벽 면 · 윗면 · 문 · 창 · 벽에 붙은 것이
  //   어느 마디인지 userData.houseWall 로 적는다(사용자 2026-11-24 「부엌장처럼 벽과 수납장, 상품이 카메라에 컬링되도록」)
  const segs = h.walls.map((w) => ({ id: w.id, a: [(w.a[0] - at.x) * S, (w.a[1] - at.z) * S] as [number, number], b: [(w.b[0] - at.x) * S, (w.b[1] - at.z) * S] as [number, number], t: w.t * S }));
  g.userData.wallSegs = segs;
  const segOf = (x: number, z: number) => nearestSeg(segs, x, z)?.id ?? '';
  // 벽 윗면 칸 — 벽 덩어리는 격자 칸(네모)으로 짜여 있다. 칸마다 벽 마디를 하나 정하고, 윗면 · 옆면 · 이음 면을 모두 그 칸 기준으로 나눈다.
  //   예전엔 윗면을 삼각형마다, 옆면을 면마다 따로 가장 가까운 마디에 붙여, 벽 하나를 숨기면 모서리 칸의 삼각형 반쪽 · 옆면 한 장이 남았다
  //   (사용자 2026-11-26 「벽이 카메라에 컬링되는데 벽두께 검은 부분들이 삼각형으로 형태가 남는게 안이뻐 다 4각형태로」)
  type CapCell = { x0: number; x1: number; z0: number; z1: number; seg: string };
  // 겹친 칸(모서리 · T자 이음 — 두 벽 몸이 겹치는 자리)은 두 마디가 같이 갖는다(seg = 'a,b'). 둘 중 하나라도 보이면 남는다(scene houseJoint).
  //   예전엔 가장 가까운 마디 하나에 붙여, 그 마디를 숨기면 남은 벽 끝의 겹친 칸까지 같이 빠져 남은 벽이 뚫려 보였다
  //   (사용자 2026-11-26 「없어진애를 기준으로 나머지 벽을 뚫으면 안되고 나머지 벽 기준으로 겹쳐진 부분을 보존해서 숨긴 벽이 사라져야해」)
  const tMax = segs.reduce((a, x) => Math.max(a, x.t), 0);
  const jointOf = (x: number, z: number) => {
    const ids: string[] = [];
    for (const sg of segs) {
      const dx = sg.b[0] - sg.a[0], dz = sg.b[1] - sg.a[1], L = Math.hypot(dx, dz) || 1e-9, ux = dx / L, uz = dz / L;
      const along = (x - sg.a[0]) * ux + (z - sg.a[1]) * uz, side = Math.abs(-(x - sg.a[0]) * uz + (z - sg.a[1]) * ux);
      const end = tMax / 2 + 0.02;   // 마디 끝이 벽 중심선 · 면 어디에 있든 이음 칸까지
      if (side <= sg.t / 2 + 0.005 && along >= -end && along <= L + end) ids.push(sg.id);
    }
    return ids.length ? ids.sort().join(',') : segOf(x, z);
  };
  const capCells: CapCell[] = [];
  let capY = H * S;
  {
    const v = new THREE.Vector3();
    for (const c of g.children) {
      const m = c as THREE.Mesh;
      if (!m.isMesh || m.userData.house !== 'wall-top' || m.geometry.index) continue;
      const pos = m.geometry.getAttribute('position');
      if (pos.count % 6) continue;
      m.updateMatrix();
      for (let q = 0; q + 5 < pos.count; q += 6) {
        let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
        for (let k = 0; k < 6; k++) { v.fromBufferAttribute(pos, q + k).applyMatrix4(m.matrix); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); capY = v.y; }
        capCells.push({ x0, x1, z0, z1, seg: jointOf((x0 + x1) / 2, (z0 + z1) / 2) });
      }
    }
  }
  /** 그 자리 칸의 벽 마디(칸이 없으면 가장 가까운 마디) */
  const segIn = (x: number, z: number) => { for (const c of capCells) if (x > c.x0 - 1e-4 && x < c.x1 + 1e-4 && z > c.z0 - 1e-4 && z < c.z1 + 1e-4) return c.seg; return segOf(x, z); };
  for (const c of [...g.children]) {
    const m = c as THREE.Mesh, tag = m.userData.house as string | undefined, rid = m.userData.houseRoom as string | undefined;
    if (!m.isMesh) continue;
    if (rid) {
      m.name = 'house-floor'; m.userData.lmCell = cellOf(rid); m.userData.lmGroup = groupOf(rid); m.userData.lmFar = farOf(rid); m.userData.lmRank = rankOf(rid);
      const fl = floorOf(rid);
      if (fl) {
        m.updateMatrix();
        const pos = m.geometry.getAttribute('position'), v = new THREE.Vector3(), uv: number[] = [];
        for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrix); uv.push(v.x / fl.size[0], -v.z / fl.size[1]); }
        m.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        m.material = fl.mat;
      }
      continue;
    }
    if (tag === 'floor') { m.name = 'house-base'; continue; }
    if (tag === 'wall-top') { splitBySeg(m, 'house-cap', segIn, !m.geometry.index && m.geometry.getAttribute('position').count % 6 === 0); continue; }
    if (tag === 'blocked' || (tag === 'wall' && m.geometry.type !== 'BufferGeometry')) { m.name = 'house-solid'; continue; }
    if (tag !== 'wall') continue;
    // 벽 몸통(집 전체가 한 덩어리 — 축에 맞는 네모 면, 면마다 꼭짓점 6개) → 면이 보는 방별로 나눈다
    const pos = m.geometry.getAttribute('position'), nor = m.geometry.getAttribute('normal');
    const parts = new Map<string, { p: number[]; n: number[] }>();
    for (let q = 0; q + 5 < pos.count; q += 6) {
      let cx = 0, cz = 0;
      for (let k = 0; k < 6; k++) { cx += pos.getX(q + k); cz += pos.getZ(q + k); }
      cx /= 6; cz /= 6;
      const nx = nor.getX(q), ny = nor.getY(q), nz = nor.getZ(q);
      let rm = roomAt(cx + nx * 0.05, cz + nz * 0.05);
      // 위 · 아래를 보는 면(창 아래 벽 윗면 · 문 위 벽 밑면)은 벽 두께 안이라 방이 안 잡힐 수 있다 — 둘레 0.2m 에서 찾는다
      if (!rm && Math.abs(ny) > 0.5) for (const [dx, dz] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) { rm = roomAt(cx + dx, cz + dz); if (rm) break; }
      // 세운 면인데 바로 앞이 방이 아닌 자리 — 트인 곳(천장까지 뚫린 통로)의 벽 끝면 · 벽 두께 띠는 앞이 방 사이 틈이다. 예전엔 '집 바깥'으로 쳐서
      //   라이트맵을 안 받아(집 안에서 보이는 면만 17㎡) 옆 면과 밝기가 끊겼다(사용자 2026-11-20 「라이트맵 연결이 매끄럽지도 않고」 — 기둥 끝).
      //   더 앞(0.3m) · 양옆(벽 따라 ±0.3m 앞)으로 찾아 닿는 방에 붙인다. 집 바깥을 보는 면은 거기도 방이 없어 그대로 바깥
      //   단 면 바로 앞이 집 안(바닥이 깔린 곳)일 때만 — 바깥벽 모서리 면이 옆으로 찾다 모서리 너머 방에 붙어, 집 밖을 보는데 라이트맵(집 안만 굽는다)을 받아 검게 나왔다(사용자 2026-11-20 외부 사진)
      if (!rm && Math.abs(ny) <= 0.5 && inHouse(cx + nx * 0.05, cz + nz * 0.05)) {
        const tx = -nz, tz = nx;
        for (const [a, b] of [[0.3, 0], [0.15, 0.3], [0.15, -0.3], [0.45, 0]]) { rm = roomAt(cx + nx * a + tx * b, cz + nz * a + tz * b); if (rm) break; }
      }
      const key = (rm?.id ?? '') + '|' + segIn(cx - nx * 0.003, cz - nz * 0.003);   // 면이 붙은 칸(면에서 벽 안쪽으로 3mm)의 마디
      let b = parts.get(key); if (!b) parts.set(key, b = { p: [], n: [] });
      for (let k = 0; k < 6; k++) { b.p.push(pos.getX(q + k), pos.getY(q + k), pos.getZ(q + k)); b.n.push(nx, ny, nz); }
    }
    for (const [kk, b] of parts) {
      const [key, seg] = kk.split('|');
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      // 벽지 — UV 는 실제 크기(m) ÷ 벽지 한 장 크기. 세운 면은 벽 따라 · 높이, 위 · 아래를 보는 면(창 아래 · 문 위)은 평면 그대로
      const pp = key ? wallMatOf(key) : null;
      if (pp?.size) {
        const uv: number[] = [], [sw, sh] = pp.size;
        for (let i = 0; i < b.p.length / 3; i++) {
          const x = b.p[i * 3], y = b.p[i * 3 + 1], z = b.p[i * 3 + 2], nx = b.n[i * 3], ny = b.n[i * 3 + 1], nz = b.n[i * 3 + 2];
          if (Math.abs(ny) > 0.5) uv.push(x / sw, z / sh);
          else if (Math.abs(nx) > Math.abs(nz)) uv.push(-Math.sign(nx) * z / sw, y / sh);
          else uv.push(Math.sign(nz) * x / sw, y / sh);
        }
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      }
      const w = new THREE.Mesh(geo, pp?.mat ?? m.material); w.castShadow = w.receiveShadow = true;
      w.name = key ? 'house-wall' : 'house-out'; w.userData.house = 'wall'; if (seg) setSeg(w, seg);
      if (key) { w.userData.houseRoom = key; w.userData.lmCell = cellOf(key); w.userData.lmGroup = groupOf(key); w.userData.lmFar = farOf(key); w.userData.lmRank = rankOf(key); }
      g.add(w);
    }
    m.removeFromParent(); m.geometry.dispose();
  }
  // 이음 면 — 마디가 다른 칸끼리 맞닿은 변에 세운 면(바닥 ~ 벽 윗선). 한쪽 벽만 숨겼을 때 남은 벽의 잘린 끝을 막는다(scene — 두 마디 가운데 하나만 보일 때 보임).
  //   없으면 잘린 끝으로 벽 속(빈 상자)이 들여다보인다
  {
    const edges = new Map<string, CapCell[]>();
    for (const c of capCells) for (const e of [[c.x0, c.z0, c.x1, c.z0], [c.x0, c.z1, c.x1, c.z1], [c.x0, c.z0, c.x0, c.z1], [c.x1, c.z0, c.x1, c.z1]]) {
      const k = e.map((v) => Math.round(v * 1000)).join(',');
      let l = edges.get(k); if (!l) edges.set(k, l = []); l.push(c);
    }
    const by = new Map<string, number[]>();
    for (const [k, cs] of edges) {
      if (cs.length !== 2 || !cs[0].seg || !cs[1].seg || cs[0].seg === cs[1].seg) continue;
      const [ax, az, bx, bz] = k.split(',').map((v) => +v / 1000), key = [cs[0].seg, cs[1].seg].sort().join('#');
      let p = by.get(key); if (!p) by.set(key, p = []);
      p.push(ax, 0, az, bx, 0, bz, bx, capY, bz, ax, 0, az, bx, capY, bz, ax, capY, az);
    }
    const endMat = new THREE.MeshStandardMaterial({ color: PAINT, roughness: 0.92, side: THREE.DoubleSide });
    for (const [key, p] of by) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); geo.computeVertexNormals();
      const e = new THREE.Mesh(geo, endMat);
      const sides = key.split('#').map((x) => x.split(','));
      e.name = 'house-end'; e.userData.endSides = sides; e.userData.houseWall = [...new Set(sides.flat())]; e.castShadow = false; e.receiveShadow = true; e.visible = false;
      g.add(e);
    }
  }
  // 문 · 창 — 가운데가 든 벽 마디
  for (const c of g.children) if (/^house-(door|window|entry-door|slide)$/.test(c.name)) { const b = new THREE.Box3().setFromObject(c).getCenter(new THREE.Vector3()); const sg = segOf(b.x, b.z); if (sg) c.userData.houseWall = sg; }
  // 방 벽 면 — 벽 마디마다 어느 쪽에 어느 방이 있나(벽을 따라 0.5m 마다 양옆 0.15m 를 찍어 본다). n = 그 방 안쪽, p = 그 면 위 한 점(엔진 m).
  //   화면(scene)이 쓴다 — 고른 공간의 벽 · 카메라 쪽 벽(반투명) · 외벽(한쪽에만 방) 가리기
  const faces: { seg: string; room: string; n: [number, number]; p: [number, number] }[] = [];
  for (const sg of segs) {
    const dx = sg.b[0] - sg.a[0], dz = sg.b[1] - sg.a[1], L = Math.hypot(dx, dz);
    if (L < 0.05) continue;
    const ux = dx / L, uz = dz / L, nx = -uz, nz = ux;
    for (const side of [1, -1]) {
      const got = new Set<string>();
      for (let t = Math.min(0.25, L / 2); t < L; t += 0.5) {
        const cx = sg.a[0] + ux * t, cz = sg.a[1] + uz * t, o = sg.t / 2 + 0.15;
        const r = roomAt(cx + nx * side * o, cz + nz * side * o);
        if (r) got.add(r.id);
      }
      for (const rid of got) faces.push({ seg: sg.id, room: rid, n: [nx * side, nz * side], p: [sg.a[0] + nx * side * sg.t / 2, sg.a[1] + nz * side * sg.t / 2] });
    }
  }
  g.userData.wallFaces = faces;
  // 공간 — 벽 없이 이어진 방들은 한 공간(라이트맵 묶음과 같은 기준). 화면 위 「공간 선택」 목록 · 고른 공간만 보이기에 쓴다(쿠지알러 방 선택 —
  //   고르면 다른 방은 숨고 앞 벽은 투명, 사용자 2026-11-24 「쿠지알러 설계를 참고해서 구현해봐」). poly = 방 다각형(엔진 m), kitchen = 부엌 엔진 방이 든 공간
  const spaces = new Map<string, { id: string; name: string; kind: string; rooms: string[]; polys: [number, number][][]; kitchen: boolean }>();
  for (const r of rooms) {
    const k = groupOf(r.id);
    let sp = spaces.get(k);
    if (!sp) spaces.set(k, sp = { id: k, name: '', kind: r.kind, rooms: [], polys: [], kitchen: false });
    sp.rooms.push(r.id);
    sp.polys.push(r.poly.map((p) => [(p[0] - at.x) * S, (p[1] - at.z) * S] as [number, number]));
    if (r.id === kRoom?.id) sp.kitchen = true;
  }
  const RANK = ['living', 'kitchen', 'bed', 'dress', 'bath', 'utility', 'balcony', 'entry'];
  for (const sp of spaces.values()) {
    const rs = sp.rooms.map((id) => roomById.get(id)!).filter(Boolean);
    const names = [...new Set(rs.map((r) => r.name).filter(Boolean))];
    const main = rs.slice().sort((a2, b2) => (RANK.indexOf(a2.kind) + 99) % 99 - (RANK.indexOf(b2.kind) + 99) % 99)[0];
    sp.kind = main?.kind ?? sp.kind;
    sp.name = names.join(' · ');
  }
  g.userData.spaces = [...spaces.values()].filter((sp) => sp.name);
  // 방 하나씩 — 「현재 공간만」은 누른 방 하나(사용자 2026-11-25 「1번으로」). main = 방 안 가장 큰 네모(엔진 m) — ㄱ자 거실처럼 복도가 붙은 방은
  //   그 몸통 가운데로 카메라를 맞춘다(「거실 복도가 균형이 안 맞으면 메인 공간의 가운데를 기준으로」)
  g.userData.rooms = rooms.map((r) => {
    const m = largestRect(r.poly);
    return { id: r.id, name: r.name, kind: r.kind, kitchen: r.id === kRoom?.id, poly: r.poly.map((p) => [(p[0] - at.x) * S, (p[1] - at.z) * S] as [number, number]),
      main: m ? [(m.x0 - at.x) * S, (m.z0 - at.z) * S, (m.x1 - at.x) * S, (m.z1 - at.z) * S] as [number, number, number, number] : null };
  });
  // 천장 — 방마다 한 장(방 모양 그대로, 아래를 본다), 높이 H. 이름 'ceiling' 이라 위에서 내려다보면 화면에서 숨는다(scene)
  const cm = new THREE.MeshStandardMaterial({ color: '#f4f2ee', roughness: 0.9, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide });
  //   우물천장 · 커튼박스를 고른 방은 그 모양대로(houseCeil.ts — 판에 구멍 · 홈, 위로 판 면들)
  for (const r of rooms) {
    if (openAir.has(r.id)) continue;   // 테라스는 하늘이 열려 있다
    for (const c of roomCeiling(h as HouseInfo, r, d.houseCeil?.[r.id], at, H, cm, (c) => { c.userData.houseRoom = r.id; c.userData.lmCell = cellOf(r.id); c.userData.lmGroup = groupOf(r.id); c.userData.lmFar = farOf(r.id); c.userData.lmRank = rankOf(r.id); })) g.add(c);
  }
  // 방이 없는 자리(벽 사이 틈 · 트인 통로 위 벽 두께 띠 · 이름 없는 칸)도 덮는 바탕 천장 — 집 안 바닥과 같은 사각형들, 방 천장보다 2mm 위.
  //   라이트맵도 받는다(성기게) — 예전엔 안 받아 트인 통로 위 띠만 실시간 빛으로 그려져 양옆 방 천장과 밝기가 끊겼다(사용자 2026-11-20).
  //   방 천장 뒤에 가려진 부분은 텍셀만 차지한다(구울 때 표본은 면 아래 1.5cm — 방 천장 아래라 그 방 빛을 받는다)
  //   사각형이 집 하나에 200개 가까이 나온다 — 가운데가 든 방별로 모아 한 물체로 합친다(아래 compact). 한 장으로 다 합치지 않는 까닭: 라이트맵 조각이
  //   집 전체 네모 하나가 되어, 부엌 장을 고칠 때마다 집 전체 천장을 다시 굽는다(조각 네모가 바뀐 자리와 겹치면 다시 굽는다 — spaceao farOf)
  const baseCeil = new Map<string, THREE.Mesh[]>();
  for (const f of h.floor ?? []) {
    const xs = f.map((p) => p[0] - at.x), zs = f.map((p) => p[1] - at.z);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    if (openAir.has(roomAt((x0 + x1) * S / 2, (z0 + z1) * S / 2)?.id ?? '')) continue;   // 테라스 위 바탕 천장도 없음(사용자 2026-12-01 「테라스에는 천장이 없어」)
    const c = new THREE.Mesh(new THREE.PlaneGeometry((x1 - x0) * S, (z1 - z0) * S), cm);
    c.rotation.x = Math.PI / 2; c.position.set((x0 + x1) * S / 2, (H + 2) * S, (z0 + z1) * S / 2);
    c.name = 'ceiling'; c.castShadow = c.receiveShadow = true; c.userData.lmFar = true;
    g.add(c);
    const k = roomAt((x0 + x1) * S / 2, (z0 + z1) * S / 2)?.id ?? '-';
    let l = baseCeil.get(k); if (!l) baseCeil.set(k, l = []); l.push(c);
  }
  for (const l of baseCeil.values()) mergeInto(g, l);
  // 지붕판 — 그림자 전용(scene 이 숨김 층에 둔다 · 실시간에서만). 천장은 두께 없는 판이라 벽 윗면과 만나는 줄에서 그림자 보정만큼 햇빛이 샜다
  //   (복도 벽 위 끝에 빛 점선 — 사용자 2026-11-19 그림의 빨간 원). 엔진 방의 지붕판(room3d)은 부엌만 덮어 집 모드에선 나머지 방이 비었다 — 집 전체를 두께 200 판으로
  {
    const xs = h.walls.flatMap((w) => [w.a[0], w.b[0]]), zs = h.walls.flatMap((w) => [w.a[1], w.b[1]]);
    const T = 200, roofMat = new THREE.MeshBasicMaterial({ color: '#000', shadowSide: THREE.FrontSide });
    const roofBox = (x0: number, z0: number, x1: number, z1: number) => {
      const roof = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) * S, T * S, (z1 - z0) * S), roofMat);
      roof.position.set((x0 + x1) * S / 2, (H + 6 + T / 2) * S, (z0 + z1) * S / 2);
      roof.name = 'roof-shadow'; roof.castShadow = true; roof.receiveShadow = false;
      g.add(roof);
    };
    if (xs.length && !openAir.size) roofBox(Math.min(...xs) - at.x - 300, Math.min(...zs) - at.z - 300, Math.max(...xs) - at.x + 300, Math.max(...zs) - at.z + 300);
    else if (xs.length) {
      // 테라스가 있으면 테라스 위는 비운다 — 집 안 바닥 칸 · 테라스 아닌 방의 가장 큰 네모를 벽 두께만큼(300) 넓혀 덮는다
      for (const f of h.floor ?? []) { const fx = f.map((p) => p[0] - at.x), fz = f.map((p) => p[1] - at.z); roofBox(Math.min(...fx) - 300, Math.min(...fz) - 300, Math.max(...fx) + 300, Math.max(...fz) + 300); }
      for (const r of rooms) { if (openAir.has(r.id)) continue; const R = largestRect(r.poly); if (R) roofBox(R.x0 - at.x - 300, R.z0 - at.z - 300, R.x1 - at.x + 300, R.z1 - at.z + 300); }
    }
  }
  // ── 그리기 호출 줄이기(사용자 2026-11-25 「저사양에서의 최대성능 60프레임」 — 실측: 집 물체 1,016개가 한 장 CPU 시간의 70%, 삼각형은 2만 8천뿐).
  //   재질을 바꾸면 집을 통째로 다시 짓고 그 끝에서 다시 합친다 — 합치는 기준은 「같은 재질」이라 벽 · 바닥마다 다른 재질을 써도 그대로 나뉜다
  // ① 바탕 바닥(방 없는 자리 — 사각형마다 상자 하나 · 재질도 제각각 사본) → 색별 하나
  {
    const by = new Map<string, THREE.Mesh[]>();
    for (const c of g.children) {
      const m = c as THREE.Mesh;
      if (!m.isMesh || m.name !== 'house-base' || Array.isArray(m.material)) continue;
      const mt = m.material as THREE.MeshStandardMaterial, k = `${mt.type}|${mt.color?.getHexString()}|${mt.roughness}|${mt.map?.uuid ?? ''}|${m.castShadow}|${m.receiveShadow}`;
      let l = by.get(k); if (!l) by.set(k, l = []); l.push(m);
    }
    for (const l of by.values()) mergeInto(g, l);
  }
  // ② 문 · 창 — 한 짝 안에서 같은 재질 부품끼리(문선 6 + 문틀 3 → 1, 손잡이 6 + 경첩 3 → 1 …). 문 하나 19개 → 3개
  for (const c of g.children) {
    if (!/^house-(door|window|entry-door|slide)$/.test(c.name)) continue;
    const by = new Map<THREE.Material, THREE.Mesh[]>();
    //   유리(window-glass)는 합치지 않는다 — 라이트맵 굽기가 유리 물체 하나하나에서 「창으로 드는 하늘빛」 면을 잡는다(scene lightIn). 두 짝을 합치면 빛 면이
    //   바깥 유리 면 하나로 합쳐져 안쪽 짝 자리의 빛이 창짝 뒤로 물러나고, 그 방 벽이 어두워졌다(2026-11-25 합치기 전후 비교 — 침실 벽 하늘빛 30% 감소)
    for (const p of c.children) { const m = p as THREE.Mesh; if (!m.isMesh || Array.isArray(m.material) || m.children.length || m.name === 'window-glass') continue; let l = by.get(m.material); if (!l) by.set(m.material, l = []); l.push(m); }
    for (const l of by.values()) mergeInto(c, l);
  }
  // ③ 벽 면 · 벽 윗면 · 바깥 면 — 벽 마디별 조각은 그대로 두고(벽을 숨길 때 · 그림자 · 라이트맵은 조각으로), 숨긴 벽이 없을 때 화면에는 합친 사본을 그린다(scene).
  //   벽 면은 방 · 재질별, 윗면 · 바깥 면은 재질별 하나
  {
    const by = new Map<string, THREE.Mesh[]>();
    for (const c of g.children) {
      const m = c as THREE.Mesh;
      if (!m.isMesh || !/^house-(wall|out|cap)$/.test(m.name) || Array.isArray(m.material) || !m.userData.houseWall) continue;
      const k = `${m.name}|${m.name === 'house-wall' ? m.userData.houseRoom : ''}|${(m.material as THREE.Material).uuid}|${m.userData.houseJoint ? 'j' : ''}`;
      let l = by.get(k); if (!l) by.set(k, l = []); l.push(m);
    }
    const views: THREE.Mesh[] = [];
    for (const l of by.values()) {
      if (l.length < 2 || NO_MERGE) continue;
      const M = new THREE.Mesh(new THREE.BufferGeometry(), l[0].material);
      M.name = 'house-merged'; M.visible = false; M.castShadow = false; M.receiveShadow = l[0].receiveShadow;
      M.userData.houseWall = [...new Set(l.flatMap((p) => [p.userData.houseWall as string | string[]].flat()))];
      M.userData.mergedName = l[0].name;
      if (l[0].name === 'house-wall') M.userData.mergedRoom = l[0].userData.houseRoom;   // 벽 면 사본은 방 하나의 것 — 반사 범위(scene reflOutside)가 본다
      g.add(M);
      partsOf.set(M, l.map((p) => ({ m: p, y: p.position.y, sy: p.scale.y })));
      for (const p of l) viewOf.set(p, M);
      views.push(M);
    }
    mergedViews.set(g, views);
  }
  g.name = 'house';
  return g;
}

/** 시험용 — ?nomerge 이면 합치지 않는다(합치기 전 모습 · 성능과 비교) */
const NO_MERGE = typeof location !== 'undefined' && new URLSearchParams(location.search).has('nomerge');
/* ───────── 방 안에서 보이는 방 — 방 안에서 볼 때 벽과 닫힌 문 너머의 방은 보이지 않는다. 그런 방은 화면에서 빼서 그리기 호출 · 삼각형을 줄인다
 *  (사용자 2026-11-25 「저사양에서의 최대성능 60프레임」 — 거실 안에서 봐도 침실 붙박이장 57만 삼각형까지 그리고 있었다).
 *  이어진 방 = 벽 없이 이어진 방(같은 묶음 lmGroup) · 창 · 유리(투명 재질)가 든 문 · 문짝이 없거나 열려 있는 문 · 낮은 벽으로 맞닿은 방. 닫힌 문짝 너머는 끊긴다.
 *  이어진 방은 그 너머로도 이어서(창 너머 발코니, 그 발코니의 다른 창 너머 방) 모두 「보일 수 있는 방」으로 친다 — 놓치는 것보다 더 그리는 쪽으로 ───────── */
const seeGraphs = new WeakMap<THREE.Object3D, Map<string, Set<string>>>();
export function roomsSeenFrom(house: THREE.Object3D, roomId: string): Set<string> {
  let g = seeGraphs.get(house);
  if (!g) seeGraphs.set(house, g = buildSeeGraph(house));
  const seen = new Set([roomId]), q = [roomId];
  while (q.length) for (const n of g.get(q.pop()!) ?? []) if (!seen.has(n)) { seen.add(n); q.push(n); }
  return seen;
}
function buildSeeGraph(house: THREE.Object3D): Map<string, Set<string>> {
  const g = new Map<string, Set<string>>();
  const link = (a?: string, b?: string) => { if (!a || !b || a === b) return; for (const [x, y] of [[a, b], [b, a]]) { let s = g.get(x); if (!s) g.set(x, s = new Set()); s.add(y); } };
  const rooms = (house.userData.rooms ?? []) as { id: string; poly: [number, number][] }[];
  const segs = (house.userData.wallSegs ?? []) as WallSeg[];
  const inP = (pl: [number, number][], x: number, z: number) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, zi] = pl[i], [xj, zj] = pl[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
  const roomAt = (x: number, z: number) => rooms.find((r) => inP(r.poly, x, z))?.id;
  // 벽 없이 이어진 방 — 방 바닥에 적어 둔 묶음(lmGroup)
  const byGroup = new Map<string, string[]>();
  for (const c of house.children) if (c.name === 'house-floor' && c.userData.houseRoom) { const k = String(c.userData.lmGroup ?? c.userData.houseRoom); let l = byGroup.get(k); if (!l) byGroup.set(k, l = []); l.push(c.userData.houseRoom as string); }
  for (const l of byGroup.values()) for (const a of l) link(l[0], a);
  house.updateMatrixWorld(true);
  const box = new THREE.Box3(), ctr = new THREE.Vector3(), sz = new THREE.Vector3();
  /** 그 자리 양쪽 방을 잇는다 — n = 벽을 가로지르는 방향, half = 벽 두께 절반 */
  const across = (nx: number, nz: number, half: number) => link(roomAt(ctr.x + nx * (half + 0.25), ctr.z + nz * (half + 0.25)), roomAt(ctr.x - nx * (half + 0.25), ctr.z - nz * (half + 0.25)));
  for (const c of house.children) {
    if (c.name === 'house-lowwall') {   // 낮은 벽 — 너머가 보인다. 얇은 쪽이 가로지르는 방향
      box.setFromObject(c); if (box.isEmpty()) continue; box.getCenter(ctr); box.getSize(sz);
      if (sz.x < sz.z) across(1, 0, sz.x / 2); else across(0, 1, sz.z / 2);
      continue;
    }
    // 미닫이(house-slide — 유리 미닫이문, 도면 쪽이 창 모델로 만든다)도 문 · 창과 같이. 예전엔 세 곳(벽 마디 · 부품 합치기 · 여기) 다 빠져 있어
    //   유리 미닫이 너머 방이 「안 보이는 방」이 되어 시점을 내리면 통째로 사라졌다(사용자 2026-12-04 「왜 벽이 뚫리는거지?」)
    if (!/^house-(door|window|entry-door|slide)$/.test(c.name)) continue;
    box.setFromObject(c); if (box.isEmpty()) continue; box.getCenter(ctr);
    const sid = [c.userData.houseWall as string | string[] | undefined].flat()[0];
    const sg = (sid ? segs.find((x) => x.id === sid) : undefined) ?? nearestSeg(segs, ctr.x, ctr.z);
    if (!sg) continue;
    const dx = sg.b[0] - sg.a[0], dz = sg.b[1] - sg.a[1], L = Math.hypot(dx, dz) || 1e-9, nx = -dz / L, nz = dx / L;
    // 너머가 보이는가 — 창, 투명한 재질(유리)이 든 문, 문짝이 없거나 벽에서 벗어나게 열린 문
    let through = c.name === 'house-window', leaf = false;
    if (!through) c.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return;
      for (const mt of [m.material].flat() as (THREE.MeshPhysicalMaterial | undefined)[]) if (mt && ((mt.transparent && mt.opacity < 0.95) || (mt.transmission ?? 0) > 0)) through = true;
      if (/leaf/.test(m.name)) { leaf = true; const b = new THREE.Box3().setFromObject(m).getSize(sz); if (Math.abs(nx) * b.x + Math.abs(nz) * b.z > 0.25) through = true; }
    });
    if (through || !leaf) across(nx, nz, sg.t / 2);
  }
  // 벽 없이 트인 곳 — 방 경계(벽 중심선)를 따라 0.1m 마다 허리 높이(1.0m)에서 경계를 가로질러 짧은 광선(0.5m)을 쏴, 벽 · 문 · 창 · 막힌 덩어리에
  //   50cm 넘게 연달아 안 맞으면 양쪽 방을 잇는다(벽 모서리 · 이음 틈은 한두 점이라 걸러진다). 벽 마디(wallSegs)는 트인 자리까지 한 줄로 이어져 있어(부엌 엔진의 「트임」은 물체도 없다) 마디만으로는 못 찾는다.
  //   예전엔 문 · 창 · 낮은 벽만 이어 부엌 앞 트임으로 이어진 거실이 「안 보이는 방」이 되어, 부엌 안에서 시점을 내리면 거실 벽 · 가구가 사라졌다
  //   (사용자 2026-12-04 「시점을 내리면 저기만 저렇게 벽이랑 가구가 사라진다」)
  const blockers = house.children.filter((c) => /^house-(wall|out|solid|door|window|entry-door|slide|lowwall)$/.test(c.name));
  const rc = new THREE.Raycaster(); rc.layers.enableAll(); rc.far = 0.5;
  const ro = new THREE.Vector3(), rd = new THREE.Vector3();
  for (const r of rooms) {
    const pl = r.poly;
    for (let i = 0; i < pl.length; i++) {
      const a = pl[i], b = pl[(i + 1) % pl.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.3) continue;
      const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, nx = -tz, nz = tx;
      for (const k of [1, -1]) {
        let run = 0, other: string | undefined;
        for (let s = 0.05; s < L; s += 0.1) {
          const x = a[0] + tx * s, z = a[1] + tz * s, o = roomAt(x + nx * k * 0.25, z + nz * k * 0.25);
          if (!o || o === r.id || roomAt(x - nx * k * 0.25, z - nz * k * 0.25) !== r.id || g.get(r.id)?.has(o)) { run = 0; continue; }
          rc.set(ro.set(x - nx * k * 0.25, 1, z - nz * k * 0.25), rd.set(nx * k, 0, nz * k));
          if (rc.intersectObjects(blockers, true).length) { run = 0; continue; }
          if (o !== other) { other = o; run = 0; }
          if (++run >= 5) link(r.id, o);
        }
      }
    }
  }
  return g;
}

/** 합친 사본(house-merged) ↔ 벽 조각. userData 에 두지 않는다 — 물체를 복제하면 userData 를 JSON 으로 옮겨 서로 가리키는 값에서 죽는다 */
const partsOf = new WeakMap<THREE.Mesh, { m: THREE.Mesh; y: number; sy: number }[]>();
const viewOf = new WeakMap<THREE.Object3D, THREE.Mesh>();
const mergedViews = new WeakMap<THREE.Object3D, THREE.Mesh[]>();
const viewSig = new WeakMap<THREE.Mesh, string>();
/** 집 묶음의 합친 사본들 */
export function houseMerged(house: THREE.Object3D): THREE.Mesh[] { return mergedViews.get(house) ?? []; }
/** 이 벽 조각을 대신 그리는 합친 사본(없으면 undefined) */
export function mergedViewOf(part: THREE.Object3D): THREE.Mesh | undefined { return viewOf.get(part); }
/** 합친 사본을 지금 조각들에 맞춘다 — 조각의 형상(라이트맵을 구우면 uv1 이 든 새 형상으로 바뀐다) · 재질(라이트맵 사본)이 바뀌었으면 다시 합친다.
 *  쓸 수 없으면 false(조각 재질이 서로 다름 — 반투명 벽 · 굽는 중 일부만 입힘, 조각이 안 보이거나 솟는 중 — 생성 애니메이션) → 조각을 그대로 그린다 */
export function syncMerged(M: THREE.Mesh): boolean {
  const parts = partsOf.get(M);
  if (!parts?.length) return false;
  const mat = parts[0].m.material;
  if (Array.isArray(mat)) return false;
  let sig = mat.uuid, uv1All = true;
  for (const { m, y, sy } of parts) {
    if (m.material !== mat || !m.visible || m.parent !== M.parent || m.scale.y !== sy || m.position.y !== y) return false;
    const u1 = m.geometry.getAttribute('uv1') as THREE.BufferAttribute | undefined;
    if (!u1) uv1All = false;
    sig += `|${m.geometry.uuid}:${u1 ? `${u1.id}.${u1.version}` : '-'}`;
  }
  if (sig !== viewSig.get(M)) {
    const P: number[] = [], N: number[] = [], U: number[] = [], U1: number[] = [];
    for (const { m } of parts) appendGeo(m, P, N, U, uv1All ? U1 : null);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    if (uv1All) geo.setAttribute('uv1', new THREE.Float32BufferAttribute(U1, 2));
    M.geometry.dispose(); M.geometry = geo;
    viewSig.set(M, sig);
  }
  if (M.material !== mat) M.material = mat;
  return true;
}
const _v = new THREE.Vector3(), _nm = new THREE.Matrix3();
/** 메시의 삼각형을 부모 좌표로 옮겨 배열 끝에 붙인다(색인 없는 삼각형 · 위치 · 법선 · uv · uv1) */
function appendGeo(m: THREE.Mesh, P: number[], N: number[], U: number[], U1: number[] | null) {
  m.updateMatrix();
  const src = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
  const pos = src.getAttribute('position'), nor = src.getAttribute('normal'), uv = src.getAttribute('uv'), u1 = src.getAttribute('uv1');
  _nm.getNormalMatrix(m.matrix);
  const flip = m.matrix.determinant() < 0, n0 = P.length / 3;
  for (let i = 0; i < pos.count; i++) {
    _v.fromBufferAttribute(pos, i).applyMatrix4(m.matrix); P.push(_v.x, _v.y, _v.z);
    if (nor) { _v.fromBufferAttribute(nor, i).applyMatrix3(_nm).normalize(); N.push(_v.x, _v.y, _v.z); } else N.push(0, 0, 0);
    U.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
    if (U1) U1.push(u1 ? u1.getX(i) : 0, u1 ? u1.getY(i) : 0);
  }
  // 뒤집힌(거울) 물체 — 삼각형 둘레 방향을 되돌린다
  if (flip) for (let t = n0; t + 2 < P.length / 3; t += 3) for (const [A, w] of [[P, 3], [N, 3], [U, 2], ...(U1 ? [[U1, 2]] : [])] as [number[], number][]) for (let k = 0; k < w; k++) { const a = (t + 1) * w + k, b = (t + 2) * w + k, x = A[a]; A[a] = A[b]; A[b] = x; }
  if (!nor) for (let t = n0; t + 2 < P.length / 3; t += 3) {   // 법선이 없던 것 — 면 법선
    const a = new THREE.Vector3(P[t * 3], P[t * 3 + 1], P[t * 3 + 2]), b = new THREE.Vector3(P[t * 3 + 3], P[t * 3 + 4], P[t * 3 + 5]), c = new THREE.Vector3(P[t * 3 + 6], P[t * 3 + 7], P[t * 3 + 8]);
    const n = b.sub(a).cross(c.sub(a)).normalize(); for (let k = 0; k < 3; k++) { N[(t + k) * 3] = n.x; N[(t + k) * 3 + 1] = n.y; N[(t + k) * 3 + 2] = n.z; }
  }
  if (src !== m.geometry) src.dispose();
}
/** 같은 부모 · 같은 재질 물체 여럿을 하나로(첫 물체 자리에 · 이름 · userData · 그림자 설정은 첫 물체 것). 둘 미만이면 그대로 */
function mergeInto(parent: THREE.Object3D, list: THREE.Mesh[]): THREE.Mesh | null {
  if (list.length < 2 || NO_MERGE) return list[0] ?? null;
  const P: number[] = [], N: number[] = [], U: number[] = [], starts: number[] = [];
  for (const m of list) { starts.push(P.length / 3); appendGeo(m, P, N, U, null); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  // 합치기 전 부품의 첫 꼭짓점 — 라이트맵은 조각을 부품별로 나눈다(spaceao). 한 평면의 부품을 한 조각으로 묶으면 얇은 문선 · 문틀이 문 구멍 전체 네모의 성긴 칸으로
  //   구워져 칸 가운데가 문틀 밖에 놓인다(문틀 안쪽 면이 어둡게 나왔다 — 2026-11-25 합치기 전후 비교)
  geo.userData.partStart = starts;
  const f = list[0], o = new THREE.Mesh(geo, f.material);
  o.name = f.name; o.userData = { ...f.userData }; o.castShadow = f.castShadow; o.receiveShadow = f.receiveShadow; o.visible = f.visible; o.renderOrder = f.renderOrder;
  const at = parent.children.indexOf(f);
  for (const m of list) { m.removeFromParent(); m.geometry.dispose(); }
  parent.add(o);
  if (at >= 0) { parent.children.splice(parent.children.indexOf(o), 1); parent.children.splice(Math.min(at, parent.children.length), 0, o); }
  return o;
}

export type WallSeg = { id: string; a: [number, number]; b: [number, number]; t: number };
/** 점(엔진 m)에서 가장 가까운 벽 마디(중심선 거리) — 없거나 0.5m 넘게 떨어지면 undefined */
export function nearestSeg(segs: WallSeg[], x: number, z: number, max = 0.5): WallSeg | undefined {
  let best: WallSeg | undefined, bd = max;
  for (const s of segs) {
    const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], L2 = dx * dx + dz * dz || 1e-9, t = Math.max(0, Math.min(1, ((x - s.a[0]) * dx + (z - s.a[1]) * dz) / L2));
    const dd = Math.hypot(x - s.a[0] - dx * t, z - s.a[1] - dz * t);
    if (dd < bd) { bd = dd; best = s; }
  }
  return best;
}
/** 조각의 벽 마디 — 겹친 칸('a,b')이면 마디 둘 + houseJoint(둘 다 숨어야 숨는다) */
function setSeg(o: THREE.Object3D, k: string) {
  if (k.includes(',')) { o.userData.houseWall = k.split(','); o.userData.houseJoint = true; } else o.userData.houseWall = k;
}
/** 메시를 삼각형 가운데가 든 벽 마디별로 나눈다(벽 윗면) — 같은 재질 · 이름, userData.houseWall */
function splitBySeg(m: THREE.Mesh, name: string, segOf: (x: number, z: number) => string, quads = false) {
  const src = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
  const pos = src.getAttribute('position'), nor = src.getAttribute('normal');
  const parts = new Map<string, { p: number[]; n: number[] }>();
  // quads — 네모 한 장(삼각형 둘 · 꼭짓점 6개)씩 같은 마디로. 삼각형마다 나누면 모서리 네모의 반쪽이 옆 마디로 가서, 벽 하나를 숨기면 세모가 남는다
  const step = quads ? 6 : 3;
  for (let i = 0; i + step - 1 < pos.count; i += step) {
    let cx = 0, cz = 0;
    for (let j = 0; j < step; j++) { cx += pos.getX(i + j); cz += pos.getZ(i + j); }
    const k = segOf(cx / step, cz / step);
    let b = parts.get(k); if (!b) parts.set(k, b = { p: [], n: [] });
    for (let j = 0; j < step; j++) { b.p.push(pos.getX(i + j), pos.getY(i + j), pos.getZ(i + j)); if (nor) b.n.push(nor.getX(i + j), nor.getY(i + j), nor.getZ(i + j)); }
  }
  m.updateMatrix();
  for (const [k, b] of parts) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
    if (b.n.length) geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); else geo.computeVertexNormals();
    const o = new THREE.Mesh(geo, m.material); o.name = name; o.userData = { ...m.userData }; if (k) setSeg(o, k);
    o.castShadow = m.castShadow; o.receiveShadow = m.receiveShadow; o.matrix.copy(m.matrix); o.matrix.decompose(o.position, o.quaternion, o.scale);
    m.parent!.add(o);
  }
  if (src !== m.geometry) src.dispose();
  m.removeFromParent(); m.geometry.dispose();
}

/** 집 안(바닥이 깔린 사각형들 · 바닥 ~ 천장) — 라이트맵은 이 안을 보는 면만 굽는다. 엔진 좌표 m. 집 모드가 아니면 null */
export function houseInsideBoxes(d: Design): THREE.Box3[] | null {
  if (!d.house || !d.houseAt) return null;
  const at = d.houseAt, H = d.room.h * S;
  const rects = (d.house.floor?.length ? d.house.floor : d.house.rooms.filter((r) => !r.blocked).map((r) => r.poly));
  const out = rects.map((f) => {
    const xs = f.map((p) => (p[0] - at.x) * S), zs = f.map((p) => (p[1] - at.z) * S);
    return new THREE.Box3(new THREE.Vector3(Math.min(...xs) - 0.01, -0.02, Math.min(...zs) - 0.01), new THREE.Vector3(Math.max(...xs) + 0.01, H + 0.02, Math.max(...zs) + 0.01));
  });
  return out.length ? out : null;
}
