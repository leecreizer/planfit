// 집 → 부엌 엔진 잇기 — 합성 시험 집의 주방 · 식당을 엔진 설계(방 크기 · 트인 쪽 · 돌출 · 창 · 트임 · 장 줄 · 싱크 · 쿡탑 · 냉장고 · 반도형 · 인입점)로.
// 사용자 2026-11-16 「초기 셋팅은 도면에 맞춰서 배치 구성해줘」. npx vite-node tools/probe-housekitchen.ts
import { readFileSync } from 'node:fs';
import { kitchenOf } from '../src/houseKitchen';
import { mergeMarks } from '../src/houseRead';
import { defaultDesign, normalizeDesign } from '../src/plan';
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
  ok(d.island && d.islandCfg.pos?.rot === 0 && near(d.islandCfg.pos?.z, 1925) && d.islandCfg.len >= 600, `반도형 ${d.island} ${JSON.stringify(d.islandCfg)} (기대 rot 0 · z 1925 · 길이 600 이상 — 도면 길이대로, 2026-11-18)`);
  // 급수 · 배수는 싱크 자리에서 벽을 따라 300 띄워 나란히(겹치지 않게), 가스는 쿡탑 한가운데에 고정하지 않는다(발코니가 없으면 자동), 분전반은 현관 쪽 벽(2026-11-19)
  const iw = d.mep?.inlets?.water, idr = d.mep?.inlets?.drain;
  ok(!!iw && !!idr && Math.abs(Math.hypot(iw.x - idr.x, iw.z - idr.z) - 300) < 2 && !!d.mep?.inlets?.panel && d.mepRooms?.some((r) => r.name === '현관') === true, `인입점 ${JSON.stringify(d.mep?.inlets)} · 붙일 공간 ${JSON.stringify(d.mepRooms?.map((r) => r.name))} (기대 급수 · 배수 300 떨어짐 · 분전반은 현관 벽)`);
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
// 주방 방도 부엌 기호도 없음 → 오류(기호가 있으면 그 자리로 주방 범위를 잡는다 — withKitchenRoom, 2026-11-17)
const h3 = JSON.parse(JSON.stringify(h)) as HouseInfo; for (const rm of h3.rooms) if (rm.kind === 'kitchen') { rm.kind = 'bed'; rm.name = '침실'; }
h3.marks = { counter: [] };
const r3 = kitchenOf(h3, defaultDesign());
ok('error' in r3 && /주방/.test(r3.error), `주방 없는 집이 오류가 아님 ${JSON.stringify(r3).slice(0, 120)}`);
// 복도 팔이 붙은 ㄱ자 주방 — 도면 읽기가 복도(현관 → 침실 앞)와 주방을 한 방으로 준 집. 엔진 방은 부엌 기호가 있는 쪽만, 복도는 따로 방 + 가름선
//   (사용자 도면 2026-11-18 — 테두리 네모가 침실 블록까지 덮어 진짜 주방 위 벽이 돌출 옆면이 되고 「정면 벽 1,250」 · 장은 오른쪽 벽 쿡탑 · 싱크뿐)
{
  const wall = (id: string, a: [number, number], b: [number, number]) => ({ id, a, b, t: 200 });
  const hL: HouseInfo = {
    v: 1, scale: 10, img: { w: 800, h: 1300 }, notes: [], openings: [],
    walls: [wall('a', [0, 0], [1400, 0]), wall('b', [0, 0], [0, 12000]), wall('c', [1400, 0], [1400, 4000]), wall('d', [1400, 4000], [6800, 4000]), wall('e', [6800, 4000], [6800, 6000]),
      wall('f', [4500, 6000], [6800, 6000]), wall('g', [4500, 6000], [4500, 12000]), wall('i', [0, 12000], [4500, 12000])],
    rooms: [
      { id: 'k', name: '주방/식당', kind: 'kitchen', poly: [[0, 0], [1400, 0], [1400, 4000], [6800, 4000], [6800, 6000], [4500, 6000], [4500, 6600], [0, 6600]] },
      { id: 'l', name: '거실', kind: 'living', poly: [[0, 6600], [4500, 6600], [4500, 12000], [0, 12000]] },
    ],
    marks: { counter: [[[1500, 4150], [5000, 4150], [5000, 4750], [1500, 4750]]], sink: [4000, 4450], hob: [2500, 4450] },
    splits: [[[0, 6600], [4500, 6600]]],
    labels: [{ name: '주방/식당', at: [3500, 5300] }, { name: '거실', at: [2200, 9000] }],
  };
  const rL = kitchenOf(hL, defaultDesign());
  if ('error' in rL) bad.push(`복도 팔 주방 잇기 실패 — ${rL.error}`);
  else {
    const dL = rL.design, hh = dL.house!;
    ok(near(dL.room.w, 6600) && near(dL.room.d, 2500), `복도 팔 — 방 안쪽 ${dL.room.w}×${dL.room.d} (기대 6600×2500 — 복도 4,000 은 빼고)`);
    ok(near(dL.houseAt?.x, 100, 1) && near(dL.houseAt?.z, 4100, 1), `복도 팔 — 원점 ${JSON.stringify(dL.houseAt)} (기대 100,4100)`);
    ok(dL.openWall === 2, `복도 팔 — 트인 쪽 ${dL.openWall} (기대 2 = 거실 쪽)`);
    ok(dL.walls.includes(0), `복도 팔 — 장 줄 ${JSON.stringify(dL.walls)} (기대 위 벽 0 포함 — 도면 상판 자리)`);
    ok(dL.fix?.sink?.wall === 0 && dL.fix?.hob?.wall === 0, `복도 팔 — 싱크 · 쿡탑 ${JSON.stringify(dL.fix)} (기대 둘 다 벽 0)`);
    const bL = dL.openings.filter((o) => o.kind === 'bump');
    ok(bL.length === 1 && bL[0].wall === 2 && near(bL[0].into, 600, 150) && near(bL[0].w, 2300, 150), `복도 팔 — 돌출 ${JSON.stringify(bL.map((b) => [b.wall, b.t, b.w, b.into]))} (기대 아래 벽 오른쪽 구석 2300×600 하나)`);
    // 저장했다 다시 열어도(설계 정리 normalizeDesign) 트인 쪽의 돌출은 그 벽에 남아야 한다 — 예전엔 「트인 벽 위 개구부」로 보고 옆 벽으로 옮겨,
    //   발코니 칸이 막던 옆 벽 끝이 풀려 장이 발코니 벽을 뚫고 놓였다(사용자 2026-11-19 「부엌장이 벽을 뚫고 배치되는데 왜그러지?」)
    { const nb = normalizeDesign(JSON.parse(JSON.stringify(dL))).openings.filter((o) => o.kind === 'bump'); ok(nb.length === 1 && nb[0].wall === 2 && nb[0].t === bL[0]?.t && nb[0].w === bL[0]?.w, `복도 팔 — 다시 연 뒤 돌출 ${JSON.stringify(nb.map((b) => [b.wall, b.t, b.w, b.into]))} (기대 그대로 벽 2)`); }
    const kr2 = hh.rooms.find((r) => r.kind === 'kitchen'), hall = hh.rooms.find((r) => r.name === '복도');
    ok(!!kr2 && Math.min(...kr2.poly.map((p) => p[1])) === 4000, `복도 팔 — 주방 방 위 끝 ${kr2 && Math.min(...kr2.poly.map((p) => p[1]))} (기대 4000)`);
    ok(!!hall && Math.min(...hall.poly.map((p) => p[1])) === 0 && Math.max(...hall.poly.map((p) => p[1])) === 4000 && Math.max(...hall.poly.map((p) => p[0])) === 1400, `복도 팔 — 복도 방 ${JSON.stringify(hall?.poly)} (기대 0,0 ~ 1400,4000)`);
    ok(!!hh.splits?.some(([a, b]) => a[1] === 4000 && b[1] === 4000 && Math.min(a[0], b[0]) === 0 && Math.max(a[0], b[0]) === 1400), `복도 팔 — 가름선 ${JSON.stringify(hh.splits)} (기대 z 4000 · x 0~1400)`);
    ok(!!hh.labels?.some((l) => l.name === '복도' && l.at[1] < 4000), `복도 팔 — 복도 이름 글자 ${JSON.stringify(hh.labels)}`);
    ok(hL.rooms.length === 2 && !hL.labels!.some((l) => l.name === '복도'), '복도 팔 — 넘겨받은 집 정보를 고쳐 씀(새 집 정보로 돌려줘야 한다)');
  }
}
// 정면 키큰장 + ㄱ자 하부 · 상부장 + 따로 선 아일랜드(사용자 도면 2026-11-19 「싱크볼 위치가 제대로 인식 안됐어 — ㄱ자이고 아일랜드 추가형」 · 「전면장에 키큰장이고 ㄱ자형태로 하부 상부장」)
{
  const wall = (id: string, a: [number, number], b: [number, number]) => ({ id, a, b, t: 200 });
  const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const top = box(3900, 100, 5900, 790), right = box(5900, 770, 6670, 1700), isl = box(2960, 2090, 4430, 2780), tall = box(1440, 100, 3890, 790);
  // 합치기 — 도면 읽기가 ㄱ자 상판 전체를 감싼 상자를 「냉장고 자리」로 준 일: 그 안에 싱크 · 쿡탑이 있으면 냉장고 자리가 아니고, 싱크가 든 상판은 지우지 않는다
  const mg = mergeMarks({ counter: [], fridge: box(3900, 100, 6670, 1700) }, { counter: [top, right], sink: [6200, 1200], hob: [4960, 490] });
  ok(mg.counter.length === 2, `합치기 — 상판 ${mg.counter.length}줄 (기대 2 — 싱크가 든 오른쪽 벽 상판이 남아야 한다)`);
  ok(!mg.fridge, `합치기 — 싱크 · 쿡탑이 든 상자가 냉장고 자리로 남음 ${JSON.stringify(mg.fridge)}`);
  const mg2 = mergeMarks({ counter: [], fridge: tall }, { counter: [top, right], sink: [6200, 1200], hob: [4960, 490] });
  ok(!!mg2.fridge && mg2.counter.length === 2, `합치기 — 기호 없는 키큰장 상자는 냉장고 자리로 남아야 ${JSON.stringify(mg2.fridge)}`);
  const hT: HouseInfo = {
    v: 1, scale: 10, img: { w: 700, h: 800 }, notes: [], openings: [],
    walls: [wall('a', [0, 0], [6800, 0]), wall('b', [6800, 0], [6800, 8000]), wall('c', [0, 8000], [6800, 8000]), wall('d', [0, 0], [0, 8000])],
    rooms: [
      { id: 'k', name: '주방/식당', kind: 'kitchen', poly: box(0, 0, 6800, 2700) },
      { id: 'l', name: '거실', kind: 'living', poly: box(0, 2700, 6800, 8000) },
    ],
    marks: { counter: [top, right, isl], sink: [6200, 1200], hob: [4960, 490], fridge: tall },
    splits: [[[0, 2700], [6800, 2700]]],
    labels: [{ name: '주방/식당', at: [3000, 1500] }, { name: '거실', at: [3000, 5000] }],
  };
  const rT = kitchenOf(hT, defaultDesign(), { fromImage: true });
  if ('error' in rT) bad.push(`키큰장 + ㄱ자 + 아일랜드 잇기 실패 — ${rT.error}`);
  else {
    const dT = rT.design;
    ok(dT.openWall === 2 && JSON.stringify(dT.walls) === '[0,1]', `ㄱ자 — 트인 쪽 ${dT.openWall} · 장 줄 ${JSON.stringify(dT.walls)} (기대 2 · [0,1])`);
    ok(dT.fix?.sink?.wall === 1 && near(dT.fix.sink.c, 1100), `ㄱ자 — 싱크 ${JSON.stringify(dT.fix?.sink)} (기대 오른쪽 벽 1 · 1100)`);
    ok(dT.fix?.hob?.wall === 0 && near(dT.fix.hob.c, 4860), `ㄱ자 — 쿡탑 ${JSON.stringify(dT.fix?.hob)} (기대 위 벽 0 · 4860)`);
    ok(dT.fridgeAt?.wall === 0 && dT.fridgeAt.end === 'start' && !dT.tallOnly?.length, `ㄱ자 — 키큰장 자리 ${JSON.stringify(dT.fridgeAt)} · 키큰장 줄 ${JSON.stringify(dT.tallOnly)} (기대 위 벽 시작 끝 · 키큰장만 있는 줄 없음)`);
    ok(dT.island && dT.islandCfg.pos?.rot === 0 && near(dT.islandCfg.pos?.x, 3595) && near(dT.islandCfg.pos?.z, 2335, 150) && near(dT.islandCfg.len, 1470), `ㄱ자 — 아일랜드 ${dT.island} ${JSON.stringify(dT.islandCfg)} (기대 따로 선 아일랜드 · 가운데 3595,2335 · 길이 1470)`);
    ok(!rT.notes.some((s) => /뺐습니다/.test(s)), `ㄱ자 — 아일랜드를 뺐다는 알림 ${JSON.stringify(rT.notes)}`);
    ok(dT.tallLen === 2450, `ㄱ자 — 키큰장 길이 ${dT.tallLen} (기대 2450 — 도면 상자 길이)`);
    // 가름선(2700) 밖에 걸친 아일랜드(2780 까지) — 주방 범위를 아일랜드 끝까지 넓힌다(거실도 같이). 받은 집은 그대로
    const kT = dT.house!.rooms.find((r) => r.kind === 'kitchen')!, lT = dT.house!.rooms.find((r) => r.kind === 'living')!;
    ok(Math.max(...kT.poly.map((p) => p[1])) === 2780 && Math.min(...lT.poly.map((p) => p[1])) === 2780 && near(dT.room.d, 2680, 1), `ㄱ자 — 주방 아래 끝 ${Math.max(...kT.poly.map((p) => p[1]))} · 거실 위 끝 ${Math.min(...lT.poly.map((p) => p[1]))} · 깊이 ${dT.room.d} (기대 2780 · 2780 · 2680)`);
    ok(!!dT.house!.splits?.some(([a, b]) => a[1] === 2780 && b[1] === 2780) && hT.splits![0][0][1] === 2700 && hT.rooms[0].poly[2][1] === 2700, `ㄱ자 — 가름선 ${JSON.stringify(dT.house!.splits)} (기대 2780 으로 옮김 · 받은 집은 2700 그대로)`);
  }
}
// 주방과 문으로 이어진 공간 — 발코니 · 다용도실이 아니어도(이름 없는 칸) 보일러 · 가스 인입은 그 공간 안 벽에(사용자 2026-11-19 「발코니가 아니더라도 부엌과 연결된 공간이 있으면 거기에 배치해야돼」)
{
  const wall = (id: string, a: [number, number], b: [number, number]) => ({ id, a, b, t: 200 });
  const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const hU: HouseInfo = {
    v: 1, scale: 10, img: { w: 900, h: 800 }, notes: [],
    openings: [{ id: 'dr', wall: 'b', at: 1900, w: 700, kind: 'door' }],
    walls: [wall('a', [0, 0], [8800, 0]), wall('b', [6800, 0], [6800, 8000]), wall('c', [0, 8000], [6800, 8000]), wall('d', [0, 0], [0, 8000]), wall('e', [8800, 0], [8800, 2700]), wall('f', [6800, 2700], [8800, 2700])],
    rooms: [
      { id: 'k', name: '주방/식당', kind: 'kitchen', poly: box(0, 0, 6800, 2700) },
      { id: 'l', name: '거실', kind: 'living', poly: box(0, 2700, 6800, 8000) },
      { id: 'x', name: '', kind: 'other', poly: box(6800, 0, 8800, 2700) },
    ],
    marks: { counter: [box(1000, 100, 5000, 790)], sink: [2000, 400], hob: [4000, 400] },
    splits: [[[0, 2700], [6800, 2700]]],
    labels: [{ name: '주방/식당', at: [3000, 1500] }, { name: '거실', at: [3000, 5000] }],
  };
  const rU = kitchenOf(hU, defaultDesign());
  if ('error' in rU) bad.push(`연결 공간 잇기 실패 — ${rU.error}`);
  else {
    const dU = rU.design, bo = dU.mep?.inlets?.boiler, ga = dU.mep?.inlets?.gas;
    // 연결 공간 오른쪽 바깥벽(x 8800) 안쪽 면 = 집 8700 → 부엌 좌표 8600, 문(z 2250)에서 먼 위 끝에서 350 → 집 z 350 → 부엌 z 250. 가스는 500 더 아래
    ok(!!bo && near(bo.x, 8600, 5) && near(bo.z, 250, 5), `연결 공간 — 보일러 ${JSON.stringify(bo)} (기대 그 공간 안 오른쪽 바깥벽 8600,250)`);
    ok(!!ga && near(ga.x, 8600, 5) && near(ga.z, 750, 5), `연결 공간 — 가스 인입 ${JSON.stringify(ga)} (기대 8600,750)`);
    ok(dU.mepRooms?.length === 1 && dU.mepRooms[0].name === '연결 공간', `연결 공간 — 붙일 공간 ${JSON.stringify(dU.mepRooms?.map((r) => r.name))}`);
    ok(rU.notes.filter((s) => /보일러 · 가스 인입 · 환기장치는 주방과 문으로 이어진/.test(s)).length === 1, `연결 공간 — 알림 ${JSON.stringify(rU.notes)}`);
  }
}
// 복도 + 통로 + 거실 = 거실 한 공간 — 복도 벽이 주방 안으로 들어와 끝난 집. 주방은 그 벽 끝에서 잘리고, 떼어 낸 통로 · 복도는 거실에 합친다
//   (사용자 2026-11-19 「거실은 모든 복도와 연결된다 끊어지면 안돼」 · 「복도도 거실로 봐야함」)
{
  const wall = (id: string, a: [number, number], b: [number, number]) => ({ id, a, b, t: 200 });
  const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const hV: HouseInfo = {
    v: 1, scale: 10, img: { w: 700, h: 1200 }, notes: [], openings: [],
    walls: [wall('a', [0, 0], [1400, 0]), wall('b', [0, 0], [0, 12000]), wall('c', [1400, 0], [1400, 4800]), wall('d', [1400, 4000], [6800, 4000]), wall('e', [6800, 4000], [6800, 12000]), wall('i', [0, 12000], [6800, 12000])],
    rooms: [
      { id: 'k', name: '주방/식당', kind: 'kitchen', poly: [[0, 0], [1400, 0], [1400, 4000], [6800, 4000], [6800, 6600], [0, 6600]] },
      { id: 'l', name: '거실', kind: 'living', poly: box(0, 6600, 6800, 12000) },
    ],
    marks: { counter: [box(1500, 4100, 6000, 4790)], sink: [4000, 4450], hob: [2500, 4450] },
    splits: [[[0, 6600], [6800, 6600]]],
    labels: [{ name: '주방/식당', at: [4000, 5300] }, { name: '거실', at: [3000, 9000] }],
  };
  const rV = kitchenOf(hV, defaultDesign());
  if ('error' in rV) bad.push(`복도 → 거실 잇기 실패 — ${rV.error}`);
  else {
    const dV = rV.design, hh = dV.house!, kV = hh.rooms.find((r) => r.kind === 'kitchen')!, lV = hh.rooms.find((r) => r.kind === 'living')!;
    ok(!hh.rooms.some((r) => r.name === '복도') && hh.rooms.length === 2, `복도 → 거실 — 방 ${JSON.stringify(hh.rooms.map((r) => r.name))} (기대 주방 · 거실 둘, 복도 방 없음)`);
    ok(Math.min(...kV.poly.map((p) => p[0])) === 1400 && Math.min(...kV.poly.map((p) => p[1])) === 4000 && near(dV.room.w, 5200, 1), `복도 → 거실 — 주방 ${JSON.stringify(kV.poly)} · 폭 ${dV.room.w} (기대 x 1400 부터 · 폭 5200)`);
    ok(Math.min(...lV.poly.map((p) => p[1])) === 0 && Math.min(...lV.poly.map((p) => p[0])) === 0 && Math.max(...lV.poly.map((p) => p[1])) === 12000, `복도 → 거실 — 거실 ${JSON.stringify(lV.poly)} (기대 복도 위 끝 z 0 까지 한 공간)`);
    ok(!hh.labels?.some((l) => l.name === '복도') && rV.notes.some((s) => /거실로 보았습니다/.test(s)), `복도 → 거실 — 이름 글자 ${JSON.stringify(hh.labels?.map((l) => l.name))} · 알림 ${JSON.stringify(rV.notes)}`);
    ok(hV.rooms.length === 2 && hV.rooms[0].poly.length === 6, '복도 → 거실 — 넘겨받은 집 정보를 고쳐 씀');
  }
}
// 예전 저장본 — 집 전체 설비 자리에 방 가운데(c)가 없던 형식(2026-11-19 오전에 불러와 저장된 설계). 설비 계산이 멈추면 페이지를 열 때도 · 도면을 다시 불러올 때도
//   「도면을 읽지 못했습니다 — Cannot read properties of undefined (reading '0')」가 났다(사용자 탭에서 확인). 가운데가 없으면 에어컨 벽 자리로 대신한다
{
  const { setReader, loadCatalog } = await import('../src/kjlLib');
  const { autoPlan } = await import('../src/autoplan');
  const { mepOf } = await import('../src/mep');
  setReader(async (p: string) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
  const cat = await loadCatalog();
  const dO = { ...defaultDesign(), houseMep: { rooms: [{ name: '침실', kind: 'bed', ac: { p: [5000, 1000], n: [-1, 0] }, lan: { p: [5000, 2000], n: [-1, 0] } }], baths: [] } } as unknown as Parameters<typeof mepOf>[0];
  const cO = autoPlan(dO, cat, 'EO')[0];
  let err = '';
  try { const m = mepOf(dO, cO); if (m.runs.some((r) => r.pts.some((q) => q.some((v) => !Number.isFinite(v))))) err = '좌표에 숫자 아닌 값'; } catch (e) { err = String((e as Error).message ?? e); }
  ok(!err, `예전 저장본(방 가운데 없음)으로 설비 계산이 멈춤 — ${err}`);
}
// 천장형 시스템 에어컨은 창문 앞 천장에 — 붙박이장 플래너 룰: 창 벽 면에서 가운데까지 750 · 긴 쪽(1,410)이 창과 나란히 · 바람 나오는 쪽이 방 안.
//   창을 못 읽은 방은 바깥벽 앞(win 아님). 사용자 2026-11-19 「천장형 시스템 에어컨은 … 배치위치는 창문 앞쪽이야 룰을 따라」
{
  const { houseAcAt, houseVentAt } = await import('../src/plan');
  const r2 = kitchenOf(h, defaultDesign());
  if (!('error' in r2)) {
    const d = r2.design, at = d.houseAt!, rooms = d.houseMep?.rooms ?? [];
    ok(rooms.length >= 3 && rooms.every((x) => x.acC), `에어컨 자리 없는 방 — ${rooms.filter((x) => !x.acC).map((x) => x.name).join(' · ')} (방 ${rooms.length})`);
    ok(rooms.some((x) => x.kind === 'living' && x.acC?.win), '거실 에어컨이 창문 앞이 아님(시험 집 거실에는 3,000 창이 있다)');
    for (const x of rooms) {
      if (!x.acC) continue;
      const p = [x.acC.p[0] + at.x, x.acC.p[1] + at.z], nn = x.acC.n, hz = nn[0] === 0;       // hz = 가로벽 앞
      // 에어컨 뒤(바람 반대쪽) 750 에 벽 면이 있고, 창문 앞이면 그 벽에 창(또는 발코니 문)이 몸체 폭 안에 걸쳐 있다
      const back = h.walls.filter((w) => (hz ? Math.abs(w.a[1] - w.b[1]) < 1 : Math.abs(w.a[0] - w.b[0]) < 1)).map((w) => {
        const c = hz ? w.a[1] : w.a[0], lat = hz ? p[0] : p[1], lo = Math.min(hz ? w.a[0] : w.a[1], hz ? w.b[0] : w.b[1]), hi = Math.max(hz ? w.a[0] : w.a[1], hz ? w.b[0] : w.b[1]);
        const face = c + (hz ? nn[1] : nn[0]) * (w.t / 2), dist = ((hz ? p[1] : p[0]) - face) * (hz ? nn[1] : nn[0]);
        return { w, lo, hi, lat, dist };
      }).filter((q) => q.lat >= q.lo - 1 && q.lat <= q.hi + 1 && Math.abs(q.dist - 750) <= 2);
      ok(back.length > 0, `${x.name} 에어컨 뒤 750 에 벽 면이 없음 — ${JSON.stringify(x.acC)}`);
      if (x.acC.win) ok(back.some((q) => h.openings.some((o) => o.wall === q.w.id && o.kind !== 'open' && (() => { const a0 = Math.min(hz ? q.w.a[0] : q.w.a[1], hz ? q.w.b[0] : q.w.b[1]); const fwd = (hz ? q.w.b[0] - q.w.a[0] : q.w.b[1] - q.w.a[1]) > 0; const s0 = fwd ? a0 + o.at : q.hi - o.at - o.w; return s0 < q.lat + 705 && s0 + o.w > q.lat - 705; })())), `${x.name} 에어컨이 창문 앞이라는데 그 벽 몸체 폭 안에 창이 없음 — ${JSON.stringify(x.acC)}`);
      const a = houseAcAt(x), v = houseVentAt(x);
      ok(Math.hypot(v[0] - a.p[0], v[1] - a.p[1]) >= 900 - 1, `${x.name} 환기구가 에어컨에 붙음 — ${Math.round(Math.hypot(v[0] - a.p[0], v[1] - a.p[1]))}`);
    }
  }
}
// 실외기 자리 — ① 실외기실 ② 발코니 · 베란다 ③ 바깥벽에 닿은 이름 없는 공간. 놓은 자리는 그 공간 안, 벽에서 100 + 몸통 깊이 절반
//   (사용자 2026-11-19 「실외기는 실외기실, 발코니, 베란다 등에 배치해 정 없으면 외벽과 가까운 공간에 공간설정이 안된 공간에 추가해」)
{
  const { inside: inP } = await import('../src/houseKitchen');
  const { mepOf } = await import('../src/mep');
  const { setReader, loadCatalog } = await import('../src/kjlLib');
  const { autoPlan } = await import('../src/autoplan');
  setReader(async (p: string) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
  const cat = await loadCatalog();
  const od = (hh: HouseInfo) => { const r3 = kitchenOf(hh, defaultDesign()); return 'error' in r3 ? null : { d: r3.design, o: r3.design.houseMep?.outdoor, at: r3.design.houseAt! }; };
  const inRoom = (hh: HouseInfo, id: string, x: { o?: { p: [number, number] }; at: { x: number; z: number } }) => !!x.o && inP(hh.rooms.find((r) => r.id === id)!.poly, x.o.p[0] + x.at.x, x.o.p[1] + x.at.z);
  // ② 발코니(시험 집 r12)
  const a = od(h);
  ok(!!a?.o && a.o.where === '발코니' && inRoom(h, 'r12', a), `실외기가 발코니에 없음 — ${JSON.stringify(a?.o)}`);
  // ① 실외기실이 있으면 발코니보다 먼저(드레스룸 r9 를 실외기실로 바꿔 본다)
  const h1 = { ...h, rooms: h.rooms.map((r) => (r.id === 'r9' ? { ...r, name: '실외기실', kind: 'other' as const } : r)) };
  const b = od(h1);
  ok(!!b?.o && b.o.where === '실외기실' && inRoom(h1, 'r9', b), `실외기가 실외기실에 없음 — ${JSON.stringify(b?.o)}`);
  // ③ 실외기실 · 발코니가 없으면 바깥벽에 닿은 이름 없는 공간(발코니 r12 의 이름 · 종류를 지운다 — 바깥벽 두 변)
  const h2 = { ...h, rooms: h.rooms.map((r) => (r.id === 'r12' ? { ...r, name: '', kind: 'other' as const } : r)) };
  const c = od(h2);
  ok(!!c?.o && c.o.where === '이름 없는 공간' && inRoom(h2, 'r12', c), `실외기가 이름 없는 공간에 없음 — ${JSON.stringify(c?.o)}`);
  // 놓을 곳이 없으면 없음(그 공간을 침실로) — 배관은 예전처럼 바깥벽 관통 자리까지
  const h3 = { ...h, rooms: h.rooms.map((r) => (r.id === 'r12' ? { ...r, name: '침실4', kind: 'bed' as const } : r)) };
  const e = od(h3);
  ok(!!e && !e.o, `놓을 곳이 없는데 실외기가 있음 — ${JSON.stringify(e?.o)}`);
  // 설비 — 에어컨 냉매 · 배수관이 모두 실외기에서 끝난다
  if (a?.o) {
    const m = mepOf(a.d, autoPlan(a.d, cat, 'EO')[0]);
    const cool = m.runs.filter((r) => r.sys === 'cool'), top = [a.o.p[0], 1100, a.o.p[1]];
    ok(cool.length === (a.d.houseMep?.rooms.length ?? -1) && cool.every((r) => { const q = r.pts[r.pts.length - 1]; return Math.hypot(q[0] - top[0], q[1] - top[1], q[2] - top[2]) < 1; }), `냉매 · 배수관 ${cool.length}줄이 실외기에서 끝나지 않음 — 끝점 ${JSON.stringify(cool.map((r) => r.pts[r.pts.length - 1].map(Math.round)))} · 실외기 위 ${JSON.stringify(top)}`);
    ok(m.nodes.some((n) => n.sys === 'cool' && /실외기\(/.test(n.label)) && !m.nodes.some((n) => /벽 관통/.test(n.label)), '실외기 꼭지가 없거나 벽 관통 꼭지가 남음');
  }
}
// 장은 소수점으로 설계되지 않는다 — 설계 값에 소수점(끌어 옮긴 쿡탑 자리 4909.9995 · 홀수 폭 장의 절반 등)이 섞여도 장의 자리 · 폭은 mm 정수
//   (사용자 2026-11-19 「장은 소수점으로 설계되면 안돼」)
{
  const { setReader, loadCatalog } = await import('../src/kjlLib');
  const { autoPlan } = await import('../src/autoplan');
  const { roundDesign } = await import('../src/plan');
  setReader(async (p: string) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
  const cat = await loadCatalog();
  const frac = (v: number) => Math.abs(v - Math.round(v)) > 1e-6;
  let nItems = 0, nBad = 0, sample = '';
  for (const fx of [{ hob: { wall: 0 as const, c: 2409.9995 } }, { sink: { wall: 0 as const, c: 1500.5 }, hob: { wall: 0 as const, c: 3100.25 } }]) for (const w of [4200, 4217.5, 3895.3]) {
    const dF = roundDesign({ ...defaultDesign(), layout: 'L' as const, fix: fx, room: { ...defaultDesign().room, w } });
    ok(!frac(dF.room.w) && Object.values(dF.fix ?? {}).every((f) => !f || !frac(f.c)), `설계 값에 소수점이 남음 ${JSON.stringify({ w: dF.room.w, fix: dF.fix })}`);
    for (const c of autoPlan(dF, cat, 'EO')) for (const x of c.items) { nItems++; if (frac(x.t) || frac(x.w)) { nBad++; sample ||= `${x.key} t ${x.t} w ${x.w}`; } }
  }
  ok(nItems > 0 && nBad === 0, `소수점 자리 · 폭의 장 ${nBad}/${nItems} (예: ${sample})`);
}
for (const s of bad.slice(0, 16)) console.log(' ', s);
console.log(`집 주방 잇기 ${n} · 어긋남 ${bad.length}`);
