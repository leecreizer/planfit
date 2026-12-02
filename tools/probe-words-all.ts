// 모든 도면 글자 이름 — npx vite-node tools/probe-words-all.ts <폴더> → 한 줄씩(전후 비교용)
import { readFileSync, readdirSync } from 'node:fs';
import { scanPlan } from '@floorplan/planread/index';
import { readRoomNames } from '@floorplan/planread/wordread';
const [dir] = process.argv.slice(2);
for (const f of readdirSync(dir).filter((x) => x.endsWith('.rgba') && !x.includes('.lines')).sort()) {
  const n = f.slice(0, -5);
  const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  if (w > 1200) continue;   // 2D 도면만(네이버 2D = 900px 대)
  const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
  const sc = scanPlan(px);
  console.log(n, readRoomNames(px, sc.texts).map((x, i) => `${i + 1}:${x ?? '-'}`).join(' '));
}
