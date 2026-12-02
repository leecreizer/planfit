// 보조주방 시험 — npx vite-node tools/probe-sub.ts <집.json> <방 id> : 그 방을 보조주방으로 정하고 배치안을 만든다
import { readFileSync } from 'node:fs';
import { setReader, loadCatalog } from '../src/kjlLib';
import { autoPlan } from '../src/autoplan';
import { defaultDesign } from '../src/plan';
import { kitchenOf, subKitchenOf, subKitchenRooms } from '../src/houseKitchen';
import type { HouseInfo } from '../src/house';
setReader(async (p) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
const [file, id] = process.argv.slice(2);
let h = JSON.parse(readFileSync(file, 'utf-8')) as HouseInfo;
h = { ...h, rooms: h.rooms.map((r) => (r.id === id ? { ...r, name: '보조주방', kind: 'kitchen' as const } : r)) };
const main = kitchenOf(h, defaultDesign(), { fromImage: true });
if ('error' in main) throw new Error(main.error);
const hh = main.design.house!;
console.log('보조주방', subKitchenRooms(hh).map((r) => r.id + ' ' + r.name));
for (const r of subKitchenRooms(hh)) {
  const s = subKitchenOf(hh, r.id, main.design);
  if ('error' in s) { console.log('오류', s.error); continue; }
  const d = s.design;
  console.log('설계', JSON.stringify({ room: d.room, layout: d.layout, walls: d.walls, openWall: d.openWall, fix: d.fix, ops: d.openings, notes: s.notes }));
  for (const [nm, v] of [['그대로', {}], ['냉장고 없음', { noFridge: true }], ['I', { layout: 'I' }], ['L', { layout: 'L' }], ['L 냉장고 없음', { layout: 'L', noFridge: true }], ['walls 냉장고없음 벽0', { noFridge: true, walls: [0] }], ['walls 냉장고없음 벽1', { noFridge: true, walls: [1] }]] as const) {
    const cs = autoPlan({ ...d, ...v } as typeof d, cat, 'EO', 1);
    console.log(nm, '배치안', cs.length, cs[0]?.items.map((x) => `${x.key}@${x.wall}:${x.t}+${x.w}`).join(' ') ?? '');
  }
}
