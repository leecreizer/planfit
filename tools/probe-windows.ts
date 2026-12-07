// 창 높이 — ① 축척을 고친 뒤 도면 창 높이 규칙 다시(houseWindows) ② 주방 실내 벽 창은 장 배치가 정한다(kitchenWindows)
// 사용자 2026-12-04 「부엌장이 배치된 곳에 창문이 있으면 높이가 낮은 창문으로 배치된다 그렇지 않은곳은 이동용 창문으로 바닥부터 높이가 배치된다」
// npx vite-node tools/probe-windows.ts
import { readFileSync } from 'node:fs';
import { scanPlan } from '@floorplan/planread/index';
import type { Px } from '../src/houseRead';
import { buildScaled } from '../src/houseScale';
import { doorStyles, kitchenWindow } from '../src/houseDoorStyle';
import { windowHeights } from '../src/houseWindows';
import { fitKitchenWindows, flexLow, LOW_WIN, PASS_WIN } from '../src/kitchenWindows';
import { wallFrame, type Design, type Opening } from '../src/plan';
import type { Candidate, Item } from '../src/autoplan';
let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };

// ① 사용자 도면 — 주방 창은 미닫이로 안 바뀌고, 창 높이 규칙은 한 번 더 돌려도 그대로
{
  const dir = 'tools/fixtures', name = 'bath-plan';
  const [w, hh] = readFileSync(`${dir}/${name}.size`, 'utf-8').trim().split(' ').map(Number);
  const px: Px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${name}.rgba`)) };
  const h = buildScaled(scanPlan(px), { dims: [], texts: {}, boxes: {} }, px).house;
  const kw = h.openings.filter((o) => kitchenWindow(h, o));
  console.log(`  주방 창 ${kw.map((o) => `${o.id} ${o.w} ${o.sill}/${o.h}`).join(', ')}`);
  ok(kw.length >= 2, `주방 창 ${kw.length}개`);
  ok(windowHeights(h).n === 0, '창 높이 규칙을 다시 돌리면 또 바뀜');
  const r = doorStyles(px, h);
  ok(kw.every((o) => r.house.openings.find((q) => q.id === o.id)!.kind === 'window'), '주방 창이 미닫이가 됨');
}
// ② 장 배치로 정하는 높이 — 정면 벽(0) flex 창 둘(a: 장 앞 · b: 장 없음) + 바깥벽 창 c(flex 아님)
{
  const room = { w: 4000, d: 3000, h: 2400 };
  const win = (id: string, wall: 0 | 1, t: number, w: number, flex: boolean): Opening => ({ id, kind: 'window', wall, t, w, h: 2000, sill: 0, hid: `h${id}`, ...(flex ? { flex: true } : {}) });
  const openings = [win('a', 0, 400, 800, true), win('b', 0, 2800, 700, true), { ...win('c', 1, 1000, 900, false), sill: 1000, h: 1200 }];
  const house = { openings: ['a', 'b', 'c'].map((id) => ({ id: `h${id}`, wall: 'w', at: 0, w: 800, kind: 'window', h: 2000, sill: 0 })) };
  const d = { room, openings, house } as unknown as Design;
  const f0 = wallFrame(room as Design['room'], 0) as Item['frame'];
  const base = (t: number, w: number): Item => ({ key: 'b', level: 'base', frame: f0, t, w, wall: 0 });
  const c = { items: [base(0, 600), base(600, 900), base(1500, 600)] } as unknown as Candidate;
  ok(flexLow(openings).filter((o) => o.flex).every((o) => o.sill === LOW_WIN.sill && o.h === LOW_WIN.h), '배치용 flex 창이 낮은 창이 아님');
  ok(flexLow(openings).find((o) => o.id === 'c')!.sill === 1000, '바깥벽 창이 배치용으로 바뀜');
  ok(fitKitchenWindows(d, c), '바뀐 것 없음');
  const g = (id: string) => d.openings.find((o) => o.id === id)!, hg = (id: string) => (d.house as unknown as typeof house).openings.find((o) => o.id === `h${id}`)!;
  ok(g('a').sill === LOW_WIN.sill && g('a').h === LOW_WIN.h, `장 앞 창 ${g('a').sill}/${g('a').h}`);
  ok(g('b').sill === PASS_WIN.sill && g('b').h === PASS_WIN.h, `장 없는 창 ${g('b').sill}/${g('b').h}`);
  ok(g('c').sill === 1000 && g('c').h === 1200, '바깥벽 창이 바뀜');
  ok(hg('a').sill === 1000 && hg('a').h === 400 && hg('b').sill === 0 && hg('b').h === 2000, '집 3D 창이 따라 안 바뀜');
  ok(hg('c').sill === 0, '집 3D 바깥벽 창이 바뀜');
  ok(!fitKitchenWindows(d, c), '다시 돌리면 또 바뀜');
  // 장을 옮겨 b 앞에도 놓으면 b 도 낮은 창 · a 앞을 비우면 a 는 바닥 창
  const c2 = { items: [base(2600, 900)] } as unknown as Candidate;
  fitKitchenWindows(d, c2);
  ok(g('a').sill === 0 && g('b').sill === 1000 && g('b').h === 400, `장 옮김 a ${g('a').sill} · b ${g('b').sill}/${g('b').h}`);
  // 살짝 걸친 장(100mm)은 앞에 놓인 것으로 보지 않는다
  fitKitchenWindows(d, { items: [base(0, 500)] } as unknown as Candidate);
  ok(g('a').sill === 0, '100mm 걸친 장으로 낮은 창이 됨');
}
console.log(`창 높이 ${n} · 어긋남 ${bad}`);
