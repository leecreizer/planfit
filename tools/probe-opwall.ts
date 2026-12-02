// 최종 집의 한 벽에서 문 · 창 다시 읽기 — npx vite-node tools/probe-opwall.ts <폴더> 이름 x y (화소, 벽 위 점)
import { readFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
import { detectOpenings } from '@floorplan/planread/openings';
const [dir, n, x0, y0] = process.argv.slice(2);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const b = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} }), S = b.house.scale, X = +x0 * S, Y = +y0 * S;
for (const q of b.house.walls) {
  const hz = Math.abs(q.a[1] - q.b[1]) < 1, k = hz ? 0 : 1, c = hz ? q.a[1] : q.a[0], along = hz ? X : Y, cc = hz ? Y : X;
  if (Math.abs(c - cc) > q.t / 2 + 2 * S || along < Math.min(q.a[k], q.b[k]) || along > Math.max(q.a[k], q.b[k])) continue;
  console.log('벽', q.id, [q.a, q.b].flat().map((v) => (v / S).toFixed(1)).join(','), 't', q.t, '문창', JSON.stringify(b.house.openings.filter((o) => o.wall === q.id)));
  console.log('  다시 읽기', JSON.stringify(detectOpenings(px, { ...b.house, walls: [q], openings: [] })));
}
