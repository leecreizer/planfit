// 부엌 설계 데이터 — 단위 mm, 평면 좌표(위에서 본 그림): x 오른쪽, z 아래(방 앞쪽). 방 안쪽 = [0,W]×[0,D]
//
// 벽 번호(시계 방향으로 돈다 — 벽을 따라 걸으면 방 안쪽이 늘 오른쪽):
//   0 뒷벽  (0,0)→(W,0)    1 오른쪽 벽 (W,0)→(W,D)    2 앞벽 (W,D)→(0,D)    3 왼쪽 벽 (0,D)→(0,0)
// 벽 위 위치 t = 그 벽 시작점에서 진행 방향으로 잰 거리.

import type { HouseInfo } from './house';
import { doorlessEntries } from './houseEntry';
import { layoutLamps, tierOf } from './lampLayout';

export type WallId = 0 | 1 | 2 | 3;
export const WALL_NAMES = ['뒷벽', '오른쪽 벽', '앞벽', '왼쪽 벽'] as const;
/** 보는 쪽 기준 벽 — 정면 = 트인 쪽(거실)에 서서 마주 보는 벽. 트인 쪽이 없으면 앞벽 쪽에서 봄(3D 정면 · 평면도 아래와 같음) */
export function viewWalls(open: WallId | null | undefined) {
  const o = (open ?? 2) as number;
  return { front: ((o + 2) % 4) as WallId, left: ((o + 1) % 4) as WallId, right: ((o + 3) % 4) as WallId, near: o as WallId };
}
/** 보는 쪽 기준 벽 이름 — 정면 · 왼쪽 · 오른쪽 · 거실 쪽 */
export function wallName(open: WallId | null | undefined, w: WallId, short = false): string {
  const v = viewWalls(open);
  const n = w === v.front ? '정면' : w === v.left ? '왼쪽' : w === v.right ? '오른쪽' : open != null ? '거실 쪽' : '앞쪽';
  return short ? n : `${n} 벽`;
}

/** 공간 구조 — ㅡ자 · ㄱ자(왼쪽 + 정면) · ㄱ자 반대(정면 + 오른쪽) · ㄷ자 · 11자(마주 보는 두 벽) · 벽마다 직접 고르기 */
export type LayoutKind = 'I' | 'L' | 'Lr' | 'U' | 'II' | 'walls';
export type StyleKind = 'basic' | 'cafe' | 'storage';

/** 공간 요소 — 출입문 · 창문 · 팬트리 · 다용도실 · 서브주방 (벽에 붙어 벽을 따라 끌고 폭을 바꾼다) */
/** bump = 돌출(벽에서 방 안으로 튀어나온 벽 덩어리 — 이웃 방 모서리 · 파이프 자리 · 기둥), open = 트임(문짝 없는 통로).
 *  사용자 2026-11-16 평면도 불러오기 — 아파트 도면엔 이웃 방 모서리가 부엌 안으로 튀어나오고, 현관 쪽으로 트인 곳이 있다 */
export type OpeningKind = 'door' | 'window' | 'pantry' | 'utility' | 'subkitchen' | 'bump' | 'open';
/** 거실 벽 — 10 맞은편 · 11 트인 벽 시작 쪽 옆 벽 · 12 끝 쪽 옆 벽(room3d slab 과 같은 번호). 공간 요소를 붙일 수 있다(사용자 2026-11-10 「거실 공간에 공간요소가 배치 될 수 있도록해」) */
export type LivingWallId = 10 | 11 | 12;
/** 공간 요소가 붙는 벽 — 부엌 0~3 · 거실 10 · 11 · 12 */
export type AnyWall = WallId | LivingWallId;
export const isKitchenWall = (w: AnyWall): w is WallId => w < 4;
export interface Opening {
  id: string;
  kind: OpeningKind;
  wall: AnyWall;
  /** 벽 시작점에서 개구부 시작까지 */
  t: number;
  /** 폭 */
  w: number;
  /** 높이 */
  h: number;
  /** 바닥에서 아래 끝 (창대) — 문·통로는 0 */
  sill: number;
  /** 벽 너머 공간 깊이 (팬트리 · 다용도실 · 서브주방) */
  depth?: number;
  /** 돌출 — 방 안쪽으로 튀어나온 깊이(mm). 높이는 천장까지. depth(벽 너머)와 방향이 반대라 따로 둔다 */
  into?: number;
  /** 입구 문 — 여닫이(기본) · 미닫이 · 폴딩. 다용도실 · 서브주방 */
  door?: 'swing' | 'sliding' | 'folding';
  /** 추가 영역 — 개구부 왼쪽(t 줄어드는 쪽) · 오른쪽으로 장을 두지 않을 폭(mm). 문 자리와 같이 장 배치에서 뺀다(사용자 지시 2026-11-06) */
  padL?: number; padR?: number;
  /** 집 도면에서 온 개구부 — 집 개구부 id(창 높이를 집 3D 와 같이 바꿀 때) */
  hid?: string;
  /** 장 따라 높이가 바뀌는 창 — 실내 벽 창. 장이 앞에 놓이면 낮은 창(창 아래 1000 · 높이 400), 아니면 바닥부터 드나드는 창(kitchenWindows) */
  flex?: boolean;
}

export const OPENING_INFO: Record<OpeningKind, { label: string; w: number; h: number; sill: number; depth?: number; into?: number; minW: number; maxW: number; color: string }> = {
  door: { label: '출입문', w: 900, h: 2100, sill: 0, minW: 700, maxW: 1800, color: '#8a6b4e' },
  window: { label: '창문', w: 1500, h: 1200, sill: 1000, minW: 400, maxW: 4000, color: '#4f8fd6' },
  pantry: { label: '팬트리', w: 1200, h: 2100, sill: 0, depth: 1500, minW: 800, maxW: 3000, color: '#b07a3a' },
  utility: { label: '다용도실', w: 900, h: 2100, sill: 0, depth: 1800, minW: 700, maxW: 2400, color: '#5a8f6a' },
  subkitchen: { label: '서브주방', w: 1400, h: 2100, sill: 0, depth: 1800, minW: 900, maxW: 3000, color: '#8b5fb0' },
  bump: { label: '돌출', w: 600, h: 2400, sill: 0, into: 400, minW: 100, maxW: 6000, color: '#9a9a9a' },
  open: { label: '트임', w: 1200, h: 2100, sill: 0, minW: 400, maxW: 6000, color: '#c8b28a' },
};
export type MmRect = { x0: number; z0: number; x1: number; z1: number };
/** 사각형 빼기 — r 에서 c 를 뺀 조각(최대 4) */
export function rectMinus(r: MmRect, c: MmRect): MmRect[] {
  if (c.x1 <= r.x0 || c.x0 >= r.x1 || c.z1 <= r.z0 || c.z0 >= r.z1) return [r];
  const out: MmRect[] = [];
  if (c.z0 > r.z0) out.push({ ...r, z1: c.z0 });
  if (c.z1 < r.z1) out.push({ ...r, z0: c.z1 });
  const z0 = Math.max(r.z0, c.z0), z1 = Math.min(r.z1, c.z1);
  if (c.x0 > r.x0) out.push({ x0: r.x0, x1: c.x0, z0, z1 });
  if (c.x1 < r.x1) out.push({ x0: c.x1, x1: r.x1, z0, z1 });
  return out.filter((q) => q.x1 - q.x0 > 1 && q.z1 - q.z0 > 1);
}
/** 집 모드 바닥 · 천장 — 방 사각형에서 돌출 자리를 뺀 조각(돌출 자리는 집 3D 의 다른 방이 그린다) */
export function floorCells(d: Design): MmRect[] {
  let cells: MmRect[] = [{ x0: 0, z0: 0, x1: d.room.w, z1: d.room.d }];
  if (d.house) for (const b of bumpRects(d)) cells = cells.flatMap((q) => rectMinus(q, b));
  return cells;
}
/** 돌출이 차지하는 바닥 사각형(엔진 좌표 mm) — 장 · 상판 · 설비가 피한다 */
export function bumpRects(d: Design): { wall: WallId; x0: number; z0: number; x1: number; z1: number }[] {
  const out: { wall: WallId; x0: number; z0: number; x1: number; z1: number }[] = [];
  for (const o of d.openings) {
    if (o.kind !== 'bump' || !isKitchenWall(o.wall)) continue;
    const f = wallFrame(d.room, o.wall), u = o.into ?? 0;
    const ps = [[o.t, 0], [o.t + o.w, 0], [o.t, u], [o.t + o.w, u]].map(([t, v]) => [f.o[0] + f.dir[0] * t + f.n[0] * v, f.o[1] + f.dir[1] * t + f.n[1] * v]);
    out.push({ wall: o.wall, x0: Math.min(...ps.map((p) => p[0])), z0: Math.min(...ps.map((p) => p[1])), x1: Math.max(...ps.map((p) => p[0])), z1: Math.max(...ps.map((p) => p[1])) });
  }
  return out;
}

export interface Room { w: number; d: number; h: number }
/** 냉장고 패널 — 삼성 비스포크 계열 색(이름 · 색 · 유광 여부) */
export const FRIDGE_COLORS: [string, string, string, boolean][] = [
  ['cotta-white', '코타 화이트', '#ecebe6', false], ['satin-beige', '새틴 베이지', '#d9cfbf', false], ['glam-white', '글램 화이트', '#f3f3f1', true],
  ['satin-gray', '새틴 그레이', '#b8b8b5', false], ['cotta-charcoal', '코타 차콜', '#4a4b4d', false], ['morning-blue', '모닝 블루', '#b5c3cf', false],
  ['satin-sage', '새틴 세이지 그린', '#b7c2ad', false],
];
export type FixKey = 'sink' | 'dish' | 'hob';
export const FIX_LABEL: Record<FixKey, string> = { sink: '싱크장', dish: '식기세척기장', hob: '쿡탑' };

/** 아일랜드 — 길이(EP 포함) · 뒤로 내민 상판(의자 자리) · 사용자가 옮긴 위치(없으면 자동).
 *  rot = 장 앞면이 보는 방향 0 뒷벽 쪽 · 90 오른쪽 · 180 앞벽 쪽 · 270 왼쪽 */
export interface IslandCfg { len: number; over: number; pos?: { x: number; z: number; rot: 0 | 90 | 180 | 270 }; style?: IslandStyle }
/** 아일랜드 형태 — 한샘 부엌 카탈로그(2026.09) 사진 기준.
 *  basic 일자(앞 수납 · 뒤 FIX) · double 양면 수납 · waterfall 통판 마감(양끝을 상판 재질로 바닥까지, 트레버틴 아일랜드) ·
 *  table 연계형 식탁(끝에 나무 식탁, 오리진 · ㄱ자 아일랜드 쪽) · round 원형 식탁 결합(EO900 테이트). 없으면 스타일 따라(수납 많이 = 양면) */
export type IslandStyle = 'basic' | 'double' | 'waterfall' | 'table' | 'round';
export const ISLAND_STYLES: [IslandStyle, string, string][] = [
  ['basic', '일자', '앞 수납 · 뒤 FIX 판'],
  ['double', '양면 수납', '앞뒤 모두 하부장'],
  ['waterfall', '통판 마감', '양끝을 상판 재질로 바닥까지'],
  ['table', '연계형 식탁', '끝에 나무 식탁 1200×800'],
  ['round', '원형 식탁', '끝에 Ø1000 원형 식탁 (식탁 높이)'],
];
/** 연계형 · 원형 식탁 — 높이 · 크기(mm) */
export const ISLAND_TABLE = { h: 750, len: 1200, w: 800, round: 1000, overlap: 0 } as const;
export const ISLAND_LIMITS = { len: [1200, 3600], over: [0, 450] } as const;

/** 통로 · 여유 기준(mm) — 기본은 기준 글(정면 장 ↔ 아일랜드 1,200 · 쿡탑 아일랜드 1,800 · 인덕션 양옆 300 · 싱크 좌우 300),
 *  끝 통로는 앱이 쓰던 900. 오른쪽 패널에서 고친다(사용자 2026-11-09 「기본 기준으로하고 수정은 가능하게해」). 자동 배치 · 평면도 검사가 같이 쓴다 */
export interface Clearance {
  /** 작업 통로 — 장 앞면끼리 마주 보는 사이(정면 장 ↔ 아일랜드, 마주 보는 두 줄) · 장 앞 ↔ 벽 */
  front: number;
  /** 지나다니는 통로 — 아일랜드 끝 ↔ 옆 장 · 벽 */
  end: number;
  /** 쿡탑을 넣은 아일랜드 길이 */
  hobIsland: number;
  /** 쿡탑(인덕션) 양옆 상판 여유 */
  hobSide: number;
  /** 싱크볼 좌우 상판(건조 공간) */
  sinkSide: number;
}
export const CLEAR_DEFAULT: Clearance = { front: 1200, end: 900, hobIsland: 1800, hobSide: 300, sinkSide: 300 };
export const CLEAR_LABEL: Record<keyof Clearance, string> = { front: '작업 통로 (장 앞 ↔ 아일랜드 · 장 · 벽)', end: '아일랜드 끝 통로', hobIsland: '쿡탑을 넣은 아일랜드 길이', hobSide: '쿡탑 양옆 상판 여유', sinkSide: '싱크볼 좌우 상판 여유' };
export const CLEAR_LIMITS: Record<keyof Clearance, [number, number]> = { front: [700, 2000], end: [600, 1500], hobIsland: [1200, 3600], hobSide: [0, 900], sinkSide: [0, 900] };
export const clearOf = (d: Pick<Design, 'clear'>): Clearance => ({ ...CLEAR_DEFAULT, ...(d.clear ?? {}) });

/** 설비 인입점 — 배수구 · 급수 인입 · 난방 분배기(바닥) / 분전반 · 가스 인입 · 공용 배기 덕트 · 보일러(벽) */
export type InletKey = 'drain' | 'water' | 'manifold' | 'panel' | 'gas' | 'duct' | 'boiler' | 'comm' | 'erv';
/** 사용자가 옮긴 자리 — 부엌 좌표(mm) · 바닥에서 높이(벽 인입점 · 콘센트만) */
/** 집의 벽 위 한 점 — p = 벽 면 위 자리(부엌 좌표), n = 방 안쪽 법선 */
export interface HouseSpot { p: [number, number]; n: [number, number] }
/** 에어컨 실외기(멀티형 한 대) 몸통 — 폭 · 깊이 · 높이 · 벽에서 띄움(mm). 흔한 가정용 멀티 실외기 크기를 따른 가정값(제조사 설치 기준 미확인) */
export const OUTDOOR_UNIT = { w: 940, d: 330, h: 1100, gap: 100 };
/** 방의 천장형 에어컨 가운데 · 바람 나오는 쪽 — 창문 앞 자리(acC)가 없으면(예전 저장본) 방 가운데, 그것도 없으면 에어컨 벽 자리 */
export function houseAcAt(rm: { c?: [number, number]; acC?: HouseSpot; ac: HouseSpot }): HouseSpot {
  return rm.acC ?? { p: rm.c ?? rm.ac.p, n: rm.ac.n };
}
/** 방의 천장 환기구 자리 — 방 가운데. 에어컨이 창문 앞에 있으면 그 가운데에서 방 안쪽으로 900 이상 떨어지게 밀고, 에어컨이 방 가운데면(예전 저장본) 옆으로 900 */
export function houseVentAt(rm: { c?: [number, number]; acC?: HouseSpot; ac: HouseSpot }): [number, number] {
  const rc = rm.c ?? rm.ac.p, a = rm.acC;
  if (!a) return [rc[0] + 900, rc[1]];
  const dd = (rc[0] - a.p[0]) * a.n[0] + (rc[1] - a.p[1]) * a.n[1];
  return dd >= 900 ? rc : [rc[0] + a.n[0] * (900 - dd), rc[1] + a.n[1] * (900 - dd)];
}
export interface MepPin { x: number; z: number; y?: number }
export interface MepCfg { inlets?: Partial<Record<InletKey, MepPin>>; outlets?: (MepPin & { id: string })[] }

export type Want = 'storage' | 'open' | 'flow' | 'cook' | 'dine';
export const WANT_LABEL: Record<Want, string> = { storage: '수납 많이', open: '답답하지 않게', flow: '동선이 편하게', cook: '요리를 자주', dine: '식사 자리' };
import type { Design as WardDesign } from '@storage/catalog';
/** 방 붙박이장 공간 구조(붙박이장 플래너와 같은 이름) */
export type WardLayout = 'fit' | 'openL' | 'openR' | 'openBoth';
export interface Design {
  room: Room;
  layout: LayoutKind;
  /** layout 'walls' 일 때 장을 놓을 벽, 그 외에는 자동 배치가 고른 벽(기록용) */
  walls: WallId[];
  island: boolean;
  islandCfg: IslandCfg;
  /** 거실과 이어진 트인 쪽 — 그 벽은 만들지 않고 장도 놓지 않는다. 정면 = 이쪽에서 본 방향 */
  openWall: WallId | null;
  /** 트인 쪽 날개벽 길이 — a = 트인 벽 시작 쪽, b = 끝 쪽 (0 이면 없음). 두께는 WALL_T */
  wing: { a: number; b: number };
  /** 사용자가 옮긴 싱크장 · 식기세척기장 · 쿡탑 자리 — 벽과 그 벽 위 가운데(mm). 없으면 자동 */
  fix?: Partial<Record<FixKey, { wall: WallId; c: number; island?: boolean }>>;
  /** 쿡탑(기기) 방향 — 상판 위에서 돌린 각(도, 90 단위, three 회전 방향). 장은 그대로 */
  hobRot?: number;
  /** 냉장고장 · 키큰장 묶음 자리 — 그 벽 줄의 시작(마주 보면 왼쪽) · 끝(오른쪽). 없으면 자동 */
  fridgeAt?: { wall: WallId; end: 'start' | 'end' };
  /** 도면에서 읽은 키큰장 상자(냉장고 + 냉장고장 + 키큰장) 길이(mm) — 냉장고장 옆 키큰장을 이 길이 안에서 채운다. 냉장고장 자리(fridgeAt)를 바꾸면 지운다 */
  tallLen?: number;
  /** 냉장고 — twin = 비스포크 1도어 2대(1200 자리 + 냉장고 윗장, 기본) · sbs = 양문형(1100 자리) · quad = 4도어(1280 자리) · builtin = 원본 빌트인 냉장고장(T콤비 600) */
  fridgeKind?: 'twin' | 'sbs' | 'quad' | 'builtin';
  /** 코너 팬트리장 — 켜면 코너 하나에 코너장 대신 원본 T코너팬트리(유로 계열만). 끄면 수납 많이 스타일에서만 자동으로 시도 */
  cornerPantry?: boolean;
  /** 냉장고장 빼기 — true 면 냉장고 · 키큰장 묶음 없이 배치(그 자리는 일반장) */
  noFridge?: boolean;
  /** 냉장고 · 키큰장만 있는 줄 — 이 벽 줄엔 하부장 · 상부장 · 상판 · 벽 마감 없이 냉장고(냉장고 자리를 이 벽으로 골랐을 때) · 키큰장만.
   *  이웃 줄과 만나는 구석은 이 줄이 차지한다. 사용자 2026-11-16 평면도 불러오기 — 도면의 침실 쪽 벽을 따라 선 냉장고 · 키큰장 줄 */
  tallOnly?: WallId[];
  /** 바라는 것(프롬프트) — 배치안 점수 가중치에 반영. storage 수납 · open 답답하지 않게 · flow 동선 · cook 요리 · dine 식사 */
  wants?: Want[];
  /** 통로 · 여유 기준 — 바꾼 것만(나머지는 CLEAR_DEFAULT). clearOf 로 읽는다 */
  clear?: Partial<Clearance>;
  /** 설비 — 사용자가 옮긴 인입점(부엌 좌표 mm 그대로, 그릴 때 가장 가까운 알맞은 벽 · 바닥에 붙인다) · 따로 놓은 일반 콘센트. 없으면 자동 */
  mep?: MepCfg;
  /** 주방과 문으로 이어진 집의 다른 공간(다용도실 · 발코니 · 그 밖의 칸) — 도면 불러오기가 넣는다. poly = 그 공간 다각형(부엌 좌표, 벽 중심선), inset = 벽 두께 절반.
   *  설비(mep mountWalls)가 그 안쪽 벽 면에 보일러 · 가스 인입을 붙인다(사용자 2026-11-19 「부엌과 연결된 공간이 있으면 거기에 배치해야돼」) */
  mepRooms?: { name: string; poly: [number, number][]; inset: number }[];
  /** 집 전체 설비 자리(부엌 좌표) — 도면 불러오기가 방마다 잡는다: 침실 · 거실의 에어컨(바깥벽) · 랜/TV 단자 · 온도조절기(문 옆), 욕실 환기구(가까운 설비 공간으로).
   *  설비(mep)가 이 자리에 그린다. 사용자 2026-11-19 「욕실 환기구 방별 에어컨 전기 및 설비도 추가해」 · 「통신 단자는 TV 놓는곳과 각 방 랜선」 · 「보일러 제어 패널도 추가해」 */
  houseMep?: { rooms: { name: string; kind: string; /** 방(거실은 본체 구역) 가운데 — 예전 저장본에는 없다 */ c?: [number, number]; /** 천장형 에어컨 가운데(천장) — n = 바람 나오는 쪽(방 안쪽). win = 창문 앞에 놓았나(창을 못 찾으면 바깥벽 앞). 예전 저장본에는 없다 */ acC?: HouseSpot & { win?: boolean }; ac: HouseSpot; lan: HouseSpot; thermo?: HouseSpot }[]; baths: { name: string; c: [number, number]; shaft?: [number, number] }[]; /** 실외기 — p = 몸통 가운데(바닥), n = 벽에서 방 안쪽. where = 놓은 공간(실외기실 · 발코니 · 이름 없는 공간). 예전 저장본 · 놓을 곳이 없는 집에는 없다 */ outdoor?: HouseSpot & { where: string } };
  /** 상부장 하나를 유리장으로(카탈로그 유리 벽장 포인트) */
  glassAccent?: boolean;
  /** 냉장고 패널 색 — 삼성 비스포크 패널(FRIDGE_COLORS 키). 없으면 코타 화이트 */
  fridgeColor?: string;
  /** 거실(T자) 크기 — 깊이 · 부엌보다 넓게 나간 양 어깨(a = 트인 벽 시작 쪽 · b = 끝 쪽). 없으면 기본 */
  living?: { depth: number; a: number; b: number };
  style: StyleKind;
  grade: string;
  door: string;
  counter: string;
  tile: string;
  floor: string;
  /** 벽지 — 전체(기본). '' = 페인트 */
  wallpaper: string;
  /** 벽지 나눠 고르기 — 전체 위에 공간별(kitchen 부엌 · living 거실 · room 벽 너머 공간)이, 그 위에 벽마다
   *  (k0~k3 부엌 벽 · l10~l16 거실 벽 · r{개구부 id} 벽 너머 공간 하나)가 덮는다. '' = 페인트 */
  wallpaperBy?: Record<string, string>;
  /** 벽 마감(상판 ~ 상부장 사이) — 벽마다 타일(기본) 또는 벽판넬과 그 치수. 없으면 자동(상판 줄 길이 · 높이 620 · 상판 위) */
  splash?: Partial<Record<WallId, SplashCfg>>;
  /** 식탁 — 한샘 식탁 · 식탁의자(홈뷰 상품). shape 원형 · 타원 · 4각, seats 4 · 6인, code 상품, where 거실 쪽(기본) · 부엌 가운데, rot 더 돌림(도), pos 사용자 자리 */
  dining?: { on: boolean; shape: 'round' | 'oval' | 'rect'; seats: 4 | 6; code?: string; where?: 'living' | 'kitchen'; rot?: number; pos?: { x: number; z: number; rot: number } };
  /** 천장 조명을 옮긴 자리 — 번호(0 = 메인 조명, 1~9 = 다운라이트)마다. 없으면 기본 자리(lampSpot) */
  lamps?: Record<number, LampPos>;
  /** 평면도에서 읽은 집 한 채 — 있으면 집 모드(집 전체 3D, 거실 상자 대신 집의 방들). 사용자 2026-11-16 「도면 이미지를 입력받아서 바로 3D 공간을 만들고」 */
  house?: HouseInfo;
  /** 집 모드 — 가져온 평면도 그림(data URL). 평면도에 겹쳐 보기 — 그림 화소 × house.axis 비율 = 집 좌표(mm). 사용자 2026-11-18 「평면도에 도면 겹쳐보이기 기능」 */
  houseImg?: string;
  /** 집 모드 — 엔진 원점(부엌 방 안쪽 왼쪽 위 모서리)의 집 좌표(mm). 엔진 좌표 = 집 좌표 − houseAt */
  houseAt?: { x: number; z: number };
  /** 집 모드 방 붙박이장 — 방 id → 고른 장 종류(붙박이장 플래너 타입 id) · 도어 색. 없으면 기본(시그니처 기본형 · 첫 색). 사용자 2026-11-24 「수납장을 누르면 수납 관련 메뉴」 */
  houseWard?: Record<string, { typeId?: number; doorColorId?: number; /** 붙박이장 플래너 설계 그대로(칸 · 몸통 · 도어 한 짝씩 색 · 액세서리 · EP) */ design?: WardDesign; /** 공간 구조 — fit 자리 꽉 · openL/openR 그쪽 비움 · openBoth 가운데 */ layout?: WardLayout; /** 장 가로(mm, 자리보다 작게 놓을 때) */ width?: number; /** 사용자가 고른 놓을 자리(houseWardrobe WardSpot.key) — 없거나 도면이 바뀌어 그 자리가 없으면 가장 넓은 자리 */ spot?: string; /** ㄱ자 코너장 — false 면 일자만(기본: 놓을 수 있으면 ㄱ자 · houseWardrobe wardPlan) */ corner?: boolean }>;
  /** 집 모드 방 천장 꾸밈 — 방 id → 우물천장(well) · 커튼박스(box, 창 난 벽 쪽). 「천장」 메뉴에서 방마다 고른다(houseCeil.ts) */
  houseCeil?: Record<string, { well?: boolean; box?: boolean }>;
  /** 집 모드 기본 마감(마루 · 벽지)을 채웠나 — houseSurfDefaults */
  houseSurf?: boolean | 2;
  /** 가전 — 카탈로그 모델기호(쿡탑 · 후드 · 싱크볼 · 수전 · 식기세척기 · 오븐). 없으면 기본 */
  appliance?: Partial<Record<'hob' | 'hood' | 'sink' | 'faucet' | 'dish' | 'oven', string>>;
  openings: Opening[];
  /** 장 배치 길이 — 벽마다 장을 놓을 길이(벽 끝에서 mm). 없으면 벽 끝까지. 코너가 이어진 쪽이 기준이고 반대쪽 끝을 자른다(잘린 끝은 EP).
   *  양 끝이 다 트인 벽(ㅡ자 등)은 from 으로 시작(마주 보면 왼쪽) · 끝(오른쪽) 기준을 고른다 */
  runLen?: Partial<Record<WallId, { len: number; from?: 'start' | 'end' }>>;
  /** 코너장 좌 · 우 바꾸기 — 열쇠 '앞벽-뒷벽'(벽 진행 순서로 이어진 두 벽). true 면 그 코너의 코너장을 자동 규칙(정면 벽 우선 · 긴 벽)과 반대쪽 벽 줄에 둔다.
   *  코너장은 코너 자리에 묶여 끌어 옮길 수 없어서(사용자 2026-11-11 「코너장은 이동이안되면 좌코너 우코너 변경 가능하게해」) */
  cornerFlip?: Record<string, boolean>;
}

/** 벽 마감 하나 — kind 타일 · 벽판넬(카탈로그 「세라믹 벽판넬 6T」, 재질 = 상판 목록). t0 · len 은 그 벽 시작에서(상판 줄 안으로 자름),
 *  depth 두께 · h 높이 · y 배치 높이(바닥에서 아래 끝). 비운 값은 자동 */
export interface SplashCfg { kind: 'tile' | 'panel'; mat?: string; t0?: number; len?: number; depth?: number; h?: number; y?: number }
export const SPLASH_DEFAULT = { tileDepth: 8, panelDepth: 6, h: 620 } as const;
/** 창 · 문 안쪽 몰딩 폭 — 타일이 여기까지 붙는다(room3d 가 그리고 벽 마감 계산이 같이 쓴다) */
export const CASING = 50;
export type WallSpace = 'kitchen' | 'living' | 'room';
/** 이 벽의 벽지 — 벽마다 → 공간별 → 전체 */
export function wallpaperOf(d: Design, space: WallSpace, key: string): string {
  const by = d.wallpaperBy ?? {};
  return by[key] ?? by[space] ?? d.wallpaper;
}
export function wallLength(r: Room, w: WallId) { return w % 2 === 0 ? r.w : r.d; }
/** 벽 시작점 · 진행 방향 · 방 안쪽 법선 (평면 x,z) */
export function wallFrame(r: Room, w: WallId) {
  switch (w) {
    case 0: return { o: [0, 0], dir: [1, 0], n: [0, 1] };
    case 1: return { o: [r.w, 0], dir: [0, 1], n: [-1, 0] };
    case 2: return { o: [r.w, r.d], dir: [-1, 0], n: [0, -1] };
    default: return { o: [0, r.d], dir: [0, -1], n: [1, 0] };
  }
}
/** 벽 위 t 와 안쪽으로 들어간 거리 u → 평면 점 */
export function wallPoint(r: Room, w: WallId, t: number, u = 0): [number, number] {
  const f = wallFrame(r, w);
  return [f.o[0] + f.dir[0] * t + f.n[0] * u, f.o[1] + f.dir[1] * t + f.n[1] * u];
}
/** 평면 점 → 가장 가까운 벽과 그 위치 */
export function nearestWall(r: Room, x: number, z: number, skip: WallId | null = null): { wall: WallId; t: number; dist: number } {
  const c: { wall: WallId; t: number; dist: number }[] = (<{ wall: WallId; t: number; dist: number }[]>[
    { wall: 0, t: x, dist: Math.abs(z) },
    { wall: 1, t: z, dist: Math.abs(r.w - x) },
    { wall: 2, t: r.w - x, dist: Math.abs(r.d - z) },
    { wall: 3, t: r.d - z, dist: Math.abs(x) },
  ]).filter((x) => x.wall !== skip);
  return c.sort((a, b) => a.dist - b.dist)[0];
}
export const nextWall = (w: WallId): WallId => ((w + 1) % 4) as WallId;
export const prevWall = (w: WallId): WallId => ((w + 3) % 4) as WallId;

/** 벽 두께(mm) — room3d WALL_T 와 같다. 트인 쪽(부엌 ↔ 거실) 문턱도 이 두께 */
export const WALL_THICK = 150;
export interface WallLine { o: [number, number]; dir: [number, number]; n: [number, number]; L: number }
/** 공간 요소가 붙는 벽의 안쪽 면 — 시작점 · 진행 방향 · 그 공간 쪽 법선 · 길이. 진행 방향 왼쪽이 안쪽(부엌 벽과 같은 규칙 — 마주 보면 t 0 이 왼쪽).
 *  거실 벽은 트인 벽 프레임 기준으로 room3d slab 과 같은 자리. 없는 벽(트인 벽 · 거실 없음)은 null */
export function wallLine(d: Design, w: AnyWall): WallLine | null {
  const r = d.room;
  if (isKitchenWall(w)) {
    if (w === d.openWall) return null;
    const f = wallFrame(r, w);
    return { o: f.o as [number, number], dir: f.dir as [number, number], n: f.n as [number, number], L: wallLength(r, w) };
  }
  if (d.openWall == null) return null;
  const f = wallFrame(r, d.openWall), L = wallLength(r, d.openWall), lv = livingOf(d), T = WALL_THICK;
  const P = (t: number, u: number): [number, number] => [f.o[0] + f.dir[0] * t + f.n[0] * u, f.o[1] + f.dir[1] * t + f.n[1] * u];
  const fd: [number, number] = [f.dir[0], f.dir[1]], fn: [number, number] = [f.n[0], f.n[1]];
  const left = (v: [number, number]): [number, number] => [-v[1], v[0]];
  if (w === 10) return { o: P(-lv.a, -T - lv.depth), dir: fd, n: left(fd), L: L + lv.a + lv.b };
  if (w === 11) { const dir: [number, number] = [-fn[0], -fn[1]]; return { o: P(-lv.a, -T), dir, n: left(dir), L: lv.depth }; }
  return { o: P(L + lv.b, -T - lv.depth), dir: fn, n: left(fn), L: lv.depth };
}
/** 한 줄로 이어진 벽 — 거실 어깨 폭이 0 이면 부엌 옆 벽과 거실 옆 벽이 한 면으로 이어진다(사이 = 트인 쪽 문턱 두께 150).
 *  그 벽의 길이 · 치수는 이어진 벽 전체로 잰다(사용자 2026-11-10 「부엌 벽과 거실벽이 하나로 합쳐졌기에 두께까지 합쳐서 벽 길이를 측정해야해」).
 *  어깨가 있으면(거실이 더 넓음) 부엌 옆 벽은 트인 쪽 끝에서 거실 어깨 벽 두께(150)만큼 더 가서 거실 안쪽 면에서 끝난다 — 그만큼 더해 잰다
 *  (사용자 2026-11-10 「부엌 벽 길이를 거실 왼쪽, 오른쪽 벽 두께도 포함해줘」). 그 끝에 날개벽이 있으면 부엌 벽 안쪽 면이 날개벽에서 끝나 더하지 않는다.
 *  off = 이 벽 t 0 이 이어진 벽 시작에서 떨어진 거리, L = 전체 길이, parts = 이어진 벽(진행 방향 순서), band = 더한 어깨 벽 두께(0 · 150) */
export function wallRun(d: Design, w: AnyWall): { off: number; L: number; parts: AnyWall[]; band: number } {
  const own = wallLine(d, w)?.L ?? 0, ow = d.openWall;
  // 집 모드 — 도면 벽이 실제로 있는 구간 끝에서 끝까지(트임 · 돌출 자리 빼고). 거실 어깨 · 문턱 두께는 없다
  if (d.house && w < 4) { const sp = houseWallSpans(d, w as WallId); if (!sp.length) return { off: 0, L: own, parts: [w], band: 0 }; return { off: -sp[0][0], L: sp[sp.length - 1][1] - sp[0][0], parts: [w], band: 0 }; }
  if (ow == null) return { off: 0, L: own, parts: [w], band: 0 };
  const lv = livingOf(d), T = WALL_THICK, ka = prevWall(ow), kb = nextWall(ow);
  // a 쪽 — 부엌 벽(트인 쪽으로 진행) → 문턱 → 거실 11(거실 안쪽으로 진행)
  if (lv.a < 1 && (w === ka || w === 11)) { const La = wallLength(d.room, ka); return { off: w === ka ? 0 : La + T, L: La + T + lv.depth, parts: [ka, 11], band: 0 }; }
  // b 쪽 — 거실 12(부엌 쪽으로 진행) → 문턱 → 부엌 벽(트인 쪽에서 멀어짐)
  if (lv.b < 1 && (w === kb || w === 12)) { const Lb = wallLength(d.room, kb); return { off: w === 12 ? 0 : lv.depth + T, L: lv.depth + T + Lb, parts: [12, kb], band: 0 }; }
  // 어깨 쪽 부엌 옆 벽 — a 쪽은 진행 끝, b 쪽은 진행 시작에 어깨 벽 두께
  if (w === ka && !(d.wing.a > 0)) return { off: 0, L: own + T, parts: [w], band: T };
  if (w === kb && !(d.wing.b > 0)) return { off: T, L: T + own, parts: [w], band: T };
  return { off: 0, L: own, parts: [w], band: 0 };
}
/** 장을 놓을 수 있는 벽 구간 [시작, 끝] — 부엌 옆 벽은 트인 쪽 끝에서 거실과 이어지는 곳 두께(150)까지 더. 그 쪽에 날개벽(돌출 벽)이 있으면 그대로.
 *  거실 어깨 벽이 있든 거실 벽이 그대로 이어지든 같다 — 이 전체 길이를 한 공간으로 보고 자동 배치한다. 트인 쪽이 벽 진행 시작이면 시작이 -150
 *  (사용자 2026-11-11 「거실과 부엌 연결되는 곳의 두께많금 장도 추가로 배치」 · 「벽이 돌출된 상태가 아니면 이 전체 공간 길이로 보고 자동배치」) */
/** 집 모드 — 엔진 벽(사각형 변) 위에서 도면 벽이 실제로 있는 구간들. 천장까지 트인 곳(벽 없음)과 돌출(다른 방) 자리를 뺀다.
 *  집 모드가 아니면 벽 전체 한 구간. 사용자 2026-11-18 「평면도에는 아직 옛날 공간과 벽 정보가 남아있어」 */
export function houseWallSpans(d: Design, w: WallId): [number, number][] {
  const L = wallLength(d.room, w);
  let out: [number, number][] = [[0, L]];
  if (!d.house) return out;
  for (const o of d.openings) {
    if (o.wall !== w) continue;
    const gone = o.kind === 'bump' ? (o.into ?? 0) > 0 : o.kind === 'open' && o.sill <= 0 && o.h >= d.room.h - 1;
    if (!gone) continue;
    out = out.flatMap(([a, b]) => (o.t + o.w <= a || o.t >= b ? [[a, b]] : [[a, Math.min(b, o.t)], [Math.max(a, o.t + o.w), b]]) as [number, number][]).filter(([a, b]) => b - a > 1);
  }
  return out;
}
export function cabSpan(d: Design, w: WallId): [number, number] {
  const L = wallLength(d.room, w), ow = d.openWall;
  // 집 모드 — 거실 어깨 벽이 없다. 도면 벽이 실제로 있는 구간 끝에서 끝까지(트임 · 돌출 자리 빼고, 교차 벽 두께 포함)
  if (d.house) { const sp = houseWallSpans(d, w); return sp.length ? [sp[0][0], sp[sp.length - 1][1]] : [0, L]; }
  if (ow == null) return [0, L];
  if (w === prevWall(ow) && !(d.wing.a > 0)) return [0, L + WALL_THICK];
  if (w === nextWall(ow) && !(d.wing.b > 0)) return [-WALL_THICK, L];
  return [0, L];
}
/* ───────── 천장 조명 자리 — 사용자 2026-11-12 「조명 추가하면 위치가 보이도록해서 어느 위치에 배치되는지 확인하고 이동 회전 되도록해」 ───────── */
/** 천장 조명 개수 — 메인 조명 1 + 다운라이트 9(3×3). 개수는 늘 같다(조명 개수가 바뀌면 3D 가 모든 재질 셰이더를 다시 짓는다) */
export const LAMP_COUNT = 10;
/** 조명 자리(방 안 mm) · 회전(도, 위에서 봐 three 회전 방향) · 기울기(도 — 다운라이트가 회전 방향으로 기울어 비춘다) */
export interface LampPos { x: number; z: number; rot?: number; tilt?: number }
/* ───────── 천장 장애물 — 사용자 2026-12-04 「라이트나 에어컨 등의 위치가 장들과 겹치치 않게해」 · 「공간안에 키큰 장과 같은 커다란 물건들이 추가되면
 *  일정 거리 떨어져서 배치되어야하고 조명 배치 구조를 다시해」 ───────── */
/** 천장 가까이까지 닿는 큰 물건(윗면 1.8m 이상 — 키큰장 · 상부장 · 냉장고 · 후드 · 붙박이장)의 바닥 자리(엔진 좌표 mm).
 *  아래장 · 아일랜드 · 식탁은 넣지 않는다 — 그 위는 작업등 자리다. main 이 부엌(3D 상자) · 붙박이장(자리 계산)으로 채운다(setCeilObs) */
export const ceilObs: { kit: MmRect[]; ward: MmRect[]; rects: MmRect[]; key: string } = { kit: [], ward: [], rects: [], key: '' };
/** 천장 설비(조명 · 에어컨 · 환기구)를 큰 물건에서 띄우는 거리(mm) */
export const CEIL_GAP = 300;
/** 장애물 한 갈래를 바꾼다 — 50mm 로 맞춰 같은 것은 하나로. 목록이 바뀌었으면 true(조명 · 설비를 다시 놓을 때) */
export function setCeilObs(part: 'kit' | 'ward', rects: MmRect[]): boolean {
  const q = (v: number) => Math.round(v / 50) * 50;
  const seen = new Set<string>(), out: MmRect[] = [];
  for (const r of rects) {
    const x: MmRect = { x0: q(Math.min(r.x0, r.x1)), z0: q(Math.min(r.z0, r.z1)), x1: q(Math.max(r.x0, r.x1)), z1: q(Math.max(r.z0, r.z1)) };
    if (x.x1 - x.x0 < 1 || x.z1 - x.z0 < 1) continue;
    const k = `${x.x0},${x.z0},${x.x1},${x.z1}`;
    if (!seen.has(k)) { seen.add(k); out.push(x); }
  }
  // 다른 것 안에 든 상자(장 안 선반 · 손잡이)는 뺀다
  const keep = out.filter((a, i) => !out.some((b, j) => j !== i && b.x0 <= a.x0 && b.z0 <= a.z0 && b.x1 >= a.x1 && b.z1 >= a.z1 && (b.x1 - b.x0) * (b.z1 - b.z0) > (a.x1 - a.x0) * (a.z1 - a.z0)));
  ceilObs[part] = keep;
  ceilObs.rects = [...ceilObs.kit, ...ceilObs.ward];
  const key = ceilObs.rects.map((r) => `${r.x0},${r.z0},${r.x1},${r.z1}`).sort().join(';');
  if (key === ceilObs.key) return false;
  ceilObs.key = key;
  return true;
}
/** 점(엔진 mm)에서 가장 가까운 천장 장애물까지 거리 — 안이면 0, 없으면 Infinity */
export function ceilObsDist(x: number, z: number, rects: MmRect[] = ceilObs.rects): number {
  let m = Infinity;
  for (const r of rects) m = Math.min(m, Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1)));
  return m;
}
/** 부엌 천장 조명 기본 배치 — 방 사각형에서 큰 물건(키큰장 · 상부장 · 냉장고 · 후드)을 뺀 가장 큰 빈 영역 가운데에 메인, 그 영역 격자에 다운라이트(lampLayout).
 *  다운라이트는 큰 물건에서 반지름 60 + CEIL_GAP 띄우고 메인 둘레는 비운다. 칸(9개)보다 적으면 남는 칸은 꺼 둔다(lampSpot off)
 *  (사용자 2026-12-04 「다운라이트들이 몰려있는데 적당히 거리둬야지 … 가운데 메인 라이트가 있으면 겹치치 않게 제외해」 · 「라이트는 공간의 가장 큰 영역 가운데를 기준으로 배치한다」) */
let kitLampMemo: { key: string; main: [number, number]; downs: [number, number][] } | null = null;
function kitLamps(w: number, dep: number, mainAt?: [number, number]) {
  const key = `${w},${dep}|${mainAt ?? ''}|${ceilObs.key}`;
  if (kitLampMemo?.key === key) return kitLampMemo;
  const poly: [number, number][] = [[0, 0], [w, 0], [w, dep], [0, dep]];
  const obs = ceilObs.rects.filter((r) => r.x1 > 0 && r.x0 < w && r.z1 > 0 && r.z0 < dep);
  const lay = layoutLamps(poly, obs, { main: true, tier: tierOf('kitchen', w * dep / 1e6), mainAt, clear: (p) => ceilObsDist(p[0], p[1], obs) >= 60 + CEIL_GAP && p[0] >= 100 && p[0] <= w - 100 && p[1] >= 100 && p[1] <= dep - 100 });
  // 많으면(9 넘게) 메인에서 먼 순으로 9개
  const c = lay.mains[0] ?? [w / 2, dep / 2];
  const downs = lay.downs.length > LAMP_COUNT - 1 ? [...lay.downs].sort((p, q) => Math.hypot(q[0] - c[0], q[1] - c[1]) - Math.hypot(p[0] - c[0], p[1] - c[1])).slice(0, LAMP_COUNT - 1) : lay.downs;
  return (kitLampMemo = { key, main: c, downs });
}
/** i 번 조명 자리 — 옮긴 자리가 있으면 그 자리(방 안 · 벽에서 100 으로 당긴다), 없으면 기본(kitLamps): 0 = 가장 큰 빈 영역 가운데, 1~ = 그 영역 다운라이트 격자.
 *  기본 배치에 자리가 없는 다운라이트 칸(사용자가 옮기지 않은 것)은 off — 빛 · 등기구를 끈다(조명 개수는 그대로 — 셰이더를 다시 짓지 않게).
 *  회전은 0~359, 기울기는 0~45(메인 조명은 기울지 않는다) */
export function lampSpot(d: Design, i: number): Required<LampPos> & { off: boolean } {
  const { w, d: dep } = d.room, c = d.lamps?.[i];
  const m0 = d.lamps?.[0], K = kitLamps(w, dep, m0 ? [m0.x, m0.z] : undefined), q = i === 0 ? K.main : K.downs[i - 1];
  const def = q ? { x: q[0], z: q[1] } : { x: w / 2, z: dep / 2 }, off = !c && !q;
  const cl = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(Math.max(lo, hi), v));
  return {
    x: c ? cl(c.x, 100, w - 100) : def.x, z: c ? cl(c.z, 100, dep - 100) : def.z,
    rot: (((Math.round(c?.rot ?? 0) % 360) + 360) % 360), tilt: i === 0 ? 0 : cl(c?.tilt ?? 0, 0, 45), off,
  };
}
/** 거실 맞은편 벽의 기본 창(발코니형, 맞은편 벽(10) 기준 t) — 그 자리에 사용자가 공간 요소를 놓으면 뺀다(구멍이 겹치지 않게) */
export function livingWindow(d: Design): { t: number; w: number; h: number; sill: number } | null {
  const ln = d.openWall != null ? wallLine(d, 10) : null;
  if (!ln) return null;
  const w = Math.min(ln.L - 1200, 4200), t = (ln.L - w) / 2;
  if (w < 600 || d.openings.some((o) => o.wall === 10 && o.t < t + w + 100 && o.t + o.w > t - 100)) return null;
  return { t, w, h: Math.min(2100, d.room.h - 150), sill: 100 };
}
/** 평면 점 → 가장 가까운 공간 요소 벽(부엌 · 거실)과 그 위 t — 공간 요소 끌기(평면도 · 3D) */
export function nearestAnyWall(d: Design, x: number, z: number): { wall: AnyWall; t: number; dist: number } {
  let best: { wall: AnyWall; t: number; dist: number } = { wall: 0, t: 0, dist: Infinity };
  for (const w of [0, 1, 2, 3, 10, 11, 12] as AnyWall[]) {
    const ln = wallLine(d, w);
    if (!ln) continue;
    const t = Math.max(0, Math.min(ln.L, (x - ln.o[0]) * ln.dir[0] + (z - ln.o[1]) * ln.dir[1]));
    const dist = Math.hypot(x - (ln.o[0] + ln.dir[0] * t), z - (ln.o[1] + ln.dir[1] * t));
    if (dist < best.dist) best = { wall: w, t, dist };
  }
  return best;
}
/** 거실 벽 이름 — 맞은편 · 옆(보는 쪽 기준 이름) */
export function livingWallName(d: Pick<Design, 'openWall'>, w: LivingWallId): string {
  if (w === 10) return '거실 맞은편 벽';
  const v = viewWalls(d.openWall);
  // 11 = 트인 벽 시작 쪽(a) = 보는 사람 기준 오른쪽 벽 쪽, 12 = 끝 쪽(b) = 왼쪽 벽 쪽
  return `거실 ${wallName(d.openWall, w === 11 ? v.right : v.left, true)} 벽`;
}
/** 공간 요소 벽 이름 — 부엌 · 거실 */
export const anyWallName = (d: Pick<Design, 'openWall'>, w: AnyWall) => (isKitchenWall(w) ? wallName(d.openWall, w) : livingWallName(d, w));

let seq = 0;
export const newId = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

export function newOpening(kind: OpeningKind, r: Room, wall: WallId, t?: number): Opening {
  const i = OPENING_INFO[kind];
  const L = wallLength(r, wall);
  const w = Math.min(i.w, L - 200);
  return { id: newId('o'), kind, wall, t: t ?? Math.max(100, (L - w) / 2), w, h: kind === 'bump' ? r.h : i.h, sill: i.sill, depth: i.depth, ...(i.into ? { into: i.into } : {}) };
}

/** 집 모드의 트인 쪽 돌출인가 — 설계 정리가 옮기면 안 되는 것 */
const isHouseBump = (o: Opening, d: Design) => !!d.house && o.kind === 'bump' && o.wall === d.openWall;
/** 개구부를 벽 안으로 (끝에서 50 띄움). 붙은 벽이 없어졌으면(거실을 없앰 · 그 벽을 트인 쪽으로) 부엌 벽으로 */
export function clampOpening(o: Opening, d: Design) {
  const r = d.room;
  // 집 모드(도면을 불러온 집)에서 트인 쪽의 돌출은 그대로 둔다 — 주방 네모 안으로 들어온 이웃 방 칸(발코니 등)이라 그 벽에 있어야 옆 벽 끝을 막는다.
  //   예전엔 「붙은 벽이 없어졌다」고 보고 옆 벽으로 옮겨, 장이 발코니 벽을 뚫고 놓였다(사용자 2026-11-19)
  const houseBump = isHouseBump(o, d);
  if (!houseBump && !wallLine(d, o.wall)) o.wall = d.openWall != null ? nextWall(d.openWall) : 0;
  const L = houseBump ? wallLength(r, o.wall as WallId) : wallLine(d, o.wall)!.L;
  const i = OPENING_INFO[o.kind];
  // 돌출은 벽 끝(구석)까지 붙을 수 있다 — 이웃 방 모서리는 대개 구석에 있다
  const gap = o.kind === 'bump' ? 0 : 50;
  o.w = Math.max(i.minW, Math.min(i.maxW, o.w, L - 2 * gap));
  o.t = Math.max(gap, Math.min(L - gap - o.w, o.t));
  if (o.kind === 'bump') { o.h = r.h; o.into = Math.max(100, Math.min(2000, Math.round(o.into ?? i.into ?? 400))); }
  o.h = Math.max(300, Math.min(r.h - (o.kind === 'window' ? 50 : 0), o.h));
  if (o.kind === 'window') o.sill = Math.max(0, Math.min(r.h - o.h - 50, o.sill));
  // 추가 영역 — 0 ~ 벽 끝까지
  for (const k of ['padL', 'padR'] as const) { const v = Math.round(Number(o[k]) || 0); if (v > 0) o[k] = Math.min(v, k === 'padL' ? o.t : L - o.t - o.w); else delete o[k]; }
}

export const LIVING_DEFAULT = { depth: 4000, a: 1500, b: 1500 };
export const livingOf = (d: Design) => ({ ...LIVING_DEFAULT, ...(d.living ?? {}) });
export const LIVING_LIMITS = { depth: [1800, 8000], side: [0, 4000] } as const;
export function defaultDesign(): Design {
  const room = { w: 4200, d: 3600, h: 2400 };
  return {
    room, layout: 'L', walls: [0, 3], island: false, islandCfg: { len: 2400, over: 300 }, openWall: 3, wing: { a: 0, b: 0 }, style: 'basic', grade: 'e500', door: '', counter: '3FO4670BDNWY', tile: '3FO406QMAXD4', floor: '', wallpaper: '',
    openings: [
      { id: 'o-win', kind: 'window', wall: 0, t: 1300, w: 1500, h: 1100, sill: 1050 },
    ],
    // 기본 냉장고 — 4도어(사용자 2026-11-11 「냉장고 4도어로 교체」). 종류를 고른 적 없는 저장 설계도 열 때 4도어(normalizeDesign 이 기본값을 깔고 덮는다)
    fridgeKind: 'quad',
  };
}

/** 설계 값은 mm 정수로 — 장 자리 · 폭이 소수점으로 나오지 않게. 끌어 옮긴 자리(4909.9995) · 도면에서 잰 길이 · 벽 두께 절반(57.5) 같은 값이 설계에 남으면
 *  장이 그 값을 그대로 물려받는다. 사용자 2026-11-19 「장은 소수점으로 설계되면 안돼」 */
export function roundDesign(d: Design): Design {
  const R = Math.round;
  d.room = { ...d.room, w: R(d.room.w), d: R(d.room.d), h: R(d.room.h) };
  if (d.wing) d.wing = { a: R(d.wing.a), b: R(d.wing.b) };
  for (const o of d.openings ?? []) { o.t = R(o.t); o.w = R(o.w); o.h = R(o.h); o.sill = R(o.sill); if (o.into != null) o.into = R(o.into); if (o.depth != null) o.depth = R(o.depth); }
  if (d.fix) for (const k of Object.keys(d.fix) as FixKey[]) { const f = d.fix[k]; if (f) d.fix[k] = { ...f, c: R(f.c) }; }
  if (d.islandCfg) { d.islandCfg = { ...d.islandCfg, len: R(d.islandCfg.len), over: R(d.islandCfg.over), ...(d.islandCfg.pos ? { pos: { ...d.islandCfg.pos, x: R(d.islandCfg.pos.x), z: R(d.islandCfg.pos.z) } } : {}) }; }
  if (d.runLen) for (const k of Object.keys(d.runLen)) { const r = (d.runLen as Record<string, { len: number } | undefined>)[k]; if (r) r.len = R(r.len); }
  if (d.tallLen != null) d.tallLen = R(d.tallLen);
  if (d.houseAt) d.houseAt = { x: R(d.houseAt.x), z: R(d.houseAt.z) };
  return d;
}

const KEY = 'kitchen-planner.design.v1';
/** 저장해 둔 설계(브라우저 · 설계 파일)를 지금 형식으로 — 없는 항목은 기본값, 예전 형식(출입문 · 트인 벽 위 개구부)은 고친다 */
/** 집 모드 기본 마감 — 바닥 마루(HD강-워시오크) · 벽 흰 페인트(벽지 없음) · 욕실 바닥 · 벽과 현관 바닥은 타일(houseScene).
 *  사용자 2026-11-20 「바닥엔 마루」 → 「나머지 일반 공간의 벽은 하얀색 페인트」. 집을 처음 가져올 때 한 번만(비어 있을 때) 채운다(houseSurf 판).
 *  판 1 은 벽지(37027-1)를 자동으로 채웠다 — 사용자가 고른 게 아니면(그 벽지 그대로면) 페인트로 되돌린다 */
export const HOUSE_FLOOR_ID = '91610600', HOUSE_TILE_FLOOR_ID = '434790228', HOUSE_TILE_WALL_ID = '434790225';
/** 테라스 바닥 — 회색 타일(구정 마뷸러스 젠 - 뉴트럴그레이). 사용자 2026-12-01 「바닥 타일 재질도 회색 타일로 바꾸고」.
 *  바닥 타일(욕실 · 현관 · 발코니 · 다용도실)도 같은 회색 — 예전 리저브스톤(434785717)이 노랗게 보였다(「기본 바닥 타일이 노랑색이라 이상해 회색 타일로 바꿔」) */
export const HOUSE_TERRACE_FLOOR_ID = '434790228';
/** 회색 타일 — 카탈로그 타일 그림이 이름(뉴트럴그레이)과 달리 모두 누렇다(평균 217,201,164). 뉴트럴그레이 무늬에서 색만 뺀 그림(public/kjl/surf/house_tile_gray.jpg)을
 *  마루 외 바닥 · 테라스에 쓴다(사용자 2026-12-01 「기본 바닥 타일이 노랑색이라 이상해 회색 타일로 바꿔」 · 「마루바닥 외의 바닥은 회색 타일」) */
export const HOUSE_GRAY_TILE = { id: 'house-tile-gray', name: '회색 타일', size: [1.791, 1.791], map: 'surf/house_tile_gray.jpg', thumb: 'surf/house_tile_gray_t.jpg' };
/** 흰 벽 타일 — 욕실 벽 타일(새틴화이트) 그림도 누렇다(평균 213,202,160). 무늬에서 색만 빼 흰색(236,236,234)으로 맞춘 그림(사용자 2026-12-01 「남은것 다 고쳐」) */
export const HOUSE_WHITE_TILE = { id: 'house-tile-white', name: '흰 타일', size: [1.791, 1.791], map: 'surf/house_tile_white.jpg', thumb: 'surf/house_tile_white_t.jpg' };
const OLD_AUTO_WALLPAPER = '118138389';
export function houseSurfDefaults(d: Design) {
  if (!d.house || d.houseSurf === 2) return;
  if (d.houseSurf === true && d.wallpaper === OLD_AUTO_WALLPAPER) d.wallpaper = '';
  if (!d.floor) d.floor = HOUSE_FLOOR_ID;
  d.houseSurf = 2;
}
export function normalizeDesign(raw: object): Design {
  const d = { ...defaultDesign(), ...raw } as Design;
  d.islandCfg ??= { len: 2400, over: 300 };
  if (d.openWall === undefined) d.openWall = 3;
  d.wing ??= { a: 0, b: 0 };
  houseSurfDefaults(d);
  // 문 없는 「현관」(거실 옆 띠 등)은 현관이 아니다 — 저장된 집에도(houseEntry, 사용자 2026-12-09)
  if (d.house) d.house = doorlessEntries(d.house).house;
  d.openings = (d.openings ?? []).filter((o) => o.kind !== 'door');
  for (const o of d.openings) if (o.wall === d.openWall && !isHouseBump(o, d)) { o.wall = ((o.wall + 1) % 4) as WallId; clampOpening(o, d); }
  for (const o of d.openings) if (!wallLine(d, o.wall) && !isHouseBump(o, d)) clampOpening(o, d);
  return roundDesign(d);
}
export function loadDesign(): Design {
  try {
    const s = localStorage.getItem(KEY);
    if (s) return normalizeDesign(JSON.parse(s));
  } catch { /* 저장 못 읽으면 기본 */ }
  return defaultDesign();
}
export function saveDesign(d: Design) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* 저장 못 해도 화면은 그대로 */ }
}
