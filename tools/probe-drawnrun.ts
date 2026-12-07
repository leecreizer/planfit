// 도면대로 장 줄 끝내기 — 사용자 2026-12-04 「도면에는 끝까지 부엌장을 배치하는게 아니잖아」
//   ① AI 가 빠뜨린 상판 · 싱크를 AI 없이 읽은 것으로 채운다(houseMarksFill) ② 잇지 않은 벽 끝에서 도면 상판이 600 넘게 못 미치면 줄을 거기서 끝낸다(houseKitchen)
//   ③ 그래서 위 벽 창(상판이 안 그려진 곳)은 장이 없어 바닥부터 창, 상판 뒤 창은 낮은 창(kitchenWindows)
// npx vite-node tools/probe-drawnrun.ts
import { readFileSync } from 'node:fs';
import { scanPlan } from '@floorplan/planread/index';
import { mergeMarks, pxMap, readKitchenPx, type Px } from '../src/houseRead';
import { buildScaled } from '../src/houseScale';
import { kitchenHouse, kitchenOf, kitchenRoomOf } from '../src/houseKitchen';
import { fillMarks, withPlainMarks } from '../src/houseMarksFill';
import { scanPlan as scan2 } from '@floorplan/planread/index';
import { autoPlan } from '../src/autoplan';
import { fitKitchenWindows, LOW_WIN, PASS_WIN } from '../src/kitchenWindows';
import { defaultDesign, wallFrame, type Design } from '../src/plan';
import { loadCatalog, setReader } from '../src/kjlLib';
import type { HouseInfo, KitchenMarks } from '../src/house';
let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };

const dir = 'tools/fixtures', name = 'bath-plan';
const [w, hh] = readFileSync(`${dir}/${name}.size`, 'utf-8').trim().split(' ').map(Number);
const px: Px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${name}.rgba`)) };
const plainH = buildScaled(scanPlan(px), { dims: [], texts: {}, boxes: {} }, px).house;
const k = kitchenRoomOf(kitchenHouse(plainH).house)!;
const rd = readKitchenPx(px, plainH, k.rect).marks;
// AI 읽기로 불러온 앱에 남은 기호(2026-12-04 실측) — 위 벽 상판 · 오른쪽 쿡탑 조각 · 냉장고. 싱크가 든 반도형 상판 · 싱크 없음
const aiMarks: KitchenMarks = { counter: rd.counter, ...(rd.hob ? { hob: rd.hob } : {}), ...(rd.fridge ? { fridge: rd.fridge } : {}) };

// ① 채우기 — 반도형 상판 하나 · 싱크. 오른쪽 쿡탑 조각(겹침)은 다시 안 더함
{
  const r = fillMarks(aiMarks, plainH.marks);
  ok(r.added === 1 && r.sink, `채움 상판 ${r.added} · 싱크 ${r.sink} (기대 1 · true)`);
  const again = fillMarks(r.marks, plainH.marks);
  ok(again.added === 0 && !again.sink, '채운 뒤 또 채움');
  ok(fillMarks({ counter: [] }, plainH.marks).added === 0, '부엌 기호 없는 AI 집에 채움');
}

// ①-2 AI 가 위쪽 보조주방 상판 · 싱크 · 쿡탑을 고르고 주방 벽 상판을 냉장고로 고른 경우(2026-12-04 브라우저 2회차 실측 — AI 상자 B11 상판 · B17 냉장고 · 반도형 B19 빠짐)
//   주방 방 기준으로 반도형 상판 · 싱크 · 쿡탑을 채우고, 그림 읽기(readKitchenPx)와 합치면 주방 벽 상판도 돌아온다
const M = pxMap(plainH), rc = (x0: number, y0: number, x1: number, y1: number) => [M.toMM(x0, y0), M.toMM(x1, y0), M.toMM(x1, y1), M.toMM(x0, y1)].map((q) => [Math.round(q[0]), Math.round(q[1])] as [number, number]);
const util: KitchenMarks = { counter: [rc(624, 74, 671, 94), rc(525, 80, 622, 95)], sink: M.toMM(594, 87) as [number, number], hob: M.toMM(536, 87) as [number, number], fridge: rc(558, 131, 645, 150) };
{
  const kr = kitchenRoomOf(plainH)!;
  const r = fillMarks(util, plainH.marks, kr.rect);
  ok(r.added >= 1 && r.sink && r.marks.sink === plainH.marks.sink && r.marks.hob === plainH.marks.hob, `보조주방 AI — 채움 ${r.added} · 싱크 ${JSON.stringify(r.marks.sink)} · 쿡탑 ${JSON.stringify(r.marks.hob)} (기대 반도형 · 주방 싱크 · 주방 쿡탑)`);
  const m = mergeMarks(r.marks, rd);
  const h: HouseInfo = { ...plainH, marks: m };
  const k2 = kitchenOf(h, defaultDesign(), { fromImage: true });
  ok(!('error' in k2) && k2.design.island && k2.design.fix?.sink?.island === true, `보조주방 AI — 반도형 싱크 ${'error' in k2 ? k2.error : JSON.stringify([k2.design.island, k2.design.fix?.sink])}`);
  ok(withPlainMarks({ ...plainH, marks: util }, scan2(px), true).notes.some((x) => /AI 가 빠뜨린/.test(x)), '보조주방 AI — withPlainMarks 알림 없음');
}

setReader(async (p: string) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
const run = (marks: KitchenMarks, label: string) => {
  const h: HouseInfo = { ...plainH, marks: mergeMarks(marks, rd) };
  const r = kitchenOf(h, defaultDesign(), { fromImage: true });
  if ('error' in r) { ok(false, `${label} 잇기 실패 ${r.error}`); return null; }
  const d = r.design;
  const c = autoPlan(d, cat, 'EO')[0];
  return { d, c, notes: r.notes };
};
const win = (d: Design, t: number) => d.openings.find((o) => o.kind === 'window' && o.wall === 0 && Math.abs(o.t - t) < 200)!;
const baseOn = (d: Design, c: NonNullable<ReturnType<typeof run>>['c'], wall: 0 | 1, t0: number, t1: number) => c.items.some((x) => {
  if (x.wall !== wall || x.level !== 'base') return false;
  const wf = wallFrame(d.room, wall), p = [x.frame.o[0] + x.frame.dir[0] * x.t, x.frame.o[1] + x.frame.dir[1] * x.t];
  const s0 = (p[0] - wf.o[0]) * wf.dir[0] + (p[1] - wf.o[1]) * wf.dir[1];
  return Math.min(t1, s0 + x.w) - Math.max(t0, s0) > 100;
});

// ② AI 가 빠뜨린 그대로 — 그래도 위 벽은 창 너머부터, 오른쪽 벽은 쿡탑 조각까지
{
  const r = run(aiMarks, 'AI 그대로');
  if (r) {
    const { d, c } = r;
    ok(!!d.runLen?.[0] && d.runLen[0].len < d.room.w - 900, `위 벽 줄 ${JSON.stringify(d.runLen?.[0])} (기대 창 너머부터)`);
    ok(!!d.runLen?.[1] && d.runLen[1].len < 2000, `오른쪽 벽 줄 ${JSON.stringify(d.runLen?.[1])} (기대 쿡탑 조각까지)`);
    ok(!!c && !baseOn(d, c, 0, 600, 1200), '위 벽 왼쪽 창 앞에 하부장');
  }
}
// ③ 채운 기호 — 반도형(싱크) · 오른쪽 벽은 반도형에서 끝 · 위 벽 왼쪽 창은 바닥부터, 오른쪽 창은 낮은 창
{
  const r = run(fillMarks(aiMarks, plainH.marks).marks, '채움');
  if (r) {
    const { d, c } = r;
    ok(d.island && d.fix?.sink?.island === true, `반도형 ${d.island} · 싱크 ${JSON.stringify(d.fix?.sink)} (기대 반도형 위 싱크)`);
    ok(!!d.runLen?.[1] && d.runLen[1].len >= 2000 && d.runLen[1].len <= 2500, `오른쪽 벽 줄 ${JSON.stringify(d.runLen?.[1])} (기대 반도형까지 2,000 ~ 2,500)`);
    ok(!!d.runLen?.[0], `위 벽 줄 ${JSON.stringify(d.runLen?.[0])} (기대 창 너머부터)`);
    // 구석 설비 칸(700 × 710) — 기둥(돌출)이 아니라 코너 장 자리, 코너장은 짧은 쪽(오른쪽 벽) 줄이 맡는다(사용자 2026-12-04 「거기는 짧은쪽이 코너장을 포함하게해」)
    ok(!d.openings.some((o) => o.kind === 'bump' && ((o.wall === 0 && o.t > 3000) || (o.wall === 1 && o.t < 800))), `구석 돌출 남음 ${JSON.stringify(d.openings.filter((o) => o.kind === 'bump').map((o) => [o.wall, o.t, o.w]))}`);
    ok(d.cornerFlip?.['0-1'] === true, `코너 주인 ${JSON.stringify(d.cornerFlip)} (기대 0-1 뒤집음 = 오른쪽 벽)`);
    ok(!!c && c.items.some((x) => x.wall === 1 && x.level === 'base' && /^corner/.test(x.key) && x.t < 300), '오른쪽 벽 줄 구석에 코너장 없음');
    ok(!!c && !c.warnings.some((x) => /벽 끝까지 늘렸/.test(x)), `줄을 벽 끝까지 풀어 버림 ${c?.warnings.join(' / ')}`);
    if (c) {
      ok(!baseOn(d, c, 0, 600, 1200), '위 벽 왼쪽 창 앞에 하부장');
      fitKitchenWindows(d, c);
      const a = win(d, 520), b = win(d, 3240);
      ok(!!a && a.sill === PASS_WIN.sill && a.h === PASS_WIN.h, `왼쪽 창 ${a?.sill}/${a?.h} (기대 바닥부터 0/2000)`);
      ok(!!b && b.sill === LOW_WIN.sill && b.h === LOW_WIN.h, `오른쪽 창 ${b?.sill}/${b?.h} (기대 낮은 창 1000/400)`);
    } else ok(false, '배치안 없음');
  }
}
console.log(`도면 장 줄 ${n} · 어긋남 ${bad}`);
