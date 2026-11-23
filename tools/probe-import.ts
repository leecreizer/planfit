// 도면 불러오기 재현(브라우저 없이) — 도면 읽기 원본 집 정보 + 도면 그림 화소 → 주방 네모 → 부엌 그림 읽기 → 기호 합치기 → 엔진 설계.
// main.ts importHouse 와 같은 순서. 도면 읽기(AI)가 같은 그림에서도 부엌 기호를 매번 다르게 주므로(냉장고 자리 = ㄱ자 상판 전체 / 키큰장 / 아일랜드 …)
// 원본 여러 벌을 넣어 결과가 같은지 본다. npx vite-node tools/probe-import.ts <그림.rgba> <가로> <세로> <집1.json> [집2.json …]
import { readFileSync, writeFileSync } from 'node:fs';
import { mergeMarks, readBathsPx, readKitchenPx, readShaftsPx } from '../src/houseRead';
import { guessHousePx } from '../src/houseGuess';
import { kitchenOf, kitchenRoomOf, kitchenHouse } from '../src/houseKitchen';
import { defaultDesign } from '../src/plan';
import type { HouseInfo } from '../src/house';
(globalThis as { DEBUG_READ?: boolean }).DEBUG_READ = !!process.env.DEBUG_READ;
const [rgba, w, hh, ...files] = process.argv.slice(2);
const px = { w: +w, h: +hh, data: new Uint8ClampedArray(readFileSync(rgba)) };
const sigs: string[] = [];
for (const f of files) {
  let h = JSON.parse(readFileSync(f, 'utf-8')) as HouseInfo;
  { const gs = guessHousePx(px, h); h = gs.house; if (gs.notes.length) console.log('   AI 없이:', gs.notes.join(' · ')); }
  const k = kitchenRoomOf(kitchenHouse(h).house);
  if (!k) { console.log(f, '주방 없음'); continue; }
  const rd = readKitchenPx(px, h, k.rect);
  h = { ...h, marks: mergeMarks(h.marks, rd.marks) };
  const sh = readShaftsPx(px, h);
  if (sh.length) h = { ...h, shafts: sh };
  const wet = new Set(readBathsPx(px, h));
  if (wet.size) h = { ...h, rooms: h.rooms.map((r) => (wet.has(r.id) ? { ...r, kind: 'bath' as const, name: '욕실' } : r)) };
  if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(h));   // 합친 집 정보 — 다른 확인 도구에 넘길 때
  const r = kitchenOf(h, defaultDesign(), { fromImage: true });
  if ('error' in r) { console.log(f, '오류', r.error); continue; }
  const d = r.design;
  const sig = JSON.stringify({ room: [d.room.w, d.room.d], open: d.openWall, walls: d.walls, sink: d.fix?.sink, hob: d.fix?.hob, fridgeAt: d.fridgeAt, tallLen: d.tallLen, tallOnly: d.tallOnly, island: d.island ? d.islandCfg.pos : null, len: d.island ? d.islandCfg.len : null, inlets: d.mep?.inlets, shafts: h.shafts?.length ?? 0 });
  sigs.push(sig);
  console.log(f.replace(/^.*[\/]/, ''), '| 네모', JSON.stringify(k.rect), '|', rd.notes.join(' '), '\n   ', sig);
}
console.log(`불러오기 재현 ${sigs.length}벌 · 서로 다른 결과 ${new Set(sigs).size}`);
