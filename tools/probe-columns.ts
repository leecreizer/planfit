// 벽 기둥(막힌 공간) 정리 — 사용자 2026-12-08 「기둥 벽이 이상하게 생성됨」 「서재 기둥 얘기다」 「단차가 있는게 맞아?」 「눈에 확실한 단차가 아니면 평평하게 이어져야」
//   기둥 끝에서 이어 나가는 벽 면과 50mm 이하로 어긋나면 기둥 면을 맞춤(그보다 크면 단차 그대로) · 다른 벽과 이어지는 짧은 조각은 남김(틈 방지) · 끝 막힌 자투리는 버림
// npx vite-node tools/probe-columns.ts
import { readFileSync } from 'node:fs';
import { solidColumns } from '../src/houseScene';
import type { HouseInfo } from '../src/house';

let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };
/** 기둥 [1000..1500]×[1000..2000] — 왼쪽 벽 270(기둥 면 865), 위로 이어 나가는 벽 140(중심 cx) */
function house(cx: number): HouseInfo {
  return {
    v: 1, scale: 1, img: { w: 1, h: 1 }, marks: [], notes: [], openings: [],
    walls: [
      { id: 'L', a: [1000, 1000], b: [1000, 2000], t: 270 },
      { id: 'T', a: [1000, 1000], b: [1500, 1000], t: 140 },
      { id: 'R', a: [1500, 1000], b: [1500, 2120], t: 160 },           // 아래로 40 남는 끝 막힌 자투리
      { id: 'B', a: [1000, 2000], b: [1650, 2000], t: 160 },           // 오른쪽으로 70 남는 조각 — C 와 이어짐
      { id: 'C', a: [1650, 2000], b: [3000, 2000], t: 160 },
      { id: 'U', a: [cx, -1000], b: [cx, 930], t: 140 },               // 기둥 위로 이어 나가는 벽
    ],
    rooms: [{ id: 'col', name: '', kind: 'other', blocked: true, poly: [[1000, 1000], [1500, 1000], [1500, 2000], [1000, 2000]] }],
  } as unknown as HouseInfo;
}
const x0Of = (h: HouseInfo) => Math.min(...h.rooms[0].poly.map((p) => p[0])) - 1;
// 15mm 어긋남 → 맞춤(벽 면 880)
const a = solidColumns(house(950));
ok(Math.abs(x0Of(a) - 880) < 0.5, `15mm 어긋남인데 기둥 면 ${x0Of(a)} (기대 880)`);
// 100mm 어긋남 → 단차 그대로(기둥 면 865)
const b = solidColumns(house(1035));
ok(Math.abs(x0Of(b) - 865) < 0.5, `100mm 어긋남인데 기둥 면 ${x0Of(b)} (기대 865)`);
// 이어지는 짧은 조각은 남고, 끝 막힌 자투리는 버린다
ok(a.walls.some((w) => w.id === 'B~b'), '다른 벽과 이어지는 짧은 조각이 빠져 틈이 남');
ok(!a.walls.some((w) => w.id === 'R~b'), '끝 막힌 자투리가 기둥 밖에 남음');
// 모서리에 끝만 닿은 옆 벽에 문이 있어도 그 변 둘레 벽은 세운다 — 예전엔 「개구부 벽이 남은 변」으로 잘못 세어 변 벽은 잘리고 고리도 없이
//   라이트맵 없는 속 덩어리 면이 드러나 하얗게 떴다(사용자 2026-12-09 「벽이 하얗게 떠버리는 경우」, 나인원한남 u12)
{
  const h = house(1035);
  h.walls.push({ id: 'D', a: [1500, 2000], b: [1500, 3200], t: 160 } as HouseInfo['walls'][number]);
  (h.openings as unknown[]).push({ id: 'o1', wall: 'D', kind: 'door', t: 600, w: 900 });
  const c = solidColumns(h);
  for (const s of ['x0', 'x1', 'z0', 'z1']) ok(c.walls.some((w) => w.id === `col~${s}`), `옆 벽(D) 문 때문에 기둥 ${s} 변 둘레 벽이 빠짐`);
  ok(c.walls.some((w) => w.id === 'D'), '문 달린 옆 벽 D 가 사라짐');
}
// 시험 집 — 모든 기둥 면이 이어 나가는 벽 면과 0 또는 50 초과로만 어긋난다
const hs = JSON.parse(readFileSync('tools/fixtures/house-sample.json', 'utf-8')) as HouseInfo;
const o = solidColumns(hs);
for (const r of o.rooms) {
  if (!r.blocked) continue;
  const xs = r.poly.map((p) => p[0]), zs = r.poly.map((p) => p[1]);
  const f = [Math.min(...xs) - 1, Math.max(...xs) + 1, Math.min(...zs) - 1, Math.max(...zs) + 1];
  for (const w of o.walls) {
    if (/~/.test(w.id)) continue;
    const vert = Math.abs(w.a[0] - w.b[0]) < 1, hz = Math.abs(w.a[1] - w.b[1]) < 1;
    if (vert === hz) continue;
    const k = vert ? 1 : 0, lo = Math.min(w.a[k], w.b[k]), hi = Math.max(w.a[k], w.b[k]);
    const [blo, bhi] = vert ? [f[2], f[3]] : [f[0], f[1]];
    if (hi < blo - 1 || lo > bhi + 1 || (lo >= blo - 1 && hi <= bhi + 1)) continue;
    const c = vert ? w.a[0] : w.a[1];
    for (const [s, ff] of [[-1, vert ? f[0] : f[2]], [1, vert ? f[1] : f[3]]] as const) {
      const d = Math.abs(c + s * w.t / 2 - ff);
      ok(d < 0.5 || d > 50, `시험 집 ${r.id} 기둥 면 ↔ 벽 ${w.id} 면 ${d.toFixed(0)}mm 단차`);
    }
  }
}
console.log(`벽 기둥 정리 확인 ${n} · 어긋남 ${bad}`);
