// 다시 맞추기 기록 전부(화소 좌표 덧붙임) — npx vite-node tools/probe-log.ts <폴더> 이름 [거를 글자]
import { readFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
const [dir, n, f] = process.argv.slice(2);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const b = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} }), S = b.house.scale;
for (const s of (b.debug?.refitLog as string[]) ?? []) if (!f || s.includes(f)) console.log(s.replace(/\[\[(-?\d+),(-?\d+)\],\[(-?\d+),(-?\d+)\]\]/g, (_m, a, c, d, e) => `[${Math.round(+a / S)},${Math.round(+c / S)}→${Math.round(+d / S)},${Math.round(+e / S)}]px`));
for (const q of b.house.walls) if (Math.abs(q.a[0] - q.b[0]) >= 1 && Math.abs(q.a[1] - q.b[1]) >= 1) console.log('최종 사선', q.id, [q.a, q.b].flat().map((v) => Math.round(v / S)).join(','));
