// 문 종류 — 여닫이 · 양여닫이 · 미닫이 가르기(houseDoorStyle) · 3D 모델 바꿔 끼우기 · 열림 영역 켜고 끄기(houseDoorModels)
// 사용자 2026-12-04 「도어 구분도 슬라이딩인지 양문인지 여닫이 스윙형인지 구분해서 배치해줘」 · 「영역을 색을 좀 추가해서 … 끌수 있게도해」
// npx vite-node tools/probe-doorstyle.ts
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { scanPlan } from '@floorplan/planread/index';
import { buildHouse3D } from '@floorplan/house3d';
import type { HouseInfo } from '../src/house';
import type { Px } from '../src/houseRead';
import { buildScaled } from '../src/houseScale';
import { doorStyles, withDoorStyles } from '../src/houseDoorStyle';
import { doubleDoorModel, restyleDoors, setSwingMarks } from '../src/houseDoorModels';
import { standardDoors } from '../src/houseDoors';
let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };

// ① 사용자 도면 — 현관 양여닫이(큰 짝 + 작은 짝) 1 · 방 사이 창으로 읽힌 미닫이 12(드레스룸 · 파우더룸 · 서재 · 수납)
{
  const dir = 'tools/fixtures', name = 'bath-plan';
  const [w, hh] = readFileSync(`${dir}/${name}.size`, 'utf-8').trim().split(' ').map(Number);
  const px: Px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${name}.rgba`)) };
  const b = buildScaled(scanPlan(px), { dims: [], texts: {}, boxes: {} }, px), h0 = b.house;
  const r = doorStyles(px, h0), h = r.house;
  const dbl = h.openings.filter((o) => o.leaf === 'double'), sl = h.openings.filter((o) => o.leaf === 'slide');
  console.log(`  양여닫이 ${dbl.map((o) => `${o.id} ${o.w} 비율 ${o.split}`).join(', ')} · 미닫이 ${sl.length}`);
  ok(dbl.length === 1 && dbl[0].id === 'entry1', `양여닫이 ${dbl.map((o) => o.id)}`);
  ok(!!dbl[0] && dbl[0].split! > 0.25 && dbl[0].split! < 0.5, `현관 짝 비율 ${dbl[0]?.split}`);
  ok(sl.length >= 10 && sl.length <= 14, `미닫이 ${sl.length}`);
  ok(sl.every((o) => o.kind === 'door' && o.sill === 0 && o.h === 2100), '미닫이가 바닥부터 문 높이가 아님');
  ok(h.openings.filter((o) => o.kind === 'door' && !o.leaf).length >= 6, '여닫이가 남지 않음');
  ok(h.openings.filter((o) => o.kind === 'window').length > 0, '창이 다 미닫이가 됨');
  ok(doorStyles(px, h).double === 0, '양여닫이를 또 가림');
  const wd = withDoorStyles(b, px);
  ok(wd.warnings.some((x) => /양여닫이 1개/.test(x)) && wd.house.notes.some((x) => /미닫이/.test(x)), '알림 없음');
  // 문 폭 표준은 양여닫이 · 미닫이를 건드리지 않는다
  const sd = standardDoors(h).house;
  ok(sd.openings.filter((o) => o.leaf).every((o) => { const p = h.openings.find((q) => q.id === o.id)!; return p.w === o.w && p.at === o.at; }), '문 폭 표준이 양여닫이 · 미닫이를 넓힘');
  // 3D — 바꿔 끼운 수 · 이름 · 열림 영역
  const at = { x: 0, z: 0 }, g = buildHouse3D(h as Parameters<typeof buildHouse3D>[0], at, { H: 2400, labels: false });
  const before = { d: 0, e: 0 }; g.traverse((c) => { if (c.name === 'house-door') before.d++; if (c.name === 'house-entry-door') before.e++; });
  const rs = restyleDoors(g, h, at);
  const after = { d: 0, e: 0, area: 0, leafEntry: 0, rail: 0 };
  g.traverse((c) => {
    if (c.name === 'house-door') after.d++;
    if (c.name === 'house-entry-door') { after.e++; c.traverse((q) => { if (q.name === 'entry-leaf') after.leafEntry++; }); }
    if (c.name === 'door-swing-area') after.area++;
    if (c.name === 'door-rail') after.rail++;
  });
  console.log(`  3D 바꿈 양여닫이 ${rs.double} · 미닫이 ${rs.slide} · 문 ${after.d} · 현관 ${after.e} · 열림 영역 ${after.area}`);
  ok(rs.double === 1 && rs.slide === sl.length, `3D 바꿔 끼움 ${JSON.stringify(rs)}`);
  ok(after.d === before.d && after.e === before.e, `문 모델 수가 바뀜 ${JSON.stringify(before)} → ${after.d}/${after.e}`);
  { let st = 0, wd = 0; doubleDoorModel(1.09, 2.1, 0.2, 0.34, true).traverse((q) => { if (q.name === 'entry-leaf') st++; }); doubleDoorModel(1.2, 2.1, 0.12).traverse((q) => { if (q.name === 'door-leaf') wd++; }); ok(st === 2 && wd === 2, `양여닫이 문짝 철제 ${st} · 방문 ${wd}`); }
  ok(after.rail === sl.length, `미닫이 레일 ${after.rail}`);
  ok(after.area >= before.d + before.e + 1, `열림 영역 ${after.area}`);   // 양여닫이는 영역 둘
  // 모든 열림 표시가 끄면 숨고 켜면 보인다
  setSwingMarks(g, false);
  let vis = 0; g.traverse((c) => { if (/^door-(swing|swing-leaf|swing-area|slide-mark)$/.test(c.name) && c.visible) vis++; });
  ok(vis === 0, `끈 뒤 보이는 표시 ${vis}`);
  const g2 = buildHouse3D(h as Parameters<typeof buildHouse3D>[0], at, { H: 2400, labels: false }); restyleDoors(g2, h, at);
  let vis2 = 0; g2.traverse((c) => { if (/^door-swing-area$/.test(c.name) && c.visible) vis2++; });
  ok(vis2 === 0, '끈 상태가 새로 만든 집에 안 이어짐');
  setSwingMarks(g, true);
  let hid = 0; g.traverse((c) => { if (/^door-(swing|swing-area)$/.test(c.name) && !c.visible) hid++; });
  ok(hid === 0, '다시 켜도 숨음');
  // 열림 영역은 라이트맵 · 그림자 · 고르기에서 빠진다
  let leak = 0; g.traverse((c) => { if (c.name === 'door-swing-area') { const m = c as THREE.Mesh; if (!m.userData.noLM || m.castShadow || !(m.material as THREE.Material).transparent) leak++; } });
  ok(leak === 0, `열림 영역이 굽기 · 그림자에 섞임 ${leak}`);
}
// ② 만든 집 — 침실 ↔ 드레스룸 창은 미닫이, 침실 ↔ 발코니 창은 창 그대로
{
  const P = (x: number, z: number): [number, number] => [x, z];
  const walls = [
    { id: 'w0', a: P(0, 0), b: P(6000, 0), t: 120 }, { id: 'w1', a: P(6000, 0), b: P(6000, 3000), t: 120 },
    { id: 'w2', a: P(6000, 3000), b: P(0, 3000), t: 120 }, { id: 'w3', a: P(0, 3000), b: P(0, 0), t: 120 },
    { id: 'w4', a: P(2000, 0), b: P(2000, 3000), t: 120 }, { id: 'w5', a: P(4000, 0), b: P(4000, 3000), t: 120 },
  ];
  const rooms = [
    { id: 'r1', name: '드레스룸', kind: 'dress' as const, poly: [P(0, 0), P(2000, 0), P(2000, 3000), P(0, 3000)] },
    { id: 'r2', name: '침실', kind: 'bed' as const, poly: [P(2000, 0), P(4000, 0), P(4000, 3000), P(2000, 3000)] },
    { id: 'r3', name: '발코니', kind: 'balcony' as const, poly: [P(4000, 0), P(6000, 0), P(6000, 3000), P(4000, 3000)] },
  ];
  const h = { v: 1, scale: 20, img: { w: 300, h: 150 }, walls, rooms, marks: { counter: [] }, notes: [],
    openings: [{ id: 'a', wall: 'w4', at: 1000, w: 900, kind: 'window' as const, h: 2000, sill: 0 }, { id: 'b', wall: 'w5', at: 1000, w: 900, kind: 'window' as const, h: 2000, sill: 0 },
      { id: 'c', wall: 'w4', at: 2000, w: 600, kind: 'window' as const, h: 400, sill: 1000 }] } as HouseInfo;
  const blank: Px = { w: 300, h: 150, data: new Uint8ClampedArray(300 * 150 * 4).fill(255) };
  const r = doorStyles(blank, h);
  ok(r.house.openings.find((o) => o.id === 'a')!.leaf === 'slide', '드레스룸 창이 미닫이가 안 됨');
  ok(r.house.openings.find((o) => o.id === 'b')!.kind === 'window', '발코니 창이 미닫이가 됨');
  ok(r.house.openings.find((o) => o.id === 'c')!.kind === 'window', '창 아래가 있는 창이 미닫이가 됨');
}
console.log(`문 종류 ${n} · 어긋남 ${bad}`);
