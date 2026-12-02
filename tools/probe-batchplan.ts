// 도면 불러오기 일괄 재현 + 자동 배치 안 수(autoPlan) — probe-batch 는 주방 자리만 본다. 앱에서 「이 조건으로는 배치할 수 없습니다」가 뜨는 도면 찾기(u17, 2026-12-01)
// 원래: 도면 불러오기 일괄 재현(AI 없이, 브라우저 없이) — 그림 처리 → 집 → 방 종류 · 주방 자리 → 부엌 설계까지. 어느 도면에서 주방 · 장 배치가 안 되는지 본다.
//   npx vite-node tools/probe-batch.ts <폴더> [이름…] — 폴더에 {이름}.rgba · {이름}.size(가로 세로). 이름이 없으면 폴더 전부
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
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
import { RENDER_WALL_PX, renderToLines, renderWallPx, shrinkPx } from '../src/houseRender';
const [dir, ...names0] = process.argv.slice(2);
const names = names0.length ? names0 : readdirSync(dir).filter((f) => f.endsWith('.rgba')).map((f) => f.slice(0, -5)).sort();
let ok = 0, all = 0;
for (const n of names) {
  const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  if (!names0.length && w > 1200) continue;   // 이름을 안 주면 2D 도면(900px 대)만 — 3D 렌더(2048px)는 지금 다루지 않는다
  let px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
  const wp = renderWallPx(px); if (wp) px = shrinkPx(px, RENDER_WALL_PX / wp);
  const t0 = Date.now(); all++;
  try {
    const b = buildHouse(scanPlan(wp ? renderToLines(px) : px), { dims: [], texts: {}, boxes: {} });
    let h = b.house as unknown as HouseInfo;
    const gs = guessHousePx(px, h); h = gs.house;
    const k = kitchenRoomOf(kitchenHouse(h).house);
    const rd = k && !h.render ? readKitchenPx(px, h, k.rect) : null;
    if (rd) h = { ...h, marks: mergeMarks(h.marks, rd.marks) };
    if (process.env.OUT) writeFileSync(`${dir}/${n}.house.json`, JSON.stringify(h));
    const kinds = h.rooms.reduce((m: Record<string, number>, r) => ((m[r.kind] = (m[r.kind] ?? 0) + 1), m), {});
    const r = kitchenOf(h, defaultDesign(), { fromImage: true });
    const marks = `상판${h.marks?.counter?.length ?? 0} 싱크${h.marks?.sink ? 1 : 0} 쿡탑${h.marks?.hob ? 1 : 0}`;
    if ('error' in r) console.log(`✗ ${n} 방${h.rooms.length} ${JSON.stringify(kinds)} ${marks} — ${r.error} | ${gs.notes.slice(-1)[0] ?? ''}`);
    else { ok++; const d = r.design; const cs = autoPlan(d, cat, 'EO'); console.log(`${cs.length ? '✓' : '△'} 안${cs.length} ${n} 방${h.rooms.length} ${JSON.stringify(kinds)} ${marks} — 주방 ${d.room.w}×${d.room.d} ${d.layout} 섬${d.island ? 1 : 0} (${Date.now() - t0}ms)`); }
  } catch (e) { console.log(`! ${n} 예외 ${String((e as Error).message).slice(0, 120)}`); }
}
console.log(`${ok}/${all} 주방 찾음`);
