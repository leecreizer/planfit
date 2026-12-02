// 3D 렌더 평면도 부엌 찾기 시험 — npx vite-node tools/probe-render.ts <폴더> [이름…] → {이름}.render.json(화소 상자)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
import type { HouseInfo } from '../src/house';
import { isRenderPlan, readRenderKitchens } from '../src/houseRender';
const [dir, ...names0] = process.argv.slice(2);
const names = names0.length ? names0 : readdirSync(dir).filter((f) => f.endsWith('.rgba')).map((f) => f.slice(0, -5)).sort();
for (const n of names) {
  const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
  const h = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} }).house as unknown as HouseInfo;
  const t0 = Date.now(), r = readRenderKitchens(px, h);
  writeFileSync(`${dir}/${n}.render.json`, JSON.stringify(r.found));
  console.log(`${isRenderPlan(px) ? '렌더' : '선  '} ${n} 부엌 ${r.kitchens.length} ${r.kitchens.map((k) => `[상판${k.marks.counter.length} ${k.area.toFixed(2)}㎡${k.marks.hob ? ' 쿡탑' : ''}${k.marks.sink ? ' 싱크' : ''}]`).join(' ')} (${Date.now() - t0}ms)`);
}
