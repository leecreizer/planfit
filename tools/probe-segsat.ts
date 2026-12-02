// 화소 범위 안 벽 조각(segs) — npx vite-node tools/probe-segsat.ts <폴더> 이름 x0 y0 x1 y1
import { readFileSync } from 'node:fs';
import { scanPlan } from '@floorplan/planread/index';
const [dir, n, ...bb] = process.argv.slice(2); const [x0, y0, x1, y1] = bb.map(Number);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const sc = scanPlan({ w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) });
for (const s of sc.segs) if (Math.max(s.a[0], s.b[0]) >= x0 && Math.min(s.a[0], s.b[0]) <= x1 && Math.max(s.a[1], s.b[1]) >= y0 && Math.min(s.a[1], s.b[1]) <= y1) console.log(JSON.stringify(s));
