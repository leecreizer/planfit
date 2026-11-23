// 도면 그림 부엌 읽기 시험 — npx vite-node tools/probe-read.ts <폴더> <이름…>. 폴더에 {이름}.json(집) · {이름}.rgba · {이름}.size(가로 세로) → {이름}.read.json
import { readFileSync, writeFileSync } from 'node:fs';
import { mergeMarks, readKitchenPx } from '../src/houseRead';
(globalThis as { DEBUG_READ?: boolean }).DEBUG_READ = !!process.env.DEBUG_READ;
import { kitchenRoomOf, withKitchenRoom } from '../src/houseKitchen';
import type { HouseInfo } from '../src/house';
const [dir, ...names] = process.argv.slice(2);
for (const n of names) {
  const h0 = JSON.parse(readFileSync(`${dir}/${n}.json`, 'utf-8')) as HouseInfo;
  const h = withKitchenRoom(h0).house, k = kitchenRoomOf(h);
  if (!k) { console.log(n, '주방 없음'); continue; }
  const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  const r = readKitchenPx({ w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) }, h, k.rect);
  writeFileSync(`${dir}/${n}.read.json`, JSON.stringify({ rect: k.rect, ...r, marks: mergeMarks(h.marks, r.marks) }));
  console.log(n, r.notes.join(' '), '| 찾은 것', Object.entries(r.found.reduce((m: Record<string, number>, f) => ((m[f.kind] = (m[f.kind] ?? 0) + 1), m), {})).map(([a, b]) => `${a}${b}`).join(' '));
}
