// 천장 조명 구성 — 꺼진 쪽 조명의 세기 · 색을 움직이면 그 조명을 켠다(사용자 2026-12-09 「다운 라이트 강도가 반영이 안되는데?」 —
//   「메인 조명」만 켠 구성에서 다운라이트 세기를 올려도 다운라이트가 꺼져 있어 아무 변화가 없었다)
// npx vite-node tools/probe-ceiling.ts
import { ceilingWith } from '../src/ceiling';

let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };
const cases: [Parameters<typeof ceilingWith>[0], boolean, string][] = [
  ['main', false, 'both'], ['none', false, 'down'], ['down', false, 'down'], ['both', false, 'both'],   // 다운라이트를 움직임
  ['down', true, 'both'], ['none', true, 'main'], ['main', true, 'main'], ['both', true, 'both'],       // 메인을 움직임
];
for (const [c, main, want] of cases) { const got = ceilingWith(c, main); ok(got === want, `${c} 에서 ${main ? '메인' : '다운라이트'} → ${got} (기대 ${want})`); }
console.log(`천장 조명 켜기 확인 ${n} · 어긋남 ${bad}`);
