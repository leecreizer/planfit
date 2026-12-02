// u17 자동 배치 0안 원인 — 주방 설계(design) 핵심 값과 조건을 바꿔 본 안 수
import { readFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
import type { HouseInfo } from '../src/house';
import { guessHousePx } from '../src/houseGuess';
import { mergeMarks, readKitchenPx } from '../src/houseRead';
import { kitchenHouse, kitchenOf, kitchenRoomOf } from '../src/houseKitchen';
import { defaultDesign } from '../src/plan';
import { setReader, loadCatalog } from '../src/kjlLib';
import { autoPlan } from '../src/autoplan';
setReader(async (p) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
const [dir, n] = process.argv.slice(2);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
let h = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} }).house as unknown as HouseInfo;
h = guessHousePx(px, h).house;
const k = kitchenRoomOf(kitchenHouse(h).house);
const rd = k ? readKitchenPx(px, h, k.rect) : null;
if (rd) h = { ...h, marks: mergeMarks(h.marks, rd.marks) };
const r = kitchenOf(h, defaultDesign(), { fromImage: true });
if ('error' in r) { console.log(r.error); process.exit(); }
const d = r.design as any;
console.log(JSON.stringify({ room: d.room, layout: d.layout, island: d.island, fridge: d.fridge, openings: d.openings, wallsUse: d.walls, pantry: d.pantry, keys: Object.keys(d) }, null, 0).slice(0, 3000));
for (const v of [{}, { island: false }, { layout: 'I' }, { layout: 'L' }, { layout: 'U' }, { island: false, layout: 'L' }]) console.log(JSON.stringify(v), autoPlan({ ...d, ...v }, cat, 'EO').length);
const tries: [string, any][] = [
  ['wall3 창 뺌', { openings: d.openings.filter((o: any) => o.wall !== 3) }],
  ['walls [0,1,2,3]', { walls: [0, 1, 2, 3] }],
  ['walls [2]', { walls: [2] }],
  ['walls [3] 섬X', { walls: [3], island: false }],
  ['창 다 뺌', { openings: [] }],
  ['door 없음', { door: undefined }],
];
for (const [nm, v] of tries) console.log(nm, autoPlan({ ...d, ...v }, cat, 'EO').length);
console.log('door', JSON.stringify(d.door), 'openWall', JSON.stringify(d.openWall), 'wing', JSON.stringify(d.wing), 'fix', JSON.stringify(d.fix)?.slice(0, 300), 'tallLen', d.tallLen, 'runLen', d.runLen, 'fridgeAt', JSON.stringify(d.fridgeAt), 'counter', JSON.stringify(d.counter)?.slice(0, 200));
console.log('---');
for (const [nm, v] of [['runLen 없음', { runLen: undefined }], ['fridgeAt 없음', { fridgeAt: undefined }], ['mep 없음', { mep: undefined, houseMep: undefined, mepRooms: undefined }], ['living 없음', { living: undefined }], ['tallOnly 없음', { tallOnly: undefined }], ['다 없음', { runLen: undefined, fridgeAt: undefined, mep: undefined, houseMep: undefined, mepRooms: undefined }]] as [string, any][]) console.log(nm, autoPlan({ ...d, ...v }, cat, 'EO').length);
console.log('mep', JSON.stringify(d.mep)?.slice(0, 300), 'mepRooms', JSON.stringify(d.mepRooms)?.slice(0, 200), 'houseMep', JSON.stringify(d.houseMep)?.slice(0, 200), 'tallOnly', JSON.stringify(d.tallOnly), 'living', JSON.stringify(d.living)?.slice(0, 200), 'islandCfg', JSON.stringify(d.islandCfg));
const c0 = autoPlan(d, cat, 'EO')[0];
console.log('=== 안', c0?.title, '경고', JSON.stringify(c0?.warnings));
for (const x of c0?.items ?? []) if (x.level !== 'wall') console.log(' ', x.key, x.tag ?? '', x.wall == null ? '아일랜드' : `벽${x.wall}`, x.t, x.w);
