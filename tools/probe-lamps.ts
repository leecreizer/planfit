// 천장 조명 자리 — 0 = 메인 조명(방 가운데), 1~9 = 다운라이트(3×3 격자). 옮긴 자리(d.lamps)가 있으면 그 자리, 방 밖으로는 나가지 않는다.
// 사용자 2026-11-12 「조명 추가하면 위치가 보이도록해서 어느 위치에 배치되는지 확인하고 이동 회전 되도록해」. npx vite-node tools/probe-lamps.ts
import { LAMP_COUNT, defaultDesign, lampSpot, type Design } from '../src/plan';
let n = 0, bad = 0;
const out: string[] = [];
const ok = (cond: boolean, msg: string) => { n++; if (!cond) { bad++; if (out.length < 12) out.push(msg); } };
for (const room of [{ w: 4200, d: 3600, h: 2400 }, { w: 2400, d: 5000, h: 2300 }]) {
  const d = { ...defaultDesign(), room } as Design;
  // 기본 자리 — 메인은 가운데, 다운라이트는 3×3 격자 칸 가운데(x 먼저)
  const m = lampSpot(d, 0);
  ok(m.x === room.w / 2 && m.z === room.d / 2 && m.rot === 0 && m.tilt === 0, `메인 기본 자리 ${JSON.stringify(m)}`);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const p = lampSpot(d, 1 + i * 3 + j);
    ok(Math.abs(p.x - (i + 0.5) * room.w / 3) < 0.01 && Math.abs(p.z - (j + 0.5) * room.d / 3) < 0.01, `다운라이트 ${1 + i * 3 + j} 기본 자리 ${JSON.stringify(p)}`);
  }
  ok(LAMP_COUNT === 10, `조명 개수 ${LAMP_COUNT}`);
  // 옮긴 자리 · 회전 · 기울기 — 그대로. 나머지는 기본 자리
  d.lamps = { 0: { x: 1000, z: 900, rot: 45 }, 4: { x: 700, z: 800, rot: 370, tilt: 20 } };
  const a = lampSpot(d, 0), b = lampSpot(d, 4), c = lampSpot(d, 5);
  ok(a.x === 1000 && a.z === 900 && a.rot === 45 && a.tilt === 0, `메인 옮김 ${JSON.stringify(a)}`);
  ok(b.x === 700 && b.z === 800 && b.rot === 10 && b.tilt === 20, `다운라이트 옮김 · 회전 0~359 ${JSON.stringify(b)}`);
  ok(Math.abs(c.x - 1.5 * room.w / 3) < 0.01 && Math.abs(c.z - 1.5 * room.d / 3) < 0.01, `안 옮긴 것 ${JSON.stringify(c)}`);
  // 방 밖 · 지나친 값 — 방 안(벽에서 100)으로, 기울기 0~45, 메인은 기울지 않는다
  d.lamps = { 0: { x: -500, z: 99999, rot: -90, tilt: 30 }, 9: { x: 99999, z: -3, tilt: 80 } };
  const e = lampSpot(d, 0), f = lampSpot(d, 9);
  ok(e.x === 100 && e.z === room.d - 100 && e.rot === 270 && e.tilt === 0, `메인 방 안으로 ${JSON.stringify(e)}`);
  ok(f.x === room.w - 100 && f.z === 100 && f.tilt === 45, `다운라이트 방 안으로 ${JSON.stringify(f)}`);
}
for (const s of out) console.log(' ', s);
console.log(`천장 조명 자리 ${n} · 어긋남 ${bad}`);
