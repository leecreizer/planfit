// 해 방향 — 거실 창 바깥 쪽 자동(사용자 2026-12-09 「거실창 방향으로 각도를 자동 조절해서 적용해」)
//   거실 둘레의 바깥 창 · 발코니 미닫이 중 넓은 쪽 · 방 사이 창은 빼기 · 거실 없거나 바깥 창 없으면 null(부엌 창 자동으로)
// npx vite-node tools/probe-sun.ts
import { readFileSync } from 'node:fs';
import { livingWindow, sunAzimuthFrom } from '../src/houseSun';
import type { HouseInfo } from '../src/house';

let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };
const near = (a: number[] | undefined, b: number[]) => !!a && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
/** 거실 [0..6000]×[0..4000] · 오른쪽 침실 [6000..9000]×[0..4000] · 아래(z+) 발코니 [0..6000]×[4000..5500] */
function house(ops: { wall: string; kind: 'window' | 'slide' | 'door'; w: number }[], livingKind = 'living'): HouseInfo {
  return {
    v: 1, scale: 1, img: { w: 1, h: 1 }, marks: [], notes: [],
    walls: [
      { id: 'top', a: [0, 0], b: [6000, 0], t: 200 },
      { id: 'bot', a: [0, 4000], b: [6000, 4000], t: 200 },
      { id: 'left', a: [0, 0], b: [0, 4000], t: 200 },
      { id: 'mid', a: [6000, 0], b: [6000, 4000], t: 150 },
      { id: 'bedR', a: [9000, 0], b: [9000, 4000], t: 200 },
      { id: 'balc', a: [0, 5500], b: [6000, 5500], t: 200 },
    ],
    openings: ops.map((o, i) => ({ id: `o${i}`, wall: o.wall, at: 500, w: o.w, kind: o.kind })),
    rooms: [
      { id: 'L', name: '거실', kind: livingKind, poly: [[0, 0], [6000, 0], [6000, 4000], [0, 4000]] },
      { id: 'B', name: '침실', kind: 'bed', poly: [[6000, 0], [9000, 0], [9000, 4000], [6000, 4000]] },
      { id: 'P', name: '발코니', kind: 'balcony', poly: [[0, 4000], [6000, 4000], [6000, 5500], [0, 5500]] },
    ],
  } as unknown as HouseInfo;
}
// 아래 발코니 미닫이 3000 + 위 작은 창 900 → 아래(z+)
ok(near(livingWindow(house([{ wall: 'bot', kind: 'slide', w: 3000 }, { wall: 'top', kind: 'window', w: 900 }]))?.dir, [0, 1]), '넓은 발코니 미닫이 쪽(아래)이 아님');
// 위 창이 더 넓으면 위(z-)
ok(near(livingWindow(house([{ wall: 'bot', kind: 'window', w: 800 }, { wall: 'top', kind: 'window', w: 2400 }]))?.dir, [0, -1]), '넓은 창 쪽(위)이 아님');
// 왼쪽 벽 창 → 왼쪽(x-) — 벽 방향(a→b)과 무관하게 거실 바깥
ok(near(livingWindow(house([{ wall: 'left', kind: 'window', w: 1500 }]))?.dir, [-1, 0]), '왼쪽 창인데 왼쪽이 아님');
// 침실과의 사이 벽 창은 거실 창이 아니다 — 그것만 있으면 null
ok(livingWindow(house([{ wall: 'mid', kind: 'window', w: 3000 }])) === null, '방 사이 창을 거실 창으로 셈');
ok(near(livingWindow(house([{ wall: 'mid', kind: 'window', w: 3000 }, { wall: 'top', kind: 'window', w: 600 }]))?.dir, [0, -1]), '방 사이 창이 바깥 창보다 앞섬');
// 문은 창이 아니다 · 침실 바깥 창은 거실 창이 아니다
ok(livingWindow(house([{ wall: 'bot', kind: 'door', w: 900 }, { wall: 'bedR', kind: 'window', w: 2000 }])) === null, '문 · 침실 창을 거실 창으로 셈');
// 거실이 없으면 null
ok(livingWindow(house([{ wall: 'bot', kind: 'slide', w: 3000 }], 'other')) === null, '거실이 없는데 방향을 냄');
// 방위 — 부엌 창 자동과 같은 비율(바깥 6 : 옆 2.5): 아래(z+) 창 → 67°
ok(sunAzimuthFrom([0, 1]) === 67, `아래 창 방위 ${sunAzimuthFrom([0, 1])} (기대 67)`);
ok(sunAzimuthFrom([1, 0]) === -23, `오른쪽 창 방위 ${sunAzimuthFrom([1, 0])} (기대 -23)`);
// 실제 도면 한 채 — 거실 바깥 창을 찾는다
const sample = JSON.parse(readFileSync(new URL('./fixtures/house-sample.json', import.meta.url), 'utf8')) as HouseInfo;
const s = livingWindow(sample);
ok(!!s, '시험 집에서 거실 창을 못 찾음');
if (s) console.log(`시험 집 거실 창 바깥 [${s.dir.map((v) => v.toFixed(2))}] · 창 가운데 [${s.at.map(Math.round)}] · 방위 ${sunAzimuthFrom(s.dir)}°`);
console.log(`해 방향 확인 ${n} · 어긋남 ${bad}`);
