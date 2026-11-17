// 성능 단계 처음 판정 — 기본 설정(사용자가 PC 에서 맞춘 값 = 고품질)이 어느 기기에서나 그대로 시작되는지.
// 사용자 2026-11-12 「최초 불러올때 기본값을 내가 셋팅해줬잖아 왜 적용이 안돼?」 — 오래된 인텔 내장 · 퀄컴 노트북이 「보통」으로 시작해 기본 설정과 달랐다.
// 3D 가속이 없는 경우(소프트웨어 렌더러 · WebGL · 카드 못 찾음)와 휴대폰 칩만 저사양. npx vite-node tools/probe-perf.ts
import { firstQuality } from '../src/perf';
const cases: [string, boolean, string][] = [
  ['nvidia lovelace', true, 'high'], ['amd rdna-3', true, 'high'], ['apple metal-3', true, 'high'], ['intel xe-lpg', true, 'high'],
  ['intel gen-12lp', true, 'high'], ['intel gen-9', true, 'high'], ['qualcomm adreno-7', true, 'high'], ['', true, 'high'],
  ['google swiftshader', true, 'low'], ['mesa llvmpipe', true, 'low'], ['microsoft basic render driver', true, 'low'],
  ['arm mali-g78', true, 'low'], ['img-tec powervr', true, 'low'], ['nvidia lovelace', false, 'low'], ['', false, 'low'],
];
let bad = 0;
for (const [gpu, ok, want] of cases) { const got = firstQuality(gpu, ok); if (got !== want) { bad++; console.log(`  ${gpu || '(이름 없음)'} · 가속 ${ok} → ${got} (기대 ${want})`); } }
console.log(`처음 성능 단계 ${cases.length} · 어긋남 ${bad}`);
