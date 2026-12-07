// 붙박이장 ㄱ자 코너장(사용자 2026-12-08 「홈플래너 3.0 데이터를 가져와서 배치해봐」 → 「시그니처 코너장만」) —
//   앞 장 · 옆 벽 장 가로가 붙박이장 플래너로 지을 수 있는 폭인지, 코너장(1000)이 원래 장 자리 안 · 모서리 쪽 끝에 있는지,
//   코너장 · 앞 장 · 옆 장 땅자리가 겹치지 않는지, 메뉴에서 끄면 일자로 돌아가는지(끈 뒤에도 「놓을 수 있음」은 남는지)
// npx vite-node tools/probe-wardcorner.ts
import { readFileSync } from 'node:fs';
import { defaultDesign, type Design } from '../src/plan';
import { plannerOf, wardrobeSpotsOf, wardrobeSpot, wardCornerOf, wardCornerAvail } from '../src/houseWardrobe';
import { CORNER_W } from '../src/houseWardCorner';
import type { HouseInfo, HouseRoom, P2 } from '../src/house';

// 카탈로그는 붙박이장 플래너 public 에서 바로 읽는다(브라우저 fetch 대신)
const realFetch = globalThis.fetch;
globalThis.fetch = (async (u: string | URL | Request, i?: RequestInit) => {
  const s = String(u);
  if (s.endsWith('data/catalog.json')) return new Response(readFileSync('../storage-planner/public/data/catalog.json', 'utf-8'));
  return realFetch(u, i);
}) as typeof fetch;

const DEPTH = 650;
let n = 0, bad = 0, rooms = 0, corners = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; if (bad < 15) console.log('  ✗', m); } };
type R = { x0: number; z0: number; x1: number; z1: number };
const rectOf = (p0: P2, x: P2, nn: P2, a: number, b: number, D: number): R => {
  const ps: P2[] = [a, b].flatMap((t): P2[] => { const p: P2 = [p0[0] + x[0] * t, p0[1] + x[1] * t]; return [p, [p[0] + nn[0] * D, p[1] + nn[1] * D]]; });
  const xs = ps.map((p) => p[0]), zs = ps.map((p) => p[1]);
  return { x0: Math.min(...xs), z0: Math.min(...zs), x1: Math.max(...xs), z1: Math.max(...zs) };
};
const hit = (a: R, b: R) => a.x0 < b.x1 - 1 && a.x1 > b.x0 + 1 && a.z0 < b.z1 - 1 && a.z1 > b.z0 + 1;

function check(d: Design, room: HouseRoom, tag: string) {
  const pl = plSyncOf();
  rooms++;
  const orig = wardrobeSpotsOf(d, room)[0];
  const k = wardCornerOf(d, room), main = wardrobeSpot(d, room);
  if (!orig || !main) return;
  if (!k) { ok(main.w === orig.w, `${tag} 코너장 없는데 장 가로가 바뀜 ${orig.w} → ${main.w}`); return; }
  corners++;
  const typeId = d.houseWard?.[room.id]?.typeId ?? 9;
  ok(!!pl.newDesign(typeId, Math.floor(main.w)), `${tag} 앞 장 ${main.w} 못 지음`);
  ok(!!pl.newDesign(typeId, Math.floor(k.second.w)), `${tag} 옆 장 ${k.second.w} 못 지음`);
  // 코너장 — 원래 자리 안 · 모서리 쪽 끝(틈 200 ~ 500 은 모서리 쪽 가림 판 뒤)
  const gap = orig.w - main.w - CORNER_W;
  ok(gap >= 200 && gap <= 500, `${tag} 코너장 모서리 틈 ${gap}`);
  const cx0 = k.x;                                              // 코너장 왼쪽 끝(앞 장 좌표 mm)
  const cA = rectOf(main.p0, main.x, main.n, cx0, cx0 + CORNER_W, 600);
  const mainR = rectOf(main.p0, main.x, main.n, 0, main.w, DEPTH), secR = rectOf(k.second.p0, k.second.x, k.second.n, 0, k.second.w, DEPTH);
  const origR = rectOf(orig.p0, orig.x, orig.n, 0, orig.w, DEPTH);
  ok(cA.x0 >= origR.x0 - 1 && cA.x1 <= origR.x1 + 1 && cA.z0 >= origR.z0 - 1 && cA.z1 <= origR.z1 + 1, `${tag} 코너장이 원래 장 자리 밖`);
  ok(!hit(cA, mainR), `${tag} 코너장 ↔ 앞 장 겹침`);
  ok(!hit(cA, secR), `${tag} 코너장 ↔ 옆 장 겹침`);
  ok(!hit(mainR, secR), `${tag} 앞 장 ↔ 옆 장 겹침`);
  // 코너장 모서리 쪽 끝 + 틈 = 원래 장 끝(모서리)
  const endAt = k.blind === 'R' ? main.w + CORNER_W + gap : -(CORNER_W + gap);
  ok(Math.abs(endAt - (k.blind === 'R' ? orig.w : -(orig.w - main.w))) < 1, `${tag} 코너장 끝이 모서리와 어긋남`);
  // 옆 장은 모서리에서 장 깊이 이상 떨어져 시작 — 코너장 · 가림 틈 자리에 들어오지 않게
  ok(!hit(origR, secR), `${tag} 옆 장이 원래 장 자리(코너장 · 그 뒤 틈 포함)에 걸침`);
  // 메뉴에서 끄기
  const off: Design = { ...d, houseWard: { ...d.houseWard, [room.id]: { ...(d.houseWard?.[room.id] ?? {}), corner: false } } as Design['houseWard'] };
  ok(!wardCornerOf(off, room) && wardrobeSpot(off, room)?.w === orig.w, `${tag} 끈 뒤에도 코너장`);
  ok(wardCornerAvail(off, room), `${tag} 끈 뒤 「놓을 수 있음」 사라짐`);
}

let plS: Awaited<ReturnType<typeof plannerOf>> | null = null;
const plSyncOf = () => plS!;

/** 직사각형 침실(벽 안쪽 면 W × D, 벽 두께 200) — 문은 앞벽(z = D) 왼쪽 끝에서 doorAt 떨어진 곳 */
function rectHouse(W: number, D: number, doorAt: number): { d: Design; room: HouseRoom } {
  const t = 200, x0 = -t / 2, z0 = -t / 2, x1 = W + t / 2, z1 = D + t / 2;
  const h = {
    v: 1, scale: 1, img: { w: 1, h: 1 }, marks: [], notes: [],
    walls: [
      { id: 'w0', a: [x0, z0], b: [x1, z0], t }, { id: 'w1', a: [x1, z0], b: [x1, z1], t },
      { id: 'w2', a: [x1, z1], b: [x0, z1], t }, { id: 'w3', a: [x0, z1], b: [x0, z0], t },
    ],
    openings: [{ id: 'o0', wall: 'w2', at: x1 - (doorAt + 900), w: 900, kind: 'door' }],
    rooms: [{ id: 'b', name: '침실', kind: 'bed', poly: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] }],
  } as unknown as HouseInfo;
  const d = defaultDesign();
  d.house = h; d.houseAt = { x: 0, z: 0 };
  return { d, room: h.rooms[0] };
}

plS = await plannerOf();
for (const W of [2400, 2800, 3000, 3300, 3600, 4000, 4500])
  for (const D of [2400, 2800, 3200, 3600, 4200])
    for (const doorAt of [100, 1200]) {
      const { d, room } = rectHouse(W, D, doorAt);
      check(d, room, `${W}×${D} 문 ${doorAt}`);
    }
// 시험 집(도면 읽기 결과) 침실
const hs = JSON.parse(readFileSync('tools/fixtures/house-sample.json', 'utf-8')) as HouseInfo;
const ds = defaultDesign(); ds.house = hs; ds.houseAt = { x: 0, z: 0 };
for (const r of hs.rooms) if (r.kind === 'bed') check(ds, r, `시험 집 ${r.id}`);

console.log(`붙박이장 ㄱ자 코너장 방 ${rooms} · 코너장 ${corners} · 확인 ${n} · 어긋남 ${bad}`);
