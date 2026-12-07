// 필수 장 — 싱크 · 쿡탑은 늘, 식기세척기 · 오븐은 일반 장보다 먼저(일반 장을 600 + 나머지로 나눠서라도) 들어가는지.
// 사용자 2026-12-04 「장 배치할때 일반 장들 보다는 싱크장, 조리장, 오븐장, 식기세척기 등은 꼭 넣도록해」
//   고치기 전(같은 784안): 오븐 빠짐 655 · 식세 빠짐 226 → 고친 뒤 360 · 58. 남은 건 싱크 · 쿡탑 · 식세 뒤 600 이 안 남는 좁은 주방
// npx vite-node tools/probe-essentials.ts
import { readFileSync } from 'node:fs';
import { setReader, loadCatalog } from '../src/kjlLib';
import { autoPlan } from '../src/autoplan';
import { defaultDesign, type Design } from '../src/plan';
setReader(async (p) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
let n = 0, ov = 0, dw = 0, ess = 0;
for (const layout of ['I', 'L', 'U', 'II'] as const) for (const style of ['basic', 'storage', 'cafe'] as const) for (const openWall of [3, 2, null] as const)
  for (const room of [{ w: 3760, d: 2600, h: 2400 }, { w: 2800, d: 2400, h: 2400 }, { w: 3290, d: 2960, h: 2400 }]) {
    const d = { ...defaultDesign(), layout, style, openWall, room } as Design;
    for (const series of ['EO', 'KB'] as const) for (const c of autoPlan(d, cat, series)) {
      n++;
      if (c.warnings.some((w) => /오븐장을 넣을/.test(w))) ov++;
      if (c.warnings.some((w) => /식기세척기장을 뺐/.test(w))) dw++;
      if (!c.items.some((x) => x.tag === 'sink') || !c.items.some((x) => x.tag === 'hob')) ess++;
    }
  }
console.log(`필수 장 안 ${n} · 싱크쿡탑없음 ${ess} · 오븐빠짐 ${ov} · 식세빠짐 ${dw}`);
