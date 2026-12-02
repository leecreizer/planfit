// 집 정보 — 평면도 이미지에서 읽은 집 한 채(벽 · 개구부 · 방 · 부엌 기호). 좌표는 집 좌표 mm(이미지와 같은 축: x 오른쪽 · z 아래),
// 벽은 **중심선**과 두께(아파트 평면도 치수는 중심선 치수). 사용자 2026-11-16 「도면 이미지를 입력받아서 바로 3D 공간을 만들고 싶어」
// 설계 문서: docs/superpowers/specs/2026-11-16-floorplan-import-design.md

export type P2 = [number, number];
export type RoomKind = 'living' | 'bed' | 'bath' | 'kitchen' | 'utility' | 'dress' | 'balcony' | 'entry' | 'other';
/** 벽 — 중심선 양 끝 · 두께. ea · eb = 그 끝이 직각 벽에 닿았을 때 그 벽 두께의 절반(mm) — 3D 는 그만큼만 늘여 상대 벽 바깥으로 삐져나오지 않는다(없으면 떠 있는 끝).
 *  사용자 2026-11-16 「벽이 교차되어 뚫고 나가면 안되고 교차되는곳은 벽을 합쳐서 처리해줘」 */
export interface HouseWall { id: string; a: P2; b: P2; t: number; ea?: number; eb?: number; /** 난간 — 테라스 · 발코니 바깥 끝의 강화유리 · 추락 방지 난간(도면의 가는 두 줄). 공간은 막고 3D 는 낮은 유리 난간 */ rail?: boolean }
/** 개구부 — at = 벽 a 끝에서 개구부 시작까지(mm). 문은 hinge(0 = at 쪽 끝 · 1 = at + w 쪽 끝)와 열리는 쪽 side(+1 = 벽에 수직인 좌표가 커지는 쪽 — 가로벽이면 z+, 세로벽이면 x+) */
export interface HouseOpening { id: string; wall: string; at: number; w: number; kind: 'door' | 'window' | 'open'; h?: number; sill?: number; hinge?: 0 | 1; side?: 1 | -1 }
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
