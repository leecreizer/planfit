// 벽 읽기 점검 — 화소 벽 조각(segs) · 벽 줄(lines) · 최종 벽 · 개구부를 화소 좌표로 내보낸다(그림은 파이썬으로 겹침)
//   npx vite-node tools/probe-wallmap.ts <폴더> 이름… → {이름}.wallmap.json
import { readFileSync, writeFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
const [dir, ...names] = process.argv.slice(2);
for (const n of names) {
  const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
  const sc = scanPlan(px);
  const b = buildHouse(sc, { dims: [], texts: {}, boxes: {} });
  const S = b.house.scale, P = (p: number[]) => [p[0] / S, p[1] / S];
  const walls = b.house.walls.map((q) => ({ id: q.id, a: P(q.a), b: P(q.b), t: q.t / S, rail: q.rail }));
  const ops = b.house.openings.map((o) => { const q = b.house.walls.find((x) => x.id === o.wall)!; const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) || 1; const at = (s: number) => P([q.a[0] + (q.b[0] - q.a[0]) * s / L, q.a[1] + (q.b[1] - q.a[1]) * s / L]); return { kind: o.kind, a: at(o.at), b: at(o.at + o.w) }; });
  writeFileSync(`${dir}/${n}.wallmap.json`, JSON.stringify({ w, h: hh, S, segs: sc.segs, lines: sc.lines, walls, ops, rooms: b.house.rooms.map((r) => ({ name: r.name, kind: r.kind, blocked: r.blocked, poly: r.poly.map(P) })) }));
  console.log(n, 'S', S.toFixed(1), 'segs', sc.segs.length, 'lines', sc.lines.length, 'walls', walls.length, 'ops', ops.length);
}
