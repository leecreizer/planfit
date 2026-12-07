// 천장 조명 자리 — 0 = 메인 조명(가장 큰 빈 영역 가운데), 1~ = 다운라이트(그 영역 격자 · 벽에서 600 · 간격 1,000~1,800 · 메인에서 900 넘게), 남는 칸은 꺼짐(off).
// 옮긴 자리(d.lamps)가 있으면 그 자리, 방 밖으로는 나가지 않는다. 큰 물건(ceilObs)을 피한다.
// 사용자 2026-11-12 「조명 추가하면 위치가 보이도록해서 어느 위치에 배치되는지 확인하고 이동 회전 되도록해」
//   · 2026-12-04 「라이트는 공간의 가장 큰 영역 가운데를 기준으로 배치한다」 · 「다운라이트들이 몰려있는데 적당히 거리둬야지」 · 「라이트나 에어컨 등의 위치가 장들과 겹치치 않게해」
// npx vite-node tools/probe-lamps.ts
import { LAMP_COUNT, CEIL_GAP, ceilObsDist, defaultDesign, lampSpot, setCeilObs, type Design } from '../src/plan';
import { DOWN_EDGE, DOWN_MAX, DOWN_MIN, MAIN_KEEP, layoutLamps, splitZones } from '../src/lampLayout';
let n = 0, bad = 0;
const out: string[] = [];
const ok = (cond: boolean, msg: string) => { n++; if (!cond) { bad++; if (out.length < 12) out.push(msg); } };
const near = (a: number, b: number) => Math.abs(a - b) < 0.01;
for (const [room, obs] of [
  [{ w: 4200, d: 3600, h: 2400 }, []],
  [{ w: 2400, d: 5000, h: 2300 }, []],
  // 왼벽 키큰장 줄 · 뒷벽 상부장 — 조명 칸이 그만큼 줄고 장에서 띄운다
  [{ w: 3760, d: 2600, h: 2400 }, [{ x0: 0, z0: 700, x1: 650, z1: 2600 }, { x0: 1150, z0: 0, x1: 3100, z1: 350 }]],
] as const) {
  setCeilObs('kit', obs.map((r) => ({ ...r })));
  const d = { ...defaultDesign(), room } as Design;
  // 기본 자리 — 메인은 가장 큰 빈 영역 가운데, 켠 다운라이트는 그 영역 안 · 서로 DOWN_MIN 이상 · 메인에서 MAIN_KEEP 이상 · 큰 물건에서 띄움
  const m = lampSpot(d, 0);
  const lay = layoutLamps([[0, 0], [room.w, 0], [room.w, room.d], [0, room.d]], obs.map((r) => ({ ...r })), { main: true, tier: 'full' });
  const r = lay.rect;
  ok(near(m.x, (r.x0 + r.x1) / 2) && near(m.z, (r.z0 + r.z1) / 2) && m.rot === 0 && m.tilt === 0 && !m.off, `메인 기본 자리 ${JSON.stringify(m)} 영역 ${JSON.stringify(r)}`);
  if (!obs.length) ok(near(m.x, room.w / 2) && near(m.z, room.d / 2), `빈 방 메인 = 방 가운데 ${JSON.stringify(m)}`);
  const downs = Array.from({ length: LAMP_COUNT - 1 }, (_, i) => lampSpot(d, i + 1)).filter((p) => !p.off);
  ok(downs.length > 0, `다운라이트 없음 ${JSON.stringify(room)}`);
  for (const p of downs) {
    ok(p.x >= r.x0 + DOWN_EDGE - 1 && p.x <= r.x1 - DOWN_EDGE + 1 && p.z >= r.z0 + DOWN_EDGE - 1 && p.z <= r.z1 - DOWN_EDGE + 1, `다운라이트 영역 밖 ${JSON.stringify(p)}`);
    ok(Math.hypot(p.x - m.x, p.z - m.z) >= MAIN_KEEP, `메인과 겹침 ${JSON.stringify(p)}`);
    ok(ceilObsDist(p.x, p.z) >= 60 + CEIL_GAP, `큰 물건 가까움 ${JSON.stringify(p)}`);
    for (const q of downs) if (q !== p) ok(Math.hypot(p.x - q.x, p.z - q.z) >= DOWN_MIN * 0.7 - 1, `다운라이트끼리 붙음 ${JSON.stringify([p, q])}`);
  }
  // 이웃 간격이 최대(DOWN_MAX)를 넘지 않는다 — 가장 가까운 이웃까지
  for (const p of downs) { const nn = Math.min(...downs.filter((q) => q !== p).map((q) => Math.hypot(p.x - q.x, p.z - q.z))); if (downs.length > 1) ok(nn <= DOWN_MAX + 1, `다운라이트 사이 너무 멂 ${Math.round(nn)}`); }
  ok(LAMP_COUNT === 10, `조명 개수 ${LAMP_COUNT}`);
  // 옮긴 자리 · 회전 · 기울기 — 그대로(꺼지지 않는다). 나머지는 기본 자리
  d.lamps = { 0: { x: 1000, z: 900, rot: 45 }, 4: { x: 700, z: 800, rot: 370, tilt: 20 } };
  const a = lampSpot(d, 0), b = lampSpot(d, 4);
  ok(a.x === 1000 && a.z === 900 && a.rot === 45 && a.tilt === 0 && !a.off, `메인 옮김 ${JSON.stringify(a)}`);
  ok(b.x === 700 && b.z === 800 && b.rot === 10 && b.tilt === 20 && !b.off, `다운라이트 옮김 · 회전 0~359 ${JSON.stringify(b)}`);
  // 메인을 옮기면 안 옮긴 다운라이트는 옮긴 메인 둘레를 비운다
  for (let i = 1; i < LAMP_COUNT; i++) { if (i === 4) continue; const p = lampSpot(d, i); if (!p.off) ok(Math.hypot(p.x - 1000, p.z - 900) >= MAIN_KEEP, `옮긴 메인과 겹침 ${JSON.stringify(p)}`); }
  // 방 밖 · 지나친 값 — 방 안(벽에서 100)으로, 기울기 0~45, 메인은 기울지 않는다
  d.lamps = { 0: { x: -500, z: 99999, rot: -90, tilt: 30 }, 9: { x: 99999, z: -3, tilt: 80 } };
  const e = lampSpot(d, 0), f = lampSpot(d, 9);
  ok(e.x === 100 && e.z === room.d - 100 && e.rot === 270 && e.tilt === 0, `메인 방 안으로 ${JSON.stringify(e)}`);
  ok(f.x === room.w - 100 && f.z === 100 && f.tilt === 45 && !f.off, `다운라이트 방 안으로 ${JSON.stringify(f)}`);
}
setCeilObs('kit', []);
// 큰 공간 — 메인 둘(길게 큰 영역은 반으로), 작은 방은 메인만, 통로가 붙은 방은 통로 다운라이트
{
  const big = layoutLamps([[0, 0], [9000, 0], [9000, 4200], [0, 4200]], [], { main: true, tier: 'full', multi: true });
  ok(big.mains.length === 2, `큰 공간 메인 ${big.mains.length}개`);
  const small = layoutLamps([[0, 0], [2800, 0], [2800, 2700], [0, 2700]], [], { main: true, tier: 'none', multi: true });
  ok(small.mains.length === 1 && small.downs.length === 0, `작은 방 메인만 ${JSON.stringify(small)}`);
  // ㄱ자 방 — 3,400 × 3,400 방 + 폭 1,000 · 길이 2,000 입구 통로
  const ell = layoutLamps([[0, 0], [3400, 0], [3400, 3400], [1000, 3400], [1000, 5400], [0, 5400], [0, 3400]].map((p) => p as [number, number]).slice(0, 7) as [number, number][], [], { main: true, tier: 'none', multi: true });
  ok(ell.downs.some((p) => p[1] > 3400), `입구 통로 다운라이트 없음 ${JSON.stringify(ell.downs)}`);
  // 꺾인 거실 + ㄷ자 가벽(2026-12-04 사용자 도면) — 위 구역(가벽 오른쪽) · 아래 큰 구역마다 메인을 그 구역 가운데, 가벽 왼쪽 통로는 다운라이트만
  const liv: [number, number][] = [[9910, 6640], [11390, 6640], [11390, 5670], [15580, 5670], [15580, 8780], [18190, 8780], [18190, 12980], [11850, 12980], [11850, 10850], [11400, 10850], [11400, 7570], [9910, 7570]];
  const walls: [[number, number], [number, number]][] = [[[12790, 6660], [13370, 6660]], [[12790, 6660], [12790, 8780]], [[12790, 8780], [13390, 8780]], [[11400, 8600], [11940, 8600]]];
  const zs = splitZones(liv, walls);
  ok(zs.length >= 3 && zs[0].x0 === 11850 && zs[0].x1 === 18190 && zs[0].z0 === 8780 && zs[0].z1 === 12980, `아래 큰 구역 ${JSON.stringify(zs[0])}`);
  ok(zs[1]?.x0 === 12790 && zs[1]?.x1 === 15580 && zs[1]?.z0 === 5670 && zs[1]?.z1 === 8780, `위 구역(가벽 오른쪽) ${JSON.stringify(zs[1])}`);
  const lv = layoutLamps(liv, [], { main: true, tier: 'full', multi: true, walls, zoneTier: () => 'full' });
  ok(lv.mains.length === 2 && near(lv.mains[0][0], 15020) && near(lv.mains[0][1], 10880) && near(lv.mains[1][0], 14185) && near(lv.mains[1][1], 7225), `구역별 메인 ${JSON.stringify(lv.mains)}`);
  ok(lv.downs.some((p) => p[0] < 12790 && p[1] < 8600 && p[0] > 11390), `가벽 왼쪽 통로 다운라이트 없음`);
  // 짧게 튀어나온 가벽 날개(폭의 40% 이하)는 구역을 가르지 않는다 — 가벽 없는 직사각 방은 구역 하나
  ok(splitZones([[0, 0], [4000, 0], [4000, 3600], [0, 3600]], [[[0, 1800], [900, 1800]]]).length === 1, `짧은 가벽이 방을 갈랐다`);
}
for (const s of out) console.log(' ', s);
console.log(`천장 조명 자리 ${n} · 어긋남 ${bad}`);
