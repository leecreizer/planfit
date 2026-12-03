// 성능 단계 처음 판정 — 기본 설정(사용자가 PC 에서 맞춘 값 = 고품질)이 어느 기기에서나 그대로 시작되는지.
// 사용자 2026-11-12 「최초 불러올때 기본값을 내가 셋팅해줬잖아 왜 적용이 안돼?」 — 오래된 인텔 내장 · 퀄컴 노트북이 「보통」으로 시작해 기본 설정과 달랐다.
// 3D 가속이 없는 경우(소프트웨어 렌더러 · WebGL · 카드 못 찾음)와 휴대폰 칩만 저사양. npx vite-node tools/probe-perf.ts
import { firstQuality, tierCaps } from '../src/perf';
const cases: [string, boolean, string][] = [
  ['nvidia lovelace', true, 'high'], ['amd rdna-3', true, 'high'], ['apple metal-3', true, 'high'], ['intel xe-lpg', true, 'high'],
  ['intel gen-12lp', true, 'high'], ['intel gen-9', true, 'high'], ['qualcomm adreno-7', true, 'high'], ['', true, 'high'],
  ['google swiftshader', true, 'low'], ['mesa llvmpipe', true, 'low'], ['microsoft basic render driver', true, 'low'],
  ['arm mali-g78', true, 'low'], ['img-tec powervr', true, 'low'], ['nvidia lovelace', false, 'low'], ['', false, 'low'],
];
let bad = 0;
for (const [gpu, ok, want] of cases) { const got = firstQuality(gpu, ok); if (got !== want) { bad++; console.log(`  ${gpu || '(이름 없음)'} · 가속 ${ok} → ${got} (기대 ${want})`); } }
// 자동 단계가 끄는 효과(tierCaps) — 노트북 실측 2026-12-03: 「저사양」인데 간접광 · 노이즈 제거 · 빛 번짐 · 화면 반사가 켜진 채 남아 있었다.
//   단계 값이 꺼짐(false · 0)인 무거운 효과만 끄고, 켜는 쪽은 건드리지 않는다(사용자가 켠 값은 고품질에서 그대로).
const LOW = { ssgi: false, denoise: false, bloom: false, ssr: false, floorRefl: 0, counterRefl: 0, traa: true };
const MID = { ssgi: true, denoise: true, bloom: true, ssr: false, floorRefl: 0.03, counterRefl: 0 };
const HIGH = { ssgi: true, denoise: true, bloom: true, ssr: true, floorRefl: 0.03, counterRefl: 1 };
const LAPTOP = { ssgi: true, denoise: true, bloom: true, ssr: true, floorRefl: 0, counterRefl: 0, traa: true };
const capCases: [string, Record<string, unknown>, Record<string, unknown>, string[], Record<string, unknown>][] = [
  ['노트북 저사양 — 네 효과 끔', LOW, LAPTOP, [], { ssgi: false, denoise: false, bloom: false, ssr: false }],
  ['저사양 · 화면 반사 제외(실시간 고품질 모드)', LOW, LAPTOP, ['ssr'], { ssgi: false, denoise: false, bloom: false }],
  ['보통 — 화면 반사 · 상판 반사만', MID, HIGH, [], { ssr: false, counterRefl: 0 }],
  ['고품질 — 끌 것 없음', HIGH, LAPTOP, [], {}],
  ['이미 꺼짐 — 바꿀 것 없음', LOW, LOW, [], {}],
  ['켜는 쪽은 안 건드림', MID, LOW, [], {}],
];
for (const [name, tier, cur, skip, want] of capCases) {
  const got = tierCaps(tier, cur, skip);
  if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log(`  ${name} → ${JSON.stringify(got)} (기대 ${JSON.stringify(want)})`); }
}
console.log(`처음 성능 단계 ${cases.length + capCases.length} · 어긋남 ${bad}`);
