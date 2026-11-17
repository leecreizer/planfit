// 집 → 부엌 엔진 잇기 — 합성 시험 집의 주방 · 식당을 엔진 설계(방 크기 · 트인 쪽 · 돌출 · 창 · 트임 · 장 줄 · 싱크 · 쿡탑 · 냉장고 · 반도형 · 인입점)로.
// 사용자 2026-11-16 「초기 셋팅은 도면에 맞춰서 배치 구성해줘」. npx vite-node tools/probe-housekitchen.ts
import { readFileSync } from 'node:fs';
import { kitchenOf } from '../src/houseKitchen';
import { defaultDesign } from '../src/plan';
import type { HouseInfo } from '../src/house';
const h = JSON.parse(readFileSync('tools/fixtures/house-sample.json', 'utf-8')) as HouseInfo;
let n = 0; const bad: string[] = [];
const ok = (c: boolean, m: string) => { n++; if (!c) bad.push(m); };
const near = (a: number | undefined, b: number, tol = 100) => a != null && Math.abs(a - b) <= tol;
const r = kitchenOf(h, defaultDesign());
if ('error' in r) bad.push(`잇기 실패 — ${r.error}`);
else {
  const d = r.design;
  ok(near(d.room.w, 3450) && near(d.room.d, 3725), `방 안쪽 ${d.room.w}×${d.room.d} (기대 3450×3725)`);
  ok(near(d.houseAt?.x, 3675, 1) && near(d.houseAt?.z, 2275, 1), `원점 ${JSON.stringify(d.houseAt)} (기대 3675,2275)`);
  ok(d.openWall === 2, `트인 쪽 ${d.openWall} (기대 2 = 거실 쪽)`);
  const bumps = d.openings.filter((o) => o.kind === 'bump');
  ok(bumps.length === 1 && bumps[0].wall === 0 && near(bumps[0].w, 1700) && near(bumps[0].into, 800) && near(bumps[0].t + bumps[0].w, d.room.w, 1), `돌출 ${JSON.stringify(bumps.map((b) => [b.wall, b.t, b.w, b.into]))} (기대 벽 0 · 오른쪽 구석 · 1700×800)`);
  const win = d.openings.filter((o) => o.kind === 'window');
  ok(win.length === 1 && win[0].wall === 0 && near(win[0].t, 225) && near(win[0].w, 1200), `창 ${JSON.stringify(win.map((o) => [o.wall, o.t, o.w]))} (기대 벽 0 · t 225 · 1200)`);
  const op = d.openings.filter((o) => o.kind === 'open');
  ok(op.length === 1 && op[0].wall === 3 && near(op[0].w, 1400, 150), `트임 ${JSON.stringify(op.map((o) => [o.wall, o.t, o.w]))} (기대 벽 3 · 현관 쪽 약 1400)`);
  ok(d.layout === 'walls' && [0, 1, 3].every((w) => d.walls.includes(w as 0)) && d.walls.length === 3, `구조 ${d.layout} ${JSON.stringify(d.walls)} (기대 walls [3,0,1])`);
  ok(JSON.stringify(d.tallOnly) === '[1]', `키큰장 줄 ${JSON.stringify(d.tallOnly)} (기대 [1])`);
  ok(d.fix?.sink?.wall === 0 && near(d.fix.sink.c, 875), `싱크 ${JSON.stringify(d.fix?.sink)} (기대 벽 0 · 875)`);
  ok(d.fix?.hob?.wall === 3 && near(d.fix.hob.c, 2700), `쿡탑 ${JSON.stringify(d.fix?.hob)} (기대 벽 3 · 2700)`);
  ok(d.fridgeAt?.wall === 1, `냉장고 자리 ${JSON.stringify(d.fridgeAt)} (기대 벽 1)`);
  ok(d.island && d.islandCfg.pos?.rot === 0 && near(d.islandCfg.pos?.z, 1925) && d.islandCfg.len >= 1200, `반도형 ${d.island} ${JSON.stringify(d.islandCfg)} (기대 rot 0 · z 1925 · 길이 1200 이상)`);
  ok(!!d.mep?.inlets?.water && !!d.mep.inlets.drain && !!d.mep.inlets.gas, `인입점 ${JSON.stringify(d.mep?.inlets)} (기대 급수 · 배수 · 가스)`);
  ok(d.house === h, '집 정보가 설계에 붙지 않음');
}
// 부엌 기호 없음 → 자동 배치로 + 알림
const h2 = JSON.parse(JSON.stringify(h)) as HouseInfo; h2.marks = { counter: [] };
const r2 = kitchenOf(h2, defaultDesign());
if ('error' in r2) bad.push(`기호 없는 집 잇기 실패 — ${r2.error}`);
else {
  ok(!r2.design.fix?.sink && !r2.design.fix?.hob && !r2.design.fridgeAt && !r2.design.tallOnly?.length && !r2.design.island, `기호 없는 집에 손잡이가 남음 ${JSON.stringify({ fix: r2.design.fix, fa: r2.design.fridgeAt, t: r2.design.tallOnly, i: r2.design.island })}`);
  ok(r2.notes.some((s) => /부엌이 그려져 있지 않아/.test(s)), `기호 없는 집 알림 없음 ${JSON.stringify(r2.notes)}`);
}
// 주방 방 없음 → 오류
const h3 = JSON.parse(JSON.stringify(h)) as HouseInfo; for (const rm of h3.rooms) if (rm.kind === 'kitchen') { rm.kind = 'bed'; rm.name = '침실'; }
const r3 = kitchenOf(h3, defaultDesign());
ok('error' in r3 && /주방/.test(r3.error), `주방 없는 집이 오류가 아님 ${JSON.stringify(r3).slice(0, 120)}`);
for (const s of bad.slice(0, 16)) console.log(' ', s);
console.log(`집 주방 잇기 ${n} · 어긋남 ${bad.length}`);
