// 욕실 기구 자리 — 욕실마다 변기 · 세면대(넓으면 욕조 · 샤워 부스), 방 안 · 등은 벽 · 문 앞 비움 · 서로 안 겹침 · 도면에 그려진 자리대로.
// 사용자 2026-12-04 「도어랑 욕조 세면대 변기 등 바스공간에 바스 상품을 설치해」
// npx vite-node tools/probe-bath.ts
import { readFileSync } from 'node:fs';
import { fixBathsPx } from '../src/houseBathFix';
import { bathMarksPx } from '../src/houseBathMarks';
import { standardDoors } from '../src/houseDoors';
import { bathLayout, tubFaucetAt, tubDrainEnd, type BathFixture } from '../src/houseBathLayout';
import { inside } from '../src/houseKitchen';
import type { HouseInfo, P2 } from '../src/house';
let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };
type R = { x0: number; z0: number; x1: number; z1: number };
const rectOf = (f: BathFixture): R => { const hx = Math.abs(f.n[0]) > 0.5 ? f.d / 2 : f.w / 2, hz = Math.abs(f.n[0]) > 0.5 ? f.w / 2 : f.d / 2; return { x0: f.c[0] - hx, x1: f.c[0] + hx, z0: f.c[1] - hz, z1: f.c[1] + hz }; };
const hit = (a: R, b: R) => a.x0 < b.x1 - 1 && a.x1 > b.x0 + 1 && a.z0 < b.z1 - 1 && a.z1 > b.z0 + 1;
/** 공통 검사 — 방 안(벽 절반 띄움) · 같은 방 기구끼리 안 겹침 · 문 앞 150 비움 */
function common(h: HouseInfo, fx: BathFixture[], tag: string) {
  const byId = new Map(h.walls.map((w) => [w.id, w]));
  for (const f of fx) {
    const r = h.rooms.find((q) => q.id === f.room)!, b = rectOf(f);
    const pts: P2[] = [[b.x0 - 59, b.z0 - 59], [b.x1 + 59, b.z0 - 59], [b.x0 - 59, b.z1 + 59], [b.x1 + 59, b.z1 + 59], [f.c[0], f.c[1]]];
    ok(pts.every((p) => inside(r.poly, p[0], p[1])), `${tag} ${f.room} ${f.kind} 방 밖 ${JSON.stringify(b)}`);
    for (const g of fx) if (g !== f && g.room === f.room) ok(!hit(b, rectOf(g)), `${tag} ${f.room} ${f.kind} · ${g.kind} 겹침`);
    for (const o of h.openings) {
      if (o.kind !== 'door' && o.kind !== 'slide' && o.kind !== 'open') continue;
      const w = byId.get(o.wall)!, L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), u = [(w.b[0] - w.a[0]) / L, (w.b[1] - w.a[1]) / L];
      const a = [w.a[0] + u[0] * o.at, w.a[1] + u[1] * o.at], c = [a[0] + u[0] * o.w, a[1] + u[1] * o.w];
      const z: R = { x0: Math.min(a[0], c[0]) - (u[0] ? 0 : 150), x1: Math.max(a[0], c[0]) + (u[0] ? 0 : 150), z0: Math.min(a[1], c[1]) - (u[1] ? 0 : 150), z1: Math.max(a[1], c[1]) + (u[1] ? 0 : 150) };
      ok(!hit(b, z), `${tag} ${f.room} ${f.kind} 문 앞을 막음 (${o.id})`);
    }
  }
}
// ① 사용자 도면 — 보정한 욕실 4칸
{
  const dir = 'tools/fixtures', name = 'bath-plan';
  const h0 = JSON.parse(readFileSync(`${dir}/${name}.json`, 'utf-8')) as HouseInfo;
  const [w, hh] = readFileSync(`${dir}/${name}.size`, 'utf-8').trim().split(' ').map(Number);
  const h = fixBathsPx({ w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${name}.rgba`)) }, h0).house;
  const fx = bathLayout(h);
  const baths = h.rooms.filter((r) => r.kind === 'bath' && !r.blocked);
  ok(baths.length === 4, `욕실 ${baths.length}칸`);
  for (const r of baths) {
    const mine = fx.filter((f) => f.room === r.id).map((f) => f.kind);
    console.log(`  ${r.id} ${r.name} → ${mine.join(' · ')}`);
    ok(mine.includes('toilet') && mine.includes('basin'), `${r.id} 변기 · 세면대 ${mine}`);
  }
  ok(fx.some((f) => f.room === 'u5' && f.kind === 'tub'), '부부욕실(5.8㎡)에 욕조 없음');
  ok(fx.some((f) => f.room === 'u13' && (f.kind === 'shower' || f.kind === 'tub')), '위 침실 욕실(2.5㎡)에 샤워 · 욕조 없음');
  common(h, fx, '도면');
}
// ③ 도면에 그려진 기구 자리(houseBathMarks) — 사용자 2026-12-07 「욕조가 공간에 안맞게 배치되어있어 수정해」: 오른쪽 욕실은 세면대 위 벽 · 변기 아래 벽 · 오른쪽 날개는 샤워 부스
{
  const dir = 'tools/fixtures', name = 'bath-plan';
  const h0 = JSON.parse(readFileSync(`${dir}/${name}.json`, 'utf-8')) as HouseInfo;
  const [w, hh] = readFileSync(`${dir}/${name}.size`, 'utf-8').trim().split(' ').map(Number);
  const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${name}.rgba`)) };
  const h1 = fixBathsPx(px, h0).house, marks = bathMarksPx(px, h1), h = { ...h1, bathMarks: marks };
  for (const r of h.rooms.filter((q) => q.kind === 'bath')) ok(marks.filter((m) => m.room === r.id && m.kind === 'toilet').length <= 1, `${r.id} 변기 표시 둘 이상`);
  const fx = bathLayout(h), at = (room: string, kind: string) => fx.find((f) => f.room === room && f.kind === kind);
  const same = (f: BathFixture | undefined, n: P2) => !!f && Math.abs(f.n[0] - n[0]) < 0.01 && Math.abs(f.n[1] - n[1]) < 0.01;
  // 오른쪽 욕실(u23) — 날개 x 17,370 ~ 18,190 · z 6,530 ~ 7,580
  ok(same(at('u23', 'basin'), [0, 1]), `u23 세면대 위 벽 아님 ${JSON.stringify(at('u23', 'basin'))}`);
  ok(same(at('u23', 'toilet'), [0, -1]), `u23 변기 아래 벽 아님 ${JSON.stringify(at('u23', 'toilet'))}`);
  const sh = at('u23', 'shower');
  ok(!!sh && sh.c[0] > 17370 && sh.c[1] > 6530 && sh.w >= 900 && sh.d >= 700, `u23 샤워 부스가 날개를 채우지 않음 ${JSON.stringify(sh)}`);
  // 작은 화장실(u4-wc0) — 변기 왼쪽 벽 · 세면대 오른쪽 벽
  ok(same(at('u4-wc0', 'toilet'), [1, 0]) && same(at('u4-wc0', 'basin'), [-1, 0]), 'u4-wc0 변기 · 세면대 자리 뒤바뀜');
  // 부부욕실(u5) — 욕조는 날개(x 5,810 ~ 6,940 · z 9,960 ~ 11,660)의 긴 왼쪽 벽을 따라 앞뒤 벽 사이 꽉 차게(사용자 2026-12-08 「욕조형태가 저게 아니야
  //   원래 길쭉한걸로 배치하고 공간 길이에 맞게 배치해」 — 그림 크기대로 1,000 × 986 네모 욕조가 됐었다), 변기 위 벽, 2구 세면대 아래 벽
  const tb = at('u5', 'tub');
  ok(!!tb && tb.c[0] < 6940 && same(tb, [1, 0]) && Math.abs(tb.w - (11660 - 9960 - 120)) < 1 && tb.d <= 800, `u5 욕조가 날개 긴 벽에 꽉 차게 놓이지 않음 ${JSON.stringify(tb)}`);
  ok(same(at('u5', 'toilet'), [0, 1]) && same(at('u5', 'basin'), [0, -1]), 'u5 변기 · 세면대 자리');
  // 위 침실 욕실(u13) — 위 벽 세면대 옆 문 호(o42, 오른쪽 벽)가 세면대와 한 덩어리로 읽히고(1,083 × 770) 왼쪽 벽 변기가 세면대로 읽혔다(탱크 속 네모 184).
  //   변기 왼쪽 벽 · 세면대 위 벽(그림 볼 x 9,495 근처 · 문 호 안 들어감) · 아래 T 자 칸(x 9,010 ~ 9,910 · z 6,640 ~ 7,570)은 샤워 부스
  const m13 = marks.filter((m) => m.room === 'u13');
  ok(m13.filter((m) => m.kind === 'toilet').length === 1 && m13.filter((m) => m.kind === 'basin').length === 1, `u13 표시 ${m13.map((m) => m.kind)}`);
  ok(m13.every((m) => m.d < 600), `u13 표시가 문 호까지 먹음 ${JSON.stringify(m13)}`);
  const b13 = at('u13', 'basin'), s13 = at('u13', 'shower');
  ok(same(at('u13', 'toilet'), [1, 0]) && same(b13, [0, 1]) && !!b13 && Math.abs(b13.c[0] - 9495) < 250, `u13 변기 · 세면대 자리 ${JSON.stringify(b13)}`);
  ok(!!s13 && s13.c[0] > 9010 && s13.c[0] < 9910 && s13.c[1] > 6640, `u13 샤워 부스가 아래 칸에 없음 ${JSON.stringify(s13)}`);
  // 문을 표준 폭(욕실 800)으로 넓힌 집에서도 같게 — 넓힌 문 폭으로 문 앞을 가리면 세면대까지 지워졌다(화면 집 욕실 u9)
  const hs = standardDoors(h1).house, ms = bathMarksPx(px, hs).filter((m) => m.room === 'u13');
  ok(ms.filter((m) => m.kind === 'toilet').length === 1 && ms.filter((m) => m.kind === 'basin').length === 1 && ms.every((m) => m.d < 600), `문 넓힌 집 u13 표시 ${JSON.stringify(ms)}`);
  console.log(`  도면 기구 표시 ${marks.length}개 → ${fx.filter((f) => ['u5', 'u13', 'u23', 'u4-wc0'].includes(f.room)).map((f) => `${f.room} ${f.kind}`).join(' · ')}`);
  common(h, fx, '도면 표시');
}
// ② 만든 방 — 2,400 × 1,700 욕실(문은 짧은 벽), 2,000 × 1,400, 1,000 × 1,200 작은 화장실
for (const [W, D, need] of [[2400, 1700, ['toilet', 'basin', 'tub|shower']], [2000, 1400, ['toilet', 'basin']], [1000, 1200, ['toilet']]] as const) {
  const p: P2[] = [[0, 0], [W, 0], [W, D], [0, D]];
  const walls = p.map((a, i) => ({ id: `w${i}`, a, b: p[(i + 1) % 4], t: 120 }));
  const h = { v: 1, scale: 20, img: { w: 1, h: 1 }, walls, openings: [{ id: 'd0', wall: 'w3', at: (D - 700) / 2, w: 700, kind: 'door' as const }], rooms: [{ id: 'b', name: '욕실', kind: 'bath' as const, poly: p }], marks: { counter: [] }, notes: [] } as HouseInfo;
  const fx = bathLayout(h), kinds = fx.map((f) => f.kind);
  console.log(`  ${W} × ${D} → ${kinds.join(' · ')}`);
  for (const k of need) ok(k.split('|').some((q) => kinds.includes(q as BathFixture['kind'])), `${W} × ${D} ${k} 없음 (${kinds})`);
  common(h, fx, `${W}×${D}`);
}
// ④ 욕조는 길쭉하게 · 칸 길이에 맞게 — 앞뒤가 벽으로 막힌 칸(1,200 × 1,800 날개)이면 긴 벽을 꽉 채운다. 수전은 욕조가 붙은 벽 가운데
{
  // 2,800 × 2,400 욕실 왼쪽에 1,200 × 1,800 칸(욕조 자리, 위가 600 짧다) — 문은 오른쪽 벽 아래
  const p: P2[] = [[0, 600], [1200, 600], [1200, 0], [2800, 0], [2800, 2400], [0, 2400]];
  const walls = p.map((a, i) => ({ id: `w${i}`, a, b: p[(i + 1) % p.length], t: 120 }));
  const h = { v: 1, scale: 20, img: { w: 1, h: 1 }, walls, openings: [{ id: 'd0', wall: 'w3', at: 1500, w: 750, kind: 'door' as const }], rooms: [{ id: 'b', name: '욕실', kind: 'bath' as const, poly: p }], marks: { counter: [] }, notes: [] } as HouseInfo;
  const fx = bathLayout(h), tub = fx.find((f) => f.kind === 'tub');
  console.log(`  칸 있는 욕실 → ${fx.map((f) => `${f.kind} ${f.w}×${f.d}`).join(' · ')}`);
  ok(!!tub && tub.w >= 1400 && tub.d <= 800 && tub.w > tub.d * 1.8, `욕조가 길쭉하지 않음 ${JSON.stringify(tub)}`);
  ok(!!tub && Math.abs(Math.abs(tub.n[0]) - 1) < 0.01 && Math.abs(tub.w - (2400 - 600 - 120)) < 1, `욕조가 칸 긴 벽을 꽉 채우지 않음 ${JSON.stringify(tub)}`);
  common(h, fx, '칸 욕실');
  // 수전 — 욕조 배수구 쪽 끝 벽 가운데(욕조 폭 가운데), 물은 욕조 길이 쪽으로(사용자 2026-12-08 「욕조와 같이 배치될때는 욕조 배수구쪽 벽 중앙에 배치해」).
  //   배수구 쪽 끝은 막힌 쪽 — 한쪽 끝만 트였으면 반대쪽(tubDrainEnd)
  for (const [w, d] of [[1500, 750], [1880, 700]]) for (const end of [1, -1] as const) {
    const f = tubFaucetAt(w, d, end);
    ok(Math.abs(f.x - end * w / 2) < 1 && Math.abs(f.z) < 1 && f.dir[0] === -end && f.dir[1] === 0, `욕조 수전이 배수구 쪽 끝 벽 가운데가 아님 ${w}×${d} 끝 ${end} → ${JSON.stringify(f)}`);
  }
  ok(tubDrainEnd(false, false) === 1 && tubDrainEnd(true, false) === -1 && tubDrainEnd(false, true) === 1, '욕조 배수구 쪽 끝이 트인 쪽으로 감');
}
console.log(`욕실 기구 자리 ${n} · 어긋남 ${bad}`);
