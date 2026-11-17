// 설계(JSON) → 배치안 — 앱 없이 계산만. npx vite-node tools/try-plan.ts <설계.json> [아일랜드 x] [아일랜드 z]
import { readFileSync } from 'node:fs';
import { setReader, loadCatalog } from '../src/kjlLib';
import { autoPlan } from '../src/autoplan';
import type { Design } from '../src/plan';
setReader(async (p) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
const d = JSON.parse(readFileSync(process.argv[2], 'utf-8')) as Design;
if (process.argv[3]) d.islandCfg = { ...d.islandCfg, pos: { x: +process.argv[3], z: +process.argv[4], rot: d.islandCfg.pos?.rot ?? 0 } };
const skip = /^(ep|wall|hood|fridgeTop|bfill|wfill|fix)/;
for (const series of ['EO', 'KB'] as const) {
  try {
    const t0 = performance.now(), cs = autoPlan(d, cat, series), c = cs[0];
    console.log(series, '배치안', cs.length, `${Math.round(performance.now() - t0)}ms`);
    if (!c) continue;
    console.log(`  「${c.title}」 ${c.score} · ` + [0, 1, 2, 3].map((w) => `벽${w}: ${c.items.filter((x) => x.wall === w && !skip.test(x.key)).map((x) => `${x.key}${x.tag ? `(${x.tag})` : ''} ${x.w}`).join(',')}`).join(' | '));
    const I = c.island;
    if (I) console.log(`  아일랜드 ${I.attached != null ? `벽${I.attached}에 붙음(${I.cornerIn ? `코너장 아일랜드 쪽 tb ${Math.round(I.cornerIn.tb)}` : I.corner ? `코너장 벽 줄 t ${Math.round(I.corner.t0)}` : '코너장 없음'})` : '따로'} · 가운데 (${Math.round(I.cx)},${Math.round(I.cz)}) 길이 ${I.len} · ${c.items.filter((x) => x.wall == null && !skip.test(x.key)).map((x) => `${x.key}${x.tag ? `(${x.tag})` : ''} ${x.w}`).join(',')}`);
    for (const w of c.warnings) console.log('  알림 —', w);
  } catch (e) { console.log(series, '예외', String((e as Error).stack).split('\n').slice(0, 5).join(' < ')); }
}
