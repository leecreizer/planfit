// 주방 실내 벽 창 높이 — 장 배치가 정한다.
// 사용자 2026-12-04 「조건이 부엌장이 배치된 곳에 창문이 있으면 높이가 낮은 창문으로 배치된다 그렇지 않은곳은 이동용 창문으로 바닥부터 높이가 배치된다」
//   flex 창(집 도면의 실내 벽 창 — 발코니 · 다용도실 쪽, houseKitchen) 앞에 장(하부장 · 키큰장 · 상부장)이 놓이면 창 아래 1000 · 높이 400,
//   아니면 바닥부터 2000(드나드는 창). 바깥벽 창은 건드리지 않는다.
// 배치할 때는 flex 창을 낮은 창으로 보고(장을 앞에 둘 수 있게) 고른 안의 장 자리로 높이를 정한다 — 바닥부터 창으로 보면 자동 배치가 그 앞을 비워 늘 바닥 창이 된다
import type { Candidate } from './autoplan';
import { isKitchenWall, wallFrame, type Design, type Opening } from './plan';

export const LOW_WIN = { sill: 1000, h: 400 } as const;
export const PASS_WIN = { sill: 0, h: 2000 } as const;

/** 배치용 — flex 창을 낮은 창으로 */
export function flexLow(openings: Opening[]): Opening[] {
  return openings.map((o) => (o.flex && o.kind === 'window' ? { ...o, ...LOW_WIN } : o));
}

/** 창 앞에 장이 놓였나 — 같은 벽 장의 구간이 창과 300mm(좁은 창은 폭의 30%) 넘게 겹친다 */
export function cabinetInFront(d: Design, c: Candidate, o: Opening): boolean {
  if (!isKitchenWall(o.wall)) return false;
  const wf = wallFrame(d.room, o.wall), need = Math.min(300, o.w * 0.3);
  return c.items.some((x) => {
    if (x.wall !== o.wall || x.level === 'shelf') return false;
    const p0 = [x.frame.o[0] + x.frame.dir[0] * x.t, x.frame.o[1] + x.frame.dir[1] * x.t], p1 = [p0[0] + x.frame.dir[0] * x.w, p0[1] + x.frame.dir[1] * x.w];
    const s0 = (p0[0] - wf.o[0]) * wf.dir[0] + (p0[1] - wf.o[1]) * wf.dir[1], s1 = (p1[0] - wf.o[0]) * wf.dir[0] + (p1[1] - wf.o[1]) * wf.dir[1];
    return Math.min(o.t + o.w, Math.max(s0, s1)) - Math.max(o.t, Math.min(s0, s1)) >= need;
  });
}

/** 고른 안에 맞춰 flex 창 높이를 정한다(부엌 창 + 집 3D 의 같은 창) — 바뀌었으면 true */
export function fitKitchenWindows(d: Design, c: Candidate | null): boolean {
  if (!c) return false;
  let changed = false;
  const byHid = new Map<string, { sill: number; h: number }>();
  for (const o of d.openings) {
    if (!o.flex || o.kind !== 'window') continue;
    const v = cabinetInFront(d, c, o) ? LOW_WIN : PASS_WIN;
    if (o.hid) byHid.set(o.hid, v);
    if (o.sill === v.sill && o.h === v.h) continue;
    o.sill = v.sill; o.h = v.h; changed = true;
  }
  if (d.house && byHid.size) {
    let hc = false;
    const openings = d.house.openings.map((o) => {
      const v = byHid.get(o.id);
      if (!v || (o.sill === v.sill && o.h === v.h)) return o;
      hc = true;
      return { ...o, ...v };
    });
    if (hc) { d.house = { ...d.house, openings }; changed = true; }
  }
  return changed;
}
