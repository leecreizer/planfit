// 싱크를 도면 자리(벽 줄)에 두는 배치가 왜 안 나오는지 — 조건을 바꿔 가며 벽 줄 싱크 안 수. npx vite-node tools/try-sink.ts <설계.json>
import { readFileSync } from 'node:fs';
import { setReader, loadCatalog } from '../src/kjlLib';
import { autoPlan } from '../src/autoplan';
import type { Design } from '../src/plan';
setReader(async (p) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
const base = JSON.parse(readFileSync(process.argv[2], 'utf-8')) as Design;
const show = (name: string, d: Design) => {
  const cs = autoPlan(d, cat, 'EO');
  const s = cs.map((c) => c.items.filter((x) => x.tag === 'sink' || x.tag === 'hob' || x.tag === 'dish').map((x) => `${x.tag}@${x.wall ?? 'I'}:${x.t}+${x.w}`).join(' ')).join(' | ');
  console.log(name.padEnd(28), cs.length, s, '|', cs[0]?.warnings?.[0]?.slice(0, 60) ?? '');
};
const V: [string, (d: Design) => void][] = [
  ['그대로', () => {}],
  ['반도형 안 붙임(pos 없음)', (d) => { d.islandCfg = { ...d.islandCfg, pos: undefined }; }],
  ['아일랜드 끔', (d) => { d.island = false; }],
  ['코너 바꿈', (d) => { d.cornerFlip = {}; }],
  ['줄 길이 없음', (d) => { d.runLen = undefined; }],
  ['줄 길이 없음+코너 바꿈', (d) => { d.runLen = undefined; d.cornerFlip = {}; }],
];
for (const [name, f] of [
  ['도면 그대로', () => {}],
  ['싱크0@1210 쿡탑3', (d: Design) => { d.fix = { sink: { wall: 0, c: 1210 }, hob: { wall: 3, c: 1500 } }; }],
  ['싱크0@1210 쿡탑3 코너바꿈', (d: Design) => { d.fix = { sink: { wall: 0, c: 1210 }, hob: { wall: 3, c: 1500 } }; d.cornerFlip = {}; }],
  ['싱크0@1210 쿡탑3 줄길이없음', (d: Design) => { d.fix = { sink: { wall: 0, c: 1210 }, hob: { wall: 3, c: 1500 } }; d.runLen = undefined; }],
  ['싱크0@1210 쿡탑3 반도형 길이1600', (d: Design) => { d.fix = { sink: { wall: 0, c: 1210 }, hob: { wall: 3, c: 1500 } }; d.islandCfg = { ...d.islandCfg, len: 1600 }; }],
] as [string, (d: Design) => void][]) { const d = JSON.parse(JSON.stringify(base)) as Design; f(d); show(name, d); }
console.log(JSON.stringify(base.islandCfg), JSON.stringify(base.runLen), JSON.stringify(base.cornerFlip));
