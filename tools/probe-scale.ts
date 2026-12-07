// 치수 없는 도면 축척 — 욕조 · 주방 벽 상판 · 문짝 크기로 축척을 고친다(houseScale).
// 사용자 2026-12-04 「주방장, 수납장 깊이 기준으 600이니 600기준으로 배치된 공간의 깊이를 추론해서 공간 축척을 만들면 되지 않을까?」 →
//   상판 하나로는 도면마다 들쭉날쭉(366 ~ 750) → 「여러 기준 함께」
// npx vite-node tools/probe-scale.ts
import { readFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
import type { HouseInfo } from '../src/house';
import { guessHousePx } from '../src/houseGuess';
import { kitchenHouse, kitchenRoomOf } from '../src/houseKitchen';
import { readKitchenPx, type Px } from '../src/houseRead';
import { buildScaled, guessedScale, leafLengths, planScale, runDepthPx, tubLengths } from '../src/houseScale';
let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };
const AI = { dims: [], texts: {}, boxes: {} };
const med = (xs: number[]) => xs.slice().sort((a, b) => a - b)[(xs.length - 1) >> 1] ?? 0;
/** 그 집에서 다시 잰 벽 상판 깊이 · 문짝 길이 가운데값(mm) */
const sizes = (px: Px, h0: HouseInfo) => {
  const h = guessHousePx(px, h0).house, k = kitchenRoomOf(kitchenHouse(h).house);
  const d = k ? runDepthPx(readKitchenPx(px, h, k.rect).runs ?? []) : null;
  return { counter: d ? d.depth * h.scale : -1, leaf: med(leafLengths(px, h)), tubs: tubLengths(px, h) };
};
const doorMed = (h: HouseInfo) => med(h.openings.filter((o) => o.kind === 'door').map((o) => o.w));

// ① 가운데값 — 길이로 무게
{
  ok(runDepthPx([{ depth: 21, len: 90 }, { depth: 26, len: 29 }])?.depth === 21, '긴 줄 깊이가 가운데값');
  ok(runDepthPx([{ depth: 21, len: 10 }, { depth: 26, len: 29 }])?.depth === 26, '짧은 줄은 덜 센다');
  ok(runDepthPx([]) === null, '줄 없음 → null');
}
// ② 사용자 도면(치수 숫자 없음) — 상판 484 · 문짝 680 으로 작게 읽히던 것. 부부욕실 욕조는 정사각에 가깝게 그려져 욕조 기준은 빠져야 한다
{
  const dir = 'tools/fixtures', name = 'bath-plan';
  const [w, hh] = readFileSync(`${dir}/${name}.size`, 'utf-8').trim().split(' ').map(Number);
  const px: Px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${name}.rgba`)) };
  const scan = scanPlan(px), b0 = buildHouse(scan, AI), h0 = b0.house as unknown as HouseInfo;
  ok(guessedScale(h0, b0.warnings), '치수 없는 도면으로 안 봄');
  const s0 = sizes(px, h0);
  console.log(`  고치기 전 축척 ${h0.scale.toFixed(2)} · 상판 ${Math.round(s0.counter)} · 문짝 ${Math.round(s0.leaf)} · 문 틈 ${Math.round(doorMed(h0))}mm`);
  ok(s0.tubs.length === 0, `정사각 욕조 · 세면대를 욕조로 봄 ${s0.tubs}`);
  const ps = planScale(px, h0);
  ok(!!ps.f && ps.f > 1.1 && ps.f < 1.3, `배율 ${ps.f} ${JSON.stringify(ps.parts)}`);
  const t1 = Date.now(), r = buildScaled(scan, AI, px), h1 = r.house, ms = Date.now() - t1;
  const s1 = sizes(px, h1);
  console.log(`  고친 뒤   축척 ${h1.scale.toFixed(2)} · 상판 ${Math.round(s1.counter)} · 문짝 ${Math.round(s1.leaf)} · 문 틈 ${Math.round(doorMed(h1))}mm · ${ms}ms`);
  ok(s1.counter > 540 && s1.counter < 640, `고친 뒤 상판 ${Math.round(s1.counter)}`);
  ok(s1.leaf > 740 && s1.leaf < 900, `고친 뒤 문짝 ${Math.round(s1.leaf)}`);
  ok(h1.notes.some((x) => /축척을 고쳤습니다/.test(x)) && r.warnings.some((x) => /축척을 고쳤습니다/.test(x)), '알림 없음');
  ok(h1.walls.length > 50 && h1.rooms.length >= h0.rooms.length - 3, `벽 ${h1.walls.length} · 방 ${h1.rooms.length}(전 ${h0.rooms.length})`);
  ok(doorMed(h1) > doorMed(h0), '문 틈이 안 커짐');
  ok(!planScale(px, h1).f, '고친 집을 또 고침');
}
// ③ 치수를 읽은 도면 · 3D 렌더 그림은 그대로
{
  const h = { notes: ['치수 숫자를 그림에서 읽어 축척을 잡았습니다(21.0mm/픽셀 · 숫자 3개)'] } as unknown as HouseInfo;
  ok(!guessedScale(h), '치수 읽은 도면을 고치려 함');
  ok(!guessedScale({ ...h, render: { kitchens: [] }, notes: ['치수 숫자를 읽지 못했습니다'] } as unknown as HouseInfo), '3D 렌더 그림을 고치려 함');
}
console.log(`크기 기준 축척 ${n} · 어긋남 ${bad}`);
