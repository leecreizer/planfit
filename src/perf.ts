// 성능 단계 처음 판정 — 그래픽 카드 이름으로. 화면(main)과 점검 도구(probe-perf)가 같이 쓴다
import type { Quality } from './scene';

/** 처음 단계 — 기본 설정(= 사용자가 PC 에서 맞춘 값, 고품질)을 어느 기기에서나 그대로 시작한다
 *  (사용자 2026-11-12 「최초 불러올때 기본값을 내가 셋팅해줬잖아 왜 적용이 안돼?」 — 예전엔 오래된 인텔 내장 · 퀄컴 · 코어 4개 이하 노트북이
 *  「보통」으로 시작해 화면 반사 · 상판 반사가 꺼진 채 떴다. 2026-11-11 「노트북 사양에서 고퀄리티로 60프레임 목표」).
 *  느리면 돌릴 때 해상도를 낮추고(scene resSample), 그래도 느리면 자동 낮춤이 단계를 내리며 알린다.
 *  3D 가속이 없는 경우(ok = false: WebGL · 카드 못 찾음 · 대체 어댑터, 소프트웨어 렌더러)와 휴대폰 칩만 처음부터 저사양.
 *  gpu = 어댑터 정보(제조사 · 구조 · 설명)를 소문자로 이은 글 */
export function firstQuality(gpu: string, ok: boolean): Quality {
  if (!ok || /swiftshader|llvmpipe|microsoft basic/.test(gpu)) return 'low';
  if (/mali|powervr|img-tec/.test(gpu)) return 'low';
  return 'high';
}
