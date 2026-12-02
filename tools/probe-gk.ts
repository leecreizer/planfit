// 한 구간 gapKind 여러 설정 — npx vite-node tools/probe-gk.ts <폴더> 이름 h|v c t lo hi S
import { readFileSync } from 'node:fs';
import { gapKind } from '@floorplan/planread/index';
const [dir, n, hv, c, t, lo, hi, S] = process.argv.slice(2);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const l = { horiz: hv === 'h', c: +c, t: +t, pieces: [], gaps: [], xgaps: [] };
for (const [mr, st, l1] of [[2, false, false], [2, true, true], [99, true, true], [3, true, false]] as const) console.log(mr, st, l1, JSON.stringify(gapKind(px, l, +lo, +hi, +S, mr, st, l1)));
// 띠 줄마다 덮은 비율
for (let b = Math.floor(+c - +t / 2) - 3; b <= Math.ceil(+c + +t / 2) + 3; b++) { let k = 0; for (let a = Math.ceil(+lo); a <= +hi; a++) { const x = hv === 'h' ? a : b, y = hv === 'h' ? b : a, i = (y * w + x) * 4; if ((px.data[i] * 299 + px.data[i + 1] * 587 + px.data[i + 2] * 114) / 1000 < 200) k++; } console.log(' 줄', b, (k / (+hi - +lo + 1)).toFixed(2)); }
