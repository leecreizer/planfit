// 문 종류 가르기 — 여닫이(호 하나) · 양여닫이(양 끝에서 호 둘) · 미닫이(안벽에 창처럼 그린 가는 선 — 방끼리 드나드는 문).
// 사용자 2026-12-04 「도어 구분도 슬라이딩인지 양문인지 여닫이 스윙형인지 구분해서 배치해줘」.
// 도면 읽기(floorplan gapKind)는 문 틈마다 호 하나(경첩 한쪽)만 찾는다 — 양여닫이(현관 큰 짝 + 작은 짝 등)는 한쪽 호만 보고 여닫이가 되고,
//   방 사이 미닫이(침실 ↔ 드레스룸 · 파우더룸 · 서재)는 가는 선 여러 줄이라 「창」이 됐다(샘플 28장: 안벽 창 96개 중 실내 방끼리 17개).
// 그림 화소로 다시 본다:
//   양여닫이 — 양 끝 모두에 벽 면에서 수직으로 뻗은 곧은 문짝 선(여닫이는 경첩 쪽 하나뿐). 두 선 합이 틈의 0.7 ~ 1.7배
//   미닫이   — 창으로 읽힌 개구부인데 양쪽이 다 실내 방(발코니 · 실외기실 · 집 밖이 아님) → 바닥부터 2,100 미닫이 문
import type { HouseInfo, HouseOpening, HouseRoom, P2 } from './house';
import { pxMap, type Px } from './houseRead';

/** 문짝 방식 — 없으면 여닫이 */
export type DoorLeaf = 'double' | 'slide';

const inPoly = (poly: P2[], x: number, z: number) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
};
/** 바깥 공기가 닿는 곳 — 그쪽 창은 창 그대로 */
const OUTDOOR = /발코니|베란다|실외기|테라스|다용도/;

/** 개구부 양쪽 방(벽 면에서 200mm 밖) */
export function sidesOf(h: HouseInfo, o: HouseOpening) {
  const w = h.walls.find((q) => q.id === o.wall)!;
  const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, u = [(w.b[0] - w.a[0]) / L, (w.b[1] - w.a[1]) / L], nr = [-u[1], u[0]];
  const m = o.at + o.w / 2, c = [w.a[0] + u[0] * m, w.a[1] + u[1] * m], off = w.t / 2 + 200;
  const side = (sd: number) => h.rooms.find((r) => !r.blocked && inPoly(r.poly, c[0] + nr[0] * off * sd, c[1] + nr[1] * off * sd));
  return [side(1), side(-1)] as const;
}

const isKitchen = (r?: HouseRoom) => !!r && (r.kind === 'kitchen' || /주방|부엌/.test(r.name ?? ''));
/** 주방에 난 창인가 — 높이는 장 배치가 정하므로(kitchenWindows) 미닫이 문으로 바꾸지 않는다 */
export function kitchenWindow(h: HouseInfo, o: HouseOpening): boolean {
  if (o.kind !== 'window' || !h.walls.some((w) => w.id === o.wall)) return false;
  const [A, B] = sidesOf(h, o);
  return isKitchen(A) || isKitchen(B);
}

/** 끝마다 문짝 선 — 그 끝 가까이(틈 안쪽 15% · 바깥 10%)에서 벽 면부터 수직으로 곧게 뻗은 가는 어두운 선의 가장 긴 것(mm) · 방 쪽.
 *  도면의 열림 호는 원이 아니라(타원 · 곡선 근사 — t1 o3 실측: 가로 35 · 세로 39 화소) 호 맞추기가 흔들려, 곧은 문짝 선으로 가린다 */
export function leafLines(img: Px, h: HouseInfo, o: HouseOpening): { len: number; side: 1 | -1 }[] {
  const w = h.walls.find((q) => q.id === o.wall)!, M = pxMap(h), s = h.scale;
  const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, u = [(w.b[0] - w.a[0]) / L, (w.b[1] - w.a[1]) / L], nr = [-u[1], u[0]];
  const lum = (x: number, z: number) => { x = Math.round(x); z = Math.round(z); if (x < 0 || z < 0 || x >= img.w || z >= img.h) return 255; const i = (z * img.w + x) * 4; return (img.data[i] + img.data[i + 1] + img.data[i + 2]) / 3; };
  const dark = (x: number, z: number) => lum(x, z) < 150;
  const out: { len: number; side: 1 | -1 }[] = [];
  for (const end of [0, 1] as const) {
    const e = end === 0 ? o.at : o.at + o.w, inw = end === 0 ? 1 : -1;
    let best = { len: 0, side: 1 as 1 | -1 };
    for (const sd of [1, -1] as const) for (let a = e - inw * 0.1 * o.w; inw * (a - e) <= 0.15 * o.w; a += inw * s * 0.5) {
      const [cx, cz] = M.toPx(w.a[0] + u[0] * a + nr[0] * sd * w.t / 2, w.a[1] + u[1] * a + nr[1] * sd * w.t / 2), dx = nr[0] * sd, dz = nr[1] * sd;
      let k0 = -1; for (let k = 0; k <= 3; k++) if (dark(cx + dx * k, cz + dz * k)) { k0 = k; break; }
      if (k0 < 0) continue;
      let k = k0; while (k < 400 && dark(cx + dx * k, cz + dz * k)) k++;
      const mm = (k - k0) * s;
      if (mm <= best.len) continue;
      // 가는 선 — 선 1/2 · 3/4 자리에서 벽 방향 ±4 화소 중 어두운 것 4개 이하(굵은 벽 · 칠한 바닥 빼기)
      const thin = [0.5, 0.75].every((t) => { const kk = k0 + (k - k0) * t; let n = 0; for (let j = -4; j <= 4; j++) if (dark(cx + dx * kk + u[0] * j, cz + dz * kk + u[1] * j)) n++; return n <= 4; });
      if (thin) best = { len: mm, side: sd };
    }
    out.push(best);
  }
  return out;
}

/** 문 종류를 가린 집 · 바꾼 개수. 도면 그림(px)이 있을 때 도면 불러오기에서 한 번 */
export function doorStyles(img: Px, h: HouseInfo): { house: HouseInfo; double: number; slide: number } {
  let double = 0, slide = 0;
  const openings = h.openings.map((o): HouseOpening => {
    if (!h.walls.some((q) => q.id === o.wall)) return o;
    if (o.kind === 'door' && !o.leaf && o.w >= 700) {
      // 양 끝에 다 문짝 선(틈의 30% 이상 · 같은 방 쪽)이 있고 둘 합이 틈의 0.7 ~ 1.7배(문짝 선은 틈보다 길게 그려진다)
      const [A, B] = leafLines(img, h, o);
      //   긴 쪽도 틈의 0.9배 이하 — 여닫이는 경첩 쪽 문짝 선이 틈보다 길고(1.1 ~ 1.3배), 반대 끝은 열림 호의 끝(벽에 거의 수직인 0.35배 남짓)이 곧은 선처럼 잡힌다
      //   (샘플 28장: 그렇게 잘못 잡힌 9개가 다 긴 쪽 1.1배 이상, 진짜 양여닫이 nine1 현관은 0.37 + 0.6)
      const lo = Math.min(A.len, B.len), hi = Math.max(A.len, B.len);
      if (lo >= 0.25 * o.w && hi <= 0.9 * o.w && A.side === B.side && lo + hi >= 0.7 * o.w && lo + hi <= 1.4 * o.w) {
        double++; return { ...o, leaf: 'double', side: A.side, hinge: undefined, split: Math.round((A.len / (A.len + B.len)) * 100) / 100 };
      }
      return o;
    }
    // 바닥부터 선 실내 통창만 — 창 아래가 있는 창 · 주방 창(높이를 장 배치가 정한다, kitchenWindows)은 창 그대로
    if (o.kind === 'window' && o.w <= 1800 && !o.sill && !kitchenWindow(h, o)) {
      const [A, B] = sidesOf(h, o);
      if (!A || !B) return o;
      const out = (r: NonNullable<typeof A>) => r.kind === 'balcony' || OUTDOOR.test(r.name ?? '');
      if (out(A) || out(B)) return o;
      slide++;
      return { ...o, kind: 'door', leaf: 'slide', h: 2100, sill: 0, hinge: undefined, side: undefined };
    }
    return o;
  });
  return { house: double || slide ? { ...h, openings } : h, double, slide };
}

/** 도면 읽기 결과(buildScaled)에 문 종류 가르기를 붙인다 — 작업자(planRead.worker) · 화면 스레드(planUpload) 공용 */
export function withDoorStyles(b: { house: HouseInfo; warnings: string[] }, img: Px): { house: HouseInfo; warnings: string[] } {
  const r = doorStyles(img, b.house), note = doorStyleNote(r);
  return note ? { house: { ...r.house, notes: [...r.house.notes, note] }, warnings: [...b.warnings, note] } : b;
}

/** 알림 한 줄 */
export function doorStyleNote(r: { double: number; slide: number }): string | null {
  if (!r.double && !r.slide) return null;
  return `문 종류를 도면 그림으로 가렸습니다 — ${[r.double && `양여닫이 ${r.double}개`, r.slide && `미닫이 ${r.slide}개(방 사이 창으로 읽힌 것)`].filter(Boolean).join(' · ')}`;
}
