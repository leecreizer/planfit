// 3D 렌더 평면도 → 벽만 남긴 흑백 그림으로 바꿔 도면 읽기에 넣어 보기 — npx vite-node tools/probe-render-walls.ts <폴더> 이름…
import { readFileSync, writeFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
import { RENDER_WALL_PX, renderToLines, renderWallPx, shrinkPx } from '../src/houseRender';
const [dir, ...names] = process.argv.slice(2);
for (const n of names) {
  const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  let px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
  const wp = renderWallPx(px); if (wp) px = shrinkPx(px, RENDER_WALL_PX / wp);
  const lp = wp ? renderToLines(px) : px;
  console.log(n, '벽 띠', wp, '→', px.w, px.h);
  writeFileSync(`${dir}/${n}.lines.rgba`, Buffer.from(lp.data.buffer));
  const b = buildHouse(scanPlan(lp), { dims: [], texts: {}, boxes: {} });
  writeFileSync(`${dir}/${n}.house2.json`, JSON.stringify(b.house));
  const kinds = (b.house.rooms as { kind: string }[]).reduce((m: Record<string, number>, r) => ((m[r.kind] = (m[r.kind] ?? 0) + 1), m), {});
  console.log(n, '벽', b.house.walls.length, '방', b.house.rooms.length, JSON.stringify(kinds), '문창', b.house.openings.length, b.warnings.slice(0, 2).join(' / '));
}
