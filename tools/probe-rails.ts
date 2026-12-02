// 난간 · 테라스 공간 확인 — npx vite-node tools/probe-rails.ts <폴더> 이름…
import { readFileSync, writeFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
const [dir, ...names] = process.argv.slice(2);
for (const n of names) {
  const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
  const t0 = Date.now(), b = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} }), S = b.house.scale;
  const rails = b.house.walls.filter((q) => q.rail);
  console.log(n, `${Date.now() - t0}ms`, '난간', rails.length, rails.map((q) => [q.a, q.b].flat().map((v) => Math.round(v / S)).join(',')).join(' | '));
  console.log('  찾음 기록', ((b.debug?.refitLog as string[]) ?? []).filter((s) => s.includes('난간')).length);
  console.log('  방', b.house.rooms.map((r) => `${r.name || '·'}(${r.kind})`).join(' '));
  const P = (p: number[]) => [p[0] / S, p[1] / S];
  const ops = b.house.openings.map((o) => { const q = b.house.walls.find((x) => x.id === o.wall)!; const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) || 1; const at = (s: number) => P([q.a[0] + (q.b[0] - q.a[0]) * s / L, q.a[1] + (q.b[1] - q.a[1]) * s / L]); return { kind: o.kind, a: at(o.at), b: at(o.at + o.w) }; });
  writeFileSync(`${dir}/${n}R.wallmap.json`, JSON.stringify({ w, h: hh, S, walls: b.house.walls.map((q) => ({ id: q.id, a: P(q.a), b: P(q.b), t: q.t / S, rail: !!q.rail })), ops, rooms: b.house.rooms.map((r) => ({ name: r.name, kind: r.kind, poly: r.poly.map(P) })) }));
}
