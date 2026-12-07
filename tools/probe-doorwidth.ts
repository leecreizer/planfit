// 문 폭 표준 — 방문 900 · 욕실문 800 · 현관문 1,000(넓히기만, 벽 빈 구간 안에서). houseDoors
// 사용자 2026-12-04 「저대로 하면 도어 폭도 너무 좁아서 이상한데」 → 「둘다 진행해」
// npx vite-node tools/probe-doorwidth.ts
import { readFileSync } from 'node:fs';
import { scanPlan } from '@floorplan/planread/index';
import { checkHouse, type HouseInfo } from '../src/house';
import { guessHousePx } from '../src/houseGuess';
import { readBathsPx, type Px } from '../src/houseRead';
import { fixBathsPx } from '../src/houseBathFix';
import { buildScaled } from '../src/houseScale';
import { DOOR_W, doorKind, standardDoors } from '../src/houseDoors';
let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };
const len = (h: HouseInfo, id: string) => { const w = h.walls.find((q) => q.id === id)!; return Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]); };

// ① 사용자 도면 — 도면 불러오기와 같은 순서(축척 → 방 종류 → 욕실 → 욕실 보정 → 문 폭)
{
  const dir = 'tools/fixtures', name = 'bath-plan';
  const [w, hh] = readFileSync(`${dir}/${name}.size`, 'utf-8').trim().split(' ').map(Number);
  const px: Px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${name}.rgba`)) };
  let h = buildScaled(scanPlan(px), { dims: [], texts: {}, boxes: {} }, px).house;
  h = guessHousePx(px, h).house;
  const wet = new Set(readBathsPx(px, h));
  h = { ...h, rooms: h.rooms.map((r) => (wet.has(r.id) ? { ...r, kind: 'bath' as const, name: '욕실' } : r)) };
  h = fixBathsPx(px, h).house;
  const sd = standardDoors(h), h1 = sd.house;
  const doors = h1.openings.filter((o) => o.kind === 'door');
  for (const o of doors) {
    const o0 = h.openings.find((q) => q.id === o.id)!, k = doorKind(h, o0);
    console.log(`  ${o.id} ${k.padEnd(5)} ${Math.round(o0.w)} → ${Math.round(o.w)}`);
    ok(o.w >= o0.w - 0.5, `${o.id} 좁아짐`);
    ok(o.at + o.w / 2 >= o0.at - 1 && o.at + o.w / 2 <= o0.at + o0.w + 1, `${o.id} 문 가운데가 원래 틈 밖으로 감`);
  }
  ok(sd.n >= 4, `넓힌 문 ${sd.n}개`);
  // 축척을 고쳐 다시 읽어도 문 수는 그대로(주방 → 발코니 문 · 파우더룸 문이 창으로 바뀌던 것 — houseScale keepDoors)
  //   기준 = 고치기 전 축척 집(fixture)에 같은 욕실 읽기 · 보정을 한 것(욕실 조각 합치기가 조각 사이 문 하나를 없앤다)
  {
    let g = JSON.parse(readFileSync(`${dir}/${name}.json`, 'utf-8')) as HouseInfo;
    const wet0 = new Set(readBathsPx(px, g));
    g = fixBathsPx(px, { ...g, rooms: g.rooms.map((r) => (wet0.has(r.id) ? { ...r, kind: 'bath' as const, name: '욕실' } : r)) }).house;
    const n0 = g.openings.filter((o) => o.kind === 'door').length;
    ok(doors.length === n0, `문 ${doors.length}개(고치기 전 축척 ${n0}개)`);
  }
  ok(doors.filter((o) => doorKind(h, h.openings.find((q) => q.id === o.id)!) === 'room').every((o) => o.w >= 800), '방문이 800 미만으로 남음');
  ok(doors.some((o) => doorKind(h, o) === 'bath' && Math.abs(o.w - DOOR_W.bath) < 1), '욕실문 800 없음');
  // 같은 벽 개구부끼리 안 겹침 · 벽 안
  for (const o of h1.openings) {
    ok(o.at >= -0.5 && o.at + o.w <= len(h1, o.wall) + 0.5, `${o.id} 벽 밖`);
    for (const p of h1.openings) if (p !== o && p.wall === o.wall) ok(o.at + o.w <= p.at + 1 || p.at + p.w <= o.at + 1, `${o.id} · ${p.id} 겹침`);
  }
  ok(checkHouse(h1).length === checkHouse(h).length, `형식 검사 ${checkHouse(h1).slice(0, 3)}`);
  ok(standardDoors(h1).n === 0, '두 번 넓힘');
}
// ② 만든 집 — 칸막이 끝 가까운 문은 벽 끝 쪽으로 못 가고 반대쪽으로 넓어진다 · 창은 그대로
{
  const P = (x: number, z: number): [number, number] => [x, z];
  const walls = [
    { id: 'w0', a: P(0, 0), b: P(4000, 0), t: 120 }, { id: 'w1', a: P(4000, 0), b: P(4000, 3000), t: 120 },
    { id: 'w2', a: P(4000, 3000), b: P(0, 3000), t: 120 }, { id: 'w3', a: P(0, 3000), b: P(0, 0), t: 120 },
    { id: 'w4', a: P(2000, 0), b: P(2000, 3000), t: 120, ea: 60, eb: 60 },   // 가운데 칸막이
  ];
  const rooms = [
    { id: 'r1', name: '침실', kind: 'bed' as const, poly: [P(0, 0), P(2000, 0), P(2000, 3000), P(0, 3000)] },
    { id: 'r2', name: '침실', kind: 'bed' as const, poly: [P(2000, 0), P(4000, 0), P(4000, 3000), P(2000, 3000)] },
  ];
  const h = { v: 1, scale: 20, img: { w: 1, h: 1 }, walls, rooms, marks: { counter: [] }, notes: [],
    openings: [{ id: 'd', wall: 'w4', at: 120, w: 600, kind: 'door' as const }, { id: 'x', wall: 'w0', at: 1200, w: 600, kind: 'window' as const }] } as HouseInfo;
  const h1 = standardDoors(h).house, o = h1.openings.find((q) => q.id === 'd')!;
  ok(doorKind(h, h.openings[0]) === 'room', `칸막이 문 종류 ${doorKind(h, h.openings[0])}`);
  ok(o.w === 900 && o.at >= 110, `칸막이 문 ${o.at} + ${o.w}`);
  ok(h1.openings.find((q) => q.id === 'x')!.w === 600, '창을 넓힘');
  // 같은 벽에 창이 바짝 붙은 문 — 창 쪽으로는 못 넓힌다
  const h2 = { ...h, openings: [{ id: 'd2', wall: 'w0', at: 300, w: 600, kind: 'door' as const }, { id: 'x2', wall: 'w0', at: 950, w: 800, kind: 'window' as const }] } as HouseInfo;
  const d2 = standardDoors(h2).house.openings.find((q) => q.id === 'd2')!;
  ok(d2.at + d2.w <= 950 - 49 && d2.w > 600, `창 옆 문 ${d2.at} + ${d2.w}`);
}
console.log(`문 폭 표준 ${n} · 어긋남 ${bad}`);
