// 난간 끝이 무엇과 만나나 — 3D 겹침 점검(사용자 2026-12-02 「벽들이 이어진게 아니라 겹쳐 있어」)
import { readFileSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
const [dir, n] = process.argv.slice(2);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const h = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} }).house;
const segD = (p: number[], a: number[], b: number[]) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2)); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
for (const r of h.walls.filter((q) => q.rail)) console.log("  난간", r.id, JSON.stringify(r.a), JSON.stringify(r.b));
for (const r of h.walls.filter((q) => q.rail)) {
  const ends = [r.a, r.b].map((p) => {
    const hits = h.walls.filter((q) => q.id !== r.id && segD(p, q.a, q.b) <= q.t / 2 + 80).map((q) => `${q.id}${q.rail ? '(난간)' : ''} t${q.t} 거리${Math.round(segD(p, q.a, q.b))}`);
    return `[${p}] → ${hits.join(' / ') || '없음'}`;
  });
  console.log(r.id, 't' + r.t, ends.join('  |  '));
}
