// 창 높이 다시 맞추기 — 도면 읽기 창 높이 규칙(floorplan windowRule)을 축척을 고친 집에 다시 돌린다.
// 사용자 2026-12-04 「사이즈때문에 일반창이 도어처럼 높이가 길어졌어」 — 부엌장 옆 창 규칙(창 아래 1000 · 높이 400)이 축척을 고친 뒤 다시 돌지 않아 예전 값이 남았다.
// 주방 실내 벽 창의 최종 높이는 장 배치가 정한다(kitchenWindows — 장이 앞에 놓이면 낮은 창, 아니면 바닥부터 드나드는 창).
import { windowRule } from '@floorplan/houseEdit';
import type { HouseInfo, HouseOpening } from './house';

type FH = Parameters<typeof windowRule>[0];
type FO = Parameters<typeof windowRule>[1];

/** 창 높이를 다시 정한 집 · 바꾼 창 수 */
export function windowHeights(h: HouseInfo): { house: HouseInfo; n: number } {
  let n = 0;
  const openings = h.openings.map((o) => {
    if (o.kind !== 'window') return o;
    const r = windowRule(h as unknown as FH, o as unknown as FO) as unknown as HouseOpening;
    if (r.sill === o.sill && r.h === o.h) return o;
    n++;
    return r;
  });
  return { house: n ? { ...h, openings } : h, n };
}
