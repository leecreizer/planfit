// 방 구역이 바깥(그림 가장자리)과 어디로 이어지는지 — npx vite-node tools/probe-leak.ts <폴더> 이름 x y → 지나간 길(화소)을 {이름}.leak.json
import { readFileSync, writeFileSync } from 'node:fs';
import { scanPlan } from '@floorplan/planread/index';
import { blockMask, regions } from '@floorplan/planread/rooms';
const [dir, n, xs, ys] = process.argv.slice(2);
const [w, h] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const sc = scanPlan(px);
const m = blockMask(w, h, sc.lines, [], px), rg = regions(w, h, m);
const s = +ys * w + +xs;
console.log('구역', rg.id[s], rg.id[s] > 0 ? `넓이 ${rg.area[rg.id[s]]}px` : '(바깥)');
// 가장 짧은 길 — 너비 우선
const prev = new Int32Array(w * h).fill(-2); prev[s] = -1; const q = [s]; let end = -1;
for (let qi = 0; qi < q.length; qi++) { const i = q[qi], x = i % w, y = (i - x) / w; if (x === 0 || y === 0 || x === w - 1 || y === h - 1) { end = i; break; }
  for (const j of [i - 1, i + 1, i - w, i + w]) if (j >= 0 && j < w * h && !m[j] && prev[j] === -2) { prev[j] = i; q.push(j); } }
const path: number[][] = []; for (let i = end; i >= 0; i = prev[i]) path.push([i % w, Math.floor(i / w)]);
writeFileSync(`${dir}/${n}.leak.json`, JSON.stringify(path));
console.log('길이', path.length);
