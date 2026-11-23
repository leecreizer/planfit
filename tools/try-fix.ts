// 도면 자리(fix)가 왜 버려지는지 — 조건을 하나씩 바꿔 fix 를 지킨 안이 나오는지. npx vite-node tools/try-fix.ts <설계.json>
import { readFileSync } from 'node:fs';
import { setReader, loadCatalog } from '../src/kjlLib';
import { autoPlan } from '../src/autoplan';
import type { Design } from '../src/plan';
setReader(async (p) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
const base = JSON.parse(readFileSync(process.argv[2], 'utf-8')) as Design;
const show = (name: string, d: Design) => {
  const cs = autoPlan(d, cat, 'EO');
  const s = cs.slice(0, 2).map((c) => c.items.filter((x) => x.tag === 'sink' || x.tag === 'hob' || x.tag === 'dish').map((x) => `${x.tag}@${x.wall ?? 'I'}:${x.t}+${x.w}`).join(' ')).join(' | ');
  console.log(name.padEnd(22), cs.length, s, '|', (cs[0]?.warnings ?? []).join(' / ').slice(0, 120));
};
const V: [string, (d: Design) => void][] = [
  ['그대로', () => {}],
  ['줄 길이 없음', (d) => { d.runLen = undefined; }],
  ['코너 바꿈 없음', (d) => { d.cornerFlip = undefined; }],
  ['코너 반대', (d) => { d.cornerFlip = { '0-1': true }; }],
  ['싱크만', (d) => { d.fix = { sink: d.fix!.sink }; }],
  ['쿡탑만', (d) => { d.fix = { hob: d.fix!.hob }; }],
  ['키큰장 줄 없음', (d) => { d.tallOnly = []; d.fridgeAt = undefined; }],
  ['스타일 카페(식세 · 오븐 X)', (d) => { d.style = 'cafe'; }],
];
for (const [n, f] of V) { const d = JSON.parse(JSON.stringify(base)) as Design; f(d); show(n, d); }
