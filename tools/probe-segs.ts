// 도면 읽기 단계별 벽 — 화소 벽 조각(segs) · 벽 줄(lines) · 최종 벽 — npx vite-node tools/probe-segs.ts <폴더> 이름
import { readFileSync, writeFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
const [dir, n] = process.argv.slice(2);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const sc = scanPlan(px);
const b = buildHouse(sc, { dims: [], texts: {}, boxes: {} });
writeFileSync(`${dir}/${n}.segs.json`, JSON.stringify({ segs: sc.segs, lines: sc.lines, texts: sc.texts.length, warnings: b.warnings }));
console.log(n, 'segs', sc.segs.length, 'lines', sc.lines.length, 'walls', b.house.walls.length, 'rooms', b.house.rooms.length, b.warnings.join(' / '));
