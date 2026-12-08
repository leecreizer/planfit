// 샤워 수전 자리 — 사용자 2026-12-08 「샤워수전은 샤워부스 맞은편에 배치되면 안돼」 「샤워부스가 열리는 문쪽 말고 안열리는 고정 쪽 벽에 배치되어야해」
//   고정 유리가 붙은 벽에 수전(유리 · 드나드는 자리를 마주 보지 않게), 물줄기는 드나드는 쪽이 아닌 안쪽으로
// npx vite-node tools/probe-showerfaucet.ts
import { showerLayout } from '../src/houseBathLayout';

let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };
for (const w of [750, 800, 900, 1000, 1200]) for (const d of [750, 900, 1000, 1200]) for (const [openP, openM] of [[false, false], [true, false], [false, true]] as const) {
  const L = showerLayout(w, d, openP, openM), tag = `${w}×${d} 트임 ${openP ? '+x' : ''}${openM ? '-x' : ''}${!openP && !openM ? '없음' : ''}`;
  const fx = L.faucet, gl = L.glass, door = L.door;
  // 수전은 벽(뒤 벽 z=-d/2 또는 막힌 옆 벽 x=±w/2) 위
  const onBack = Math.abs(fx.z + d / 2) < 1, onSide = Math.abs(Math.abs(fx.x) - w / 2) < 1;
  ok(onBack || onSide, `${tag} 수전이 벽 위가 아님 (${fx.x},${fx.z})`);
  if (onSide) ok(!(fx.x > 0 ? openP : openM), `${tag} 수전이 트인 옆에`);
  // 수전 벽 = 고정 유리가 붙은 벽 — 유리 한쪽 끝이 수전 벽에 닿는다
  const wallHit = (p: [number, number]) => (onBack ? Math.abs(p[1] + d / 2) < 1 : Math.abs(p[0] - fx.x) < 1);
  ok(wallHit(gl[0]) || wallHit(gl[1]), `${tag} 수전 벽에 고정 유리가 안 붙음 (유리 ${JSON.stringify(gl)})`);
  // 수전이 고정 유리 · 드나드는 자리를 마주 보지 않는다 — 물 나가는 방향(fx.dir)으로 직진하면 유리 · 드나드는 자리와 평행(맞은편이 아님)
  const facing = (a: [number, number], b: [number, number]) => { const sx = b[0] - a[0], sz = b[1] - a[1], L2 = Math.hypot(sx, sz); return Math.abs((sx * fx.dir[0] + sz * fx.dir[1]) / L2) < 0.01; };
  ok(!facing(gl[0], gl[1]), `${tag} 수전이 고정 유리 맞은편`);
  ok(!facing(door[0], door[1]), `${tag} 수전이 드나드는 자리 맞은편`);
}
console.log(`샤워 수전 자리 확인 ${n} · 어긋남 ${bad}`);
