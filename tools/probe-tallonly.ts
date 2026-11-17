// 키큰장만 있는 줄 — 그 벽 줄엔 냉장고 · 키큰장(· EP)만, 하부장 · 상부장 · 상판 · 벽 마감 없음. 이웃 줄과 구석에서 겹치지 않음.
// 사용자 2026-11-16 평면도 불러오기 — 도면의 침실 쪽 벽을 따라 선 냉장고 · 키큰장 줄(약 2,900). npx vite-node tools/probe-tallonly.ts
import { readFileSync } from 'node:fs';
import { setReader, loadCatalog } from '../src/kjlLib';
import { autoPlan, BASE_D, WALL_D, type Item } from '../src/autoplan';
import { splashLayout } from '../src/splash';
import { defaultDesign, type Design } from '../src/plan';
setReader(async (p) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
type R = { x0: number; z0: number; x1: number; z1: number };
const rectOf = (f: Item['frame'], t0: number, t1: number, u0: number, u1: number): R => {
  const ps = [[t0, u0], [t1, u0], [t0, u1], [t1, u1]].map(([t, u]) => [f.o[0] + f.dir[0] * t + f.n[0] * u, f.o[1] + f.dir[1] * t + f.n[1] * u]);
  return { x0: Math.min(...ps.map((p) => p[0])), z0: Math.min(...ps.map((p) => p[1])), x1: Math.max(...ps.map((p) => p[0])), z1: Math.max(...ps.map((p) => p[1])) };
};
const hit = (a: R, b: R) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0) > 1;
let n = 0, other = 0, ctr = 0, over = 0, fr = 0, none = 0;
const out: string[] = [];
const note = (s: string) => { if (out.length < 14) out.push(s); };
for (const room of [{ w: 3400, d: 4300, h: 2400 }, { w: 3600, d: 3800, h: 2400 }]) for (const fridgeKind of ['twin', 'sbs', 'builtin'] as const) {
  const d = { ...defaultDesign(), room, layout: 'walls', walls: [3, 0, 1], openWall: 2, tallOnly: [1], fridgeAt: { wall: 1, end: 'start' }, runLen: { 1: { len: 2900 } }, fridgeKind, island: false, openings: [] } as Design;
  const tag = `${room.w}×${room.d}/${fridgeKind}`;
  const cs = autoPlan(d, cat, 'EO').slice(0, 2);
  if (!cs.length) { none++; note(`${tag} — 배치안 없음`); continue; }
  for (const c of cs) {
    n++;
    const w1 = c.items.filter((it) => it.wall === 1);
    for (const it of w1) if (it.level !== 'tall' && it.key !== 'fridgeTop') { other++; note(`${tag} — 벽 1 에 ${it.key}(${it.level})`); }
    if (!w1.some((it) => it.tag === 'fridge')) { fr++; note(`${tag} — 벽 1 에 냉장고 없음`); }
    if (c.items.filter((it) => it.tag === 'fridge').length !== 1) { fr++; note(`${tag} — 냉장고 ${c.items.filter((it) => it.tag === 'fridge').length}개`); }
    if (!w1.some((it) => it.tag !== 'ep' && it.tag !== 'fridge')) { other++; note(`${tag} — 벽 1 에 키큰장 없음`); }
    const f1 = w1[0]?.frame;
    if (f1 && c.counters.some((k) => k.frame === f1)) { ctr++; note(`${tag} — 벽 1 에 상판`); }
    if (splashLayout(c, d).some((s) => s.wall === 1 && s.pieces.length)) { ctr++; note(`${tag} — 벽 1 에 벽 마감`); }
    const rs = c.items.filter((it) => it.tag !== 'ep' && it.level !== 'shelf').map((it) => ({ it, r: rectOf(it.frame, it.t, it.t + it.w, 0, it.level === 'wall' ? WALL_D : BASE_D) }));
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
      const a = rs[i].it, b = rs[j].it;
      const sameLv = a.level === b.level || a.level === 'tall' || b.level === 'tall';
      if (sameLv && !(a.key === 'fridge' && b.key === 'fridgeTop') && !(b.key === 'fridge' && a.key === 'fridgeTop') && hit(rs[i].r, rs[j].r)) { over++; note(`${tag} — ${a.key}(벽${a.wall}) ↔ ${b.key}(벽${b.wall}) 겹침`); }
    }
  }
}
for (const s of out) console.log(' ', s);
console.log(`키큰장 줄 ${n} · 다른 장 ${other} · 상판 ${ctr} · 냉장고 ${fr} · 겹침 ${over} · 안 없음 ${none}`);
