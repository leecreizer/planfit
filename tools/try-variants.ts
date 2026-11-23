// 설계 하나에서 조건을 하나씩 빼며 배치안 수 — 0안 원인 찾기. npx vite-node tools/try-variants.ts <설계.json>
import { readFileSync } from 'node:fs';
import { setReader, loadCatalog } from '../src/kjlLib';
import { autoPlan } from '../src/autoplan';
import type { Design } from '../src/plan';
setReader(async (p) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
const base = JSON.parse(readFileSync(process.argv[2], 'utf-8')) as Design;
const V: [string, (d: Design) => void][] = [
  ['그대로', () => {}],
  ['아일랜드 빼기', (d) => { d.island = false; }],
  ['키큰장 줄 빼기', (d) => { d.tallOnly = []; d.fridgeAt = undefined; }],
  ['줄 길이 빼기', (d) => { d.runLen = undefined; }],
  ['싱크 고정 빼기', (d) => { d.fix = {}; }],
  ['돌출 빼기', (d) => { d.openings = d.openings.filter((o) => o.kind !== 'bump'); }],
  ['전부 빼기(돌출 유지)', (d) => { d.island = false; d.tallOnly = []; d.fridgeAt = undefined; d.runLen = undefined; d.fix = {}; }],
];
for (const [name, f] of V) { const d = JSON.parse(JSON.stringify(base)) as Design; f(d); const cs = autoPlan(d, cat, 'EO'); console.log(name, cs.length, cs[0]?.warnings?.join(' / ') ?? ''); }
