// 집 정보 — 평면도 이미지에서 읽은 집 한 채(벽 · 개구부 · 방 · 부엌 기호). 좌표는 집 좌표 mm(이미지와 같은 축: x 오른쪽 · z 아래),
// 벽은 **중심선**과 두께(아파트 평면도 치수는 중심선 치수). 사용자 2026-11-16 「도면 이미지를 입력받아서 바로 3D 공간을 만들고 싶어」
// 설계 문서: docs/superpowers/specs/2026-11-16-floorplan-import-design.md

export type P2 = [number, number];
export type RoomKind = 'living' | 'bed' | 'bath' | 'kitchen' | 'utility' | 'dress' | 'balcony' | 'entry' | 'other';
/** 벽 — 중심선 양 끝 · 두께. ea · eb = 그 끝이 직각 벽에 닿았을 때 그 벽 두께의 절반(mm) — 3D 는 그만큼만 늘여 상대 벽 바깥으로 삐져나오지 않는다(없으면 떠 있는 끝).
 *  사용자 2026-11-16 「벽이 교차되어 뚫고 나가면 안되고 교차되는곳은 벽을 합쳐서 처리해줘」 */
export interface HouseWall { id: string; a: P2; b: P2; t: number; ea?: number; eb?: number; /** 난간 — 테라스 · 발코니 바깥 끝의 강화유리 · 추락 방지 난간(도면의 가는 두 줄). 공간은 막고 3D 는 낮은 유리 난간 */ rail?: boolean }
/** 개구부 — at = 벽 a 끝에서 개구부 시작까지(mm). 문은 hinge(0 = at 쪽 끝 · 1 = at + w 쪽 끝)와 열리는 쪽 side(+1 = 벽에 수직인 좌표가 커지는 쪽 — 가로벽이면 z+, 세로벽이면 x+) */
export interface HouseOpening { id: string; wall: string; at: number; w: number; /** slide = 미닫이문(도면 읽기 house.ts 와 같은 뜻 — 지나다니는 유리 미닫이) */ kind: 'door' | 'window' | 'open' | 'slide'; h?: number; sill?: number; hinge?: 0 | 1; side?: 1 | -1;
  /** 문짝 방식(kind door) — 없으면 여닫이 · double = 양여닫이(양 끝 경첩) · slide = 방 사이 미닫이(불투명 문짝). 도면 그림으로 가림(houseDoorStyle) */
  leaf?: 'double' | 'slide';
  /** 양여닫이 — at 쪽 문짝 폭 비율(0 ~ 1, 없으면 반반). 현관 큰 짝 + 작은 짝 */
  split?: number }
/** 방 — 중심선 다각형. blocked = 막힌 공간(도면의 X 표시처럼 천장까지 채운 덩어리 — 덕트 · 기둥 자리 등, 사용자 2026-11-16 「공간에 막힘을 선택하면 도면에 X된거처럼 공간을 막아줘」) */
export interface HouseRoom { id: string; name: string; kind: RoomKind; poly: P2[]; blocked?: boolean }
/** 도면에 그려진 부엌 — 상판 다각형들 · 싱크 · 쿡탑 기호 중심 · 냉장고 · 키큰장 자리 다각형 */
export interface KitchenMarks { counter: P2[][]; sink?: P2; hob?: P2; fridge?: P2[]; /** 따로 선 아일랜드(도면 읽기가 2026-11-19 부터 줌 — 부엌 플래너는 그림에서 직접 읽은 것을 쓴다) */ island?: P2[][] }
export interface HouseInfo {
  v: 1;
  /** 축척 mm / 이미지 픽셀 */
  scale: number;
  /** 원본 이미지 크기(픽셀) — 집 좌표 = 픽셀 × scale */
  img: { w: number; h: number };
  walls: HouseWall[];
  openings: HouseOpening[];
  rooms: HouseRoom[];
  marks: KitchenMarks;
  /** 3D 렌더 평면도(실사 그림)에서 그림으로 찾은 부엌 무리들 — 첫째가 주방, 나머지는 보조주방 후보(houseRender). 있으면 marks 도 여기서 왔다 —
   *  선 그림용 부엌 읽기(houseRead readKitchenPx)는 이 그림에서 벽 면을 상판으로 읽으므로 다시 돌리지 않는다 */
  render?: { kitchens: KitchenMarks[] };
  /** 보조주방(주방 외에 주방 종류인 공간) 안에 그려진 부엌 기호 — 방 id 마다. 도면 불러오기가 그림에서 읽어 넣는다(houseKitchen subKitchenOf).
   *  사용자 2026-11-30 「보조 주방에도 주방이 배치되도록해」 · 「도면 이미지의 형태를 보고 맞춰서 배치하는거야」 */
  subMarks?: Record<string, KitchenMarks>;
  /** 기둥 — 도면의 X 표시 상자(사각형 안 대각선 둘). 천장까지 막힌 덩어리. 사용자 2026-11-16 「이런 표기는 기둥으로 보면돼」 */
  columns?: P2[][];
  /** 집 안 바닥 — 바깥벽 안쪽 전체(사각형들). 방 이름이 없거나 기구 선으로 잘게 나뉜 곳도 바닥이 깔리게(사용자 2026-11-16 「바닥이 뚫려있는 곳은 왜그러지?」) */
  floor?: P2[][];
  /** 픽셀 → mm 축 기준점(눈금 자리 · mm, 오름차순) · 기준점 밖 축척 — 원본 그림을 칸마다 맞춰 겹쳐 보기용 */
  axis?: { x: [number, number][]; z: [number, number][]; scale: number };
  /** 가름선 — 벽은 아니지만 방을 가르는 선(벽 없이 트인 주방 · 거실 경계 등). 방을 다시 계산할 때 쓴다 */
  splits?: [P2, P2][];
  /** 도면에서 읽은 방 이름 글자와 그 자리(mm) — 도면 읽기(floorplan)가 넣는다 */
  labels?: { name: string; at: P2 }[];
  /** 설비 공간(PS · AD) 후보 — 도면 그림에서 대각선 두 줄(X)이 그어진 이름 없는 칸(네모, 집 좌표). 부엌 플래너가 그림에서 읽어 넣는다(houseRead readShafts).
   *  주방에 맞닿은 것이 있으면 공용 배기 덕트를 그 벽에 둔다(사용자 2026-11-19 설비 자리 검토 → 「수정해」) */
  shafts?: P2[][];
  /** 욕실 기구 표시 — 도면 그림에 흰색으로 그려진 변기 · 세면대 · 욕조 · 샤워 자리(houseBathMarks). 있으면 욕실 기구를 그 자리에 놓는다(houseBathLayout).
   *  사용자 2026-12-07 「욕조가 공간에 안맞게 배치되어있어 수정해」 — 도면은 세면대 위 · 변기 아래인데 거꾸로 놓였다 */
  bathMarks?: { room: string; kind: 'tub' | 'shower' | 'toilet' | 'basin'; c: P2; w: number; d: number; n: P2 }[];
  /** 기구 표시를 읽은 판(houseBathMarks BATH_MARKS_V) — 낮으면 저장된 도면 그림에서 다시 읽는다 */
  bathMarksV?: number;
  /** 한 방 안의 구역 — 복도 · 통로를 거실에 합쳐도(한 공간) 상품 · 설비를 놓을 때는 구분한다: 거실 본체에는 TV · 에어컨 · 패널, 복도 · 통로는 비워 둔다.
   *  room = 방 id, name = '거실'(본체) · '복도' · '통로'. 사용자 2026-11-19 「복도도 거실로 봐야함」 → 「상품을 정확하게 배치하려면 구분하는게 좋은가?」 */
  zones?: { room: string; name: string; poly: P2[] }[];
  /** 읽을 때 남긴 알림 */
  notes: string[];
}

/** 방 이름 → 종류. 도면 글자는 줄바꿈 · 띄어쓰기 · 가운뎃점이 섞여 온다 */
export function roomKindOf(name: string): RoomKind {
  const n = name.replace(/[\s·.,/]/g, '').toLowerCase();
  if (/ldk/.test(n) || /거실/.test(n)) return 'living';
  if (/주방|식당|키친|부엌|kitchen|^dk$/.test(n)) return 'kitchen';
  if (/다용도|세탁|보일러/.test(n)) return 'utility';
  if (/드레스|dress|^wic?$|워크인/.test(n)) return 'dress';
  if (/욕실|화장실|파우더|bath|^ba?$/.test(n)) return 'bath';
  if (/발코니|베란다|테라스|balcony|terrace/.test(n)) return 'balcony';
  if (/현관|entry|^ent$/.test(n)) return 'entry';
  // 서재 · 공부방 · 작업실 · 알파룸 · 게스트룸도 방 — 난방 · 냉방 · 환기 · 메인 조명 · 콘센트를 침실과 같게(이름은 그대로).
  //   예전엔 '기타'로 빠져 서재에 난방 · 냉방 · 환기 · 조명이 없었다(사용자 2026-12-02 「서재는 왜 난방이랑 환기 냉방 전기등이 빠져있지?」)
  if (/침실|안방|서재|공부방|작업실|알파룸|게스트룸|방\d?$|bed|^br\d?$|^mbr$|study|office/.test(n)) return 'bed';
  return 'other';
}

const wallLen = (w: HouseWall) => Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);

/** 형식 검사 — 문제 목록(빈 배열이면 통과). 가로 · 세로 아닌 벽, 벽 밖으로 나간 개구부, 없는 벽을 가리키는 개구부, 꼭짓점 4개 미만 · 사선 변이 있는 방 */
export function checkHouse(h: HouseInfo): string[] {
  const out: string[] = [];
  if (!(h.scale > 0)) out.push(`축척이 0 이하 (${h.scale})`);
  const byId = new Map(h.walls.map((w) => [w.id, w]));
  for (const w of h.walls) {
    if (Math.abs(w.a[0] - w.b[0]) > 0.5 && Math.abs(w.a[1] - w.b[1]) > 0.5) out.push(`벽 ${w.id} 가 가로 · 세로가 아님`);
    if (wallLen(w) < 1) out.push(`벽 ${w.id} 길이 0`);
    if (!(w.t > 0)) out.push(`벽 ${w.id} 두께 ${w.t}`);
  }
  for (const o of h.openings) {
    const w = byId.get(o.wall);
    if (!w) { out.push(`개구부 ${o.id} 의 벽 ${o.wall} 없음`); continue; }
    if (o.at < -0.5 || o.at + o.w > wallLen(w) + 0.5) out.push(`개구부 ${o.id} 가 벽 ${o.wall}(${Math.round(wallLen(w))}) 밖 (${o.at} + ${o.w})`);
  }
  for (const r of h.rooms) {
    if (r.poly.length < 4) { out.push(`방 ${r.id} 꼭짓점 ${r.poly.length}개`); continue; }
    r.poly.forEach((p, i) => {
      const q = r.poly[(i + 1) % r.poly.length];
      if (Math.abs(p[0] - q[0]) > 0.5 && Math.abs(p[1] - q[1]) > 0.5) out.push(`방 ${r.id} 의 ${i}번 변이 사선`);
    });
  }
  return out;
}

/** 막힌 공간 — 둘레 어디에도 문 · 창 · 미닫이 · 트임(개구부)이 없고, 벽 없이 옆 방과 이어진 곳(가름선 · 벽 빈 자리)도 없는 방.
 *  덕트 · 설비 자리 · 막아 둔 수납처럼 사람이 드나들지 않는 칸이다. 천장 조명을 달지 않는다(houseLights).
 *  사용자 2026-12-04 「문이나 창문이 없는 막혀있는 공간은 조명을 추가하지마」.
 *  개구부는 그 가운데가 방 둘레(벽 중심선)에서 벽 두께 절반 + 50mm 안이면 그 방 것, 트임은 둘레를 100mm 마다 찍어 벽이 없는 자리가 300mm 넘으면 */
export function closedRoomIds(h: HouseInfo): Set<string> {
  const segDist = (p: P2, a: P2, b: P2) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2)); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
  const byId = new Map(h.walls.map((w) => [w.id, w]));
  const mids: { p: P2; t: number }[] = [];
  for (const o of h.openings) {
    const w = byId.get(o.wall);
    if (!w) continue;
    const L = wallLen(w) || 1, k = (o.at + o.w / 2) / L;
    mids.push({ p: [w.a[0] + (w.b[0] - w.a[0]) * k, w.a[1] + (w.b[1] - w.a[1]) * k], t: w.t });
  }
  const out = new Set<string>();
  for (const r of h.rooms) {
    if (r.blocked) continue;
    const edge = (p: P2, gap: number) => r.poly.some((a, i) => segDist(p, a, r.poly[(i + 1) % r.poly.length]) <= gap);
    if (mids.some((m) => edge(m.p, m.t / 2 + 50))) continue;
    let open = 0;
    for (let i = 0; i < r.poly.length && open < 300; i++) {
      const a = r.poly[i], b = r.poly[(i + 1) % r.poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 100);
      for (let k = 1; k < n; k++) {
        const p: P2 = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
        if (h.walls.some((w) => segDist(p, w.a, w.b) <= w.t / 2 + 30)) continue;
        open += L / n;
      }
    }
    if (open < 300) out.add(r.id);
  }
  return out;
}

/** 테라스 — 난간(rail 벽)이 둘레에 붙은 발코니. 지붕 없는 바깥 공간(천장 · 지붕판 없음 · 회색 타일 바닥 · 천장 조명 없음).
 *  houseScene(천장 · 바닥)과 houseLights(조명)가 같이 쓴다 — 사용자 2026-12-03 「테라스에 배치된 조명들은 없애」 */
export function terraceIds(h: HouseInfo): Set<string> {
  const rails = h.walls.filter((w) => w.rail);
  const segDist = (p: P2, a: P2, b: P2) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2)); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
  return new Set(h.rooms.filter((r) => !r.blocked && r.kind === 'balcony' && rails.some((w) => { const m: P2 = [(w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2]; return r.poly.some((p, i) => segDist(m, p, r.poly[(i + 1) % r.poly.length]) <= w.t / 2 + 150); })).map((r) => r.id));
}

/** 지붕 없는 테라스 — 테라스(terraceIds) 중 바깥 둘레(건물 안쪽 방과 맞닿지 않은 둘레)의 절반 이상이 난간인 것. 나머지는 바깥이 벽으로 둘러싸인
 *  테라스라 천장을 덮는다(사용자 2026-12-03 「테라스 벽으로 되어있는 곳은 천장이 있어야해」 — u17 오른쪽 큰 테라스: 바깥 둘레 벽 57% · 난간 43%,
 *  아래쪽 · 왼쪽 위 테라스는 난간 87 ~ 100%). 둘레를 100mm 마다 찍어 바깥 600mm 에 다른 방이 있으면 건물 안쪽 둘레라 뺀다 */
export function openAirIds(h: HouseInfo): Set<string> {
  const ter = terraceIds(h), rooms = h.rooms.filter((r) => !r.blocked);
  const rails = h.walls.filter((w) => w.rail);
  const segDist = (p: P2, a: P2, b: P2) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2)); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
  const inP = (poly: P2[], x: number, z: number) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
  const out = new Set<string>();
  for (const r of rooms) {
    if (!ter.has(r.id)) continue;
    let rail = 0, tot = 0;
    for (let i = 0; i < r.poly.length; i++) {
      const a = r.poly[i], b = r.poly[(i + 1) % r.poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 1) continue;
      const nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, n = Math.max(1, Math.round(L / 100));
      for (let k = 0; k < n; k++) {
        const p: P2 = [a[0] + (b[0] - a[0]) * (k + 0.5) / n, a[1] + (b[1] - a[1]) * (k + 0.5) / n];
        const o1: P2 = [p[0] + nx * 600, p[1] + nz * 600], o = inP(r.poly, o1[0], o1[1]) ? [p[0] - nx * 600, p[1] - nz * 600] as P2 : o1;
        if (rooms.some((q) => inP(q.poly, o[0], o[1]))) continue;
        tot += L / n;
        if (rails.some((w) => segDist(p, w.a, w.b) <= w.t / 2 + 150)) rail += L / n;
      }
    }
    if (tot > 0 && rail / tot >= 0.5) out.add(r.id);
  }
  return out;
}
