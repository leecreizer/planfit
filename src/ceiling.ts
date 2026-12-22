// 천장 조명 구성 — 메인 조명 · 다운라이트 중 어느 쪽을 켜는가(scene CEILING_LIGHTS)
import type { CeilingLight } from './scene';

/** 한쪽 조명(main = 메인, 아니면 다운라이트)의 세기 · 색을 움직였을 때의 구성 — 꺼져 있던 쪽이면 켠다.
 *  사용자 2026-12-09 「다운 라이트 강도가 반영이 안되는데?」 — 「메인 조명」만 켠 구성에서 다운라이트 세기를 올려도 다운라이트가 꺼져 있어 변화가 없었다 */
export function ceilingWith(c: CeilingLight, main: boolean): CeilingLight {
  if (c === 'both') return c;
  if (main) return c === 'down' ? 'both' : 'main';
  return c === 'main' ? 'both' : 'down';
}
