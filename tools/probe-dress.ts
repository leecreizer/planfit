// 드레스룸 시스템장 줄 — 장 자리 안 · 장 단위 이어 붙임(기둥 공유) · 가로 늘이고 줄임 0.92 ~ 1.08 · 거울장 한 방 하나 · 줄끼리 안 겹침(ㄱ자 구석) · 벽 398 이상이면 적어도 한 줄.
// 사용자 2026-12-04 「드레스룸은 붙박이장 말고 시스템장이 배치되어야해」
// 사용자 2026-12-08 「기둥끼리 연결은 안돼 · 시스템장끼리는 공간 띄우지 말고 다 연결」 — 이음마다 세로재(기둥 · 옆판) 하나 · 코너장 팔 끝 옆 줄은 틈 없이 붙음
// npx vite-node tools/probe-dress.ts
import { dressLayout, SYS_DEPTH, CORNER_JOIN, MIRRORED, ISL_CLEAR, DEPTH, DOOR_FRONT } from '../src/houseDress';
import type { WardSpot } from '../src/houseWardrobe';
import type { P2 } from '../src/house';
let closedNb = 0, doorNb = 0;
let n = 0, bad = 0, runs = 0, two = 0, corners = 0, closed = 0, islands = 0, isl2 = 0, three = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; if (bad < 12) console.log('  ✗', m); } };
type R = { x0: number; z0: number; x1: number; z1: number };
const rect = (p0: P2, x: P2, nn: P2, w: number, D: number): R => {
  const ps: P2[] = [p0, [p0[0] + x[0] * w, p0[1] + x[1] * w]].flatMap((p): P2[] => [p, [p[0] + nn[0] * D, p[1] + nn[1] * D]]);
  const xs = ps.map((p) => p[0]), zs = ps.map((p) => p[1]);
  return { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) };
};
const hit = (a: R, b: R) => a.x0 < b.x1 - 1 && a.x1 > b.x0 + 1 && a.z0 < b.z1 - 1 && a.z1 > b.z0 + 1;
/** 직사각형 방(벽 안쪽 면 기준 W × D) — 네 벽 장 자리. gap = 앞벽(z = D) 가운데 문 자리 폭(0 이면 없음) */
function spotsOf(W: number, D: number, gap: number): WardSpot[] {
  // 방 다각형 = 벽 중심선(벽 두께 200 → 안쪽 면에서 100 바깥) · 문 앞 자리 = 문 폭 ± 100 × 깊이 900
  const room = { id: 'r', name: '드레스룸', kind: 'dress', poly: [[-100, -100], [W + 100, -100], [W + 100, D + 100], [-100, D + 100]] } as unknown as WardSpot['room'];
  const doors: [number, number, number, number][] = gap > 0 ? [[(W - gap) / 2 - 100, D - 900, (W + gap) / 2 + 100, D]] : [];
  const mk = (p0: P2, x: P2, nn: P2, w: number, wallL: boolean, wallR: boolean, key: string): WardSpot =>
    ({ room, p0, x, n: nn, w, walls: [key], key, ends: [p0, [p0[0] + x[0] * w, p0[1] + x[1] * w]], wallL, wallR, doors });
  // 장 로컬 x = (n.z, -n.x)
  const out: WardSpot[] = [
    mk([W, 0], [-1, 0], [0, 1], W, true, true, 'back'),     // 뒷벽 z = 0, 방 쪽 +z
    mk([0, 0], [0, 1], [1, 0], D, true, true, 'left'),      // 왼벽 x = 0, 방 쪽 +x
    mk([W, D], [0, -1], [-1, 0], D, true, true, 'right'),   // 오른벽 x = W, 방 쪽 -x
  ];
  if (gap > 0) {
    const a = (W - gap) / 2;
    if (a >= 900) out.push(mk([0, D], [1, 0], [0, -1], a, true, false, 'front-l'), mk([a + gap, D], [1, 0], [0, -1], a, false, true, 'front-r'));
  } else out.push(mk([0, D], [1, 0], [0, -1], W, true, true, 'front'));
  return out.sort((p, q) => q.w - p.w);
}
for (const W of [1200, 1600, 2000, 2400, 2700, 3000, 3480, 4000, 4500])
  for (const D of [1500, 2000, 2340, 2800, 3500])
    for (const gap of [0, 900]) {
      const sps = spotsOf(W, D, gap), lay = dressLayout(sps), rs = lay.runs, tag = `${W}×${D}${gap ? ' 문' : ''}`;
      runs += rs.length; corners += lay.corners.length; closed += lay.corners.filter((c) => c.k === 'corner_closed').length; if (rs.length > 1 || lay.corners.length) two++;
      ok(sps[0].w < 432 * 0.92 || rs.length > 0 || lay.corners.length > 0, `${tag} 가장 긴 벽 ${sps[0].w} 인데 시스템장 없음`);
      const rects = [...rs.map((r) => rect(r.p0, r.x, r.n, r.w, SYS_DEPTH)), ...lay.corners.map((c) => rect(c.c, c.u, c.v, CORNER_JOIN[c.k], CORNER_JOIN[c.k]))];
      for (const c of lay.corners) {
        // 코너장: 방 안쪽 모서리(직사각형 방 네 모서리 중 하나) · 팔 두 방향이 직각 · 옆 줄은 팔 끝에 붙음(아니면 틈 400 미만) · 끝 기둥은 붙은 줄이 없을 때만
        ok([[0, 0], [W, 0], [0, D], [W, D]].some(([x, z]) => Math.hypot(c.c[0] - x, c.c[1] - z) < 1), `${tag} 코너장 모서리 아님 (${c.c})`);
        ok(Math.abs(c.u[0] * c.v[0] + c.u[1] * c.v[1]) < 1e-6, `${tag} 코너장 팔 직각 아님`);
        for (const [dir, other, show] of [[c.u, c.v, c.showU], [c.v, c.u, c.showV]] as const) {
          // 팔 끝에 줄이 붙었나 — 붙었으면 끝 기둥 숨김. 그 벽에 줄이 있으면 반드시 붙어 있음(틈 없음)
          const tip: P2 = [c.c[0] + dir[0] * CORNER_JOIN[c.k], c.c[1] + dir[1] * CORNER_JOIN[c.k]];
          const onLine = rs.filter((q) => q.n[0] * other[0] + q.n[1] * other[1] > 0.99 && Math.abs((tip[0] - q.p0[0]) * q.n[0] + (tip[1] - q.p0[1]) * q.n[1]) < 1);
          const ends = onLine.flatMap((q) => [q.p0, [q.p0[0] + q.x[0] * q.w, q.p0[1] + q.x[1] * q.w]] as P2[]);
          const adj = ends.some((e) => Math.hypot(e[0] - tip[0], e[1] - tip[1]) < 1);
          ok(show === !adj, `${tag} 코너장 끝 기둥 보임 ${show} · 옆 줄 붙음 ${adj}`);
          const gaps = ends.map((e) => (e[0] - tip[0]) * dir[0] + (e[1] - tip[1]) * dir[1]).filter((g) => g > 1 && g < 1200);
          ok(adj || !gaps.length, `${tag} 코너장 옆 줄이 ${Math.round(Math.min(...gaps))} 띄워져 있음`);
          // 닫힌 코너장 옆판에 붙은 줄 끝 장은 그쪽 기둥을 숨긴다(옆판 + 기둥 나란히 금지)
          if (adj && c.k === 'corner_closed') for (const q of onLine) {
            const atStart = Math.hypot(q.p0[0] - tip[0], q.p0[1] - tip[1]) < 1, m = atStart ? q.mods[0] : q.mods[q.mods.length - 1];
            if (Math.hypot(q.p0[0] + q.x[0] * q.w - tip[0], q.p0[1] + q.x[1] * q.w - tip[1]) < 1 || atStart) {
              ok(atStart ? m.hideL : m.hideR, `${tag} 닫힌 코너장 옆판 옆에 기둥(${m.k})`);
              // 닫힌 코너장 문짝 — 옆 장이 문 면(425)보다 앞으로 나오면 안 열림
              ok(DEPTH[m.k] <= DOOR_FRONT.corner_closed! + 15, `${tag} 닫힌 코너장 문을 ${m.k}(깊이 ${DEPTH[m.k]})가 막음`); closedNb++;
            }
          }
          ok(c.k !== 'corner_closed' || !rs.some((q) => q.mods.some((m) => MIRRORED.includes(m.k))), `${tag} 닫힌 코너장(거울 문짝)인데 거울장 또 넣음`);
        }
      }
      for (const [i, r] of rs.entries()) {
        const sp = sps.find((s) => s.walls[0] === r.walls[0])!;
        const lo = (r.p0[0] - sp.p0[0]) * sp.x[0] + (r.p0[1] - sp.p0[1]) * sp.x[1];
        ok(lo >= -1 && lo + r.w <= sp.w + 1, `${tag} 줄 ${i} 자리 밖 (${Math.round(lo)} ~ ${Math.round(lo + r.w)} / ${sp.w})`);
        ok(Math.abs(r.mods.reduce((s, m) => s + m.w, 0) - r.w) < 1, `${tag} 줄 ${i} 모듈 합 ≠ 가로`);
        for (const [j, m] of r.mods.entries()) {
          ok(m.s >= 0.92 - 1e-6 && m.s <= 1.08 + 1e-6, `${tag} ${m.k} 배율 ${m.s.toFixed(3)}`);
          const prev = r.mods[j - 1]; ok(!prev || Math.abs(prev.x + prev.w - m.x) < 1, `${tag} 줄 ${i} 장 ${j} 이음 틈`);
          // 이음마다 세로재 하나 — 기둥 · 기둥이면 앞 장 오른 기둥, 기둥 · 옆판(거울장 · 도어장)이면 기둥 쪽을 숨김
          const nx = r.mods[j + 1];
          if (nx) {
            const pm = MIRRORED.includes(m.k), pn = MIRRORED.includes(nx.k);
            ok(pm && pn ? !m.hideR && !nx.hideL : (m.hideR ? 1 : 0) + (nx.hideL ? 1 : 0) === 1 && (pm ? nx.hideL : m.hideR), `${tag} 줄 ${i} 장 ${j}·${j + 1} 이음 세로재 ${m.k}${m.hideR ? '(R숨김)' : ''} · ${nx.k}${nx.hideL ? '(L숨김)' : ''}`);
          }
          ok(!MIRRORED.includes(m.k) || (!m.hideL && !m.hideR), `${tag} 옆판 장 ${m.k} 에 기둥 숨김 표시`);
          // 문 달린 장(거울장 · 도어장) 옆 장이 문 면보다 앞으로 나오면 안 열림
          for (const nb of [r.mods[j - 1], r.mods[j + 1]]) if (nb && DOOR_FRONT[m.k] !== undefined) { doorNb++; ok(DEPTH[nb.k] <= DOOR_FRONT[m.k]! + 15, `${tag} ${m.k} 문을 옆 ${nb.k}(깊이 ${DEPTH[nb.k]})가 막음`); }
        }
        ok(r.mods.filter((m) => MIRRORED.includes(m.k)).length <= 1, `${tag} 거울 달린 장 둘 이상`);
      }
      ok(rs.flatMap((r) => r.mods).filter((m) => MIRRORED.includes(m.k)).length <= 1, `${tag} 방에 거울 달린 장 둘 이상`);
      // ㄷ자 — 마주 보는 두 줄 앞 사이 통로 700 이상(사용자 2026-12-07 「도면공간을 체크해서 실제 배치를 맞춰서 해줘」)
      if (rs.some((a) => rs.some((b) => a.n[0] * b.n[0] + a.n[1] * b.n[1] < -0.9))) three++;
      for (const a of rs) for (const b of rs) if (a !== b && a.n[0] * b.n[0] + a.n[1] * b.n[1] < -0.9) {
        const gapN = (b.p0[0] - a.p0[0]) * a.n[0] + (b.p0[1] - a.p0[1]) * a.n[1];
        ok(gapN - 2 * SYS_DEPTH >= 700 - 1, `${tag} 마주 보는 줄 사이 통로 ${Math.round(gapN - 2 * SYS_DEPTH)}`);
      }
      // 아일랜드 — 방 안(벽 안쪽 면에서 통로만큼) · 장 줄 · 코너장 · 문 앞 자리에서 사방 통로 700 이상 · 한 방 하나
      ok(lay.islands.length <= 1, `${tag} 아일랜드 둘 이상`);
      for (const is of lay.islands) {
        islands++; if (is.count === 2) isl2++;
        const q = rect(is.quad[0], [is.quad[1][0] - is.quad[0][0], is.quad[1][1] - is.quad[0][1]].map((v) => v / Math.hypot(is.quad[1][0] - is.quad[0][0], is.quad[1][1] - is.quad[0][1])) as P2, [is.quad[3][0] - is.quad[0][0], is.quad[3][1] - is.quad[0][1]].map((v) => Math.sign(v)) as P2, Math.hypot(is.quad[1][0] - is.quad[0][0], is.quad[1][1] - is.quad[0][1]), Math.hypot(is.quad[3][0] - is.quad[0][0], is.quad[3][1] - is.quad[0][1]));
        const grow = (r: R, m: number): R => ({ x0: r.x0 - m, z0: r.z0 - m, x1: r.x1 + m, z1: r.z1 + m });
        ok(q.x0 >= ISL_CLEAR - 1 && q.z0 >= ISL_CLEAR - 1 && q.x1 <= W - ISL_CLEAR + 1 && q.z1 <= D - ISL_CLEAR + 1, `${tag} 아일랜드 벽까지 통로 모자람 (${Math.round(q.x0)},${Math.round(q.z0)} ~ ${Math.round(q.x1)},${Math.round(q.z1)})`);
        for (const [i, r] of rects.entries()) ok(!hit(grow(q, ISL_CLEAR - 1), r), `${tag} 아일랜드가 장 ${i} 에 통로 700 안으로 붙음`);
        for (const [x0, z0, x1, z1] of sps[0].doors ?? []) ok(!hit(grow(q, ISL_CLEAR - 1), { x0, z0, x1, z1 }), `${tag} 아일랜드가 문 앞 자리를 막음`);
        // 서랍 앞이 첫 벽(가장 긴 장 줄) 쪽
        ok(Math.abs(is.n[0] + sps[0].n[0]) < 1e-6 && Math.abs(is.n[1] + sps[0].n[1]) < 1e-6, `${tag} 아일랜드 서랍이 첫 벽 쪽 아님`);
      }
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) ok(!hit(rects[i], rects[j]), `${tag} 줄 ${i} · ${j} 겹침`);
    }
let cn2 = 0; for (const W of [2400, 3480, 4000]) for (const D of [2340, 2800]) if (dressLayout(spotsOf(W, D, 900)).corners.length >= 2 || dressLayout(spotsOf(W, D, 0)).corners.length >= 2) cn2++;
const kinds = new Map<string, number>(); for (const W of [3480]) for (const r of dressLayout(spotsOf(W, 2340, 0)).runs) for (const m of r.mods) kinds.set(m.k, (kinds.get(m.k) ?? 0) + 1);
console.log(`드레스룸 시스템장 ${n} · 어긋남 ${bad} · 줄 ${runs} · ㄱ자 ${two} · 문 옆 장 ${closedNb + doorNb} · 코너장 ${corners}(닫힌 ${closed}) · ㄷ자 ${three} · 코너장 둘 이상 방 ${cn2} · 아일랜드 ${islands}(두 칸 ${isl2}) · 3480×2340 장 ${[...kinds].map(([k, c]) => k + '×' + c).join(' ')}`);
