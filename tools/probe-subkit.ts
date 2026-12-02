// 보조주방(다용도실 포함) 일괄 확인 — 도면마다 어느 방이 보조주방이 되고 장이 몇 개 놓이나. 사용자 2026-12-02 「다용도실에 부엌장이 있으면 거기도 주방으로」
//   npx vite-node tools/probe-subkit.ts <폴더> [이름…]
import { readFileSync, readdirSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
import type { HouseInfo, KitchenMarks } from '../src/house';
import { guessHousePx } from '../src/houseGuess';
import { mergeMarks, readKitchenPx } from '../src/houseRead';
import { isSubKitchenMarks, kitchenHouse, kitchenOf, kitchenRoomOf, marksIn, subKitchenCandidates, subKitchenOf, subKitchenRooms } from '../src/houseKitchen';
import { defaultDesign, wallLength, wallLine, type Design, type LayoutKind, type WallId } from '../src/plan';
import { setReader, loadCatalog } from '../src/kjlLib';
import { autoPlan } from '../src/autoplan';
setReader(async (p) => JSON.parse(readFileSync(`public/kjl/${p}`, 'utf-8')));
const cat = await loadCatalog();
const [dir, ...names0] = process.argv.slice(2);
const names = names0.length ? names0 : readdirSync(dir).filter((f) => f.endsWith('.rgba')).map((f) => f.slice(0, -5)).sort();
for (const n of names) {
  const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  if (!names0.length && w > 1200) continue;
  const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
  try {
    const b = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} });
    let h = guessHousePx(px, b.house as unknown as HouseInfo).house;
    const k = kitchenRoomOf(kitchenHouse(h).house);
    const rd = k ? readKitchenPx(px, h, k.rect) : null;
    if (rd) h = { ...h, marks: mergeMarks(h.marks, rd.marks) };
    const r = kitchenOf(h, defaultDesign(), { fromImage: true });
    if ('error' in r || !r.design.house) { console.log(`- ${n} 주방 없음`); continue; }
    const H0 = r.design.house, sm: Record<string, KitchenMarks> = {};
    for (const room of subKitchenCandidates(H0)) {
      const xs = room.poly.map((q) => q[0]), zs = room.poly.map((q) => q[1]);
      const m = marksIn(readKitchenPx(px, H0, { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) }).marks, room.poly);
      if (room.kind === 'kitchen' || isSubKitchenMarks(m)) sm[room.id] = m;
    }
    const H = { ...H0, subMarks: sm };
    const subs = subKitchenRooms(H);
    const out: string[] = [];
    for (const room of subs) {
      const d = { ...r.design, house: H } as Design;
      const link = subKitchenOf(H, room.id, JSON.parse(JSON.stringify(d)));
      if ('error' in link) { out.push(`${room.id}(${room.kind} ${room.name}) 오류 ${link.error}`); continue; }
      const sd = link.design;
      const ws = ([0, 1, 2, 3] as WallId[]).filter((x) => wallLine(sd, x)).sort((a, b) => wallLength(sd.room, b) - wallLength(sd.room, a));
      const tries: Partial<Design>[] = [...(room.kind !== 'kitchen' ? [] : [{}]), { noFridge: true }, ...ws.map((x) => ({ noFridge: true, layout: 'walls' as LayoutKind, walls: [x] }))];
      let c = null, ti = -1;
      for (const [i, t] of tries.entries()) { const got = autoPlan({ ...sd, ...t }, cat, 'EO', 1)[0]; if (got) { c = got; ti = i; break; } }
      const m = sm[room.id];
      out.push(`${room.id}(${room.kind} ${room.name || '-'} ${sd.room.w}×${sd.room.d}) 상판${m?.counter.length ?? 0} 싱크${m?.sink ? 1 : 0} 쿡탑${m?.hob ? 1 : 0} ${sd.layout} 벽${JSON.stringify(sd.walls)} → ${c ? `장${c.items.length}개[${c.items.map((x) => x.tag ?? x.key).join(',')}] 시도${ti}` : '배치 없음'}`);
    }
    console.log(`${subs.length ? '●' : '·'} ${n} 보조주방 ${subs.length}${out.length ? '\n    ' + out.join('\n    ') : ''}`);
  } catch (e) { console.log(`! ${n} 예외 ${String((e as Error).message).slice(0, 160)}`); }
}
