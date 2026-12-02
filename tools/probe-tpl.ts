// 글자 표본 만들기 — npx vite-node tools/probe-tpl.ts <폴더> <이름> <덩어리번호:단어:줄수> … → wordread TPL 줄
import { readFileSync } from 'node:fs';
import { scanPlan } from '@floorplan/planread/index';
import { wordFeatures } from '@floorplan/planread/wordread';
const [dir, n, ...picks] = process.argv.slice(2);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const sc = scanPlan(px);
for (const p of picks) {
  const [i, word, k] = p.split(':');
  const fs = wordFeatures(px, sc.texts[+i - 1]);
  const f = fs[(+k || 1) - 1] ?? fs[0];
  console.log(`  ['${word}', '${f.hex}', ${f.a}],   // ${n} T${i}`);
}
