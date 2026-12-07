// 문 폭 표준 맞추기 — 도면 읽기는 벽이 끊긴 틈만 재서(문틀 · 벽 끝 선 굵기만큼 빠짐) 문이 실제보다 좁다. 치수 숫자로 축척이 맞는 도면 10장에서도
//   문 틈 가운데값이 500 ~ 860mm(가운데 620)였다(2026-12-04 실측) — 3D 문이 좁아 보인다.
// 사용자 2026-12-04 「저대로 하면 도어 폭도 너무 좁아서 이상한데」 → 표준 크기(방문 900 · 욕실문 800 · 현관문 1,000 — 문틀 안쪽 폭)로 「둘다 진행해」.
// 넓히기만 한다(넓게 읽힌 문 · 양개문은 그대로). 벽 끝(맞닿은 벽 두께) · 가운데 붙은 벽(T자) · 같은 벽의 다른 문 · 창은 비켜, 그 벽의 빈 구간 안에서만 넓힌다.
import type { HouseInfo, HouseOpening, P2 } from './house';

export const DOOR_W = { room: 900, bath: 800, entry: 1000 };
/** 벽 끝 · 다른 벽 · 다른 개구부와 띄울 거리(mm) */
const GAP = 50;

const inPoly = (poly: P2[], x: number, z: number) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
};

/** 문 종류 — 양쪽 방(벽 중심에서 두께 절반 + 200mm 밖) 중 욕실이면 욕실문, 한쪽이 집 밖(방 없음)이거나 현관이면 현관문, 나머지 방문 */
export function doorKind(h: HouseInfo, o: HouseOpening): keyof typeof DOOR_W {
  const w = h.walls.find((q) => q.id === o.wall)!;
  const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, u = [(w.b[0] - w.a[0]) / L, (w.b[1] - w.a[1]) / L], nr = [-u[1], u[0]];
  const m = o.at + o.w / 2, c: P2 = [w.a[0] + u[0] * m, w.a[1] + u[1] * m], off = w.t / 2 + 200;
  const side = (sd: number) => h.rooms.find((r) => !r.blocked && inPoly(r.poly, c[0] + nr[0] * off * sd, c[1] + nr[1] * off * sd));
  const a = side(1), b = side(-1);
  if (a?.kind === 'bath' || b?.kind === 'bath') return 'bath';
  if (!a || !b || a.kind === 'entry' || b.kind === 'entry') return 'entry';
  return 'room';
}

/** 문(kind door)을 표준 폭으로 넓힌 집 · 넓힌 개수 */
export function standardDoors(h: HouseInfo): { house: HouseInfo; n: number } {
  let n = 0;
  const openings = h.openings.map((o) => {
    if (o.kind !== 'door' || o.leaf) return o;   // 양여닫이 · 미닫이는 그린 폭 그대로(houseDoorStyle)
    const w = h.walls.find((q) => q.id === o.wall);
    if (!w) return o;
    const target = DOOR_W[doorKind(h, o)];
    if (o.w >= target) return o;
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, u = [(w.b[0] - w.a[0]) / L, (w.b[1] - w.a[1]) / L];
    // 막힌 구간(벽 위 거리) — 다른 개구부 · 가운데 붙은 벽
    const blocks: [number, number][] = [];
    for (const p of h.openings) if (p !== o && p.wall === o.wall) blocks.push([p.at - GAP, p.at + p.w + GAP]);
    for (const q of h.walls) {
      if (q === w) continue;
      for (const e of [q.a, q.b]) {
        const dx = e[0] - w.a[0], dz = e[1] - w.a[1], along = dx * u[0] + dz * u[1], across = Math.abs(dx * -u[1] + dz * u[0]);
        if (across <= w.t / 2 + 5 && along > 0 && along < L) blocks.push([along - q.t / 2 - GAP, along + q.t / 2 + GAP]);
      }
    }
    // 원래 문이 든 빈 구간
    let lo = (w.ea ?? 0) + GAP, hi = L - (w.eb ?? 0) - GAP;
    for (const [b0, b1] of blocks) {
      if (b1 <= o.at + 1) lo = Math.max(lo, b1);
      else if (b0 >= o.at + o.w - 1) hi = Math.min(hi, b0);
    }
    lo = Math.min(lo, o.at); hi = Math.max(hi, o.at + o.w);
    const nw = Math.min(target, hi - lo);
    if (nw <= o.w + 1) return o;
    const at = Math.min(Math.max(o.at + o.w / 2 - nw / 2, lo), hi - nw);
    n++;
    return { ...o, at: Math.round(at), w: Math.round(nw) };
  });
  return { house: n ? { ...h, openings } : h, n };
}
