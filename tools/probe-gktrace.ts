// gapKind 후보별 점수 — npx vite-node tools/probe-gktrace.ts <폴더> 이름 h|v c t lo hi S minRows strict line1
import { readFileSync } from 'node:fs';
import { gapKind } from '@floorplan/planread/index';
const [dir, n, hv, c, t, lo, hi, S, mr, st, l1] = process.argv.slice(2);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const l = { horiz: hv === 'h', c: +c, t: +t, pieces: [], gaps: [], xgaps: [] };
(gapKind as unknown as { trace: unknown[] }).trace = [];
console.log(JSON.stringify(gapKind(px, l, +lo, +hi, +S, +mr, st === '1', l1 === '1')));
for (const r of (gapKind as unknown as { trace: Record<string, number>[] }).trace) console.log(' ', Object.entries(r).map(([k, v]) => `${k}=${typeof v === 'number' ? v.toFixed(2) : v}`).join(' '));
