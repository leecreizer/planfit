// 문 없는 「현관」 — 둘레(벽 중심선)에 문 · 미닫이 · 트임이 하나도 없는 현관 칸은 현관이 아니다. 이름 없는 칸으로 돌린다.
//   현관은 바닥 타일(houseScene) · 분전반 · 중문 · 거실 패널 기준(houseKitchen · houseDoors · houseDoorModels)이라 엉뚱한 칸이 잡히면 여럿이 틀어진다.
//   사용자 2026-12-09 「여기 재질은 왜타일이 들어가있지? 거실인데?」 — 거실 옆 폭 480mm 흰 띠(문 없음, 거실과 가름선으로만 나뉨)가 「현관」으로 저장돼 타일이 깔렸다
//   → 「진행해」(저장된 집에도 적용: 불러올 때 · 도면 불러오기 때 둘 다)
// 개구부가 그 방 것인지는 closedRoomIds(house.ts)와 같게 — 개구부 가운데가 방 둘레에서 벽 두께 절반 + 50mm 안. 창은 드나드는 곳이 아니라 세지 않는다
import type { HouseInfo, P2 } from './house';

const segDist = (p: P2, a: P2, b: P2) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2));
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
};
const inside = (pl: P2[], x: number, z: number) => {
  let c = false;
  for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, zi] = pl[i], [xj, zj] = pl[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; }
  return c;
};

/** 문 없는 현관을 이름 없는 칸으로 — 그 안의 「현관」 글자도 뺀다(도면 편집이 방을 다시 계산할 때 글자로 이름을 되살리지 않게). 바꾼 게 없으면 받은 집 그대로 */
export function doorlessEntries(h: HouseInfo): { house: HouseInfo; n: number } {
  const byId = new Map(h.walls.map((w) => [w.id, w]));
  const ways: { p: P2; t: number }[] = [];
  for (const o of h.openings) {
    if (o.kind === 'window') continue;
    const w = byId.get(o.wall);
    if (!w) continue;
    const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, k = (o.at + o.w / 2) / L;
    ways.push({ p: [w.a[0] + (w.b[0] - w.a[0]) * k, w.a[1] + (w.b[1] - w.a[1]) * k], t: w.t });
  }
  const fake = new Set<string>();
  for (const r of h.rooms) {
    if (r.kind !== 'entry' || r.blocked) continue;
    const onEdge = (m: { p: P2; t: number }) => r.poly.some((a, i) => segDist(m.p, a, r.poly[(i + 1) % r.poly.length]) <= m.t / 2 + 50);
    if (!ways.some(onEdge)) fake.add(r.id);
  }
  if (!fake.size) return { house: h, n: 0 };
  const polys = h.rooms.filter((r) => fake.has(r.id)).map((r) => r.poly);
  return {
    house: {
      ...h,
      rooms: h.rooms.map((r) => (fake.has(r.id) ? { ...r, name: '', kind: 'other' as const } : r)),
      labels: h.labels?.filter((l) => !(/현관/.test(l.name) && polys.some((pl) => inside(pl, l.at[0], l.at[1])))),
    },
    n: fake.size,
  };
}
