// 다용도실 안 부엌 기호 읽기 확인 — 사용자 2026-12-02 「다용도실에 부엌장이 있으면 거기도 주방으로 인식해서 장을 배치해」(u17)
//   npx vite-node tools/probe-subutil.ts <폴더> <이름>
import { readFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
import type { HouseInfo } from '../src/house';
import { guessHousePx } from '../src/houseGuess';
import { readKitchenPx } from '../src/houseRead';
import { kitchenHouse, kitchenRoomOf, marksIn } from '../src/houseKitchen';
const [dir, n] = process.argv.slice(2);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const b = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} });
let h = guessHousePx(px, b.house as unknown as HouseInfo).house;
h = kitchenHouse(h).house;
const k = kitchenRoomOf(h);
console.log('주방', k?.room.id, k?.room.name, JSON.stringify(k?.rect));

for (const r of h.rooms) {
  if (!['utility', 'kitchen', 'other', 'balcony'].includes(r.kind)) continue;
  const xs = r.poly.map((q) => q[0]), zs = r.poly.map((q) => q[1]);
  const R = { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) };
  (globalThis as { DEBUG_READ?: boolean; DEBUG_FACE?: boolean }).DEBUG_READ = (globalThis as { DEBUG_FACE?: boolean }).DEBUG_FACE = r.id === process.env.ROOM;
  const rd = readKitchenPx(px, h, R);
  const m = rd ? marksIn(rd.marks, r.poly) : null;
  console.log(r.id, r.kind, r.name, JSON.stringify(R), m ? `상판${m.counter.length} 싱크${JSON.stringify(m.sink ?? null)} 쿡탑${JSON.stringify(m.hob ?? null)} ${JSON.stringify(m.counter)}` : '읽기 없음');
}
