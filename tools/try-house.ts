// 도면 프로젝트가 읽은 집 정보(JSON) → 부엌 설계로 바꿔 보기. npx vite-node tools/try-house.ts <집.json> [설계 저장.json]
// 저장한 설계는 앱의 localStorage 'kitchen-planner.design.v1' 에 넣고 다시 열면 그 주방이 뜬다
import { readFileSync, writeFileSync } from 'node:fs';
import { kitchenOf } from '../src/houseKitchen';
import { defaultDesign } from '../src/plan';
import type { HouseInfo } from '../src/house';
const h = JSON.parse(readFileSync(process.argv[2], 'utf-8')) as HouseInfo;
const r = kitchenOf(h, defaultDesign());
if ('error' in r) console.log('잇기 실패 —', r.error);
else { const d = r.design; if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(d)); console.log(JSON.stringify({ room: d.room, at: d.houseAt, open: d.openWall, layout: d.layout, walls: d.walls, tallOnly: d.tallOnly, fix: d.fix, fridgeAt: d.fridgeAt, island: d.island, ops: d.openings.map((o) => `${o.kind}@${o.wall}:${o.t}+${o.w}`), notes: r.notes })); }
