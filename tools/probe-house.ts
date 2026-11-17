// 집 정보 — 합성 시험 집(tools/fixtures/house-sample.json)이 형식 검사를 통과하는지, 방 이름 → 종류 맞춤.
// 사용자 2026-11-16 「도면 이미지를 입력받아서 바로 3D 공간을 만들고」. npx vite-node tools/probe-house.ts
import { readFileSync } from 'node:fs';
import { checkHouse, roomKindOf, type HouseInfo } from '../src/house';
const h = JSON.parse(readFileSync('tools/fixtures/house-sample.json', 'utf-8')) as HouseInfo;
const bad: string[] = [...checkHouse(h)];
const want: [string, string][] = [['주방\n식당', 'kitchen'], ['주방 · 식당', 'kitchen'], ['DK', 'kitchen'], ['키친', 'kitchen'], ['부엌', 'kitchen'], ['거실', 'living'], ['LDK', 'living'],
  ['침실', 'bed'], ['안방', 'bed'], ['욕실', 'bath'], ['파우더룸', 'bath'], ['드레스룸', 'dress'], ['드레스\n룸', 'dress'], ['다용도실', 'utility'], ['다용\n도실', 'utility'], ['발코니', 'balcony'], ['현관', 'entry'], ['창고', 'other']];
for (const [n, k] of want) if (roomKindOf(n) !== k) bad.push(`방 이름 「${n.replace('\n', ' ')}」 → ${roomKindOf(n)} (기대 ${k})`);
if (h.rooms.length !== 12) bad.push(`방 ${h.rooms.length}개 (기대 12)`);
if (h.rooms.filter((r) => r.kind === 'kitchen').length !== 1) bad.push('주방 방이 1개가 아님');
// 일부러 망가뜨린 집 — 사선 벽 · 벽 밖 개구부 · 꼭짓점 2개 방은 잡아야 한다
const broken = JSON.parse(JSON.stringify(h)) as HouseInfo;
broken.walls[0].b = [5500, 2300]; broken.openings[0].at = 99999; broken.rooms[0].poly = broken.rooms[0].poly.slice(0, 2);
if (checkHouse(broken).length < 3) bad.push(`망가진 집에서 문제 ${checkHouse(broken).length}개만 잡음 (기대 3 이상)`);
for (const s of bad.slice(0, 12)) console.log(' ', s);
console.log(`집 정보 방 ${h.rooms.length} · 문제 ${bad.length}`);
