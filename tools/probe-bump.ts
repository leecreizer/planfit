// 돌출(벽 덩어리) · 트임(통로) 개구부 — 장 · 상판이 돌출과 겹치지 않고, 트임 자리에 장이 없고, 설계 정리(normalizeDesign) 뒤에도 남는지.
// 사용자 2026-11-16 평면도 불러오기 — 아파트 도면엔 이웃 방 모서리 · 파이프 자리가 부엌 안으로 튀어나와 있다. npx vite-node tools/probe-bump.ts
import { readFileSync } from 'node:fs';
import { setReader, loadCatalog } from '../src/kjlLib';
import { autoPlan, BASE_D, WALL_D, type Item } from '../src/autoplan';
import { splashLayout } from '../src/splash';
import { bumpRects, wallFrame, defaultDesign, newOpening, normalizeDesign, viewWalls, wallLength, type Design, type LayoutKind, type StyleKind } from '../src/plan';
setReader(async (p) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
type R = { x0: number; z0: number; x1: number; z1: number };
const rectOf = (f: Item['frame'], t0: number, t1: number, u0: number, u1: number): R => {
  const ps = [[t0, u0], [t1, u0], [t0, u1], [t1, u1]].map(([t, u]) => [f.o[0] + f.dir[0] * t + f.n[0] * u, f.o[1] + f.dir[1] * t + f.n[1] * u]);
  return { x0: Math.min(...ps.map((p) => p[0])), z0: Math.min(...ps.map((p) => p[1])), x1: Math.max(...ps.map((p) => p[0])), z1: Math.max(...ps.map((p) => p[1])) };
};
const hit = (a: R, b: R) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0) > 1;
const dep = (it: Item) => (it.level === 'wall' ? WALL_D : BASE_D);
let n = 0, over = 0, lost = 0, inOpen = 0, self = 0;
const out: string[] = [];
const note = (s: string) => { if (out.length < 14) out.push(s); };
for (const layout of ['I', 'L', 'Lr', 'U', 'II'] as LayoutKind[]) for (const at of ['start', 'mid', 'end'] as const) for (const style of ['basic', 'storage'] as StyleKind[]) {
  const d = { ...defaultDesign(), layout, style, island: false, room: { w: 4200, d: 3600, h: 2400 }, openings: [] } as Design;
  const v = viewWalls(d.openWall), fw = v.front, L = wallLength(d.room, fw);
  const b = newOpening('bump', d.room, fw); b.w = 1700; b.into = 800; b.t = at === 'start' ? 0 : at === 'end' ? L - 1700 : (L - 1700) / 2;
  const o = newOpening('open', d.room, v.left); o.w = 1200; o.t = (wallLength(d.room, v.left) - 1200) / 2;
  d.openings = [b, o];
  const tag = `${layout}/${at}/${style}`;
  const rt = normalizeDesign(JSON.parse(JSON.stringify(d)));
  if (!rt.openings.some((x) => x.kind === 'bump' && x.into === 800 && Math.abs(x.t - b.t) < 1) || !rt.openings.some((x) => x.kind === 'open')) { lost++; note(`${tag} — 설계 정리 뒤 돌출 · 트임 사라짐`); }
  const bumps = bumpRects(d);
  for (const c of autoPlan(d, cat, 'EO').slice(0, 2)) {
    n++;
    const rs = c.items.filter((it) => it.tag !== 'ep').map((it) => ({ it, r: rectOf(it.frame, it.t, it.t + it.w, 0, dep(it)) }));
    for (const { it, r } of rs) if (bumps.some((q) => hit(q, r))) { over++; note(`${tag} ${c.title} — ${it.key}(벽${it.wall} t${Math.round(it.t)}) 가 돌출과 겹침`); }
    for (const k of c.counters) if (bumps.some((q) => hit(q, rectOf(k.frame, k.t0, k.t1, Math.min(k.z0, k.z1), Math.max(k.z0, k.z1))))) { over++; note(`${tag} ${c.title} — 상판이 돌출과 겹침`); }
    for (const sg of splashLayout(c, d)) for (const [x0, x1] of sg.pieces) { const f = wallFrame(d.room, sg.wall ?? 0), r = rectOf(f as Item['frame'], sg.r0 + x0, sg.r0 + x1, 0, 10); if (sg.wall != null && bumps.some((q) => hit(q, r))) { over++; note(`${tag} ${c.title} — 벽 마감이 돌출 뒤에`); } }
    for (const it of c.items) if (it.wall === v.left && it.t < o.t + o.w && it.t + it.w > o.t) { inOpen++; note(`${tag} ${c.title} — ${it.key} 가 트임 자리에`); }
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (rs[i].it.level === rs[j].it.level && rs[i].it.level !== 'shelf' && hit(rs[i].r, rs[j].r)) { self++; note(`${tag} ${c.title} — ${rs[i].it.key} ↔ ${rs[j].it.key} 겹침`); }
  }
}
for (const s of out) console.log(' ', s);
console.log(`돌출 배치 ${n} · 겹침 ${over} · 사라짐 ${lost} · 트임 자리 장 ${inOpen} · 장끼리 ${self}`);
