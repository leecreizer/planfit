// 문 없는 「현관」 — 둘레에 문 · 미닫이 · 트임이 하나도 없는 현관 칸은 현관으로 보지 않는다(바닥 타일 · 분전반 · 중문 기준에서 뺌).
//   사용자 2026-12-09 「여기 재질은 왜타일이 들어가있지? 거실인데?」 — 거실 옆 폭 480mm 흰 띠(문 없음, 거실과 가름선으로만 나뉨)가 「현관」으로 저장돼 타일이 깔렸다
// npx vite-node tools/probe-entry.ts
import type { HouseInfo, HouseRoom, HouseWall, HouseOpening, P2 } from '../src/house';
import { doorlessEntries } from '../src/houseEntry';

let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };
const box = (x0: number, z0: number, x1: number, z1: number): P2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const wall = (id: string, a: P2, b: P2, t = 200): HouseWall => ({ id, a, b, t });
const room = (id: string, name: string, kind: HouseRoom['kind'], poly: P2[]): HouseRoom => ({ id, name, kind, poly });
const house = (walls: HouseWall[], openings: HouseOpening[], rooms: HouseRoom[], labels: { name: string; at: P2 }[] = []): HouseInfo =>
  ({ v: 1, scale: 10, img: { w: 1000, h: 1000 }, walls, openings, rooms, marks: { counter: [] }, labels, notes: [] });

// 거실(0~6000) + 오른쪽 띠(6000~6480) — 띠 둘레는 위 · 아래 · 오른쪽 벽, 왼쪽은 벽 없이 거실과 트임(가름선)
const W = [wall('top', [0, 0], [6480, 0]), wall('bot', [0, 5000], [6480, 5000]), wall('left', [0, 0], [0, 5000]), wall('right', [6480, 0], [6480, 5000])];
const lv = room('lv', '거실', 'living', box(0, 0, 6000, 5000));
const strip = room('st', '현관', 'entry', box(6000, 0, 6480, 5000));
{
  const h = house(W, [{ id: 'w1', wall: 'top', at: 1000, w: 2400, kind: 'window' }], [lv, strip], [{ name: '거실', at: [3000, 2500] }, { name: '현관', at: [6240, 2500] }]);
  const r = doorlessEntries(h);
  const st = r.house.rooms.find((x) => x.id === 'st')!;
  ok(r.n === 1, `문 없는 띠 1칸을 바꿔야 함 (바꾼 수 ${r.n})`);
  ok(st.kind !== 'entry', `문 없는 띠가 아직 현관 (${st.kind})`);
  ok(st.name === '', `문 없는 띠 이름이 남음 (${st.name})`);
  ok(!(r.house.labels ?? []).some((l) => l.name === '현관'), '띠 안 「현관」 글자가 남음 — 도면 편집에서 방을 다시 계산하면 되살아난다');
  ok((r.house.labels ?? []).some((l) => l.name === '거실'), '다른 방 글자까지 지움');
  ok(r.house.rooms.find((x) => x.id === 'lv')!.kind === 'living', '거실을 건드림');
}
// 창만 있는 현관 띠도 바꾼다(창으로는 드나들지 않는다)
{
  const h = house(W, [{ id: 'w2', wall: 'right', at: 1000, w: 1200, kind: 'window' }], [lv, strip]);
  ok(doorlessEntries(h).house.rooms.find((x) => x.id === 'st')!.kind !== 'entry', '창만 있는 띠가 현관으로 남음');
}
// 진짜 현관 — 둘레 벽에 현관문이 있으면 그대로
for (const kind of ['door', 'slide', 'open'] as const) {
  const h = house(W, [{ id: 'd1', wall: 'right', at: 2000, w: 1000, kind }], [lv, strip]);
  const r = doorlessEntries(h);
  ok(r.n === 0 && r.house === h, `${kind} 가 난 현관을 바꿈`);
}
// 다른 방 벽의 문은 이 현관과 무관 — 거실 왼쪽 벽 문은 띠의 문이 아니다
{
  const h = house(W, [{ id: 'd2', wall: 'left', at: 2000, w: 900, kind: 'door' }], [lv, strip]);
  ok(doorlessEntries(h).house.rooms.find((x) => x.id === 'st')!.kind !== 'entry', '다른 방 벽의 문을 띠의 문으로 봄');
}
// 띠 둘레 벽 가운데 — 아래 벽에 띠 폭 안으로 문이 걸쳐 있으면 띠의 문
{
  const h = house(W, [{ id: 'd3', wall: 'bot', at: 5900, w: 500, kind: 'door' }], [lv, strip]);
  ok(doorlessEntries(h).house.rooms.find((x) => x.id === 'st')!.kind === 'entry', '띠 둘레(아래 벽)에 걸친 문을 못 봄');
}
// 막힌 칸(blocked) · 현관 아닌 방은 손대지 않음
{
  const h = house(W, [], [lv, { ...strip, blocked: true }]);
  ok(doorlessEntries(h).n === 0, '막힌 칸을 바꿈');
}
console.log(`문 없는 현관 확인 ${n} · 어긋남 ${bad}`);
