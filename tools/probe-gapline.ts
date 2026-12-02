// 한 자리의 벽 줄 · 틈 · 틈 판정 보기 — npx vite-node tools/probe-gapline.ts <폴더> 이름 h|v 줄좌표 lo hi
import { readFileSync } from 'node:fs';
import { scanPlan, gapKind } from '@floorplan/planread/index';
const [dir, n, hv, c0, lo0, hi0] = process.argv.slice(2);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const sc = scanPlan(px);
const C = +c0, LO = +lo0, HI = +hi0;
for (const l of sc.lines) {
  if (l.horiz !== (hv === 'h') || Math.abs(l.c - C) > 6) continue;
  const near = (g: [number, number]) => g[1] >= LO - 30 && g[0] <= HI + 30;
  console.log(`줄 c=${l.c} t=${l.t}`, 'pieces', JSON.stringify(l.pieces.filter(near)), 'gaps', JSON.stringify(l.gaps.filter(near)), 'xgaps', JSON.stringify(l.xgaps.filter(near)), 'lgaps', JSON.stringify((l.lgaps ?? []).filter(near)));
  for (const g of [...l.gaps, ...l.xgaps, ...(l.lgaps ?? [])].filter(near)) for (const S of [20, 28.7]) console.log('  틈', g, 'S', S, JSON.stringify(gapKind(px, l, g[0], g[1], S)), '| 2,false,true', JSON.stringify(gapKind(px, l, g[0], g[1], S, 2, false, true)));
}
console.log('segs near', JSON.stringify(sc.segs.filter((s) => (hv === 'h' ? Math.abs(s.a[1] - C) < 6 : Math.abs(s.a[0] - C) < 6) && (hv === 'h' ? Math.max(s.a[0], s.b[0]) >= LO - 30 && Math.min(s.a[0], s.b[0]) <= HI + 30 : Math.max(s.a[1], s.b[1]) >= LO - 30 && Math.min(s.a[1], s.b[1]) <= HI + 30))));
