// AI 가 빠뜨린 부엌 기호 채우기 — AI 읽기로 집을 만들면 도면 읽기(floorplan)가 흰 상자마다 AI 가 고른 종류만 쓴다.
//   AI 가 상판 · 싱크로 고르지 않은 상자는 그대로 빠진다(사용자 도면 2026-12-04: 싱크가 든 반도형 상판 · 싱크 기호가 빠져 오른쪽 벽 장이 벽 끝까지,
//   싱크는 위 벽 창 앞으로 — 「도면에는 끝까지 부엌장을 배치하는게 아니잖아」). AI 없이 읽은 같은 그림에는 둘 다 있었다.
// 그래서 AI 없이 한 번 더 읽어, AI 집에 없는 상판(겹침 30% 이하) · 싱크만 더한다. 쿡탑 · 냉장고는 AI 쪽 그대로.
import { buildHouse, type scanPlan } from '@floorplan/planread/index';
import type { HouseInfo, KitchenMarks, P2 } from './house';
import { pxMap } from './houseRead';

type Rect = { x0: number; z0: number; x1: number; z1: number };
const bb = (p: P2[]): Rect => ({ x0: Math.min(...p.map((q) => q[0])), z0: Math.min(...p.map((q) => q[1])), x1: Math.max(...p.map((q) => q[0])), z1: Math.max(...p.map((q) => q[1])) });
const area = (r: Rect) => Math.max(0, r.x1 - r.x0) * Math.max(0, r.z1 - r.z0);
const overlap = (a: Rect, b: Rect) => area({ x0: Math.max(a.x0, b.x0), z0: Math.max(a.z0, b.z0), x1: Math.min(a.x1, b.x1), z1: Math.min(a.z1, b.z1) });
const gap = (a: Rect, b: Rect) => Math.hypot(Math.max(0, a.x0 - b.x1, b.x0 - a.x1), Math.max(0, a.z0 - b.z1, b.z0 - a.z1));
const inR = (r: Rect, p: P2, pad = 0) => p[0] >= r.x0 - pad && p[0] <= r.x1 + pad && p[1] >= r.z0 - pad && p[1] <= r.z1 + pad;

/** AI 기호(ai)에 AI 없이 읽은 기호(plain, 같은 좌표)에서 빠진 상판 · 싱크를 더한다.
 *  더하는 상판 — 같은 부엌(주방 방 room 이 있으면 그 방 안(300 여유)에 가운데가 든 것, 없으면 AI 상판 · 쿡탑 · 싱크 · 냉장고 1,500 안) ·
 *    AI 상판과 겹침 30% 이하 · 냉장고 상자에 절반 넘게 안 든 것(단 그 상판에 싱크 · 쿡탑 기호가 있으면 상판이 맞다 — AI 냉장고를 뺀다).
 *  더하는 싱크 — AI 에 (주방 방 안) 싱크가 없고, 상판(더한 것 포함) 안(100 여유)에 든 것. 쿡탑도 같다(주방 방이 있을 때만).
 *  사용자 도면 2026-12-04: AI 가 위쪽 보조주방 상판 · 싱크 · 쿡탑을 주방 것으로, 주방 벽 상판을 냉장고로 골라 주방 반도형 · 싱크가 다시 빠졌다
 *  (기준 상판이 보조주방에 있어 1,500 안에 못 듦) */
export function fillMarks(ai: KitchenMarks, plain: KitchenMarks, room?: Rect): { marks: KitchenMarks; added: number; sink: boolean } {
  const anchors: Rect[] = [...ai.counter.map(bb), ...(ai.hob ? [bb([ai.hob])] : []), ...(ai.sink ? [bb([ai.sink])] : []), ...(ai.fridge?.length ? [bb(ai.fridge)] : [])];
  if (!anchors.length && !room) return { marks: ai, added: 0, sink: false };
  const near = (r: Rect) => (room ? inR(room, [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2], 300) : anchors.some((a) => gap(a, r) <= 1500));
  const sym = (r: Rect) => (!!plain.sink && inR(r, plain.sink, 100)) || (!!plain.hob && inR(r, plain.hob, 100));
  let fr = ai.fridge?.length ? bb(ai.fridge) : null, dropFridge = false;
  const have = ai.counter.map(bb), add: P2[][] = [];
  for (const c of plain.counter) {
    const r = bb(c);
    if (!near(r)) continue;
    if ([...have, ...add.map(bb)].some((h) => overlap(h, r) > 0.3 * Math.min(area(h), area(r)))) continue;
    if (fr && overlap(fr, r) > 0.5 * area(r)) { if (!sym(r)) continue; fr = null; dropFridge = true; }
    add.push(c);
  }
  const counter = [...ai.counter, ...add];
  const inKitchen = (p?: P2) => !!p && (!room || inR(room, p, 300));
  const onCounter = (p?: P2) => !!p && counter.some((c) => inR(bb(c), p, 100));
  const sink = !inKitchen(ai.sink) && inKitchen(plain.sink) && onCounter(plain.sink);
  const hob = !!room && !inKitchen(ai.hob) && inKitchen(plain.hob) && onCounter(plain.hob);
  if (!add.length && !sink && !hob && !dropFridge) return { marks: ai, added: 0, sink: false };
  const { fridge: _f, ...rest } = ai;
  return { marks: { ...(dropFridge ? rest : ai), counter, ...(sink ? { sink: plain.sink } : {}), ...(hob ? { hob: plain.hob } : {}) }, added: add.length, sink };
}

/** 기호를 다른 집 좌표로 — 같은 그림을 다른 축척 · 축으로 읽은 집끼리(화소를 거쳐) */
function moveMarks(m: KitchenMarks, from: HouseInfo, to: HouseInfo): KitchenMarks {
  const A = pxMap(from), B = pxMap(to), mv = (p: P2): P2 => { const [x, z] = A.toPx(p[0], p[1]); const q = B.toMM(x, z); return [Math.round(q[0]), Math.round(q[1])]; };
  return { counter: m.counter.map((c) => c.map(mv)), ...(m.sink ? { sink: mv(m.sink) } : {}), ...(m.hob ? { hob: mv(m.hob) } : {}), ...(m.fridge ? { fridge: m.fridge.map(mv) } : {}) };
}

/** AI 로 만든 집(h)에 AI 없이 읽은 부엌 기호 중 빠진 것을 더한다 — AI 상자 종류를 안 썼으면(AI 없음) 그대로 */
export function withPlainMarks(h: HouseInfo, scan: ReturnType<typeof scanPlan>, aiUsed: boolean): HouseInfo {
  if (!aiUsed || h.render || !h.marks) return h;
  const plain = buildHouse(scan, { dims: [], texts: {}, boxes: {} }, h.scale).house as unknown as HouseInfo;
  if (!plain.marks?.counter.length && !plain.marks?.sink) return h;
  const kr = h.rooms.filter((q) => q.kind === 'kitchen').sort((a, b) => area(bb(b.poly)) - area(bb(a.poly)))[0];
  const r = fillMarks(h.marks, moveMarks(plain.marks, plain, h), kr ? bb(kr.poly) : undefined);
  if (r.marks === h.marks) return h;
  const note = `AI 가 빠뜨린 부엌 기호를 그림에서 더 읽었습니다 — ${[r.added && `상판 ${r.added}개`, r.sink && '싱크', r.marks.hob !== h.marks.hob && '쿡탑', !r.marks.fridge && h.marks.fridge && '냉장고로 잘못 읽은 상판'].filter(Boolean).join(' · ')}`;
  return { ...h, marks: r.marks, notes: [...h.notes, note] };
}
