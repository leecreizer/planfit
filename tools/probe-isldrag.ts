// 아일랜드를 끌어 장 줄에 붙일 때 — 붙이면 코너장(1,100)이 들어가 싱크 · 쿡탑 자리가 없어지는 좁은 주방에서도 배치안이 사라지지 않는지.
// 사용자 2026-11-16 「아일랜드를 붙여서 ㄷ자 형태를 만들려고했더니 오류가 났어」 — 붙는 자리(장 앞 150 안쪽)에 놓으면 배치안이 0개가 돼 화면이 비었다.
// 붙이면 그 줄 장이 코너장으로 바뀌며 붙는다 — 자리가 모자라면 장 줄 따라 밀거나 싱크 · 쿡탑을 아일랜드로 옮겨서(알림). npx vite-node tools/probe-isldrag.ts
import { readFileSync } from 'node:fs';
import { setReader, loadCatalog } from '../src/kjlLib';
import { autoPlan, BASE_D } from '../src/autoplan';
import { wallLength } from '../src/plan';
import { defaultDesign, type Design } from '../src/plan';
setReader(async (p) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
let n = 0, none = 0, win = 0, apart = 0, nocorner = 0, quiet = 0, over = 0;
const out: string[] = [];
const note = (s: string) => { if (out.length < 14) out.push(s); };
// 벽 줄이 짧은 주방 — 위 벽은 문 때문에 1,800 까지, 왼쪽 벽은 문 때문에 2,400. 코너장 하나 + 싱크 1,000 이면 꽉 찬다
for (const room of [{ w: 3600, d: 3600, h: 2400 }, { w: 3400, d: 3800, h: 2400 }]) {
  const base = {
    ...defaultDesign(), room, layout: 'walls', walls: [3, 0], openWall: 2, island: true, fix: undefined, fridgeAt: undefined,
    openings: [
      { id: 'a', kind: 'door', wall: 0, t: 1800, w: 900, h: 2100, sill: 0 },
      { id: 'b', kind: 'door', wall: 3, t: 0, w: room.d - 2400, h: 2100, sill: 0 },
    ],
  } as unknown as Design;
  for (const series of ['EO', 'KB'] as const) {
    // 아일랜드를 끄면 배치가 되는 주방이어야 한다(아니면 이 점검의 전제가 틀림)
    if (!autoPlan({ ...base, island: false }, cat, series).length) { note(`${room.w}×${room.d}/${series} — 아일랜드 없이도 배치안 없음(전제 틀림)`); none++; continue; }
    for (let x = 650; x <= 1500; x += 50) for (const z of [1700, 2000, 2300]) {
      const d = { ...base, islandCfg: { ...base.islandCfg, len: 1200, pos: { x, z, rot: 0 } } } as Design;
      const tag = `${room.w}×${room.d}/${series} 아일랜드 (${x},${z})`;
      n++;
      const cs = autoPlan(d, cat, series);
      if (!cs.length) { none++; note(`${tag} — 배치안 없음`); continue; }
      const c = cs[0], I = c.island;
      if (!I) { none++; note(`${tag} — 아일랜드가 빠짐`); continue; }
      // 왼쪽 벽 줄 앞 붙임 범위(끝이 장 앞 150 안쪽 ~ 장 속)에 놓았으면 — 그 줄 장이 코너장으로 바뀌며 붙어야 한다(사용자 2026-11-16 「아일랜드를 일반 밑장과 붙여서 연결할때는 코너장으로 바뀌고 붙어야해」)
      const end = x - 600;
      if (end > BASE_D + 150) continue;   // 장 앞 150 안쪽부터 장 속으로 들어온 자리(겹침)까지 전부 붙임 자리
      win++;
      if (I.attached == null) {
        apart++; note(`${tag} — 붙지 않음`);
        const xs = [0, I.len].map((t) => I.frame.o[0] + I.frame.dir[0] * t), x0 = Math.min(...xs);
        if (x0 < BASE_D + 1 && c.items.some((it) => it.wall === 3 && it.level === 'base')) { over++; note(`${tag} — 아일랜드 끝 x ${Math.round(x0)} 이 왼쪽 장(깊이 ${BASE_D})과 겹침`); }
        continue;
      }
      // 코너장 — 줄 가운데면 벽 줄의 아일랜드 자리(corner), 줄 끝이면 아일랜드 붙인 끝 첫 장(cornerIn)
      const k = I.corner;
      const wallOk = !!k && c.items.some((it) => it.wall === k.wall && /^corner/.test(it.key) && Math.abs(it.t - (it.key === 'cornerL' ? k.t0 + 100 : k.t0)) < 2);
      const inOk = !!I.cornerIn && c.items.some((it) => it.frame === I.frame && /^corner/.test(it.key));
      if (!wallOk && !inOk) { nocorner++; note(`${tag} — 붙었는데 코너장 없음`); }
      // 싱크 · 쿡탑이 빠지면 안 된다. 벽 줄에 자리가 없어 아일랜드로 옮겼으면 알림
      const sink = c.items.find((it) => it.tag === 'sink'), hob = c.items.find((it) => it.tag === 'hob');
      if (!sink || !hob) { none++; note(`${tag} — 싱크 · 쿡탑 빠짐`); }
      if ((sink?.wall == null || hob?.wall == null) && !c.warnings.some((w) => /아일랜드로 옮겨/.test(w))) { quiet++; note(`${tag} — 싱크 · 쿡탑을 아일랜드로 옮겼는데 알림 없음`); }
      // 붙은 끝 — 벽 줄 코너장이면 장 앞면(깊이)에 딱, 아일랜드 쪽 코너장이면 벽(0)까지
      const xs = [0, I.len].map((t) => I.frame.o[0] + I.frame.dir[0] * t), x0 = Math.min(...xs), want = I.cornerIn ? 0 : BASE_D;
      if (Math.abs(x0 - want) > 1) { over++; note(`${tag} — 붙은 끝 x ${Math.round(x0)} (${I.cornerIn ? '벽' : '장 앞면'} ${want})`); }
    }
  }
}
console.log(out.map((s) => '  ' + s).join('\n'));
console.log(`아일랜드 끌기 경우 ${n} · 배치안 없음 ${none} · 붙임 자리 ${win} · 안 붙음 ${apart} · 코너장 없이 붙음 ${nocorner} · 알림 없음 ${quiet} · 끝 어긋남 ${over}`);

// 줄 끝에 붙임 — 코너장은 아일랜드 쪽에(사용자 2026-11-16 「아일랜드는 코너장이 배치안돼?」 → 줄 끝이면 아일랜드에, 줄 가운데면 벽 줄에).
//   아일랜드가 벽까지 이어지고 첫 장이 코너장, 벽 줄은 아일랜드 앞에서 시작(깊이 600 + 꺾임판 50 만 줄어든다) → 싱크 · 쿡탑이 벽 줄에 그대로
{
  let m = 0, noIsl = 0, wallCorner = 0, moved = 0, hit = 0, notWall = 0;
  const out2: string[] = [];
  const note2 = (s: string) => { if (out2.length < 14) out2.push(s); };
  type R = { x0: number; z0: number; x1: number; z1: number };
  const rect = (f: { o: number[]; dir: number[]; n: number[] }, t0: number, t1: number, u0: number, u1: number): R => {
    const ps = [[t0, u0], [t1, u0], [t0, u1], [t1, u1]].map(([t, u]) => [f.o[0] + f.dir[0] * t + f.n[0] * u, f.o[1] + f.dir[1] * t + f.n[1] * u]);
    return { x0: Math.min(...ps.map((q) => q[0])), z0: Math.min(...ps.map((q) => q[1])), x1: Math.max(...ps.map((q) => q[0])), z1: Math.max(...ps.map((q) => q[1])) };
  };
  const cross = (a: R, b: R) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0) > 1;
  // 왼쪽 · 정면. 정면 벽은 돌출(기둥 · 덕트) 때문에 1,800 까지, 왼쪽 벽 장은 코너부터 2,700 까지만.
  //   아일랜드 코너장이 벽 줄에 들어가면(1,100) 왼쪽 벽에 싱크가 안 남고, 아일랜드 쪽이면(650) 남는 길이
  for (const room of [{ w: 3600, d: 3800, h: 2400 }, { w: 3500, d: 4000, h: 2400 }]) {
    const base = {
      // ㄱ자(왼쪽 · 정면) — ㄷ자엔 아일랜드를 붙이지 않는다(사용자 2026-12-08 「그런 유형은 없어」, 아래 ㄷ자 확인)
      ...defaultDesign(), room, layout: 'walls', walls: [3, 0], openWall: 2, island: true, fix: undefined,
      runLen: { 3: { len: 2700 } },
      openings: [{ id: 'a', kind: 'bump', wall: 0, t: 1800, w: room.w - 1800, h: 2400, sill: 0, into: 860 }],
    } as unknown as Design;
    // 왼쪽 벽 줄 끝 = 코너에서 2,700. 아일랜드 뒤가 그 끝에 오는 자리(앞면이 위 = 줄 쪽) 안팎
    const zEnd = 2700 - 300;
    for (const series of ['EO', 'KB'] as const) for (const x of [800, 900, 1000, 1100, 1200, 1300]) for (const z of [zEnd - 100, zEnd, zEnd + 100]) {
      const d = { ...base, islandCfg: { ...base.islandCfg, len: 1200, pos: { x, z, rot: 0 } } } as Design;
      const tag = `${room.w}×${room.d}/${series} 아일랜드 (${x},${z})`;
      m++;
      const c = autoPlan(d, cat, series)[0], I = c?.island;
      if (!c || !I || I.attached == null) { noIsl++; note2(`${tag} — ${!c ? '배치안 없음' : '붙지 않음'}`); continue; }
      const isl = c.items.filter((it) => it.frame === I.frame);
      if (!isl.some((it) => /^corner/.test(it.key))) { noIsl++; note2(`${tag} — 아일랜드에 코너장 없음`); }
      // 벽 줄에는 아일랜드용 코너장이 없어야 — 왼쪽 벽 코너장은 벽 코너(정면 벽과 만나는 곳) 것 하나까지만
      const wc = c.items.filter((it) => it.wall === 3 && /^corner/.test(it.key) && it.t < room.d - 1300);
      if (wc.length) { wallCorner++; note2(`${tag} — 왼쪽 벽 줄에 아일랜드용 코너장 ${wc.map((it) => `${it.key}@${Math.round(it.t)}`).join(',')}`); }
      const sink = c.items.find((it) => it.tag === 'sink'), hob = c.items.find((it) => it.tag === 'hob');
      if (sink?.wall == null || hob?.wall == null) { moved++; note2(`${tag} — 싱크 · 쿡탑이 벽 줄에 없음(싱크 벽 ${sink?.wall} · 쿡탑 벽 ${hob?.wall})`); }
      // 아일랜드가 벽에 닿아야
      const xs = [0, I.len].map((t) => I.frame.o[0] + I.frame.dir[0] * t);
      if (Math.abs(Math.min(...xs)) > 1) { notWall++; note2(`${tag} — 아일랜드 끝 x ${Math.round(Math.min(...xs))} (벽 0)`); }
      // 아일랜드 자리와 벽 줄 하부장 · 키큰장이 겹치지 않아야
      const ir = rect(I.frame, 0, I.len, 0, BASE_D);
      for (const it of c.items) if (it.wall != null && (it.level === 'base' || it.level === 'tall') && cross(ir, rect(it.frame, it.t, it.t + it.w, 0, BASE_D))) { hit++; note2(`${tag} — 아일랜드와 벽${it.wall} ${it.key}@${Math.round(it.t)}+${it.w} 겹침`); }
    }
  }
  console.log(out2.map((s) => '  ' + s).join('\n'));
  console.log(`줄 끝 붙임 경우 ${m} · 아일랜드 코너장 없음 ${noIsl} · 벽 줄 코너장 ${wallCorner} · 싱크 쿡탑 옮겨짐 ${moved} · 벽에 안 닿음 ${notWall} · 겹침 ${hit}`);
  // ㄷ자(왼쪽 · 정면 · 오른쪽 냉장고 · 키큰장 줄)엔 붙이지 않는다 — 코너 옆에 코너장이 또 붙는 유형은 없다(사용자 2026-12-08)
  let u = 0, uAtt = 0, uExtra = 0;
  for (const room of [{ w: 3600, d: 3800, h: 2400 }, { w: 4440, d: 3070, h: 2400 }]) {
    const base = { ...defaultDesign(), room, layout: 'walls', walls: [3, 0, 1], openWall: 2, island: true, fix: undefined, tallOnly: [1], fridgeAt: { wall: 1, end: 'start' } } as unknown as Design;
    for (const series of ['EO', 'KB'] as const) for (const x of [700, 1100, 1500, 1900, 2300]) for (const z of [900, 1300, 1700, 2100]) {
      const d = { ...base, islandCfg: { ...base.islandCfg, len: 1200, pos: { x, z, rot: 0 } } } as Design;
      const c = autoPlan(d, cat, series)[0];
      if (!c) continue;
      u++;
      if (c.island?.attached != null) { uAtt++; note2(`ㄷ자 ${room.w}×${room.d}/${series} (${x},${z}) — 아일랜드가 붙음`); }
      // 코너장은 벽 코너마다 하나까지
      if (c.items.filter((it) => /^corner/.test(it.key)).length > 2) { uExtra++; note2(`ㄷ자 ${room.w}×${room.d}/${series} (${x},${z}) — 코너장 ${c.items.filter((it) => /^corner/.test(it.key)).length}개`); }
    }
  }
  if (uAtt || uExtra) console.log(out2.slice(-4).map((s) => '  ' + s).join(' / '));
  console.log(`ㄷ자 경우 ${u} · 붙음 ${uAtt} · 코너장 넘침 ${uExtra}`);
}
