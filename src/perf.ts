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

/** 단계가 끄는 무거운 효과 — 화면 간접광 · 노이즈 제거 · 빛 번짐 · 화면 반사 · 바닥 반사 · 상판 반사 */
export const HEAVY_POST = ['ssgi', 'denoise', 'bloom', 'ssr', 'floorRefl', 'counterRefl'] as const;
/** 자동 단계가 끌 값 — 단계 값이 꺼짐(false · 0)인 무거운 효과 중 지금 켜져 있는 것만 { 키: 꺼짐 } 으로. 켜는 쪽은 건드리지 않는다
 *  (사용자가 켠 값은 고품질에서 그대로). skip — 이번엔 보지 않을 키(실시간 고품질 모드의 화면 반사 등).
 *  노트북 실측 2026-12-03: 자동으로 「저사양」까지 내려갔는데 간접광 · 노이즈 제거 · 빛 번짐 · 화면 반사가 켜진 채 남아(반사 세기는 저사양 값)
 *  GPU 가 한 장 41 ~ 49ms 였다. 어디서 다시 켜졌는지는 못 찾아 — 시작 · 돌리는 중 둘 다 이걸로 맞추고 바뀐 경로는 개발 기록(post-change)에 남긴다 */
export function tierCaps(tier: Record<string, unknown>, cur: Record<string, unknown>, skip: readonly string[] = []): Record<string, false | 0> {
  const out: Record<string, false | 0> = {};
  for (const k of HEAVY_POST) {
    if (skip.includes(k)) continue;
    const t = tier[k];
    if ((t === false || t === 0) && cur[k]) out[k] = t;
  }
  return out;
}
