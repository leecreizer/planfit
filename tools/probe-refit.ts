// 다시 맞추기 기록 중 화소 자리(x,y 범위) 근처 벽만 — npx vite-node tools/probe-refit.ts <폴더> 이름 x0 y0 x1 y1
import { readFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
const [dir, n, ...bb] = process.argv.slice(2); const [x0, y0, x1, y1] = bb.map(Number);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const b = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} });
const S = b.house.scale;
const nums = (s: string) => (s.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const hit = (s: string) => { const v = nums(s.replace(/^\S+/, '')); for (let i = 0; i + 1 < v.length; i += 2) { const X = v[i] / S, Y = v[i + 1] / S; if (X >= x0 && X <= x1 && Y >= y0 && Y <= y1) return true; } return false; };
console.log('S', S.toFixed(2));
for (const s of (b.debug?.refitLog as string[]) ?? []) if (hit(s)) console.log(' ', s, '→ px', nums(s.replace(/^\S+/, '')).map((v) => Math.round(v / S)).join(','));
for (const q of b.house.walls) { const X = [q.a[0] / S, q.b[0] / S], Y = [q.a[1] / S, q.b[1] / S]; if (Math.max(...X) >= x0 && Math.min(...X) <= x1 && Math.max(...Y) >= y0 && Math.min(...Y) <= y1) console.log('최종', q.id, [...X, ...Y].map(Math.round).join(','), 't', q.t); }
