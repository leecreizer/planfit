// 도면 읽기 작업자 — 평면도 그림 처리(벽 · 글자 · 상자 찾기 → 집 만들기)와 부엌 쪽 그림 읽기(방 종류 · 주방 자리 · 싱크 · 쿡탑 · 설비 공간 · 욕실)를
// 화면 스레드 밖에서 돌린다. 예전엔 화면 스레드에서 한 번에 돌아 읽는 동안 화면이 멈췄다(사용자 도면 16초 → 도면 생성기 개선 뒤 2초 남짓, 2026-11-19).
// 두 번에 나눠 답한다: ① 집(벽 · 문 · 창 · 방) — 받는 대로 3D 생성 애니메이션이 벽부터 세우기 시작한다 ② 부엌 쪽 읽기까지 끝난 집 — 부엌을 배치한다.
// 사용자 2026-11-19 「뒤쪽 작업으로 돌리고 읽는동안 공간 생성 및 배치하는 애니메이션을 보여줘」
import { scanPlan, buildHouse } from '@floorplan/planread/index';
import type { AiLabels } from '@floorplan/planread/ai';
import type { HouseInfo } from './house';
import { guessHousePx } from './houseGuess';
import { mergeMarks, readBathsPx, readKitchenPx, readShaftsPx, type Px } from './houseRead';
import { kitchenHouse, kitchenRoomOf } from './houseKitchen';
import { fixBathsPx } from './houseBathFix';
import { bathMarksPx, BATH_MARKS_V } from './houseBathMarks';
import { buildScaled } from './houseScale';
import { withDoorStyles } from './houseDoorStyle';

export type PlanIn = { id: number; op: 'scan'; px: Px; marks: boolean } | { id: number; op: 'build'; ai: AiLabels } | { id: number; op: 'preview' };
export type PlanOut =
  | { id: number; stage: 'scan'; texts?: unknown; boxes?: unknown }
  | { id: number; stage: 'preview'; house: HouseInfo }
  | { id: number; stage: 'house'; house: HouseInfo; warnings: string[] }
  | { id: number; stage: 'read'; house: HouseInfo; notes: string[] }
  | { id: number; stage: 'error'; error: string };

const ctx = self as unknown as { onmessage: (e: MessageEvent<PlanIn>) => void; postMessage: (m: PlanOut) => void };
let px: Px | null = null, scan: ReturnType<typeof scanPlan> | null = null;

ctx.onmessage = (e) => {
  const j = e.data;
  try {
    if (j.op === 'scan') {
      px = j.px; scan = scanPlan(px);
      // 번호 표시 그림(AI 에 보낼 것)은 화면 스레드가 만든다 — 글자 덩어리 · 흰 상자 자리만 돌려준다
      ctx.postMessage({ id: j.id, stage: 'scan', ...(j.marks ? { texts: scan.texts, boxes: scan.boxes.map((b) => b.box) } : {}) });
      return;
    }
    if (!px || !scan) throw new Error('그림 처리 결과가 없습니다');
    // 미리 보기 집 — AI 없이 만든 집(벽 · 문 · 창). AI 답을 기다리는 10초 남짓 동안 화면에 아무것도 없었다(사용자 2026-11-20
    //   「도면 불러오기하면 초반에 10초는 도면 읽는 중으로 뜨고 아무것도 안해」) — 그동안 이 집으로 벽부터 세운다. 부엌 쪽 읽기는 하지 않는다
    if (j.op === 'preview') { ctx.postMessage({ id: j.id, stage: 'preview', house: buildHouse(scan, { dims: [], texts: {}, boxes: {} }).house as unknown as HouseInfo }); return; }
    // 치수 없는 도면은 주방 상판 깊이(600mm)로 축척을 고쳐 다시 만든다(houseScale)
    const b = withDoorStyles(buildScaled(scan, j.ai, px), px);   // + 문 종류(양여닫이 · 미닫이)
    let h = b.house;
    ctx.postMessage({ id: j.id, stage: 'house', house: h, warnings: b.warnings });
    // 부엌 쪽 그림 읽기 — main importHouse 가 그림으로 하던 것과 같은 순서
    const notes: string[] = [];
    const gs = guessHousePx(px, h); h = gs.house; notes.push(...gs.notes);
    const k = kitchenRoomOf(kitchenHouse(h).house);
    const rd = k && !h.render ? readKitchenPx(px, h, k.rect) : null;   // 3D 렌더 그림은 그림 찾기(houseRender)가 이미 부엌 기호를 넣었다
    if (rd) { h = { ...h, marks: mergeMarks(h.marks, rd.marks) }; notes.push(...rd.notes); }
    const sh = readShaftsPx(px, h);
    if (sh.length) h = { ...h, shafts: sh };
    const wet = new Set(readBathsPx(px, h));
    if (wet.size) { h = { ...h, rooms: h.rooms.map((r) => (wet.has(r.id) ? { ...r, kind: 'bath' as const, name: '욕실' } : r)) }; notes.push(`바닥 색으로 욕실 ${wet.size}칸을 알아봤습니다`); }
    // 욕실 인식 보정 — 거실 · 방에 섞인 화장실 떼기, 갈라진 욕실 조각 합치기(houseBathFix)
    const fx = fixBathsPx(px, h);
    if (fx.notes.length) { h = fx.house; notes.push(...fx.notes); }
    // 욕실 기구 표시 — 그림에 그려진 변기 · 세면대 · 욕조 자리(houseBathMarks → houseBathLayout 이 그 자리에 놓는다)
    const bm = bathMarksPx(px, h);
    h = { ...h, bathMarks: bm, bathMarksV: BATH_MARKS_V };
    ctx.postMessage({ id: j.id, stage: 'read', house: h, notes });
  } catch (err) {
    ctx.postMessage({ id: j.id, stage: 'error', error: String((err as Error)?.message ?? err) });
  }
};
