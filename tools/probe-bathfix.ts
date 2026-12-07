// 욕실 인식 보정 — 사용자 2026-12-04 「바스 공간에 대해서 잘 못 인식하는 사례가 많아 분석해서 수정하고」
//   사용자 도면(tools/fixtures/bath-plan): ④ 복도 쪽 공용 화장실이 벽 한 토막(약 350)이 안 읽혀 거실에 합쳐짐,
//   ⑤ 오른쪽 욕실의 세면대 칸이 세면대 테두리를 벽 · 문으로 읽어 이름 없는 조각으로 떨어짐
// npx vite-node tools/probe-bathfix.ts
import { readFileSync } from 'node:fs';
import { fixBathsPx } from '../src/houseBathFix';
import { inside } from '../src/houseKitchen';
import type { HouseInfo } from '../src/house';
let n = 0, bad = 0;
const ok = (c: boolean, m: string) => { n++; if (!c) { bad++; console.log('  ✗', m); } };
const dir = 'tools/fixtures', name = 'bath-plan';
const h0 = JSON.parse(readFileSync(`${dir}/${name}.json`, 'utf-8')) as HouseInfo;
const [w, hh] = readFileSync(`${dir}/${name}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${name}.rgba`)) };
const s = h0.scale, P = (x: number, z: number): [number, number] => [x * s, z * s];   // 그림 화소 → mm(이 도면은 축 기준점 없이 축척만)
const roomAt = (h: HouseInfo, x: number, z: number) => h.rooms.filter((r) => !r.blocked && inside(r.poly, ...P(x, z)));
const { house: h, notes } = fixBathsPx(px, h0);
console.log(' ', notes.join(' / '));
// ④ 공용 화장실 — 거실에서 떼어 욕실로, 빠진 벽 토막(x≈495, z 288~303)을 채운다
const wc = roomAt(h, 462, 308);
ok(wc.length === 1 && wc[0].kind === 'bath', `공용 화장실 자리 ${JSON.stringify(wc.map((r) => [r.id, r.kind]))}`);
ok(!roomAt(h, 462, 308).some((r) => r.kind === 'living'), '공용 화장실이 아직 거실에 들어 있음');
const lv = h.rooms.find((r) => r.id === 'u4')!;
ok(!!lv && lv.kind === 'living' && inside(lv.poly, ...P(600, 450)) && inside(lv.poly, ...P(600, 300)), '거실 본체가 없어짐');
const gapWall = h.walls.some((q) => Math.abs(q.a[0] - q.b[0]) < 1 && Math.abs(q.a[0] / s - 495) < 2.5 && Math.min(q.a[1], q.b[1]) / s <= 289 && Math.max(q.a[1], q.b[1]) / s >= 302);
ok(gapWall, '빠진 벽 토막(x 495, z 288~303)을 안 채움');
if (wc[0]) { const xs = wc[0].poly.map((p) => p[0] / s), zs = wc[0].poly.map((p) => p[1] / s); ok(Math.abs(Math.min(...xs) - 430) < 3 && Math.abs(Math.max(...xs) - 495) < 3 && Math.abs(Math.min(...zs) - 288) < 3 && Math.abs(Math.max(...zs) - 328) < 3, `공용 화장실 테두리 ${[Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)].map(Math.round)}`); }
// ⑤ 오른쪽 욕실 — 세면대 칸(u20)과 변기 · 샤워 칸(u23)이 한 욕실, 사이의 가짜 벽 · 문은 없앤다
const basin = roomAt(h, 735, 272), toilet = roomAt(h, 735, 315);
ok(basin.length === 1 && basin[0].kind === 'bath' && toilet.length === 1 && basin[0].id === toilet[0].id, `세면대 칸 ${JSON.stringify(basin.map((r) => [r.id, r.kind]))} 변기 칸 ${JSON.stringify(toilet.map((r) => r.id))}`);
ok(!h.walls.some((q) => q.id === 'emx87llgy3v'), '세면대 테두리로 읽은 가짜 벽이 남음');
ok(!h.openings.some((o) => o.wall === 'emx87llgy3v'), '가짜 벽의 문이 남음');
// 그대로여야 하는 것 — 욕실 셋, 침실 · 드레스룸 · 세탁 칸(u11 · u32)은 욕실이 아님
for (const [x, z] of [[300, 460], [400, 265], [770, 310]]) ok(roomAt(h, x, z).some((r) => r.kind === 'bath'), `욕실이 사라짐 (${x}, ${z})`);
for (const id of ['u11', 'u32', 'u27', 'u28', 'u19', 'u6', 'u14', 'u9']) { const a = h0.rooms.find((r) => r.id === id)!, b = h.rooms.find((r) => r.id === id); ok(!!b && b.kind === a.kind && JSON.stringify(b.poly) === JSON.stringify(a.poly), `바뀌면 안 되는 방 ${id}`); }
// 두 번 돌려도 같다
const again = fixBathsPx(px, h);
ok(JSON.stringify(again.house) === JSON.stringify(h) && again.notes.length === 0, '두 번째에 또 바뀜');
// 벽 · 문 형식 — 없는 벽을 가리키는 문이 없다
ok(h.openings.every((o) => h.walls.some((q) => q.id === o.wall)), '없는 벽을 가리키는 문');
console.log(`욕실 인식 보정 ${n} · 어긋남 ${bad}`);
