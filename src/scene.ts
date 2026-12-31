// 3D 화면 — 렌더러 · 카메라 · 조명 · 카메라 쪽 벽 숨기기 · 개구부 끌기(벽을 따라)
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';

/** 창밖 풍경 — Poly Haven CC0 HDRI 1K(1024×512). 2K 와 같은 시점 비교에서 정면 · 3D 보기는 차이가 잡음 수준이라 1K(6.5MB → 1.7MB),
 *  창에 바짝 붙어 볼 때만 조금 흐리다. 실내 조명은 RoomEnvironment 그대로 — 풍경의 해가 「두 번째 해」가 되지 않게 배경으로만 */
export const OUTDOOR: Record<string, { label: string; file: string; gain: number; rot: number }> = {
  city: { label: '도시', file: 'modern_buildings_2_1k.hdr', gain: 1.6, rot: 0 },
  park: { label: '공원', file: 'park_parking_1k.hdr', gain: 4, rot: 0 },
};
import { LAMP_COUNT, lampSpot, nearestAnyWall, nearestWall, wallFrame, wallLine, type AnyWall, type Design, type LampPos, type WallId } from './plan';
const wallFrameOf = (d: Design, w: WallId) => wallFrame(d.room, w) as { o: number[]; dir: number[]; n: number[] };
import type { Item } from './autoplan';
import { slotMovable } from './reorder';
import type { RoomObj } from './room3d';
import { startEmbed, type EmbedKind, type EmbedHandle, type LightPayload } from './render/embed';
import { createRaster, POST_DEFAULTS, type PostSettings, type Raster, type RasterRenderer } from './render/raster';
import { warmParallel, atDepth, passDepth } from './render/warm';
import { prepSwap, nextFrame, drawnAt, type PrepItem } from './render/prep';
import { guarded } from './render/guard';
import { IrradianceNode, MeshBasicNodeMaterial, MeshPhysicalNodeMaterial, MeshStandardNodeMaterial, type WebGPURenderer } from 'three/webgpu';
import { abs, add, float, Fn, frameId, interleavedGradientNoise, ivec2, lights, materialLightMap, min, mix, normalize, normalView, normalWorld, pmremTexture, positionViewDirection, positionWorld, reference, reflector, reflectVector, renderGroup, screenCoordinate, smoothstep, step, texture, uniform, vec2, vec3, vogelDiskSample } from 'three/tsl';

/** 부드러운 그림자 거르기 — three 기본 PCF 는 그림자 맵 표본 5개를 화면 점마다 돌려 흩뿌린다(IGN). 경계 폭(radius 10 텍셀 ≈ 집 모드 115mm)에 비해
 *  표본이 적어 경계 띠 전체가 0 · 20 · 40 …% 점으로 찍혔고, 흩뿌린 무늬가 화면에 고정이라 시간 누적(TRAA)으로도 섞이지 않았다
 *  (사용자 2026-11-20 「이렇게 지저분하게 생기는 원인」 — 창 틈 햇빛 줄의 점박이). 표본을 16개로 — 17단계라 점이 눈에 띄지 않는다 */
// 16 으로도 창 가장자리로 드는 폭 3cm 햇빛 줄(띠 전체가 경계 · 11cm 번짐)은 결이 보였다 — 32
const SOFT_TAPS = 32;
/* eslint-disable @typescript-eslint/no-explicit-any -- TSL 노드 타입이 이 조합(깊이 비교 · 참조 묶음)을 표현하지 못한다 */
const softPCF = Fn(({ depthTexture, shadowCoord, shadow, depthLayer }: any) => {
  const ref = reference as any, tex = texture as any, vogel = vogelDiskSample as any, plus = add as any;
  const mapSize = ref('mapSize', 'vec2', shadow).setGroup(renderGroup);
  const radius = ref('radius', 'float', shadow).setGroup(renderGroup);
  const r = radius.mul(vec2(1).div(mapSize).x);
  const phi = interleavedGradientNoise(screenCoordinate.xy).mul(6.28318530718);
  const tap = (i: number) => {
    let t = tex(depthTexture, shadowCoord.xy.add(vogel(i, SOFT_TAPS, phi).mul(r)));
    if (depthTexture.isArrayTexture) t = t.depth(depthLayer);
    return t.compare(shadowCoord.z);
  };
  let sum = tap(0);
  for (let i = 1; i < SOFT_TAPS; i++) sum = plus(sum, tap(i));
  return sum.mul(1 / SOFT_TAPS);
});
/* eslint-enable @typescript-eslint/no-explicit-any */
/** 그림자에 부드러운 거르기를 단다(한 번만 — 바꾸면 셰이더를 다시 만든다) */
function softShadow(s: THREE.LightShadow, f: unknown = softPCF) {
  const x = s as THREE.LightShadow & { filterNode?: unknown };
  if (x.filterNode !== f) x.filterNode = f;
}

/** 해 그림자 — 가리는 물체에서 멀수록 퍼지는 그림자(접촉 경화, PCSS). 실사 방 예시(2026-12-04 사용자 「이정도 퀄리티」)의 핵심 하나:
 *  창틀 · 가구 다리 바로 밑은 또렷하고, 창에서 바닥으로 멀리 떨어진 창살 그림자는 넓게 번진다. 고정 반경(softPCF)은 둘 다 같은 폭이라 평평해 보였다.
 *  ① 가림 찾기 — 그림자 맵 깊이를 직접 읽어(textureLoad, 비교 표집기 없이) 받는 점보다 앞에 있는 깊이의 평균
 *  ② 번짐 폭 = (받는 점 − 가림) 거리 × 해 크기(SUN_SPREAD — 하늘빛까지 친 겉보기 크기) → 텍셀
 *  ③ 그 폭으로 softPCF 와 같은 32 표본 비교. 가림이 없으면 최소 폭(사용자 「그림자 부드러움」)
 *  WebGPU 전용(WebGL 은 비교 텍스처를 texelFetch 할 수 없다) — 아니면 softPCF */
const SUN_SPREAD = uniform(0.02);    // 1m 떨어질 때 번짐 폭(m) — 실제 해는 0.009, 창 너머 밝은 하늘이 더 넓힌다. 0.035 는 4m 너머 벽의 창살 그림자까지 뭉개졌다(2026-12-04 비교)
const SUN_RANGE = uniform(20);       // 그림자 카메라 깊이 폭(far − near, m)
const SUN_FRUSTUM = uniform(10);     // 그림자 카메라 가로 폭(m)
const BLOCK_TAPS = 16;
/* eslint-disable @typescript-eslint/no-explicit-any */
const sunPCSS = Fn(({ depthTexture, shadowCoord, shadow }: any) => {
  const ref = reference as any, tex = texture as any, vogel = vogelDiskSample as any, plus = add as any;
  const mapSize = ref('mapSize', 'vec2', shadow).setGroup(renderGroup);
  const radius = ref('radius', 'float', shadow).setGroup(renderGroup);
  const texel = vec2(1).div(mapSize).x;
  // 표본 무늬를 장마다 돌린다(황금비) — 화면에 고정된 무늬는 시간 누적(TRAA)으로 안 섞여 넓게 번진 띠에 결이 남았다
  const phi = interleavedGradientNoise(screenCoordinate.xy).add((frameId as any).toFloat().mul(0.618034)).fract().mul(6.28318530718);
  // ① 가림 찾기 — 찾는 범위는 최대 번짐 폭(1.5m 떨어진 가림)
  const search = SUN_SPREAD.mul(1.5).div(SUN_FRUSTUM).max(texel.mul(radius));
  let bsum: any = float(0), bcnt: any = float(0);
  for (let i = 0; i < BLOCK_TAPS; i++) {
    const uv = shadowCoord.xy.add(vogel(i, BLOCK_TAPS, phi).mul(search)).clamp(0, 1);
    const d = tex(depthTexture, ivec2(uv.mul(mapSize).min(mapSize.sub(1)))).setSampler(false).x;
    const hit = step(d, shadowCoord.z.sub(0.0005));   // 받는 점보다 앞(가까움) = 가림
    bsum = plus(bsum, d.mul(hit)); bcnt = plus(bcnt, hit);
  }
  const block = bsum.div(bcnt.max(1));
  const dist = shadowCoord.z.sub(block).max(0).mul(SUN_RANGE).mul(step(0.5, bcnt));
  // ② 번짐 폭(uv) — 최소는 사용자 부드러움 반경의 절반, 최대는 찾는 범위
  const r = dist.mul(SUN_SPREAD).div(SUN_FRUSTUM).max(texel.mul(radius).mul(0.5)).min(search);
  // ③ 비교
  const tap = (i: number) => tex(depthTexture, shadowCoord.xy.add(vogel(i, SOFT_TAPS, phi).mul(r))).compare(shadowCoord.z);
  let sum = tap(0);
  for (let i = 1; i < SOFT_TAPS; i++) sum = plus(sum, tap(i));
  return sum.mul(1 / SOFT_TAPS);
});
/* eslint-enable @typescript-eslint/no-explicit-any */
import { COUNTER_TOP } from './kitchen3d';
import { bakeSpaceAO, cancelSpaceAO, clearSpaceAO, provisionalSpaceAO, setKitchenLM, setSpaceGain, spaceAOTexture, spaceLayers, spaceLum, spaceStagesLeft, SPACE_FLAG, type LightIn, type SpaceAvg } from './render/spaceao';
import { houseInsideBoxes, houseMerged, mergedViewOf, nearestSeg, roomsSeenFrom, syncMerged, type WallSeg } from './houseScene';
import { houseLamps } from './houseLights';
import { wardrobesPending } from './houseWardrobe';
import { livingWindow, sunAzimuthFrom } from './houseSun';
import { disposeTree, isShared, shared } from './dispose';
import { perfSec } from './perfLog';   // 성능 기록(개발 서버 전용) — 그리기 순환 구간 시간
type GPT = typeof import('./render/gpupt');
let gpt: GPT | null = null;
const loadGpt = () => import('./render/gpupt').then((m) => (gpt = m));

/* 실사 렌더 — 붙박이장 플래너와 같은 3방식. ① MuTracer = 같은 three 장면을 경로 추적(별도 캔버스, 바뀐 것 자동 반영)
 * ② 라이트맵 굽기 · ③ 서펠 GI = 시험 앱 임베드 빌드(public/engines)를 iframe 으로 띄우고 장면을 GLB 로 넘긴다 */
/** gpupt = ④ three-gpu-pathtracer(WebGPU, 같은 캔버스) */
export type RenderMode = 'raster' | 'mutracer' | 'gpupt' | 'bake' | 'surfel' | 'sdfgi';
type MtMod = typeof import('./render/mutracer');
let mt: MtMod | null = null, mtLoading: Promise<MtMod> | null = null;
const loadMt = () => mtLoading ??= import('./render/mutracer').then((m) => { mt = m; m.setMutracerExposure(1.15); return m; });

const S = 0.001;
export type ViewKind = 'persp' | 'top' | 'front';
/** 보기 — 재질 · 재질+라인 · 라인 · 라이트맵만 · AO만 · 라이트맵+AO · 라이트맵+AO+라인 */
export type ViewLook = 'mat' | 'line' | 'lineonly' | 'lm' | 'ao' | 'lmao' | 'lmaoline';

/** 화면에 보이는 것만 고른다 — 카메라 쪽 벽을 숨기면 그 벽의 장 · 상판도 숨기는데(visible=false) 광선은 숨김을 안 봐서 뒤에서 눌렸다 */
/** 천장 조명(다운라이트 · 벽 너머 공간 천장등) 켜기 */
export const CEILING_LAMPS = false;
/** 실시간 노출 기준 — 조명 패널 노출 × 후처리 노출 배율(기본 1.5)을 곱한다. 예전 WebGL AgX 1.15 화면 밝기에 맞춘 값 */
const KITCHEN_EXPOSURE = 1;   // 붙박이장 플래너와 같은 식 — 노출 × 후처리 노출 배율

/* ───────── 조명 — 붙박이장 플래너 조명 패널과 같은 항목(해 · 창 빛 · 그림자 · 실내 조명 · 환경광 · 노출) ───────── */
export type Sun = { azimuth: number; elevation: number; intensity: number; kelvin: number };
/** 천장 조명 구성 — none = 아직 설치 전(기본, 조명이 보이지 않는다) · main = 가운데 메인 조명 · down = 다운라이트 · both = 메인 + 다운라이트 */
export type CeilingLight = 'none' | 'main' | 'down' | 'both';
export const CEILING_LIGHTS: [CeilingLight, string][] = [['none', '없음 (설치 전)'], ['main', '메인 조명 (가운데 · 그림자)'], ['down', '다운라이트'], ['both', '메인 + 다운라이트']];
/** 창 빛 방식 — live: 창마다 실시간 사각 조명 · baked: 집 창 빛은 라이트맵에만(부엌 엔진 창만 실시간) · auto: 저사양이면 baked, 아니면 live */
export type WindowMode = 'auto' | 'live' | 'baked';
export const WINDOW_MODES: [WindowMode, string][] = [['auto', '자동 — 저사양이면 라이트맵만'], ['live', '창마다 조명'], ['baked', '라이트맵만']];
export type RoomLight = { sky: number; lamp: number; kelvin: number; env: number; exposure: number; ceiling: CeilingLight; lampColor: string; windowMode?: WindowMode;
  /** 메인 조명 세기 — 다운라이트(lamp)와 따로. 없으면 lamp 와 같다(사용자 2026-12-03 「메인조명과 다운라이트 조명 밝기가 달라야해 · 다르게 설정 하도록」) */
  lampMain?: number;
  /** 다운라이트 색온도 · 빛 색 — 메인 조명(kelvin · lampColor)과 따로. 없으면 메인과 같다(사용자 2026-12-03 「다운라이트 색도 다르게 조정되게해」) */
  kelvinDown?: number; lampColorDown?: string;
  /** 창 조명 세기 배율(「창 빛」에 곱한다) — 창 조명 하나의 세기로 실시간 조명(가구)과 라이트맵(벽 · 바닥 · 천장)이 같이 바뀐다.
   *  사용자 2026-12-03 「창에 빛 적용하는 밝기 값을 변경가능하게」 → 「빛을 받는게 먼저고 그 후 라이트맵 굽는게 되어야 하지 않아?」 — 예전엔 실시간(winLive) ·
   *  굽기(winBake) 세기가 따로라 창 조명을 올려도 빛줄기만 세지고 공간은 그대로였다 */
  win?: number;
  /** 메인 조명 · 창 빛의 번짐 거리(m — 그 거리에서 0 이 되게 줄어든다, 15 = 끝없이) · 퍼짐 각(정면에서 잰 반각 °, 90 = 반구 전체).
   *  사용자 2026-12-04 「메인조명의 조명 번지는 거리와 각도를 조정할 수 있게해」 · 「창문 빛도 수정되게해」. 빛의 모양이 바뀌므로 바꾸면 다시 굽는다(세기 · 색과 다르다) */
  mainRange?: number; mainAngle?: number; winRange?: number; winAngle?: number };
/** 번짐 거리 · 퍼짐 각의 끝 값 — 이 값이면 제한을 두지 않는다 */
export const LIGHT_RANGE_MAX = 15, LIGHT_ANGLE_MAX = 90;
export type ShadowCfg = { strength: number; soft: number };
/** 색온도 → 빛 색 (붙박이장 플래너와 같은 식 — 흰색 쪽으로 45%) */
export function kelvinColor(k: number): THREE.Color {
  const t = k / 100, c = (v: number) => THREE.MathUtils.clamp(v, 0, 255) / 255;
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  return new THREE.Color().setRGB(c(r), c(g), c(b), THREE.SRGBColorSpace).lerp(new THREE.Color(1, 1, 1), 0.45);
}
/** 창 하늘빛(사각 조명) 기준 밝기(니트) · 천장 다운라이트 한 개(칸델라) */
/** 붙박이장 플래너와 같은 값 — 다운라이트 한 개 6cd · 방 메인 조명 8cd(그림자) · 창 빛 1nit (조명 패널 「실내 조명」·「창 빛」 1.0 일 때) */
const WINDOW_NITS = 1, DOWNLIGHT_CD = 6, MAIN_CD = 8;
/** 조명 패널 환경광 × — 실내 환경맵은 가림 없이 고르게 비춰 공간감이 사라졌다(붙박이장 플래너와 같은 값) */
const RASTER_ENV = 0.85;
/** 시험용 — ?dprx=N 이면 그리는 해상도를 N 배(느린 그래픽 카드 흉내, 해상도 자동 조절 시험) */
const DPR_TEST = Math.max(1, Number(new URLSearchParams(location.search).get('dprx')) || 1);
/** 시험용 — ?nopvs 이면 방 안에서도 벽 너머 방을 다 그린다(가리기 전 모습 · 성능과 비교) */
const PVS_OFF = new URLSearchParams(location.search).has('nopvs');
/** 시험용 — ?nojoint 이면 겹친 칸(벽 모서리)도 예전처럼 마디 하나라도 숨으면 숨긴다 */
const NO_JOINT = new URLSearchParams(location.search).has('nojoint');
/** 시험용 — ?reflall 이면 반사에 장면 전체를 넣는다(반사 범위를 줄이기 전 모습 · 성능과 비교) */
const REFL_ALL = new URLSearchParams(location.search).has('reflall');
/** 해 기본 방위 — 창 바깥 쪽 자동 방위에서 돌린 각(도). 사용자 PC 설정(방위 175 · 그 방 자동 −17 → 192 = −168, 2026-11-11) */
// 부엌 창 자동 방위에서 돌리는 각 — 거실 창이 없는 집 · 부엌만일 때만 쓴다(집은 거실 창 바깥 쪽, houseSun). 2026-12-09 사용자 설정(자동 -108° 에서 180°) 기준 -72°
export const SUN_TURN = -72;
/** 끈 실사 엔진을 놓기까지(ms) — 그 안에 다시 켜면 셰이더 준비 없이 바로 이어진다 */
const RELEASE_MS = 60_000;

/* 성능 단계 — PC 에 맞춰 화질을 조절한다(사용자 2026-11-06 「저사양 노트북에서도 쾌적하게 · PC 성능에 따른 조절 버튼」).
 * 실측(RTX 4080 · 1370×1080): 기본 후처리 한 장 GPU 1.84ms, 간접광(SSGI) 끄면 1.31, 후처리 다 끄면 0.84 — 내장 그래픽은 대역폭이 10~25 배 낮아
 * 기본이면 돌릴 때 초당 15~35장(추정). CPU 4배 느리게 · 4코어 흉내에서 공간 라이트맵 굽기 3.2 → 11.8초.
 * 고품질 = 지금 기본 그대로 · 보통 = 화면 배율 1.25 · AO 샘플 적게 · 상판 반사 끔 · 저사양 = 배율 1 · 화면 AO 끔(구운 그늘만) · 라이트맵 성긴 판
 * (간접광 · 화면 반사 · 노이즈 제거 · 빛 번짐 · 바닥 반사는 2026-12-22 에 지웠다 — render/raster.ts 머리말) */
export type Quality = 'high' | 'mid' | 'low';
export const QUALITY_TIERS: Record<Quality, { label: string; dpr: number; shadow: number; lampShadow: number; lightmap: { cell: number; bounce: number }; post: Partial<PostSettings> }> = {
  // 고품질 = 기본값(사용자 PC 설정, 2026-11-11) 그대로
  high: { label: '고품질', dpr: 1.5, shadow: 4096, lampShadow: 2048, lightmap: { cell: 0.04, bounce: 24 }, post: { aoOn: true, aoSamples: 24, traa: true, counterRefl: 1 } },
  // 보통(노트북 외장 · AMD · 애플 · 인텔 최신 내장) — 상판 반사(방을 한 번 더 그린다) 끔
  mid: { label: '보통', dpr: 1.25, shadow: 2048, lampShadow: 2048, lightmap: { cell: 0.05, bounce: 16 }, post: { aoOn: true, aoSamples: 16, traa: true, counterRefl: 0 } },
  // 저사양(인텔 내장 노트북 등) — 화면 그늘을 끄고 구운 그늘(라이트맵 · 공간 AO)에 맡긴다
  low: { label: '저사양', dpr: 1, shadow: 2048, lampShadow: 1024, lightmap: { cell: 0.08, bounce: 16 }, post: { aoOn: false, aoSamples: 8, traa: true, counterRefl: 0 } },
};
/** 화면에서만 숨기는 층 — 카메라 쪽 벽 · 위에서 본 천장. 그림자 · 실내 환경맵 · 라이트맵에는 그대로 남아 빛이 벽 · 천장을 뚫지 않는다 */
const HIDE_LAYER = 1;
const setLayer = (o: THREE.Object3D, hide: boolean) => {
  if (!!o.userData.hid === hide) return;
  // 아래 물체의 표시(hid)도 같이 — 예전엔 묶음만 적어 두어, 벽 묶음이 숨었다 돌아온 뒤 그 안의 공간 천장이 「이미 숨김」으로 알고 위에서도 보였다(2026-11-11)
  o.traverse((c) => { c.userData.hid = hide; if (hide) c.layers.set(HIDE_LAYER); else c.layers.set(0); });
};
/** 조명 설정 저장 — 키를 고정한다. 판이 바뀌어도 키를 바꾸지 않고 새 항목만 기본값으로 채운다(예전엔 기본값을 바꿀 때마다 키를 올려
 *  저장해 둔 설정이 초기화됐다 — 사용자 지적 2026-11-05). 예전 키(v4 → v1)에 남은 값은 처음 한 번 가져온다 */
const LIGHT_KEY = 'kitchen-planner.light';
const LIGHT_OLD = ['kitchen-planner.light.v4', 'kitchen-planner.light.v3', 'kitchen-planner.light.v2', 'kitchen-planner.light.v1'];
/** 해 자동 방위 판 — 바뀌면 손으로 돌려 둔 해(sunUser)를 한 번 풀어 새 자동 방위를 쓴다. 2 = 거실 창 바깥 쪽(2026-12-09) */
const SUN_V = 2;
function loadLight(): { sun?: object; room?: object; shadow?: object; sunUser?: boolean; sunV?: number } | null {
  try {
    const cur = localStorage.getItem(LIGHT_KEY);
    if (cur) return JSON.parse(cur);
    for (const k of LIGHT_OLD) { const v = localStorage.getItem(k); if (v) { localStorage.setItem(LIGHT_KEY, v); return JSON.parse(v); } }
  } catch { /* 기본 */ }
  return null;
}
/* 실내 조명은 조명 패널 「천장 조명」으로 고른다 — 기본 「없음(설치 전)」(사용자 2026-11-05 「조명 설치를 안해서 조명이 표현되면 안돼」 · 「조명 컨트롤 메뉴도 빛에 추가해」) */
/** 다각형 안(엔진 m, x · z) */
const inPoly = (pl: [number, number][], x: number, z: number) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, zi] = pl[i], [xj, zj] = pl[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
/** 공간 환경맵을 찍을 자리 — 가장 큰 방의 둘레 상자 가운데(그 방 안이면), 아니면 그 상자를 7×7 로 훑어 안쪽 첫 점. 높이 1.3m */
function spacePoint(polys: [number, number][][]): THREE.Vector3 | null {
  const area = (pl: [number, number][]) => Math.abs(pl.reduce((s, p, i) => { const q = pl[(i + 1) % pl.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  for (const pl of polys.slice().sort((a, b) => area(b) - area(a))) {
    const xs = pl.map((p) => p[0]), zs = pl.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    if (inPoly(pl, (x0 + x1) / 2, (z0 + z1) / 2)) return new THREE.Vector3((x0 + x1) / 2, 1.3, (z0 + z1) / 2);
    for (let i = 1; i < 7; i++) for (let j = 1; j < 7; j++) { const x = x0 + ((x1 - x0) * i) / 7, z = z0 + ((z1 - z0) * j) / 7; if (inPoly(pl, x, z)) return new THREE.Vector3(x, 1.3, z); }
  }
  return null;
}
/** 상자 투영 반사(BPCEM) — 반사 방향으로 나간 광선이 방 상자(bmin ~ bmax)에 닿는 점을, 환경맵을 찍은 자리(cap)에서 본 방향.
 *  큐브맵을 무한히 먼 그림으로 읽으면 방 안 물체에 비친 방이 실제보다 크게 보인다(사용자 2026-11-24 「공간 환경맵이 실제 공간보다 크게 적용되는 거 같아」).
 *  three getParallaxCorrectNormal 은 상자 가운데에서 찍었다고 보므로, 찍은 자리를 따로 받는 판으로 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- TSL 노드 인자 타입이 맞물리지 않아 three 예제처럼 느슨하게
const boxProject = Fn(([dir, bmin, bmax, cap]: any[]) => {
  const n: any = normalize(dir).toVar();
  const rmax: any = bmax.sub(positionWorld).div(n).toVar(), rmin: any = bmin.sub(positionWorld).div(n).toVar();
  const r: any = vec3().toVar();
  r.x = n.x.greaterThan(float(0)).select(rmax.x, rmin.x);
  r.y = n.y.greaterThan(float(0)).select(rmax.y, rmin.y);
  r.z = n.z.greaterThan(float(0)).select(rmax.z, rmin.z);
  const t = min(r.x, r.y, r.z).max(float(0));
  return positionWorld.add(n.mul(t)).sub(cap);
});
/** 일반 재질 → 노드 재질 사본(envNode 를 달려고). 있는 값만 옮긴다 */
const NODE_KEYS = ['color', 'map', 'roughness', 'roughnessMap', 'metalness', 'metalnessMap', 'normalMap', 'normalMapType', 'normalScale', 'bumpMap', 'bumpScale', 'emissive', 'emissiveMap', 'emissiveIntensity',
  'aoMap', 'aoMapIntensity', 'alphaMap', 'transparent', 'opacity', 'alphaTest', 'side', 'shadowSide', 'depthWrite', 'depthTest', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'vertexColors', 'flatShading',
  'clearcoat', 'clearcoatRoughness', 'clearcoatMap', 'clearcoatRoughnessMap', 'clearcoatNormalMap', 'sheen', 'sheenColor', 'sheenRoughness', 'transmission', 'ior', 'thickness', 'specularIntensity', 'specularColor', 'name', 'envMapIntensity'] as const;
function toNodeMat(src: THREE.MeshStandardMaterial): MeshPhysicalNodeMaterial {
  const c = new MeshPhysicalNodeMaterial() as unknown as Record<string, unknown>, a = src as unknown as Record<string, unknown>;
  for (const k of NODE_KEYS) if (a[k] !== undefined && k in c) c[k] = a[k];
  return c as unknown as MeshPhysicalNodeMaterial;
}
/** 투과 재질이 있나 — 반사를 그릴 때마다 장면을 다 훑으므로 배열을 새로 만들지 않는다 */
const hasTransmission = (m: THREE.Mesh) => {
  const mt = m.material as THREE.MeshPhysicalMaterial | THREE.MeshPhysicalMaterial[];
  if (Array.isArray(mt)) { for (const x of mt) if ((x?.transmission ?? 0) > 0) return true; return false; }
  return (mt?.transmission ?? 0) > 0;
};
const isShown = (o: THREE.Object3D | null) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const shown = (hits: THREE.Intersection[]) => hits.find((h) => isShown(h.object));

/** 합친 벽(houseScene syncMerged)이 라이트맵을 입은 뒤 갖는 형상 속성과 같은 삼각형 하나 — 셰이더 열쇠는 속성 구성만 본다 */
function mergedStub(): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2], ['uv1', 2]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(3 * n), n));
  return g;
}

export class Stage {
  // 기본값 = 사용자 PC 에서 맞춘 값(사용자 2026-12-09 「지금 셋팅된 후처리, 조명 셋팅된 값을 기본값으로」 — 그 브라우저 설정 기록, 2026-11-11 값 대체):
  //   해 고도 13 · 세기 3 · 6500K, 방위는 거실 창 바깥 쪽 자동(집마다 창 방향이 달라 각도째 두지 않는다) ·
  //   창 빛 1.8 · 창 조명 배율 1.4 · 환경광 1 · 노출 2.5 · 그림자 세기 0.8 · 부드러움 10.
  //   천장 조명은 메인 켬 — 메인 0.45 · 다운라이트 0.3 · 둘 다 6000K · 흰빛
  sunCfg: Sun = { azimuth: 0, elevation: 13, intensity: 3, kelvin: 6500 };
  roomCfg: RoomLight = { sky: 1.8, lamp: 0.3, kelvin: 6000, env: 1, exposure: 2.5, ceiling: 'main', lampColor: '#ffffff', win: 1.4, lampMain: 0.45, kelvinDown: 6000 };
  shadowCfg: ShadowCfg = { strength: 0.8, soft: 10 };
  /** 사용자가 해를 직접 돌렸는지 — 아니면 방이 바뀔 때 창 바깥 쪽으로 자동 */
  private sunUser = false;
  private skyK = 0.9;
  private outsideGain = 1;
  private windowLights = new THREE.Group();
  private hemi = new THREE.HemisphereLight('#ffffff', '#b9a98f', 0.6);
  /** 실시간 화면 — 붙박이장 플래너와 같은 렌더러(기본 WebGPU: GTAO · TRAA, ?webgl 이면 WebGL GTAO) */
  raster: Raster;
  renderer: RasterRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, 1, 0.05, 100);
  controls: OrbitControls;
  sun = new THREE.DirectionalLight('#fff4e6', 2.2);
  room?: RoomObj;
  kitchen?: THREE.Object3D;
  private lamps = new THREE.Group();
  /** 천장 등기구(보이는 물체) — 빛(lamps 의 스폿)과 같은 순서: 0 = 메인 조명(긴 등), 1~9 = 다운라이트. 켠 것만 보인다(applyRoom).
   *  누르면 고르고, 끌면 천장을 따라 옮긴다(사용자 2026-11-12 「조명 추가하면 위치가 보이도록해서 … 이동 회전 되도록해」 · 「선택 이동 회전」).
   *  빛이 아니라 물체라 개수 · 보임이 바뀌어도 셰이더를 다시 짓지 않는다 */
  private lampFx = new THREE.Group();
  private lampDrag?: { i: number; dx: number; dz: number; moved: boolean; x0: number; z0: number };
  /** 등기구를 눌렀다 뗌 — 고르기(번호) · 끌기 — 천장을 따라 옮긴 자리(방 mm). done = 놓음(취소면 처음 자리) */
  onPickLamp?: (i: number) => void;
  onDragLamp?: (i: number, x: number, z: number, done: boolean) => void;
  private spots() { return this.lamps.children.filter((o): o is THREE.SpotLight => (o as THREE.SpotLight).isSpotLight); }
  private buildLampFx() {
    const body = new THREE.MeshStandardMaterial({ color: '#f4f4f2', roughness: 0.6 }), glow = new THREE.MeshBasicMaterial({ color: '#fff4de' }), hit = new THREE.MeshBasicMaterial({ visible: false });
    for (let i = 0; i < LAMP_COUNT; i++) {
      const g = new THREE.Group(); g.userData.lamp = i; g.visible = false;
      // 몸통은 빛(천장 아래 20) 위에 있게 얇게 — 빛을 가리지 않는다. 누르는 자리(hit)는 보이는 것보다 넉넉히
      const parts: [THREE.BufferGeometry, THREE.Material, number][] = i === 0
        ? [[new THREE.BoxGeometry(1.2, 0.018, 0.2), body, -0.009], [new THREE.PlaneGeometry(1.14, 0.15).rotateX(Math.PI / 2), glow, -0.0185], [new THREE.BoxGeometry(1.3, 0.06, 0.3), hit, -0.03]]
        : [[new THREE.CylinderGeometry(0.06, 0.06, 0.012, 40), body, -0.006], [new THREE.CircleGeometry(0.044, 40).rotateX(Math.PI / 2), glow, -0.0125], [new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), hit, -0.025]];
      for (const [geo, mat, y] of parts) { const m = new THREE.Mesh(geo, mat); m.position.y = y; g.add(m); }
      this.lampFx.add(g);
    }
  }
  /** i 번 조명을 자리 p(방 mm · 회전 · 기울기)로 — 빛과 등기구를 함께. 끄는 동안에도 부른다. 기울기 = 회전 방향으로 기울어 비춘다 */
  setLamp(i: number, p: Required<LampPos> & { off?: boolean }, roomH = this.design?.room.h ?? 2400) {
    const l = this.spots()[i], fx = this.lampFx.children[i];
    if (!l) return;
    // 기본 배치에 자리가 없는 칸(공간이 작아 다운라이트를 덜 단다 — plan lampSpot off) — 빛 · 등기구를 끈다(applyRoom). 개수는 그대로
    if (!!l.userData.off !== !!p.off) { l.userData.off = !!p.off; this.applyRoom(); }
    const H = roomH * S, a = p.rot * Math.PI / 180, r = Math.tan(p.tilt * Math.PI / 180) * H;
    l.position.set(p.x * S, H - 0.02, p.z * S);
    l.target.position.set(p.x * S + Math.sin(a) * r, 0, p.z * S + Math.cos(a) * r);
    if (fx) { fx.position.set(p.x * S, H, p.z * S); fx.rotation.y = a; }
    this.invalidate(true);
  }
  /** 조명을 다 옮겼다 — 공간 라이트맵(다운라이트는 여기에 굽는다) · 환경을 다시 */
  lampDone() { this.envDirty = true; this.scheduleSpaceAO?.(); this.invalidate(true); }
  /** i 번 등기구 상자(고른 표시용) — 꺼져 있으면 null */
  lampBox(i: number): THREE.Box3 | null { const fx = this.lampFx.children[i]; return fx?.visible ? new THREE.Box3().setFromObject(fx) : null; }
  /** 마우스 아래 등기구 번호 — 켜진(보이는) 것만, 장 · 보이는 벽보다 앞일 때 */
  private lampHit(e: PointerEvent): number | null {
    const fx = this.lampFx.children.filter((o) => o.visible);
    if (!fx.length || !this.room) return null;
    this.ray.setFromCamera(this.ndc(e), this.camera);
    const lampOf = (o: THREE.Object3D | null) => { for (; o; o = o.parent) if (o.userData.lamp != null) return o.userData.lamp as number; return null; };
    // 메인 조명(긴 등)과 겹친 다운라이트(기본 자리는 둘 다 방 가운데)는 메인 조명이 먼저 — 다운라이트는 긴 등 속에 가려 안 보인다
    const hs = this.ray.intersectObjects(fx, true), h = hs.find((x) => lampOf(x.object) === 0 && x.distance < hs[0].distance + 0.15) ?? hs[0];
    if (!h) return null;
    const wallD = this.ray.intersectObjects(this.room.walls.filter((w) => w.obj.visible).map((w) => w.obj), true).find((x) => x.object.userData.wallId != null)?.distance ?? Infinity;
    const kitD = this.kitchen ? this.ray.intersectObject(this.kitchen, true).find((x) => isShown(x.object))?.distance ?? Infinity : Infinity;
    if (h.distance > Math.min(wallD, kitD) + 0.02) return null;
    return lampOf(h.object);
  }
  private ray = new THREE.Raycaster();
  private drag?: { id: string; offset: number; moved: boolean; wall0: AnyWall; t0: number };
  private islDrag?: { dx: number; dz: number; moved: boolean; x0: number; z0: number };
  /** 끌기 기준 — 누른 점의 높이(그 높이 수평면으로 마우스를 옮긴다) · 누른 화면 점(4px 넘게 움직여야 끌기 시작) */
  private dragY = 0.9;
  private downAt = { x: 0, y: 0 };
  private far(e: PointerEvent) { return Math.hypot(e.clientX - this.downAt.x, e.clientY - this.downAt.y) >= 4; }
  /** 아일랜드 회전 고리 — 고른 아일랜드 둘레 바닥(붙박이장 플래너 가구 고리와 같은 모양). 고리를 잡아 끌면 90° 단위로 딸깍 돈다 */
  private islRing?: { c: [number, number]; R: number; g: THREE.Group; y: number; step: number; kp: THREE.Vector3 };
  /** 회전 고리 옆 지금 각도(사용자 지시 2026-11-06 「선택 회전 시 현재 각도가 안 보인다 — 부엌도 같은 기능」) — 손잡이 바깥에 띄우는 화면 글자. 고리와 함께 돈다 */
  private ringLabel?: HTMLDivElement;
  private ringDrag?: { a0: number; deg: number };
  /** 회전 고리 끌기 — 끌기 시작 대비 회전(도, three rotation.y 방향 · 90 단위) */
  onRotateIsland?: (deg: number, done: boolean) => void;
  /** 아일랜드를 눌렀다 뗌 — 고르기 */
  onPickIsland?: () => void;
  /** 쿡탑(기기) — 눌렀다 뗌 = 고르기, 끌기 = 상판 위 어디로든 (마우스 바닥 점 · 누른 점 mm) */
  onPickHob?: () => void;
  onDragHob?: (p: [number, number], p0: [number, number], done: boolean) => void;
  private hobDrag?: { p0: [number, number]; p: [number, number]; moved: boolean };
  /** 고리 보이기 — 가운데 · 반지름 (mm) · 손잡이 방향(atan2(x, z), 장 앞면 쪽). null 이면 숨김 */
  setIslandRing(r: { c: [number, number]; R: number; knob: number; y?: number; step?: number; deg?: number } | null) {
    if (this.ringLabel) this.ringLabel.hidden = true;
    if (this.islRing) { this.scene.remove(this.islRing.g); this.islRing.g.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose(); }); this.islRing = undefined; }
    this.invalidate();
    if (!r) return;
    const mat = new THREE.MeshBasicMaterial({ color: '#2f6bff', transparent: true, opacity: 0.8, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
    const g = new THREE.Group();
    const R = r.R * S;
    const ring = new THREE.Mesh(new THREE.RingGeometry(R - 0.025, R + 0.025, 128), mat);
    ring.rotation.x = -Math.PI / 2;
    const knob = new THREE.Mesh(new THREE.CircleGeometry(0.09, 32), mat);
    knob.rotation.x = -Math.PI / 2; knob.position.set(R * Math.sin(r.knob), 0.001, R * Math.cos(r.knob));
    // 손잡이 안 화살표 — 돌리는 손잡이임을 알게
    const arrow = new THREE.Mesh(new THREE.RingGeometry(0.035, 0.05, 24, 1, 0.4, Math.PI * 1.4), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, side: THREE.DoubleSide }));
    arrow.rotation.x = -Math.PI / 2; arrow.position.copy(knob.position).setY(0.002);
    for (const m of [ring, knob, arrow]) { m.renderOrder = 21; g.add(m); }
    const y = (r.y ?? 20) * S;
    g.position.set(r.c[0] * S, y, r.c[1] * S);
    this.scene.add(g);
    // 각도 글자 자리 — 손잡이 바깥(고리 무리 좌표). 고리가 돌면 따라 돈다
    const kp = new THREE.Vector3((R + 0.26) * Math.sin(r.knob), 0.002, (R + 0.26) * Math.cos(r.knob));
    this.islRing = { c: r.c, R: r.R, g, y, step: r.step ?? 90, kp };
    if (r.deg != null) this.setRingLabel(r.deg);
  }
  /** 회전 고리 옆 각도 글자 — 0~359° 로 */
  setRingLabel(deg: number) {
    if (!this.islRing) return;
    if (!this.ringLabel) {
      const el = document.createElement('div'); el.className = 'rot-deg'; el.hidden = true;
      this.host.append(el); this.ringLabel = el;
    }
    this.ringLabel.textContent = `${((Math.round(deg) % 360) + 360) % 360}°`;
    this.ringLabel.hidden = false;
    this.placeRingLabel();
  }
  private placeRingLabel() {
    const r = this.islRing, el = this.ringLabel;
    if (!r || !el || el.hidden) return;
    r.g.updateMatrixWorld();
    const v = r.g.localToWorld(r.kp.clone()).project(this.camera);
    const off = v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05;
    el.style.visibility = off ? 'hidden' : '';
    const cv = this.renderer.domElement;
    el.style.left = `${((v.x + 1) / 2) * cv.clientWidth}px`; el.style.top = `${((1 - v.y) / 2) * cv.clientHeight}px`;
  }
  /* 3D 치수 — 고른 창 · 문 · 공간의 벽까지 거리(사용자 2026-11-09 「창문 도어 누르면 벽과의 거리를 3D에서도 보여줘 · 입력도 받아서 수정 가능하게」).
   * 벽 면을 따라 파란 치수선(가려도 보이게) + 가운데 숫자 칸 — 눌러 고치고 Enter 또는 칸 밖을 누르면 적용(onEdit) */
  private dims: { g: THREE.Group; labels: { el: HTMLInputElement; a: THREE.Vector3; b: THREE.Vector3 }[] } | null = null;
  /** 3D 치수 칸을 둘 수 있는 화면 범위(NDC) — 정보 창 · 도구 단추 · 입력 줄을 뺀 곳(main 의 viewWindow). 없으면 화면 전체 */
  viewWin?: () => { cx: number; cy: number; hx: number; hy: number };
  /** a · b = 치수 양 끝(mm, 3D 좌표 x · 높이 · z), v = 보일 값, tick = 끝 눈금 반 길이 방향(mm, 기본 위아래 60) */
  setDims(list: { key: string; a: [number, number, number]; b: [number, number, number]; v: number; tick?: [number, number, number]; title?: string }[] | null, onEdit?: (key: string, v: number) => void) {
    if (this.dims) {
      this.scene.remove(this.dims.g);
      this.dims.g.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose(); });
      for (const l of this.dims.labels) l.el.remove();
      this.dims = null;
    }
    this.invalidate();
    if (!list?.length) return;
    const pts: number[] = [], labels: { el: HTMLInputElement; a: THREE.Vector3; b: THREE.Vector3 }[] = [];
    for (const dm of list) {
      const A = new THREE.Vector3(...dm.a).multiplyScalar(S), B = new THREE.Vector3(...dm.b).multiplyScalar(S);
      const T = new THREE.Vector3(...(dm.tick ?? [0, 60, 0])).multiplyScalar(S);
      pts.push(A.x, A.y, A.z, B.x, B.y, B.z);
      for (const P of [A, B]) pts.push(P.x - T.x, P.y - T.y, P.z - T.z, P.x + T.x, P.y + T.y, P.z + T.z);
      const el = document.createElement('input');
      el.type = 'number'; el.step = '10'; el.className = 'dim3'; el.value = String(Math.round(dm.v));
      el.title = `${dm.title ?? ''} — 눌러 고치고 Enter`;
      el.addEventListener('change', () => { const v = Number(el.value); if (el.value !== '' && Number.isFinite(v)) onEdit?.(dm.key, Math.round(v)); });
      // 숫자를 치는 동안 부엌 단축키(Z · Esc 등)와 카메라가 받지 않게
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter') el.blur(); e.stopPropagation(); });
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
      this.host.append(el);
      labels.push({ el, a: A, b: B });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#2f6bff', depthTest: false, transparent: true }));
    lines.renderOrder = 23;
    const g = new THREE.Group(); g.add(lines);
    this.scene.add(g);
    this.dims = { g, labels };
    this.placeDims();
  }
  private placeDims() {
    if (!this.dims) return;
    const cv = this.renderer.domElement, w = this.viewWin?.() ?? { cx: 0, cy: 0, hx: 1, hy: 1 }, v = new THREE.Vector3();
    for (const l of this.dims.labels) {
      // 선을 21 점으로 나눠 보이는 점들의 가운데에 — 가까이서 보면 선 가운데가 화면 밖이거나 정보 창 · 도구 단추 밑이었다
      let i0 = -1, i1 = -1;
      for (let k = 0; k <= 20; k++) {
        v.lerpVectors(l.a, l.b, k / 20).project(this.camera);
        if (v.z < 1 && Math.abs(v.x - w.cx) <= w.hx * 0.94 && Math.abs(v.y - w.cy) <= w.hy * 0.94) { if (i0 < 0) i0 = k; i1 = k; }
      }
      if (i0 < 0) { l.el.style.visibility = 'hidden'; continue; }
      v.lerpVectors(l.a, l.b, (i0 + i1) / 40).project(this.camera);
      l.el.style.visibility = '';
      l.el.style.left = `${((v.x + 1) / 2) * cv.clientWidth}px`; l.el.style.top = `${((1 - v.y) / 2) * cv.clientHeight}px`;
    }
  }
  /** 마우스가 고리(또는 손잡이) 위면 그 방향 각, 아니면 null */
  private ringAt(e: PointerEvent, any = false): number | null {
    const g = this.islRing, p = g && this.floorPoint(e, g.y);
    if (!g || !p) return null;
    const dx = p[0] - g.c[0], dz = p[1] - g.c[1];
    return any || Math.abs(Math.hypot(dx, dz) - g.R) < 140 ? Math.atan2(dx, dz) : null;
  }
  /** 벽 화살표 — 고른 벽의 양 끝에서 벽을 따라 바깥쪽을 가리킨다. 끌면 그 끝이 늘고(+) 줄어든다(-). 몇 번째 화살표인지 · 길이(mm) */
  private wallArrows: { g: THREE.Group; p: [number, number]; dir: [number, number]; y: number; base: THREE.Vector3 }[] = [];
  private arrowDrag?: { i: number; s0: number; d: number };
  onDragWallArrow?: (i: number, delta: number, done: boolean) => void;
  setWallArrows(list: { p: [number, number]; dir: [number, number]; y?: number }[]) {
    for (const a of this.wallArrows) { this.scene.remove(a.g); a.g.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose(); }); }
    this.wallArrows = [];
    this.invalidate();
    for (const a of list) {
      const mat = new THREE.MeshBasicMaterial({ color: '#2f6bff', transparent: true, opacity: 0.9, depthTest: false });
      const g = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 16), mat);
      shaft.rotation.z = -Math.PI / 2; shaft.position.x = 0.17;
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 24), mat);
      head.rotation.z = -Math.PI / 2; head.position.x = 0.44;
      // 잡는 자리 — 화살 뒤 원판
      const grip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), mat);
      for (const m of [shaft, head, grip]) { m.renderOrder = 22; g.add(m); }
      const y = (a.y ?? 1200) * S;
      g.position.set(a.p[0] * S, y, a.p[1] * S);
      g.rotation.y = Math.atan2(-a.dir[1], a.dir[0]);
      this.scene.add(g);
      this.wallArrows.push({ g, p: a.p, dir: a.dir, y, base: g.position.clone() });
    }
  }
  /** 화살표 위 — 몇 번째 · 그 화살표 축을 따라 잰 자리(mm), 아니면 null. only 를 주면 그 화살표 축으로만(끄는 중) */
  private arrowAt(e: PointerEvent, only?: number): { i: number; along: number } | null {
    for (let i = 0; i < this.wallArrows.length; i++) {
      if (only != null && i !== only) continue;
      const w = this.wallArrows[i], p = this.floorPoint(e, w.y);
      if (!p) continue;
      const dx = p[0] - w.p[0], dz = p[1] - w.p[1];
      const along = dx * w.dir[0] + dz * w.dir[1], side = Math.abs(-dx * w.dir[1] + dz * w.dir[0]);
      if (only != null || (along > -150 && along < 620 && side < 130)) return { i, along };
    }
    return null;
  }
  /** 아일랜드 가운데 (mm) — 끌기 시작점 */
  getIsland?: () => { x: number; z: number } | null;
  onDragIsland?: (x: number, z: number, done: boolean) => void;
  /** 하부장 끌기 — 지금 마우스 바닥 점 · 누른 바닥 점 (mm). 받는 쪽이 옆 장 사이에 끼워 넣는다 */
  onDragItem?: (item: Item, p: [number, number], p0: [number, number], done: boolean) => void;
  /** 장을 눌렀다 뗌(끌지 않음) — 고르기 */
  /** 집 모드 벽 숨기기 — room 방마다 카메라 쪽 벽(기본) · low 그 벽을 허리 높이로 · between 보는 곳 앞 벽만 · none 숨기지 않음 */
  /** 집 모드 벽 보기 — exterior 외벽 · walls 벽 전체 보이기, space 고른 공간(다른 공간 숨김 · 카메라 쪽 벽 반투명), auto 저절로 숨기기(기본 끔) */
  wallView: { exterior: boolean; walls: boolean; space: string | null; auto: 'off' | 'between' | 'room' } = { exterior: true, walls: true, space: null, auto: 'off' };
  setWallView(p: Partial<Stage['wallView']>) { this.wallView = { ...this.wallView, ...p }; this.wake = Math.max(this.wake, 2); this.invalidate(true); }
  /** 집의 공간 목록(공간 선택) */
  houseSpaces(): { id: string; name: string; kind: string; polys: [number, number][][]; kitchen: boolean }[] { return (this.room?.group.getObjectByName('house')?.userData.spaces ?? []) as never; }
  /** 집의 방 목록 — 「현재 공간만」(방 하나) · 카메라 맞춤(main = 방 안 가장 큰 네모) */
  houseRooms(): { id: string; name: string; kind: string; poly: [number, number][]; main: [number, number, number, number] | null; kitchen: boolean }[] { return (this.room?.group.getObjectByName('house')?.userData.rooms ?? []) as never; }
  /** 반투명 벽 — 재질 사본(투명)으로 바꿔 끼우고, 풀면 원래 재질로. 라이트맵 사본을 다시 달았으면 그 재질로 다시 만든다 */
  private seeMats = new WeakMap<THREE.Material, THREE.Material>();
  private setSeeThrough(m: THREE.Mesh, on: boolean) {
    const cur = m.material as THREE.Material;
    if (!cur || Array.isArray(cur)) return;
    if (on) {
      if (cur.userData.seeOf) return;
      let t = this.seeMats.get(cur);
      if (!t) { t = cur.clone(); t.transparent = true; t.opacity = 0.22; t.depthWrite = false; t.userData = { ...cur.userData, seeOf: cur }; this.seeMats.set(cur, t); }
      m.material = t; m.castShadow = false;
    } else if (cur.userData.seeOf) { m.material = cur.userData.seeOf as THREE.Material; m.castShadow = true; }
  }
  onPickItem?: (item: unknown | null) => void;
  /** 집 모드 방 붙박이장을 눌렀다 뗌 — 방 id */
  onPickWardrobe?: (roomId: string, obj: THREE.Object3D | null, point: THREE.Vector3 | null) => void;
  /** 아무것도 없는 곳을 눌렀다 뗌(장 · 공간 요소 · 벽 아님) */
  onPickEmpty?: () => void;
  onPickWall?: (w: number) => void;
  private wallPending?: { w: number; x: number; y: number; end?: [number, number] };
  /** 벽 두께 면(끝면)을 눌렀다 뗌 — 그 면을 뽑아내기(익스트루드) */
  onPickWallEnd?: (w: number, p: [number, number]) => void;
  private pickPending?: { item: unknown; x: number; y: number };
  /** 벽 마감(타일 · 벽판넬) 누름 — 떼면 고르기 */
  private splashPending?: { w: number; x: number; y: number };
  onPickSplash?: (w: number) => void;
  /** 식탁 누름 — 떼면 고르기 */
  onPickDining?: () => void;
  private diningPending?: { x: number; y: number };
  /** 지금 선택 — 선택된 것만 끌어 옮긴다(선택과 동시에 옮기면 카메라를 돌리려다 장이 움직였다). main 이 넘겨준다 */
  getSel?: () => { item?: unknown; island?: boolean; hob?: boolean; opening?: string | null; dining?: boolean };
  /** 식탁 — 고른 뒤 끌어 옮기기 (가운데 mm) */
  getDining?: () => { x: number; z: number } | null;
  onDragDining?: (x: number, z: number, done: boolean) => void;
  private dinDrag?: { dx: number; dz: number; moved: boolean; x0: number; z0: number };
  /** 선택 안 된 것을 누름 — 끌지 않고 떼면 그때 고른다(끌면 카메라 회전) */
  private hobPending?: { x: number; y: number };
  private islPending?: { x: number; y: number };
  private opPending?: { id: string | null; x: number; y: number };
  private clearPending?: { x: number; y: number };
  private wardPending?: { id: string; x: number; y: number; obj: THREE.Object3D; point: THREE.Vector3 };
  private selBox?: THREE.Object3D;
  private hdr = new Map<string, Promise<THREE.Texture>>();
  /** 창밖 풍경 바꾸기 */
  setOutdoor(key: string) {
    const o = OUTDOOR[key] ?? OUTDOOR.city;
    let p = this.hdr.get(key);
    if (!p) {
      p = new HDRLoader().loadAsync(`${import.meta.env.BASE_URL}env/${o.file}`).then((t) => { t.mapping = THREE.EquirectangularReflectionMapping; return t; });
      this.hdr.set(key, p);
    }
    void p.then((t) => { this.scene.background = t; this.outsideGain = o.gain; this.scene.backgroundIntensity = 0.9 * this.skyK * o.gain; this.scene.backgroundRotation.set(0, o.rot * Math.PI / 180, 0); this.envDirty = true; this.invalidate(); });
  }
  /** 고른 것 표시 — 반투명 파란 상자 + 굵은 테두리 (가려도 보이게 위에 그림) */
  /** 지금 선택 표시 범위(월드 m) — 장 · 아일랜드 · 쿡탑 · 식탁 · 창 · 벽 어느 것이든. Z 키 줌이 쓴다 */
  selBounds: THREE.Box3 | null = null;
  highlight(obj: THREE.Object3D | THREE.Box3 | null) {
    if (this.selBox) { this.scene.remove(this.selBox); this.selBox.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose(); }); this.selBox = undefined; }
    this.selBounds = null;
    this.invalidate();
    if (!obj) return;
    const b = obj instanceof THREE.Box3 ? obj.clone() : new THREE.Box3().setFromObject(obj);
    b.expandByScalar(0.008);
    this.selBounds = b.clone();
    const size = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
    // 테두리만 — 예전 파란 덮개(반투명 면)는 실시간 화면에서 진하게 보여 고른 장 모양 · 문 안쪽을 가렸다(사용자 2026-11-09 「테두리만 남겨」)
    const g = new THREE.Group(), box = new THREE.BoxGeometry(size.x, size.y, size.z);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: '#2f6bff', depthTest: false }));
    box.dispose();
    edge.renderOrder = 20;
    g.add(edge); g.position.copy(c);
    this.selBox = g;
    this.scene.add(g);
  }
  /* ───────── 설비 보기(투시) — 장 · 가전만 반투명 재질로 바꿔 끼우고 설비 관을 그 위에(사용자 2026-11-09 「투시되듯이 3D로」). 실시간 모드에서만 ─────────
   * 공간(벽 · 바닥 · 천장 · 거실 · 벽 너머 공간)과 벽 타일 · 식탁은 원래대로(사용자 2026-11-10 「설비 보기에서 공간은 원래대로 보여줘야해」 — 예전엔 방까지
   * 반투명이라 창밖이 비치고 바닥이 비어 보였다). 원래 재질은 메시마다 기억했다가 끌 때 · 부엌을 다시 만들기 전에 되돌린다(놓을 때 원래 재질을 놓아야 한다 —
   * dispose 규칙). 반투명 재질은 하나(shared), 깊이를 쓰지 않아 뒤의 관이 비친다. 바닥 속 관은 3D 에선 바닥 면 위에 그린다(mep3d) */
  private mep: { group: THREE.Group; labels: { el: HTMLDivElement; p: THREE.Vector3; hid?: boolean; text: string }[]; handles: THREE.Mesh[] } | null = null;
  /** 설비(인입점 · 콘센트) 끌기 — 누른 설비(ref) · 움직였나 */
  private mepDrag?: { ref: string; moved: boolean };
  /** 설비 상자를 누르고 떼면 고르기 · 끌면 광선(mm)을 넘긴다 — phase down(누름) · move · up(놓음, 끈 적 있으면) · cancel(ESC) */
  onPickMep?: (ref: string) => void;
  onDragMep?: (ref: string, o: [number, number, number], dir: [number, number, number], phase: 'down' | 'move' | 'up' | 'cancel') => void;
  /** 마우스 광선 (mm 원점 · 단위 방향) */
  private rayMm(e: PointerEvent): { o: [number, number, number]; dir: [number, number, number] } {
    this.ray.setFromCamera(this.ndc(e), this.camera);
    const o = this.ray.ray.origin, v = this.ray.ray.direction;
    return { o: [o.x / S, o.y / S, o.z / S], dir: [v.x, v.y, v.z] };
  }
  /** 마우스 아래 설비 상자 — 보이는 방 벽보다 앞에 있을 때만 */
  private mepAt(e: PointerEvent): string | null {
    if (!this.mep?.handles.length || !this.room) return null;
    this.ray.setFromCamera(this.ndc(e), this.camera);
    const h = this.ray.intersectObjects(this.mep.handles, false)[0];
    if (!h) return null;
    const wallD = this.ray.intersectObjects(this.room.walls.filter((w) => w.obj.visible).map((w) => w.obj), true).find((x) => x.object.userData.wallId != null)?.distance ?? Infinity;
    return h.distance <= wallD + 0.02 ? (h.object.userData.mepRef as string) : null;
  }
  private mepRay = new THREE.Raycaster();
  private ghostOrig = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private ghostMats = {
    kitchen: shared(new THREE.MeshStandardMaterial({ color: '#d8d2c8', roughness: 0.85, transparent: true, opacity: 0.26, depthWrite: false })),
  };
  get mepOn() { return !!this.mep; }
  /** 반투명을 잠시 풀고 fn — 반사 · 라이트맵 · 타일 · 모서리 선처럼 재질을 바꿔 끼우거나 놓는 일은 원래 재질 위에서 해야 한다. 끝나면 다시 입힌다.
   *  (풀지 않으면 반투명 재질을 원래 재질로 알고 감싸거나, 놓인 반사 사본을 기억했다가 끌 때 되돌려 놓았다 — 검토 2026-11-10) */
  private unghosted<T>(fn: () => T): T {
    if (!this.ghostOrig.size) return fn();
    this.ghost(false);
    try { return fn(); } finally { this.ghost(true); }
  }
  /** live — 끄는 중 매 프레임 다시 만들 때: 이름표 가려짐 광선을 다시 쏘지 않고 앞 판(같은 글)의 판정을 쓴다(이름표마다 방 전체 광선은 무겁다). 놓으면 live 없이 한 번 더 */
  setMep(m: { group: THREE.Group; labels: { text: string; p: [number, number, number] }[]; handles?: THREE.Mesh[] } | null, live = false) {
    const prevHid = new Map<string, boolean | undefined>();
    if (this.mep) {
      for (const l of this.mep.labels) prevHid.set(l.text, l.hid);
      this.scene.remove(this.mep.group);
      disposeTree(this.mep.group);
      for (const l of this.mep.labels) l.el.remove();
      this.mep = null;
    }
    if (m && this.mode === 'raster') {
      this.scene.add(m.group);
      const labels = m.labels.map((l) => {
        const el = document.createElement('div');
        el.className = 'mep3d-lab'; el.textContent = l.text;
        this.host.append(el);
        return { el, p: new THREE.Vector3(l.p[0] * S, l.p[1] * S, l.p[2] * S), text: l.text, hid: live ? prevHid.get(l.text) : undefined };
      });
      this.mep = { group: m.group, labels, handles: m.handles ?? [] };
      this.ghost(true);
      this.placeMepLabels(!live);
    } else this.ghost(false);
    this.invalidate(true);
  }
  /** 반투명 입히기 · 되돌리기 — 부엌 묶음의 장 · 상판 · 가전만. 벽 타일(splash) · 식탁(dining) · 방은 그대로, 이미 투명한 것(유리)도 그대로 */
  private ghost(on: boolean) {
    if (!on) { for (const [m, o] of this.ghostOrig) m.material = o; this.ghostOrig.clear(); return; }
    const gm = this.ghostMats.kitchen;
    const walk = (o: THREE.Object3D) => {
      if (o.name === 'splash' || o.name === 'dining') return;
      const m = o as THREE.Mesh;
      if (m.isMesh && !this.ghostOrig.has(m)) {
        // 재질이 여러 개인 메시(냉장고 패널 등)는 칸마다 같은 반투명 재질로
        const list = [m.material].flat() as THREE.Material[];
        if (!list.every((mt) => mt.transparent || mt.visible === false)) {
          this.ghostOrig.set(m, m.material);
          m.material = Array.isArray(m.material) ? list.map((mt) => (mt.transparent || mt.visible === false ? mt : gm)) : gm;
        }
      }
      for (const c of o.children) walk(c);
    };
    if (this.kitchen) walk(this.kitchen);
    // 벽 너머 공간(다용도실 · 서브주방 · 팬트리) 안 가구 · 가전 · 입구 문도(사용자 2026-11-11 「공간요소도 설비 제외한 나머지는 반투명」) — 그 공간의 벽 · 바닥 · 천장은 부엌 방처럼 그대로
    this.room?.group.traverse((o) => {
      if (o.userData.sideRoom) for (const c of o.children) if (!c.userData.roomWall && !c.userData.roomFloor && c.name !== 'ceiling') walk(c);
    });
  }
  /** 이름표 자리 — occl 이면(카메라가 움직였을 때만) 방(벽 · 바닥 · 천장)에 가려진 이름표를 숨긴다. 공간이 불투명이라 다용도실 안 보일러 이름표가 벽 위에 떴다.
   *  화면에서 숨긴 벽 · 천장(층 1)은 광선이 보지 않는다 */
  private placeMepLabels(occl = false) {
    if (!this.mep) return;
    const cv = this.renderer.domElement, v = new THREE.Vector3(), cam = this.camera.position;
    for (const l of this.mep.labels) {
      if (occl && this.room) {
        const dir = l.p.clone().sub(cam), dist = dir.length();
        this.mepRay.set(cam, dir.normalize()); this.mepRay.far = Math.max(0, dist - 0.06);
        this.mepRay.camera = this.camera;   // 공간 이름표(스프라이트)를 지날 때 three 가 요구한다
        l.hid = this.mepRay.intersectObject(this.room.group, true).some((h) => (h.object as THREE.Mesh).isMesh);
      }
      v.copy(l.p).project(this.camera);
      if (l.hid || v.z >= 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) { l.el.style.visibility = 'hidden'; continue; }
      l.el.style.visibility = '';
      l.el.style.left = `${((v.x + 1) / 2) * cv.clientWidth}px`; l.el.style.top = `${((1 - v.y) / 2) * cv.clientHeight}px`;
    }
  }
  /** 개구부를 끄기 시작 — 굽기 예약 · 진행 중인 굽기를 버린다(끝나며 벽 판을 옛 모양으로 되바꾸지 않게). 지금 단 라이트맵은 그대로 두고,
   *  다시 깎는 벽 판만 unbake 로 원래 재질. 놓으면 방을 다시 만들며(setRoom) 다시 굽는다 */
  private liveRoom = false;
  beginLiveRoom() {
    if (this.liveRoom) return;
    this.liveRoom = true;
    clearTimeout(this.aoTimer);
    cancelSpaceAO();
  }
  /** 끄는 동안 다시 깎는 벽 판 — 라이트맵 사본이면 원래 재질로(새 판엔 굽기용 둘째 UV(uv1) 가 없다) */
  unbake(m: THREE.Mesh) { for (const [o, c] of this.lmMats) if (m.material === c) { m.material = o; return; } }
  /** 개구부 표시 (창 · 문 · 공간) */
  highlightOpening(id: string | null) {
    if (!id || !this.room) { this.highlight(null); return; }
    const hit = this.room.pick.find((p) => p.userData.openingId === id);
    if (hit) this.highlight(new THREE.Box3().setFromObject(hit));
  }
  private itemDrag?: { item: Item; p0: [number, number]; p: [number, number]; moved: boolean };
  /** 개구부를 끌 때마다 — 벽 · 위치 (mm) */
  onDragOpening?: (id: string, wall: AnyWall, t: number, done: boolean) => void;
  onPickOpening?: (id: string | null) => void;
  getDesign!: () => Design;

  /* ───────── 필요할 때만 그리기 ─────────
   * 가만히 있으면 그리지 않는다(사용자 지시 2026-11-06 「아무것도 안 할 때는 그리지 말고」). 예전엔 매 프레임 후처리 전체와
   * 그림자 맵 2장을 다시 그렸다(가만히 2초에 120장 · 프레임당 드로우콜 1,360). 무언가 바뀌면 invalidate() — 시간 누적(TRAA · GTAO)이
   * 가라앉을 만큼(raster.settleFrames) 더 그리고 멈춘다. 캔버스는 마지막 그림을 그대로 보여 준다 */
  private wake = 0;
  /** 그림자 맵을 다시 그릴지 — 해 · 메인 조명 그림자 맵은 시점과 무관해 카메라만 돌 땐 그대로 쓴다. 물체 · 빛이 바뀔 때만 */
  private shadowDirty = true;
  private lastView = new THREE.Matrix4();
  private lastProj = new THREE.Matrix4();
  /** 화면이 바뀌었다 — shadows = 물체 · 빛도 바뀌어 그림자 맵까지 다시 */
  invalidate(shadows = false) {
    this.wake = Math.max(this.wake, this.raster.settleFrames + 2);
    if (shadows) this.shadowDirty = true;
  }
  /** 장면 속 물체를 끄는 중인지 — 그동안은 그림자도 따라가야 한다 */
  private dragging() { return !!(this.itemDrag || this.islDrag || this.hobDrag || this.dinDrag || this.drag || this.ringDrag || this.arrowDrag); }

  /* ───────── 성능 단계 ───────── */
  quality: Quality = 'high';
  /** 해 그림자 번짐 세기(1m 떨어질 때 m) — 바꾸면 바로 반영(셰이더 그대로) */
  get sunSpread() { return SUN_SPREAD.value; }
  set sunSpread(v: number) { SUN_SPREAD.value = v; this.invalidate(true); }
  /** 해 그림자를 거리 따라 퍼지게(sunPCSS) — WebGPU 장치에서만(WebGL 대체 장치는 비교 텍스처를 직접 못 읽는다). 장치는 raster.init 뒤에 정해진다 */
  private pcssOn() { return this.raster.kind === 'webgpu' && (this.renderer as unknown as { backend?: { isWebGPUBackend?: boolean } }).backend?.isWebGPUBackend === true; }
  /** 단계 바꾸기 — 화면 배율 · 그림자 맵 크기 · 라이트맵 굵기, post = 후처리 값까지(고르면 true. 시작할 땐 저장된 후처리를 그대로 두려고 false) */
  setQuality(q: Quality, post: boolean) {
    const t = QUALITY_TIERS[q];
    const liveWas = this.windowLive();
    this.quality = q;
    if (this.windowLive() !== liveWas) this.relayoutWindows();   // 창 빛 자동 — 저사양이면 라이트맵만
    this.baseDpr = Math.min(devicePixelRatio, t.dpr) * DPR_TEST;
    this.resScale = 1; this.resMotion = 1; this.resCeil = 1; this.resDts.length = 0; this.resGood = 0; this.resStuck = 0; this.resHoldAt = -1e9;
    this.reflShed = false; this.reflHoldUntil = 0;
    this.renderer.setPixelRatio(this.baseDpr);
    this.resize();
    if (post) this.setPost(t.post);
    // 그림자 맵 — 해는 방 크기 판단(setRoom)과 단계 상한 중 작은 쪽, 메인 조명은 단계 값.
    //   WebGPU 에서 후처리를 바꾼 같은 프레임에 그림자 맵까지 키우면, 새로 생긴 그리기 단계가 버려진 깊이 텍스처를 계속 붙잡아 매 장
    //   「Destroyed texture ShadowDepthTexture」(저사양 → 고품질, 실측 2026-11-11). 후처리를 먼저 몇 장 그린 뒤 크기를 바꾸면 없다
    const shadows = () => {
      if (this.quality !== q) return;   // 그사이 다른 단계를 골랐다
      const sunMs = Math.min(this.sunMapWant, t.shadow);
      if (this.sun.shadow.mapSize.x !== sunMs) this.resizeShadow(this.sun.shadow, sunMs);
      for (const o of this.lamps.children) {
        const l = o as THREE.SpotLight;
        if (l.isSpotLight && l.castShadow && l.shadow.mapSize.x !== t.lampShadow) this.resizeShadow(l.shadow, t.lampShadow);
      }
      this.invalidate(true);
    };
    if (post && this.raster.kind === 'webgpu') {
      // 새 후처리로 10장을 실제로 그린 뒤(그리기는 필요할 때만이라 시간이 아니라 장 수로 기다린다 · 3초 넘으면 그냥)
      const r0 = this.renders, t0 = performance.now();
      const wait = () => { if (this.renders - r0 >= 10 || performance.now() - t0 > 3000) shadows(); else { this.invalidate(); setTimeout(wait, 30); } };
      wait();
    } else shadows();
    this.frameDts.length = 0;
    this.scheduleSpaceAO();
    this.invalidate(true);
  }
  /** 그림자 맵 크기 바꾸기 — 맵을 버리고 다음 장에 새 크기로 다시 만들게 한다.
   *  (2026-11-11 WebGPU 에서 버리지 않고 크기만 바꿔 봤는데 사용자 브라우저에서 장을 고친 뒤 「Destroyed texture ShadowDepthTexture」 가 처음 나와 되돌렸다) */
  private resizeShadow(sh: THREE.LightShadow, size: number) {
    sh.mapSize.set(size, size);
    sh.map?.dispose(); (sh as { map: unknown }).map = null;
  }
  /** 방 크기로 정한 해 그림자 맵(단계 상한 전) */
  private sunMapWant = 2048;
  /* 돌릴 때 한 장 간격 — 이어서 그린 프레임 사이 시간(ms). 자동 단계가 이것으로 느린지 본다 */
  private frameDts: number[] = [];
  private lastRenderAt = 0;
  /* ───────── 움직일 때 해상도 — 60프레임 목표(사용자 2026-11-11 「노트북 사양에서 고퀄리티로 60프레임 목표로 돌아가야해」) ─────────
   * 한 장 비용은 픽셀 수에 거의 비례한다(실측: 배율 1 → 2 에 GPU 2.3 → 10.2ms, 크기 바꾸기 1ms). 효과를 끄는 대신, 돌리거나 끄는 동안
   * 한 장 간격이 60프레임(16.7ms)보다 길면 그리는 해상도를 낮추고(가로세로 0.5 배까지), 멈추면 원래 해상도로 다시 그려 선명하게 마무리한다.
   * 이 화면은 멈추면 그리기를 쉬므로 프레임이 문제 되는 건 움직일 때뿐이다. 여유가 생기면 조금씩 다시 올리고, 올리자마자 느려지면 그 배율을 한동안 상한으로 */
  private baseDpr = 1;
  /** 지금 걸린 배율 · 움직일 때 쓸 배율 · 상한(올렸다 느려진 배율 바로 아래) */
  private resScale = 1;
  private resMotion = 1;
  private resCeil = 1;
  private resCeilAt = 0;
  private resRaisedAt = 0;
  private resDts: number[] = [];
  private resGood = 0;
  private resMoveAt = 0;
  /** 이번 장이 움직이는 중(카메라 · 끌기)인지 — 반사 번갈아 그리기가 본다 */
  private moving = false;
  /** 최저 배율에서도 느린 판정이 이어진 횟수 · 해상도 탓이 아니라고 보고 쉬기 시작한 때 */
  private resStuck = 0;
  private resSkip = 0;
  private resHoldAt = -1e9;
  /** 반사를 덜어 낸 상태 — 움직이는 동안 상판 반사를 네 장에 한 번만 다시 그린다. 반사는 장면을 한 번 더 그리는 일이라 그리기 호출의 절반 가까이를 쓴다
   *  (2026-11-25 실측: 고품질 집 전체 753 호출 중 약 340). 해상도를 낮춰도 줄지 않는 CPU 비용이라, 느리면 해상도보다 먼저 덜어 낸다. 멈추면 매 장 다시 그린다 */
  private reflShed = false;
  private reflOnAt = -1e9;
  private reflHoldUntil = 0;
  static readonly RES_MIN = 0.5;
  static readonly RES_FRAME = 1000 / 60;
  /** 해상도 조절 상태(성능 메뉴 · 시험용) */
  resInfo() { return { scale: this.resScale, motion: this.resMotion, ceil: this.resCeil, base: this.baseDpr, shed: this.reflShed }; }
  private setResScale(s: number) {
    s = Math.max(Stage.RES_MIN, Math.min(1, s));
    if (Math.abs(s - this.resScale) < 0.02) return;
    this.resScale = s;
    this.resSkip = 6; this.resDts.length = 0;
    this.renderer.setPixelRatio(this.baseDpr * s);
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (w && h) this.raster.setSize(w, h);
  }
  /** 움직이는 동안 그린 한 장 간격(ms) — 12장마다 배율을 고친다.
   *  판정값 = 가장 긴 한 장(튀는 장)을 뺀 평균. 화면 주사율에 묶여 한 장이 16.7 아니면 33.3ms 라 가운데값은 셋 중 하나가 밀려도 16.7 로 나온다.
   *  · 느림(평균 > 17.5ms — 12장 중 밀린 장이 둘 이상, 약 55프레임 아래) → 낮춘다. 픽셀 수 ∝ 배율² 이라 √ 로 한 번에(한 번에 0.75 배까지).
   *  · 최저 배율에서도 세 번 내리 느리면 해상도 탓이 아니다(CPU · 다른 프로그램) → 원래대로 돌리고 15초 쉰다(화질만 잃으므로).
   *  · 3초 내내 여유(밀린 장 없음)면 8% 올려 본다. 올리자마자 느려지면 그 전 배율을 1분 동안 상한으로(오르내리며 출렁이지 않게) */
  private resSample(dt: number, now: number) {
    if (this.resSkip > 0) { this.resSkip--; return; }   // 해상도를 막 바꾼 뒤 몇 장은 버퍼를 다시 잡느라 느리다 — 재지 않는다
    this.resDts.push(dt);
    if (this.resDts.length < 12) return;
    const v = [...this.resDts].sort((a, b) => a - b), avg = v.slice(0, -1).reduce((x, y) => x + y, 0) / (v.length - 1), T = Stage.RES_FRAME;
    this.resDts.length = 0;
    if (now - this.resCeilAt > 60000) this.resCeil = 1;
    if (avg > T * 1.05) {
      this.resGood = 0;
      // 먼저 반사부터 — 다시 켜자마자(3초 안) 느려졌으면 1분 동안 다시 켜지 않는다(켰다 껐다 출렁이지 않게)
      if (!this.reflShed && this.counterRefl) { this.reflShed = true; if (now - this.reflOnAt < 3000) this.reflHoldUntil = now + 60000; return; }
      if (now - this.resHoldAt < 15000) return;
      if (this.resMotion <= Stage.RES_MIN + 0.01) {
        if (++this.resStuck >= 3) { this.resStuck = 0; this.resMotion = 1; this.resHoldAt = now; }
      } else {
        this.resStuck = 0;
        if (now - this.resRaisedAt < 1500) { this.resCeil = Math.max(Stage.RES_MIN, this.resMotion / 1.08); this.resCeilAt = now; }
        this.resMotion = Math.max(Stage.RES_MIN, Math.min(this.resCeil, this.resMotion * Math.max(0.75, Math.min(0.95, Math.sqrt(T / avg)))));
      }
    } else {
      this.resStuck = 0;
      if (avg < T * 1.02) {
        this.resGood += 12;
        if (this.resGood >= 180 && this.resMotion < this.resCeil - 0.01) { this.resMotion = Math.min(this.resCeil, this.resMotion * 1.08); this.resRaisedAt = now; this.resGood = 0; }
        // 해상도가 다 돌아온 뒤에도 3초 여유면 반사를 다시 번갈아
        else if (this.resGood >= 180 && this.reflShed && this.resMotion >= 0.99 && now > this.reflHoldUntil) { this.reflShed = false; this.reflOnAt = now; this.resGood = 0; }
      } else this.resGood = 0;
    }
    this.setResScale(this.resMotion);
  }
  /** 그린 장 수 — 단계를 바꾼 뒤 몇 장 그렸는지 본다(setQuality) */
  private renders = 0;
  private orbiting = false;
  frameStats() {
    const v = [...this.frameDts].sort((a, b) => a - b);
    return { n: v.length, med: v.length ? v[v.length >> 1] : 0, p90: v.length ? v[Math.floor(v.length * 0.9)] : 0, avg: v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0 };
  }

  constructor(private host: HTMLElement) {
    this.raster = createRaster(this.scene, this.camera);
    this.renderer = this.raster.renderer;
    this.baseDpr = Math.min(devicePixelRatio, 1.5) * DPR_TEST;
    this.renderer.setPixelRatio(this.baseDpr);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // 노출 — 톤매핑은 후처리 설정(기본 ACES), 노출 = 부엌 기준 × 후처리 노출 배율
    this.renderer.toneMappingExposure = KITCHEN_EXPOSURE * this.raster.post.exposure;
    host.append(this.renderer.domElement);
    this.scene.environmentIntensity = 0.55;
    this.scene.background = new THREE.Color('#e9ecef');
    this.setOutdoor('city');
    this.scene.add(this.hemi, this.windowLights);
    { const s = loadLight(); if (s) { Object.assign(this.sunCfg, s.sun ?? {}); Object.assign(this.roomCfg, s.room ?? {}); Object.assign(this.shadowCfg, s.shadow ?? {}); this.sunUser = !!s.sunUser && s.sunV === SUN_V; } }
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    // 그림자 맵은 물체 · 빛이 바뀔 때만 다시 그린다(frame 의 shadowDirty)
    this.sun.shadow.autoUpdate = false;
    this.scene.add(this.sun, this.sun.target, this.lamps, this.lampFx);
    this.buildLampFx();
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.minDistance = 1;
    this.controls.maxDistance = 18;
    new ResizeObserver(() => this.resize()).observe(host);
    this.resize();
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', (e) => this.down(e));
    el.addEventListener('pointermove', (e) => this.move(e));
    el.addEventListener('pointerup', (e) => this.up(e));
    // WebGPU 는 장치 준비가 비동기 — 끝나면 실내 환경맵을 만들고 그리기 시작
    this.sun.shadow.camera.layers.enableAll();
    for (const c of this.envCam.children) c.layers.enableAll();
    void RoomEnvironment;
    void this.raster.init().then(() => {
      softShadow(this.sun.shadow, this.pcssOn() ? sunPCSS : softPCF);
      this.envDirty = true;
      this.renderer.setAnimationLoop(() => this.frame());
    });
    this.controls.addEventListener('change', () => { if (this.mode === 'gpupt') gpt?.gpuPtCamera(); });
    this.controls.addEventListener('start', () => { this.orbiting = true; });
    this.controls.addEventListener('end', () => { this.orbiting = false; });
    // 사용자 입력 — 무엇이 바뀔지 모르니 그린다. 3D 화면에서 카메라만 돌리면 그림자 맵은 그대로, 3D 밖(평면도 · 메뉴)에서 끌거나
    // 값을 바꾸면 장 · 빛이 움직이므로 그림자 맵도. 버튼을 안 누른 마우스 이동(커서만 바뀜)은 무시
    const poke = (e: Event) => {
      if (e.type === 'pointermove' && !(e as PointerEvent).buttons) return;
      const camOnly = e.target === el && (e.type === 'pointermove' || e.type === 'wheel') && !this.dragging();
      this.invalidate(!camOnly);
    };
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown', 'input', 'change']) window.addEventListener(t, poke, { capture: true, passive: true });
    // 탭 · 창이 다시 보이면 다시 그린다 — 다른 창(VS Code 등)이 크롬을 덮으면 탭이 숨김(hidden)이 되고, 그동안 브라우저가 캔버스 내용을 버릴 수 있다.
    // 바뀐 게 있을 때만 그리는 화면이라 돌아와도 빈 채로 남았다(사용자 2026-11-09 「3D 캔버스가 계속 날아간다」 — 그 브라우저 기록: 가려진 동안 그린 장 0)
    const redraw = () => { if (!document.hidden) this.invalidate(true); };
    document.addEventListener('visibilitychange', redraw);
    window.addEventListener('focus', redraw);
    window.addEventListener('pageshow', redraw);
    // 텍스처 · 모델 · HDR 을 다 받으면(비동기 — 입력이 끝난 뒤 도착한다) 다시 그린다
    const lm = THREE.DefaultLoadingManager, prevProgress = lm.onProgress;
    lm.onProgress = (url, loaded, total) => { prevProgress?.(url, loaded, total); this.invalidate(); };
  }

  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.raster.setSize(w, h);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.invalidate();
  }

  /** 창 방향 자동 방위(도) — 마지막 setRoom 기준. 사용자가 돌린 방위와의 차이가 「창 기준 돌림」이다 */
  sunAuto = 0;
  /** 해 — 첫 창 바깥에서 비스듬히 (방위만 — 고도는 설정값 그대로) */
  private autoAzimuth(r: RoomObj, d: Design): number {
    const win = d.openings.find((o) => o.kind === 'window');
    const c = new THREE.Vector3(d.room.w * S / 2, 0, d.room.d * S / 2), p = new THREE.Vector3();
    if (win) {
      const wd = r.walls.find((x) => x.wall === win.wall)!;
      p.copy(wd.p).addScaledVector(wd.n, -6); p.y = 5;
      p.add(new THREE.Vector3(-wd.n.z, 0, wd.n.x).multiplyScalar(2.5));
    } else p.set(c.x + 4, 6, c.z - 5);
    const dv = p.sub(c).normalize();
    return Math.round(THREE.MathUtils.radToDeg(Math.atan2(dv.z, dv.x)));
  }
  /** 창 빛이 지금 창마다 조명인가 — auto 면 저사양에서만 라이트맵만(WindowMode) */
  windowLive(): boolean {
    const m = this.roomCfg.windowMode ?? 'auto';
    return m === 'live' || (m === 'auto' && this.quality !== 'low');
  }
  /** 창 빛 사각 조명 배치. 집 모드 + 창마다 조명이면 집의 창 유리마다(라이트맵 굽기 lightIn 과 같은 묶음 windowGroups), 아니면 부엌 엔진 방의 창만.
   *  사용자 2026-12-03 「창마다 조명 추가하고 성능 저하시 라이트맵 창 빛 굽기로 변경 설정 가능하게해」 — 예전엔 집에 창이 22개여도 실시간 창 빛은
   *  부엌 상자의 작은 창 하나뿐이라 라이트맵이 없는 물체(가구 · 붙박이장 · 소품)가 어두웠다. 집 창 빛은 이미 라이트맵에 굽고(lightIn), 라이트맵 면은
   *  창 조명을 받지 않으므로(shellLightmapNow 조명 목록) 두 번 더해지지 않는다. 조명 개수가 바뀌면 재질 셰이더를 다시 짓는다 — 방식 · 집이 바뀔 때만 */
  private layoutWindowLights(r: RoomObj, d: Design) {
    const wls = this.windowLights.children as THREE.RectAreaLight[];
    let wn = 0;
    if (d.house && this.windowLive()) {
      for (const w of this.houseWindowRects(r)) {
        let l = wls[wn++];
        if (!l) { l = new THREE.RectAreaLight(0xe6edff, WINDOW_NITS, 1, 1); this.windowLights.add(l); }
        delete l.userData.off; l.width = w.w; l.height = w.h;
        // 외벽 바깥면 밖에서 안으로 비춘다 — 라이트맵에 굽는 자리(out)와 같다(사용자 2026-12-03 「위치를 외벽의 창 밖에서 빛을 비추게해」)
        l.position.copy(w.out);
        l.lookAt(w.out.x + w.dir.x, w.out.y, w.out.z + w.dir.z);
      }
    } else {
      for (const o of d.openings) {
        if (o.kind !== 'window') continue;
        const wd = r.walls.find((x) => x.wall === o.wall); if (!wd) continue;
        // 벽 가운데(wd.p)에서 벽 시작까지 — 벽 프레임 t 를 다시 구하지 않고 room 의 벽 프레임 함수로
        const fr = wallLine(d, o.wall); if (!fr) continue;
        const cx = (fr.o[0] + fr.dir[0] * (o.t + o.w / 2)) * S, cz = (fr.o[1] + fr.dir[1] * (o.t + o.w / 2)) * S;
        let l = wls[wn++];
        if (!l) { l = new THREE.RectAreaLight(0xe6edff, WINDOW_NITS, 1, 1); this.windowLights.add(l); }
        delete l.userData.off; l.width = o.w * S; l.height = o.h * S;
        l.position.set(cx + fr.n[0] * 0.02, (o.sill + o.h / 2) * S, cz + fr.n[1] * 0.02);
        l.lookAt(cx + fr.n[0], (o.sill + o.h / 2) * S - 0.35, cz + fr.n[1]);
      }
    }
    // 창이 하나뿐이어도 둘은 둔다(남는 것은 밝기 0 · applyRoom) — 창을 하나 더 놓아도 셰이더를 다시 짓지 않게
    for (; wn < 2; wn++) { let l = wls[wn]; if (!l) { l = new THREE.RectAreaLight(0xe6edff, 0, 0.01, 0.01); this.windowLights.add(l); } l.userData.off = true; l.width = l.height = 0.01; l.position.set(0, -10, 0); }
    while (wls.length > wn) wls[wls.length - 1].removeFromParent();
    if (this.winHelpOn) this.updateWinHelp();
    if (this.lampHelpOn) this.updateLampHelp();
  }
  /** 집 창마다 조명 자리 — 창 모델마다 창 크기 그대로(도면 house3d 가 남긴 winRect — 폭 · 높이 · 창턱, 원점 = 개구부 가운데 · 방 쪽 벽면, z+ = 방 안쪽).
   *  사용자 2026-12-03 「창 크기에 맞춰서 조명 크기를 맞춰서 배치해」 — 예전엔 유리 조각을 0.5m · 3m 칸으로 묶어 창이 쪼개지거나 이웃 창이 합쳐졌다.
   *  c = 가운데(안쪽 면 2cm 안) · look = 비추는 쪽(안쪽 · 부엌 창 조명과 같이 살짝 아래로) · w · h = 창 폭 · 높이(m) */
  private houseWindowRects(r: RoomObj): { c: THREE.Vector3; look: THREE.Vector3; w: number; h: number; out: THREE.Vector3; dir: THREE.Vector3 }[] {
    r.group.updateMatrixWorld(true);
    const res: { c: THREE.Vector3; look: THREE.Vector3; w: number; h: number; out: THREE.Vector3; dir: THREE.Vector3 }[] = [];
    const p = new THREE.Vector3(), q = new THREE.Quaternion();
    r.group.traverse((o) => {
      const wr = o.userData.winRect as { w: number; h: number; sill: number; t?: number; sky?: boolean } | undefined;
      if (!wr || wr.sky === false) return;   // 방과 방 사이 창 — 하늘빛이 없다
      o.getWorldPosition(p); o.getWorldQuaternion(q);
      const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(q).setY(0).normalize();
      const c = p.clone().addScaledVector(dir, 0.02); c.y = p.y + wr.sill + wr.h / 2;
      // out — 같은 창 조명을 라이트맵에 구울 자리: 벽 바깥면 2cm 밖(창틀 · 벽 옆면이 빛을 가린다). 벽 두께를 모르는 예전 도면은 0.2m
      const out = p.clone().addScaledVector(dir, -((wr.t ?? 0.2) + 0.02)); out.y = c.y;
      // 창 면과 평행하게(창 크기 그대로) — 예전 부엌 창 조명처럼 아래로 숙이면 판 위쪽이 방 안으로 튀어나왔다(창 조명 위치 보기, 2026-12-03)
      res.push({ c, look: new THREE.Vector3(c.x + dir.x, c.y, c.z + dir.z), w: Math.max(0.05, wr.w), h: Math.max(0.05, wr.h), out, dir });
    });
    return res;
  }
  /** 창 조명 위치 보기 — 창마다 조명이 놓이는(놓일) 자리를 주황 반투명 판 + 테두리로. 사용자 2026-12-03 「창 조명의 위치와 크기를 보여줘」.
   *  「창마다 조명」을 켜지 않아도 놓일 자리를 같은 계산(houseWindowRects)으로 보인다. 환경맵 찍기 · 라이트맵에는 넣지 않는다 */
  /** 실내 조명 위치 보기 — 집 조명(방마다 메인 · 복도 다운라이트, houseLamps)과 부엌 조명 자리를 원판 + 아래로 40cm 선으로.
   *  켠 조명 = 노랑 · 꺼진 조명(천장 조명 「없음」 등) = 회색. 천장에 가려도 보이게(깊이 무시). 사용자 2026-12-03 「실내 조명도 체크해서 보이고 안보이게 해」 */
  private lampHelp = new THREE.Group();
  private lampHelpOn = false;
  showLampHelp(on: boolean) { this.lampHelpOn = on; this.updateLampHelp(); this.invalidate(true); }
  private updateLampHelp() {
    for (const o of [...this.lampHelp.children]) { o.removeFromParent(); o.traverse((x) => (x as THREE.Mesh).geometry?.dispose()); }
    if (!this.lampHelp.parent) { this.lampHelp.name = 'lamp-help'; this.scene.add(this.lampHelp); }
    if (!this.lampHelpOn || !this.room || !this.design) return;
    const on = (main: boolean) => this.lampK(main) > 0;
    const mk = (c: string) => ({ fill: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthTest: false, depthWrite: false }), line: new THREE.LineBasicMaterial({ color: c, depthTest: false }) });
    const lit = mk('#ffd400'), off = mk('#9a9a9a');
    // 메인 조명은 등기구 모양 그대로 사각형(집 600 × 600 평판 · 부엌 1,140 × 150 긴 평판, 돈 방향 그대로) — 창 조명 위치 보기와 같이(사용자 2026-12-04 「메인조명 형태는 창조명처럼 4각형이어야하지 않아?」). 다운라이트는 원
    const add = (p: THREE.Vector3, r: number | [number, number, number], m: { fill: THREE.Material; line: THREE.Material }) => {
      const d = new THREE.Mesh(typeof r === 'number' ? new THREE.CircleGeometry(r, 24) : new THREE.PlaneGeometry(r[0], r[1]), m.fill); d.rotation.x = Math.PI / 2; if (typeof r !== 'number') d.rotation.z = -r[2]; d.position.copy(p); d.renderOrder = 11; this.lampHelp.add(d);
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, p.clone().setY(p.y - 0.4)]), m.line); ln.renderOrder = 11; this.lampHelp.add(ln);
    };
    // 집 조명 — 라이트맵에만 굽는 조명(실시간 조명이 아니다). 부엌 방의 조명은 아래 부엌 조명이 맡는다
    if (this.design.house) { const H = this.design.room.h * S - 0.03; for (const l of houseLamps(this.design)) add(new THREE.Vector3(l.x * S, H, l.z * S), l.kind === 'main' ? [0.6, 0.6, 0] : 0.06, on(l.kind === 'main') ? lit : off); }
    this.spots().forEach((l, i) => { if (l.userData.off) return; add(l.getWorldPosition(new THREE.Vector3()), l.userData.main ? [1.14, 0.15, this.lampFx.children[i]?.rotation.y ?? 0] : 0.06, l.intensity > 0 ? lit : off); });
  }
  private winHelp = new THREE.Group();
  private winHelpOn = false;
  showWindowLights(on: boolean) { this.winHelpOn = on; this.updateWinHelp(); this.invalidate(true); }
  windowLightRects(): { w: number; h: number; c: number[] }[] {
    if (!this.room || !this.design) return [];
    return this.design.house ? this.houseWindowRects(this.room).map((x) => ({ w: x.w, h: x.h, c: x.out.toArray() })) : [];
  }
  private updateWinHelp() {
    for (const o of [...this.winHelp.children]) { o.removeFromParent(); o.traverse((x) => (x as THREE.Mesh).geometry?.dispose()); }
    if (!this.winHelp.parent) { this.winHelp.name = 'win-light-help'; this.scene.add(this.winHelp); }
    if (!this.winHelpOn || !this.room || !this.design) return;
    const rects = this.design.house ? this.houseWindowRects(this.room).map((x) => ({ c: x.out, look: x.out.clone().add(x.dir), w: x.w, h: x.h }))
      :(this.windowLights.children as THREE.RectAreaLight[]).filter((l) => !l.userData.off).map((l) => ({ c: l.position.clone(), look: l.position.clone().add(l.getWorldDirection(new THREE.Vector3())), w: l.width, h: l.height }));
    const fill = new THREE.MeshBasicMaterial({ color: '#ffb000', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
    const edge = new THREE.LineBasicMaterial({ color: '#ff5a00', depthTest: false });
    for (const r of rects) {
      const g = new THREE.Group(); g.position.copy(r.c); g.lookAt(r.look);
      const pg = new THREE.PlaneGeometry(r.w, r.h);
      g.add(new THREE.Mesh(pg, fill));
      const ln = new THREE.LineSegments(new THREE.EdgesGeometry(pg), edge); ln.renderOrder = 10; g.add(ln);
      // 비추는 방향 — 판 가운데에서 안쪽으로 30cm 선
      const ag = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0.3)]);
      const ar = new THREE.Line(ag, edge); ar.renderOrder = 10; g.add(ar);
      this.winHelp.add(g);
    }
  }
  /** 창 방식이 바뀌었으면(설정 · 자동이면 성능 단계) 창 조명을 다시 놓는다 */
  private relayoutWindows() {
    if (!this.room || !this.design) return;
    const n0 = this.windowLights.children.length;
    this.layoutWindowLights(this.room, this.design);
    this.applyRoom();
    if (this.windowLights.children.length !== n0) this.envDirty = true;
    this.invalidate(true);
  }
  setRoom(r: RoomObj, d: Design) {
    this.liveRoom = false;
    const ghosted = this.ghostOrig.size > 0;
    if (ghosted) this.ghost(false);
    const old = this.room;
    if (old) this.scene.remove(old.group);
    this.room = r;
    this.scene.add(r.group);
    if (old && old !== r) this.disposeRoom(old);
    if (this.lines) this.applyLines();
    this.sceneChanged();
    // 해 — 첫 창 바깥에서 비스듬히
    const c = new THREE.Vector3(d.room.w * S / 2, 0, d.room.d * S / 2);
    this.sun.target.position.copy(c);
    // 집이면 거실 창 바깥 쪽(사용자 2026-12-09 「거실창 방향으로 각도를 자동 조절해서 적용해」) — 거실 · 바깥 창이 없으면 예전처럼 부엌 창에서 SUN_TURN 만큼
    const lw = d.house ? livingWindow(d.house) : null;
    this.sunAuto = lw ? sunAzimuthFrom(lw.dir) : this.autoAzimuth(r, d);
    if (!this.sunUser) this.sunCfg.azimuth = this.sunAuto + (lw ? 0 : SUN_TURN);
    // 창 빛 — 창마다 안쪽을 비추는 사각 조명(하늘 산란광). 실사 모드에선 끈다(경로 추적은 하늘을 직접 본다)
    // 조명 물체는 그대로 두고 자리 · 크기만 옮긴다 — 새로 만들면 조명 번호(id)가 바뀌어 장면의 모든 재질 셰이더를 다시 지었다(three LightsNode 캐시 키 = 조명 id).
    //   공간을 바꿀 때마다 그래픽 처리가 수 초 멈추고 그동안 3D 가 검게 깜빡였다(사용자 2026-11-10 「공간 변화가 생기면 검게 깜빡」). 창 개수가 바뀔 때만 더하고 뺀다
    this.layoutWindowLights(r, d);
    // 해 그림자 범위 — 부엌만이 아니라 거실 · 벽 너머 공간까지 방 전체. 예전엔 부엌 크기만 덮어 그 밖(거실)은 그림자가 없어
    // 벽을 뚫은 것처럼 햇빛이 들었다(사용자 지적 2026-11-05)
    const bb = new THREE.Box3().setFromObject(r.group);
    let ext = 0;
    for (const x of [bb.min.x, bb.max.x]) for (const z of [bb.min.z, bb.max.z]) ext = Math.max(ext, Math.hypot(x - c.x, z - c.z));
    ext += 0.3;
    const cam = this.sun.shadow.camera;
    cam.left = cam.bottom = -ext; cam.right = cam.top = ext; cam.near = 0.5; cam.far = 12 + ext * 2; cam.updateProjectionMatrix();
    SUN_RANGE.value = cam.far - cam.near; SUN_FRUSTUM.value = ext * 2;
    // 넓어진 만큼 해상도도 — 텍셀이 너무 커지지 않게(방 전체 ~14m 에 4096 → 3.5mm)
    this.sunMapWant = ext > 5 ? 4096 : 2048;
    const ms = Math.min(this.sunMapWant, QUALITY_TIERS[this.quality].shadow);
    if (this.sun.shadow.mapSize.x !== ms) this.resizeShadow(this.sun.shadow, ms);
    // 천장 조명 — 격자 다운라이트. 지금은 끔(사용자: 천장 조명 일단 다 빼) — 다시 켜려면 CEILING_LAMPS
    // 격자는 늘 3×3 — 방 크기(1.4m 마다 하나)로 개수를 정하면 방 크기를 바꿀 때 조명 개수가 바뀌어 모든 재질 셰이더를 다시 지었다(수 초 멈춤 · 검게 깜빡, 2026-11-10).
    //   방 전체 빛의 양은 예전 규칙과 같게 하나당 밝기를 (예전 개수 / 9)배 — 기본 방(4200×3600)은 예전 그대로 3×3 · 1배
    const nx = 3, nz = 3, flux = Math.max(2, Math.round(d.room.w / 1400)) * Math.max(2, Math.round(d.room.d / 1400)) / (nx * nz);
    // 실내 조명 — 붙박이장 플래너와 같은 구성: 천장 가운데 메인 조명(그림자 · 반각 63°) + 격자 다운라이트(그림자 없음 → 공간 라이트맵에 굽는다).
    // 세기 = 조명 패널 「실내 조명」 × 기준 칸델라. 끌 때도 숨기지 않고 밝기만 0(조명 개수가 바뀌면 모든 재질 셰이더를 다시 짓는다)
    const H = d.room.h * S - 0.02;
    const spot = (x: number, z: number, cd: number, angle: number, penumbra: number, shadow: boolean) => {
      const l = new THREE.SpotLight(0xffffff, cd, 0, angle, penumbra, 2);
      l.position.set(x, H, z); l.target.position.set(x, 0, z); l.userData.cd = cd;
      l.castShadow = shadow;
      // 그림자 맵은 바뀔 때만, 그리고 켜져 있을 때만(frame) — three 는 castShadow 면 밝기 0 이어도 매 프레임 그림자 맵을 그린다
      if (shadow) { const lm = QUALITY_TIERS[this.quality].lampShadow; l.shadow.mapSize.set(lm, lm); l.shadow.camera.near = 0.1; l.shadow.camera.far = 8; l.shadow.bias = -0.0005; l.shadow.normalBias = 0.02; l.shadow.camera.layers.enableAll(); l.shadow.autoUpdate = false; }
      this.lamps.add(l, l.target);
      return l;
    };
    // 창 빛과 같은 까닭으로 조명 물체는 다시 쓴다 — 개수(방 크기에 따른 격자)가 같으면 자리만 옮기고(그림자는 invalidate(true) 로 다시), 바뀔 때만 새로 짓는다
    // 자리는 설계에서(lampSpot — 기본: 가운데 메인 + 3×3 격자, 사용자가 옮겼으면 그 자리). 순서 = 등기구(lampFx) 번호
    const want: [number, number, number, number, number, boolean][] = Array.from({ length: LAMP_COUNT }, (_, i) => {
      const q = lampSpot(d, i);
      return i === 0 ? [q.x * S, q.z * S, MAIN_CD, 1.1, 0.7, true] : [q.x * S, q.z * S, DOWNLIGHT_CD * flux, 0.75, 0.6, false];
    });
    const have = this.lamps.children.filter((o): o is THREE.SpotLight => (o as THREE.SpotLight).isSpotLight);
    if (have.length === want.length && have.every((l, i) => l.castShadow === want[i][5])) {
      have.forEach((l, i) => { const [x, z, cd, angle, penumbra] = want[i]; l.position.set(x, H, z); l.target.position.set(x, 0, z); l.angle = angle; l.penumbra = penumbra; l.userData.cd = cd; });
    } else {
      for (const l of have) l.dispose();
      this.lamps.clear();
      for (const [x, z, cd, angle, penumbra, shadow] of want) { const l = spot(x, z, cd, angle, penumbra, shadow); if (shadow) l.userData.main = true; }
    }
    void CEILING_LAMPS;
    // 회전 · 기울기(비추는 방향)와 등기구 자리
    for (let i = 0; i < LAMP_COUNT; i++) this.setLamp(i, lampSpot(d, i), d.room.h);
    // 공간 면(벽 · 바닥 · 천장) 표시 — 금속성 1/255. 라이트맵이 덮는 자리엔 화면 그늘 · 간접광을 겹치지 않는다(raster.ts)
    r.group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && /^(floor|living-floor|ceiling|wall-|house-floor|house-wall)/.test(m.name)) for (const mt0 of [m.material].flat() as THREE.MeshStandardMaterial[]) if (!mt0.metalness) mt0.metalness = SPACE_FLAG; });
    // 벽 그림자는 빛 쪽 면(바깥면)으로 — three 기본(뒷면 = 실내 쪽 면)이면 벽 · 바닥 · 벽끼리 만나는 모서리에서 그림자 보정(바이어스)만큼
    // 그림자가 밀려 실내에 가는 빛줄이 샜다(닫힌 방 시험 — 해만 켜도 모서리 · 바닥 경계가 밝아짐). 붙박이장 플래너와 같은 처리.
    //   집 벽(house-wall · house-out · house-solid)도 — 이름이 달라 빠져 있어, 낮은 해가 벽 모서리 틈으로 들어와 창 없는 벽 밑에 긴 햇빛 줄이 생겼다
    //   (사용자 2026-11-23 「햇빛이 이상하게 맺히는데 왜 전혀 다른곳에 생기지?」 — 바깥면으로 바꾸면 줄이 사라지고 창 햇빛은 그대로)
    r.group.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && /^(wall-|house-(wall|out|solid))/.test(m.name)) for (const mt0 of [m.material].flat()) if (mt0.shadowSide !== THREE.FrontSide) { mt0.shadowSide = THREE.FrontSide; mt0.needsUpdate = true; } });
    this.design = d;
    // 새 방 공간 면 — 앞 라이트맵의 면별 평균 밝기로 바로 단다. 예전엔 굽는 몇 초 동안 라이트맵 없이(다른 빛으로) 보였다가 다 구우면 확 바뀌어 깜빡였다
    //   (사용자 2026-11-10). 다 구우면 bakeAO 가 'fade' 로 이어받아 LM_FADE_MS 에 걸쳐 라이트맵으로
    if (old !== r && this.mode === 'raster' && this.raster.post.spaceAO && this.raster.kind === 'webgpu') { const pv = provisionalSpaceAO(r.group); if (pv) this.shellLightmapNow(pv.meshes, pv.tex, pv.avg, 'prov'); }
    this.applySun(); this.applyRoom();
    if (ghosted) this.ghost(true);
    this.depthWindow();
    this.envDirty = true;
    this.scheduleSpaceAO();
    this.invalidate(true);
  }
  private design?: Design;
  /** 옛 방 놓기 — 방은 그릴 때마다 형상 · 재질 · 텍스처(바닥 · 벽지)를 새로 만든다(창을 끄는 동안엔 매 프레임). 라이트맵 사본은 원본으로 되돌린 뒤
   *  사본만 놓는다(사본은 원본 텍스처 · 공간 라이트맵을 빌려 쓴다) */
  private disposeRoom(old: RoomObj) {
    const origOf = new Map<THREE.Material, THREE.Material>();
    this.lmMats.forEach((c, o) => origOf.set(c, o));
    old.group.traverse((o) => { const m = o as THREE.Mesh; const orig = m.material ? origOf.get(m.material as THREE.Material) : undefined; if (orig) m.material = orig; });
    // 부엌 장 사본은 남긴다 — 장은 방과 따로 그대로 있다(라이트맵을 못 이으면 clearSpaceAO 가 원래 재질로 되돌린다)
    for (const [o, c] of [...this.lmMats]) { if (this.lmK.has(c)) continue; c.dispose(); this.lmMats.delete(o); this.lmAvg.delete(c); }
    disposeTree(old.group);
  }

  /* ───────── 반사 범위 — 반사는 장면을 한 번 더 그린다(집 전체에서 고품질 그리기 호출의 절반 — 2026-11-25 실측: 반사를 끄면 814 → 397).
   *  반사에 비칠 수 없거나 비쳐도 안 보이는 물체는 반사를 그리는 동안 숨긴다(사용자 2026-11-26 「남은 작업 진행해」 — 저사양 60프레임):
   *   · 상판 반사 — 부엌 공간(벽 없이 이어진 방들) 것만. 벽 너머 방은 상판에 비칠 수 없다
   *  문 · 창 · 벽 윗면 · 바깥 면처럼 공간에 걸친 것, 어느 공간인지 모르는 것은 늘 그린다. 시험용 ?reflall 이면 전부 ───────── */
  private unitSpace = new WeakMap<THREE.Object3D, string>();
  private houseSpaceList() { return (this.room?.group.getObjectByName('house')?.userData.spaces ?? []) as { id: string; rooms: string[]; polys: [number, number][][]; kitchen: boolean }[]; }
  /** 부엌이 든 공간 */
  private kitchenSpace(): string | null { return this.houseSpaceList().find((s) => s.kitchen)?.id ?? null; }
  /** keep 공간 밖의 물체(반사를 그리는 동안 숨길 것) */
  private reflOutside(keep: string | null): THREE.Object3D[] {
    const out: THREE.Object3D[] = [];
    if (!keep || !this.room || REFL_ALL) return out;
    const spaces = this.houseSpaceList();
    if (!spaces.length) return out;
    const ofRoom = (rid?: string) => (rid ? spaces.find((s) => s.rooms.includes(rid))?.id : undefined) ?? '';
    const box = new THREE.Box3(), c = new THREE.Vector3();
    const at = (o: THREE.Object3D) => { box.setFromObject(o); if (box.isEmpty()) return ''; box.getCenter(c); return spaces.find((s) => s.polys.some((pl) => inPoly(pl, c.x, c.z)))?.id ?? ''; };
    const idOf = (o: THREE.Object3D, how: () => string) => { let v = this.unitSpace.get(o); if (v === undefined) this.unitSpace.set(o, v = how()); return v; };
    const g = this.room.group;
    // 방에 딸린 면(바닥 · 천장 · 합친 벽 면 · 합치지 않은 벽 조각) — 그 방의 공간
    for (const o of g.getObjectByName('house')?.children ?? []) {
      if (!o.visible || !o.layers.test(this.camera.layers)) continue;
      const rid = (o.userData.houseRoom ?? o.userData.mergedRoom) as string | undefined;
      if (!rid) continue;
      const sid = idOf(o, () => ofRoom(rid));
      if (sid && sid !== keep) out.push(o);
    }
    // 설비 · 조명 기구 — 놓인 자리의 공간
    for (const gname of ['house-devices', 'house-lamps', 'house-bath']) for (const o of g.getObjectByName(gname)?.children ?? []) {
      if (!o.visible) continue;
      const sid = idOf(o, () => at(o));
      if (sid && sid !== keep) out.push(o);
    }
    // 방 붙박이장 — 그 방의 공간
    for (const o of g.getObjectByName('house-wardrobes')?.children ?? []) {
      if (!o.visible) continue;
      const sid = idOf(o, () => ofRoom(o.userData.wardRoom as string | undefined));
      if (sid && sid !== keep) out.push(o);
    }
    // 부엌 장 — 부엌 공간
    const ks = this.kitchenSpace();
    if (this.kitchen?.visible && ks && ks !== keep) out.push(this.kitchen);
    return out;
  }
  /* ───────── 상판 반사 — 대리석 · 엔지니어드 스톤 상판 윗면에 방이 비친다(실시간 WebGPU). 상판 아래로 뒤집은 카메라로 방을 한 번 더 그린다, 높이 910 면 ─────────
   * 사용자 지시 2026-11-06 「대리석 상판들도 텍스쳐에 따라서 반사값을 적용」 — 상판 종류마다 세기 · 흐림이 다르다(counterGloss).
   * 후처리 「상판 반사」는 전체 배율(0 = 끔). 윗면에만 — 옆면 · 다른 높이 판(식탁형 아일랜드 등)엔 얹지 않는다 */
  private counterRefl: { node: { dispose(): void }; target: THREE.Object3D; tex: ReturnType<typeof reflector> } | null = null;
  /** 상판 원래 재질 → 반사를 얹은 노드 사본(세기 유니폼 · 종류별 기본 세기) */
  private counterNode = new Map<THREE.Material, { mat: MeshPhysicalNodeMaterial; amt: ReturnType<typeof uniform>; base: number }>();
  private counterOrig(m: THREE.Material) { for (const [o, c] of this.counterNode) if (c.mat === m) return o; return undefined; }
  private counters() {
    const out: THREE.Mesh[] = [];
    this.kitchen?.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.name === 'counter') out.push(o as THREE.Mesh); });
    return out;
  }
  /** 상판 종류별 [반사 세기, 흐림] — 광을 낸 마블이 가장 또렷하고, 콘크리트 느낌 · 스테인리스(헤어라인)는 흐리다 */
  private static counterGloss(name: string): [number, number] {
    if (/마블/.test(name)) return [0.35, 0.08];
    if (/글램/.test(name)) return [0.3, 0.12];
    if (/콘크리트/.test(name)) return [0.08, 0.45];
    if (/HS스톤/.test(name)) return [0.2, 0.15];
    if (/테라조/.test(name)) return [0.15, 0.25];
    if (/스테인/.test(name)) return [0.2, 0.6];
    return [0.12, 0.3];
  }
  private applyCounterReflection() {
    const k = this.raster.post.counterRefl ?? 0;
    const on = this.mode === 'raster' && this.raster.kind === 'webgpu' && k > 0;
    const counters = this.counters();
    if (!on) {
      for (const m of counters) { const o = this.counterOrig(m.material as THREE.Material); if (o) m.material = o; }
      if (this.counterRefl) { this.counterRefl.target.removeFromParent(); this.counterRefl.node.dispose(); this.counterRefl = null; }
      for (const c of this.counterNode.values()) c.mat.dispose();
      this.counterNode.clear();
      return;
    }
    for (const mesh of counters) {
      const cur = mesh.material as THREE.Material;
      mesh.material = this.counterCopy(this.counterOrig(cur) ?? cur, k);
    }
    this.invalidate();
  }
  /** 상판 재질(원래 것 · 라이트맵 사본)에 반사를 얹은 사본 — 없으면 만들고 세기 · 라이트맵을 맞춘다. 라이트맵을 입히기 전 미리 짓기(lmPrewarm)도 이것으로 짓는다 */
  private counterCopy(orig: THREE.Material, k: number): MeshPhysicalNodeMaterial {
      const r = this.counterReflNode();
      let c = this.counterNode.get(orig);
      if (!c) {
        const mat = new MeshPhysicalNodeMaterial();
        for (const key of Stage.LM_KEYS) if ((orig as any)[key] !== undefined) (mat as any)[key] = (orig as any)[key];
        mat.name = orig.name;
        const [base, blur] = Stage.counterGloss(orig.name);
        const amt = uniform(base * k);
        const cos = normalView.dot(positionViewDirection).abs().clamp(0, 1);
        const fres = float(1).sub(cos).pow(5).mul(0.94).add(0.06);
        // 윗면만 — 위를 보는 면 · 높이 910 근처
        const top = smoothstep(0.9, 0.98, normalWorld.y).mul(step(abs(positionWorld.y.sub(COUNTER_TOP * S)), 0.006));
        mat.emissiveNode = r.tex.level(float(blur * 6)).rgb.mul(fres).mul(amt).mul(top);
        c = { mat, amt, base };
        this.counterNode.set(orig, c);
      }
      c.amt.value = c.base * k;
      // 공간 라이트맵 사본 위에 반사를 얹었으면 라이트맵 · 조명 묶음 · 표시도 같이 — 예전엔 반사가 켜지면 상판을 라이트맵에서 뺐다
      //   (사용자 2026-11-17 「상판도 해줘」)
      const lo = orig as THREE.MeshStandardMaterial & { lightsNode?: unknown; setupLightMap?: unknown }, cm = c.mat as unknown as THREE.MeshStandardMaterial & { lightsNode?: unknown; setupLightMap?: unknown };
      if (lo.lightMap && cm.lightMap !== lo.lightMap) {
        cm.lightMap = lo.lightMap; cm.lightMapIntensity = lo.lightMapIntensity; cm.lightsNode = lo.lightsNode; cm.setupLightMap = lo.setupLightMap;
        cm.metalness = lo.metalness; cm.envMapIntensity = lo.envMapIntensity; cm.needsUpdate = true;
      } else if (lo.lightMap) cm.lightMapIntensity = lo.lightMapIntensity;
      return c.mat;
  }
  private counterReflNode() {
    if (this.counterRefl) return this.counterRefl;
    const target = new THREE.Object3D(); target.name = 'counter-mirror';
    target.position.set(0, COUNTER_TOP * S + 0.0005, 0); target.rotation.x = -Math.PI / 2;
    this.scene.add(target);
    const tex = reflector({ resolutionScale: 0.5, target, generateMipmaps: true });
    const base = (tex as unknown as { reflector: { updateBefore(f: { camera: THREE.Camera; frameId: number }): void } }).reflector;
    // 화면 카메라로 그릴 때만, 프레임에 한 번(three 기본은 그림자 지도 · 환경맵을 그릴 때마다 다시 그린다). 그리는 동안 상판(읽기 · 쓰기 충돌)과 투과 재질(공용 화면 복사 텍스처 크기 충돌)은 숨긴다
    const orig = base.updateBefore.bind(base);
    let last = -1;
    base.updateBefore = (frame) => {
      if (this.reflHold || (this.renderer as unknown as { _isPreCompiling?: boolean })._isPreCompiling) return false as never;   // 미리 짓는 중(render/prep.ts) — 지금 걸린 대상 · MRT 위에서 방을 그리지 않는다
      if (frame.camera !== this.camera || last === frame.frameId) return;
      if (this.moving && (this.reflShed ? this.renders % 4 !== 2 : (this.renders & 1) === 1)) return;   // 움직이는 동안은 두 장에 한 번, 느린 기기는 네 장에 한 번. 멈추면 매 장
      last = frame.frameId;
      const hide: THREE.Object3D[] = this.counters();
      this.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.visible && hasTransmission(o as THREE.Mesh)) hide.push(o); });
      hide.push(...this.reflOutside(this.kitchenSpace()));   // 상판에는 부엌 공간(벽 없이 이어진 방들) 것만 비친다
      const was = hide.map((o) => o.visible);
      for (const o of hide) o.visible = false;
      try { orig(frame); } finally { hide.forEach((o, i) => { o.visible = was[i]; }); }
    };
    this.counterRefl = { node: tex, target, tex };
    return this.counterRefl;
  }

  /* ───────── 실내 환경맵 — 방 가운데서 큐브맵을 찍어 환경광 · 반사로(붙박이장 플래너와 같은 방식).
   *  찍을 때 앞서 찍은 환경맵이 벽을 밝히므로 두 번 찍으면 벽에서 튄 빛(1차 반사광)까지 담긴다 ───────── */
  private envCube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
  private envCam = new THREE.CubeCamera(0.05, 30, this.envCube);
  private envRT: THREE.RenderTarget | null = null;
  private envDirty = true;
  private envAt = 0;
  /** 환경맵 찍기는 한 프레임에 큐브 한 면씩 — 예전엔 한 번에(부엌 12면 + 걸러내기 2번, 공간마다 6면 + 1번) 찍어 굽기가 끝날 때마다 0.12 ~ 0.24초,
   *  이어서 공간마다 0.04 ~ 0.2초씩 화면이 멈췄다(2026-11-26 실측 — 사용자 「저사양에서의 최대성능 60프레임」). 찍는 동안 화면은 앞서 쓰던 환경맵 그대로.
   *  id = 공간(null 이면 부엌 = 장면 환경맵), face 0 ~ 5 = 큐브 면 · 6 = 걸러내기(PMREM) */
  private envJob: { id: string | null; pos: THREE.Vector3; pass: number; passes: number; face: number; ms: number } | null = null;
  /** 부엌 환경맵 첫 번째 찍기 결과 — 두 번째 찍기가 읽는다(화면이 쓰는 환경맵은 다 찍은 뒤에 바꾼다) */
  private envTmp: THREE.RenderTarget | null = null;
  /** 부엌(장면) 환경맵을 찍은 자리 — 빛 탐침의 기준. 예전엔 큐브 카메라 자리를 읽어, 공간 환경맵을 찍은 뒤엔 마지막 공간 자리가 기준이 됐다 */
  private envPos = new THREE.Vector3();
  /** 장면 환경맵 노드(WebGPU) — 노드 하나를 장면에 고정하고 그 안의 텍스처만 바꾼다. three 는 장면 환경맵(텍스처)이 바뀌면 셰이더 캐시 키가 달라
   *  같은 재질을 새로 짓는다 — 예전엔 처음 찍을 때 환경맵이 없음 → 임시 → 최종으로 바뀌었다. 키가 하나여야 미리 지은 셰이더(warm)를 그대로 쓴다 */
  private envFix: ReturnType<typeof pmremTexture> | null = null;
  private setSceneEnv(tex: THREE.Texture | null) {
    this.scene.environment = tex;
    const sc = this.scene as THREE.Scene & { environmentNode: unknown };
    // PMREM 으로 걸러 둔 실내 환경맵만 — 하늘(경로 추적 등)은 원래 방식(scene.environment)
    if (!tex || this.raster.kind !== 'webgpu' || tex.mapping !== THREE.CubeUVReflectionMapping) { sc.environmentNode = null; return; }
    if (!this.envFix) this.envFix = pmremTexture(tex);
    else if (this.envFix.value !== tex) this.envFix.value = tex;
    sc.environmentNode = this.envFix;
  }
  /** 처음 — 빈(검은) 환경맵을 만들어 걸어 둔다. 장면 환경맵이 처음부터 이 하나라 미리 짓기 · 찍기 · 다 찍은 뒤가 같은 셰이더를 쓴다 */
  private ensureEnv() {
    if (this.envRT || !this.raster.ready) return;
    this.envRT = this.raster.pmremFromCubemap(this.envCube.texture, null);
    this.setSceneEnv(this.envRT.texture);
  }
  /** 아직 한 번도 다 찍지 않았다 — 처음은 한 번에 다 찍는다(아래 updateEnv) */
  private envFirst = true;
  /** 처음 열 때 셰이더 · 파이프라인 미리 짓기 — 처음 그리는 프레임이 재질마다 셰이더를 한꺼번에 지어 노트북에서 화면이 26초 멈췄다
   *  (2026-12-03 노트북 실측 · 이 PC CPU 4배 느림 재현 23.9초 — 그중 셰이더 짓기 · 파이프라인 · 첫 그리기). three compileAsync 는 물체마다 쉬어 가며 짓는다.
   *  짓는 동안은 그리지 않는다(그리기가 같은 재질을 한 프레임에 몰아 지으면 소용없다). 환경맵 큐브 여섯 면(기본 문맥) + 화면 패스(MRT) 두 벌 */
  private warmJob: Promise<void> | null = null;
  private warmed = false;
  /** 미리 짓기가 끝나길 기다리는 쪽(라이트맵 굽기) — 셰이더는 GPU 프로세스가 CPU 로 짓는데, 굽기 작업자 12개가 같이 돌면 미리 짓기가 느려진다 */
  private warmWaiters: (() => void)[] = [];
  private warmWait(): Promise<void> {
    if (this.warmed || this.raster.kind !== 'webgpu') return Promise.resolve();
    return new Promise((ok) => this.warmWaiters.push(ok));
  }
  /** 반사(바닥 · 상판)는 첫 화면을 보여 준 뒤에 짓는다 — 첫 화면 전에 다 지으면 화면이 2 ~ 6초 늦게 떴다(2026-12-22 실측). 짓는 동안은 반사 없이 그린 첫 장을 그대로 두고 새로 그리지 않는다
   *  (메뉴는 움직인다). 0 = 아직 · 1 = 첫 장을 그렸다 · 2 = 짓는 중 · 3 = 끝 */
  private reflHold = false;
  private reflStep: 0 | 1 | 2 | 3 = 0;
  private warmCam: THREE.PerspectiveCamera | null = null;
  private warmReflLater() {
    this.reflStep = 2;
    const t0 = performance.now();
    void this.warmReflector(this.warmCam!).catch((e) => console.warn('[성능] 반사 미리 짓기 실패 — 그릴 때 짓는다', e)).finally(() => {
      this.reflStep = 3; this.reflHold = false; this.warmCam = null; this.invalidate(true);
      console.info(`[성능] 반사 미리 짓기 ${Math.round(performance.now() - t0)}ms`);
    });
  }
  private async warm() {
    const t0 = performance.now();
    const r = this.renderer as unknown as { getRenderTarget(): unknown; setRenderTarget(t: unknown, face?: number): void; compileAsync(s: THREE.Object3D, c: THREE.Camera): Promise<void> };
    this.ensureEnv();
    // 집 전체가 들어오는 카메라 하나로 — 셰이더 캐시 키는 카메라와 상관없고(시야 밖 물체를 빼는 데만 쓴다), 큐브 여섯 면을 따로 돌면
    //   물체마다 쉬어 가는 비용이 여섯 배라 고품질 · 창 조명 21개에서 45초 걸렸다(2026-12-03)
    const box = new THREE.Box3().setFromObject(this.scene), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    //   원근 카메라여야 한다 — three 는 카메라가 정사영이면 셰이더를 따로 짓는다(보는 방향 계산이 다르다). 예전엔 정사영으로 지어 두고 화면(원근)이
    //   처음 그릴 때 큰 셰이더 27개를 다시 지어 3.4초 멈췄다(2026-12-08 실측). 집 위에서 시야 60° 로 집 전체가 들어오는 높이
    const half = Math.max(sz.x, sz.z) / 2 + 1, h = half / Math.tan(THREE.MathUtils.degToRad(30)) + 1;
    const cam = new THREE.PerspectiveCamera(60, 1, 0.05, h + sz.y + 40);
    cam.position.set(c.x, box.max.y + h, c.z); cam.up.set(0, 0, -1); cam.lookAt(c.x, box.min.y, c.z); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
    // 모든 층 — 화면에서만 숨긴 면(숨김 층: 카메라 쪽 벽 · 위에서 본 천장 · 지붕 그림자)도 환경맵 카메라는 그리고, 화면도 카메라를 돌리면 다시 그린다.
    //   기본 층만 보면 이것들이 빠져 처음 그릴 때 따로 지었다(2026-12-08)
    cam.layers.enableAll();
    this.warmCam = cam;
    // 짓는 사이 늦게 들어온 물체(문 · 장 모델을 다 받기 전에 시작한다)가 있으면 한 번 더 — 이미 지은 건 캐시라 새 것만 짓는다. 최대 3번
    const seen = () => { let n = 0; this.scene.traverseVisible((o) => { if ((o as THREE.Mesh).isMesh || (o as THREE.Line).isLine) n++; }); return n; };
    let reps = 0, tEnv = 0, tView = 0, rounds = 0;
    for (; rounds < 3; rounds++) {
      this.applyCounterReflection();   // 상판은 반사를 얹은 채로 짓는다 — 나중에 얹으면 그때 다시 짓는다
      const n0 = seen(), ta = performance.now();
      // 대상은 다 지을 때까지 그대로 — three 는 셰이더를 지을 때(비동기) 렌더러의 지금 대상을 읽는다(색 공간 · 출력 형식)
      const rt0 = r.getRenderTarget();
      // 대표 물체를 여러 줄로 동시에(render/warm.ts) — 예전엔 파이프라인을 하나씩 지어 38초(2026-12-08)
      try { r.setRenderTarget(this.envCube, 0); reps += (await warmParallel(r, this.scene, cam)).reps; } finally { r.setRenderTarget(rt0); }
      const tb = performance.now();
      await this.raster.warm?.(cam);
      tEnv += tb - ta; tView += performance.now() - tb;
      if (seen() === n0) break;
    }
    console.info(`[성능] 셰이더 미리 짓기 ${Math.round(performance.now() - t0)}ms (환경맵 ${Math.round(tEnv)} · 화면 ${Math.round(tView)} · 대표 물체 ${reps} · ${rounds + 1}번)`);
  }
  /** 상판 반사(reflector)가 방을 한 번 더 그리는 조건으로 — 반사 텍스처 하나(HalfFloat · MRT 없음), 장면 패스 안이라 톤매핑 끔 · 작업 색 공간
   *  (three ReflectorNode.updateBefore). 안 지어 두면 처음 반사를 그릴 때 큰 셰이더를 화면을 멈춘 채 지었다(첫 프레임 0.5초 · 8초 뒤 2.1초, 2026-12-08) */
  private async warmReflector(cam: THREE.Camera) {
    if (!this.counterRefl) return;
    const r = this.renderer as unknown as { getRenderTarget(): unknown; setRenderTarget(t: unknown): void; getMRT(): unknown; setMRT(m: unknown): void; toneMapping: THREE.ToneMapping; outputColorSpace: string; compileAsync(s: THREE.Object3D, c: THREE.Camera, t?: THREE.Scene | null): Promise<unknown> };
    const rt = new THREE.RenderTarget(1, 1, { type: THREE.HalfFloatType });
    const rt0 = r.getRenderTarget(), mrt0 = r.getMRT(), tm0 = r.toneMapping, cs0 = r.outputColorSpace;
    r.setMRT(null); r.setRenderTarget(rt); r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.ColorManagement.workingColorSpace;
    try { await atDepth(r, passDepth(!!this.raster.post.traa) + 1, () => warmParallel(r, this.scene, cam)); } finally { r.setRenderTarget(rt0); r.setMRT(mrt0); r.toneMapping = tm0; r.outputColorSpace = cs0; rt.dispose(); }
  }
  private updateEnv() {
    if (this.mode !== 'raster' || !this.raster.ready || !this.design) return;
    this.envDirty = false; this.envAt = performance.now();
    this.ensureEnv();
    const d = this.design;
    this.envPos.set(d.room.w * S / 2, 1.3, d.room.d * S / 2);
    // 매번 처음부터 두 번만 — 이전 환경맵 위에 계속 찍으면 하얀 닫힌 방에서 빛이 끝없이 불어난다(붙박이장 실측)
    this.envJob = { id: null, pos: this.envPos.clone(), pass: 0, passes: 2, face: 0, ms: 0 };
    this.spaceEnvTodo = [];   // 공간 것은 부엌 것이 끝난 뒤 다시 채운다(envDone)
    // 처음(아직 쓸 환경맵이 없다)은 한 번에 다 찍는다 — 나눠 찍으면 그동안 환경광이 없어 방이 까맣게 보인다(가려진 탭처럼 프레임이 드문 때는 오래)
    if (this.envFirst) while (this.envJob?.id === null) this.envStep();
  }
  /** 큐브 한 면 그리기 — three CubeCamera.update 의 한 면 */
  private envFace(i: number) {
    const cam = this.envCam as unknown as { coordinateSystem: unknown; updateCoordinateSystem(): void; activeMipmapLevel: number; children: THREE.Object3D[]; updateMatrixWorld(force?: boolean): void };
    const r = this.renderer as unknown as { coordinateSystem: unknown; reversedDepthBuffer?: boolean; autoClear: boolean; xr: { enabled: boolean }; getRenderTarget(): unknown; getActiveCubeFace(): number; getActiveMipmapLevel(): number;
      setRenderTarget(t: unknown, face?: number, mip?: number): void; clearDepth(): void; render(s: THREE.Scene, c: THREE.Camera): void };
    cam.updateMatrixWorld(true);
    if (cam.coordinateSystem !== r.coordinateSystem) { cam.coordinateSystem = r.coordinateSystem; cam.updateCoordinateSystem(); }
    const rt0 = r.getRenderTarget(), f0 = r.getActiveCubeFace(), m0 = r.getActiveMipmapLevel(), xr = r.xr.enabled;
    r.xr.enabled = false;
    try {
      r.setRenderTarget(this.envCube, i, cam.activeMipmapLevel);
      if (r.reversedDepthBuffer && r.autoClear === false) r.clearDepth();
      guarded(r, { scene: this.scene }, () => r.render(this.scene, cam.children[i] as THREE.Camera));
    } finally { r.setRenderTarget(rt0, f0, m0); r.xr.enabled = xr; }
  }
  /** 찍기 한 걸음 — 큐브 한 면, 여섯 면 뒤엔 걸러내기 */
  private envStep() {
    const j = this.envJob!, t0 = performance.now();
    if (j.face < 6) {
      const sel = this.selBox, selWas = sel?.visible ?? false; if (sel) sel.visible = false;
      const helpWas = this.winHelp.visible, lampHelpWas = this.lampHelp.visible; this.winHelp.visible = false; this.lampHelp.visible = false;   // 창 조명 위치 보기는 환경맵에 찍지 않는다
      const envWas = this.scene.environment, kWas = this.scene.environmentIntensity;
      // 부엌 것 — 첫 번째는 환경맵 없이(세기 0 — 환경맵을 빼면 셰이더가 달라진다), 두 번째는 첫 번째 결과로(빛이 한 번 더 돈다). 공간 것은 지금 장면 환경맵 그대로
      if (j.id === null) { if (j.pass === 0) this.scene.environmentIntensity = 0; else this.setSceneEnv(this.envTmp!.texture); }
      this.envCam.position.copy(j.pos);
      try { this.envFace(j.face); } finally { if (j.id === null) { this.setSceneEnv(envWas); this.scene.environmentIntensity = kWas; } if (sel) sel.visible = selWas; this.winHelp.visible = helpWas; this.lampHelp.visible = lampHelpWas; }
      j.face++;
    } else {
      this.envCube.texture.needsPMREMUpdate = true;
      if (j.id === null) {
        if (j.pass + 1 < j.passes) { this.envTmp = this.raster.pmremFromCubemap(this.envCube.texture, this.envTmp); j.pass++; j.face = 0; }
        else { this.envRT = this.raster.pmremFromCubemap(this.envCube.texture, this.envRT); this.envJob = null; this.envDone(); }
      } else {
        this.spaceEnv.set(j.id, this.raster.pmremFromCubemap(this.envCube.texture, this.spaceEnv.get(j.id) ?? null));
        this.envJob = null;
        this.spaceEnvMs += j.ms + performance.now() - t0;
        if (!this.spaceEnvTodo.length) {
          console.info(`[공간 환경맵] ${this.spaceEnv.size}곳 · 찍기 ${Math.round(this.spaceEnvMs)}ms`); this.spaceEnvMs = 0;
          if (this.probeSpaceN !== this.spaceEnv.size && spaceAOTexture().tex && !spaceStagesLeft()) void this.probeLight(); else this.applySpaceEnv();
        }
      }
    }
    j.ms += performance.now() - t0;
    this.envAt = performance.now();
    this.invalidate();
  }
  /** 부엌 환경맵을 다 찍었다 — 화면에 걸고, 공간마다 찍을 목록을 채운다 */
  private envDone() {
    this.envFirst = false;
    this.setSceneEnv(this.envRT!.texture);
    this.scene.environmentIntensity = this.roomCfg.env * RASTER_ENV;
    this.lmEnvSync();
    // 공간마다 환경맵 — 부엌 아닌 공간을 한 프레임에 하나씩 찍는다(아래 captureSpaceEnv)
    this.spaceEnvTodo = [];
    const sps = this.houseSpaces();
    for (const id of [...this.spaceEnv.keys()]) if (!sps.some((x) => x.id === id && !x.kitchen)) { this.spaceEnv.get(id)!.dispose(); this.spaceEnv.delete(id); }
    for (const sp of sps) {
      if (sp.kitchen) continue;
      const p = spacePoint(sp.polys);
      if (!p) continue;
      this.spaceEnvTodo.push({ id: sp.id, p });
      // 방 상자 — 다각형은 벽 중심선이라 벽 두께 절반(약 6cm)만큼 안으로
      const xs = sp.polys.flat().map((q) => q[0]), zs = sp.polys.flat().map((q) => q[1]);
      this.spaceBox.set(sp.id, { p, min: new THREE.Vector3(Math.min(...xs) + 0.06, 0, Math.min(...zs) + 0.06), max: new THREE.Vector3(Math.max(...xs) - 0.06, this.design!.room.h * S, Math.max(...zs) - 0.06) });
    }
    if (!this.spaceEnvTodo.length) this.applySpaceEnv();
  }

  /* ───────── 공간마다 환경맵(집 모드) — 부엌 공간은 장면 환경맵(부엌 가운데) 그대로, 나머지 공간은 그 공간 안 한 점(1.3m)에서 따로 찍는다.
   *  예전엔 집 전체가 부엌 가운데서 찍은 한 장을 써서 침실 거울에 부엌이 비쳤다(사용자 2026-11-24 「공간마다 환경 맵과 반사를 확인해」 → 「진행해」).
   *  라이트맵이 없는 광택 · 금속 재질만(거울 · 붙박이장 도어 · 손잡이 · 설비) 그 공간 환경맵을 단 사본으로 — 라이트맵 면은 환경광이 0.1 이라 반사가 거의 안 보이고,
   *  그 재질 교체(라이트맵 · 바닥 반사)와 얽히지 않게 둔다 ───────── */
  private spaceEnv = new Map<string, THREE.RenderTarget>();
  /** 공간 환경맵을 찍은 자리 · 방 상자(벽 안쪽 면 · 바닥 ~ 천장) — 상자 투영 반사 */
  private spaceBox = new Map<string, { p: THREE.Vector3; min: THREE.Vector3; max: THREE.Vector3 }>();
  private spaceEnvTodo: { id: string; p: THREE.Vector3 }[] = [];
  private spaceEnvMs = 0;
  private spaceMats = new WeakMap<THREE.Material, Map<string, THREE.MeshStandardMaterial>>();
  private spaceMatList = new Set<THREE.MeshStandardMaterial>();
  private captureSpaceEnv() {
    const t = this.spaceEnvTodo.shift();
    if (t) this.envJob = { id: t.id, pos: t.p, pass: 0, passes: 1, face: 0, ms: 0 };
  }
  /** 광택 · 금속 물체에 그 공간 환경맵 사본을 단다(부엌 공간 · 라이트맵 면 · 바닥 · 벽 · 천장은 원래 재질).
   *  새 사본이 생기면 셰이더를 먼저 짓고(render/prep.ts) 단다 — 바로 달면 실내 환경맵을 다시 찍을 때 상품 사본 110개를 그 자리에서 지어
   *  라이트맵 1단계 뒤 몇 초씩 멈췄다(2026-12-08 실측). 짓는 동안은 원래 재질 그대로 */
  private spaceEnvSeq = 0;
  applySpaceEnv() {
    const my = ++this.spaceEnvSeq;
    const fresh = this.applySpaceEnvNow(false);
    if (!fresh.length) { this.applySpaceEnvNow(true); return; }
    this.lmEnvSync();
    void prepSwap(fresh, () => my === this.spaceEnvSeq, 1).then((t) => {
      if (import.meta.env.DEV && t.built) console.info(`[미리 짓기] 공간 환경맵 사본 ${fresh.length}종 · 셰이더 ${t.built}개 · ${Math.round(t.ms)}ms`);
      if (my !== this.spaceEnvSeq) return;   // 그사이 다시 불렸다 — 그 호출이 남은 것을 이어 짓고 단다(지은 셰이더는 캐시에 남는다)
      for (const it of fresh) (it.material as THREE.Material).userData.prepped = true;
      this.applySpaceEnvNow(true);
    });
  }
  /** set — 단다. 아니면 사본만 만들고, 아직 다 짓지 않은 사본을 미리 짓기 목록으로(같은 사본 · 같은 형상 속성은 하나).
   *  「다 지음」 표시는 짓기가 끝난 뒤에만 — 만들자마자 표시했더니 짓는 도중 다시 불리면 다 지은 줄 알고 바로 달아 60개를 그릴 때 지었다(2026-12-22 실측) */
  private applySpaceEnvNow(set: boolean): PrepItem[] {
    const spaces = this.houseSpaces(), t0 = performance.now(), n0 = this.spaceMatList.size;
    let nSet = 0;
    const fresh: PrepItem[] = [], seenK = new Set<string>();
    const box = new THREE.Box3(), c = new THREE.Vector3();
    for (const r of [this.room?.group, this.kitchen]) r?.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || Array.isArray(m.material)) return;
      const cur = m.material as THREE.MeshStandardMaterial, src = (cur.userData?.spaceSrc as THREE.MeshStandardMaterial | undefined) ?? cur;
      const glossy = !!src.isMeshStandardMaterial && !src.lightMap && !/^(house-|floor$|ceiling$|roof-shadow$)/.test(m.name) && ((src.metalness ?? 0) > 0.5 || (src.roughness ?? 1) < 0.5);
      let sid = m.userData.spaceId as string | undefined;
      if (glossy && sid === undefined) { box.setFromObject(m).getCenter(c); sid = spaces.find((x) => x.polys.some((pl) => inPoly(pl, c.x, c.z)))?.id ?? ''; m.userData.spaceId = sid; }
      const rt = glossy && sid ? this.spaceEnv.get(sid) : undefined;
      if (!rt) { if (set && cur !== src) m.material = src; return; }
      let per = this.spaceMats.get(src);
      if (!per) this.spaceMats.set(src, per = new Map());
      let cm = per.get(sid!);
      const bx = this.spaceBox.get(sid!);
      if (!cm) {
        // WebGPU — 노드 재질 사본에 상자 투영 반사(envNode). WebGL 화면은 환경맵만 바꾼다
        if (this.raster.kind === 'webgpu' && bx) {
          const nm = toNodeMat(src), u = { min: uniform(bx.min.clone()), max: uniform(bx.max.clone()), cap: uniform(bx.p.clone()) };
          nm.envNode = pmremTexture(rt.texture, boxProject(reflectVector, u.min, u.max, u.cap));
          nm.userData = { ...src.userData, spaceSrc: src, spaceU: u };
          cm = nm as unknown as THREE.MeshStandardMaterial;
        } else { cm = src.clone(); cm.userData = { ...src.userData, spaceSrc: src }; }
        per.set(sid!, cm); this.spaceMatList.add(cm);
      }
      const u = cm.userData.spaceU as { min: { value: THREE.Vector3 }; max: { value: THREE.Vector3 }; cap: { value: THREE.Vector3 } } | undefined;
      if (u && bx) { u.min.value.copy(bx.min); u.max.value.copy(bx.max); u.cap.value.copy(bx.p); }
      // 환경맵도 단다 — 재질에 환경맵이 있어야 재질 세기(envMapIntensity)가 먹는다(three materialEnvIntensity)
      if (cm.envMap !== rt.texture) { cm.envMap = rt.texture; cm.needsUpdate = true; }
      if (!set) {
        const at = drawnAt(m);   // 그려지는 자리마다 대표 하나(render/prep.ts drawnAt)
        if (cm.userData.prepped || m.material === cm || !at) return;
        const k = `${cm.uuid}|${Object.keys(m.geometry.attributes).sort().join(',')}|${m.receiveShadow ? 1 : 0}${m.castShadow ? 1 : 0}|${m.layers.mask}|${at}`;
        if (!seenK.has(k)) { seenK.add(k); fresh.push({ obj: m, material: cm }); }
        return;
      }
      m.material = cm; cm.userData.prepped = true; nSet++;   // 이미 단 사본은 다시 짓기를 기다리지 않는다(빛 탐침이 같은 틱에 떼었다 다시 단다)
    });
    if (!set) return fresh;
    this.spaceEnvSync();
    if (nSet) console.info(`[공간 환경맵] 물체 ${nSet}개 · 새 재질 ${this.spaceMatList.size - n0}개 · ${Math.round(performance.now() - t0)}ms`);
    this.invalidate(true);
    return fresh;
  }
  /** 공간 환경맵 사본을 원래 재질로 되돌린다(빛 탐침이 재질을 바꾸기 전) */
  private clearSpaceEnv() {
    for (const r of [this.room?.group, this.kitchen]) r?.traverse((o) => { const m = o as THREE.Mesh; const src = (m.material as THREE.Material | undefined)?.userData?.spaceSrc as THREE.Material | undefined; if (m.isMesh && src) m.material = src; });
  }
  /** 사본 세기 — 원래 재질과 같게. 재질에 환경맵이 없으면 장면 세기를 쓰므로(노드 재질) 그 값으로 */
  private spaceEnvSync() {
    for (const cm of this.spaceMatList) { const src = cm.userData.spaceSrc as THREE.MeshStandardMaterial; cm.envMapIntensity = src.envMap ? src.envMapIntensity : this.scene.environmentIntensity; }
  }

  /* ───────── 공간감 — 창에서 멀수록 · 창을 등진 면일수록 어둡게(raster depthFx). 가장 큰 창 기준 ───────── */
  private depthWindow() {
    const wins = this.lightIn().wins;
    const w = wins.sort((a, b) => Math.hypot(...b.u) * Math.hypot(...b.v) - Math.hypot(...a.u) * Math.hypot(...a.v))[0];
    if (!w) { this.raster.setWindow(null); return; }
    const box = this.insideBox(), ax = w.n.findIndex((v) => Math.abs(v) > 0.5);
    const depth = w.n[ax] > 0 ? box.max.getComponent(ax) - w.c[ax] : w.c[ax] - box.min.getComponent(ax);
    this.raster.setWindow({ c: w.c, n: w.n, depth });
  }
  /** 방 안쪽 상자 — 부엌 + 거실 바닥 위(라이트맵: 방 밖을 보는 면은 굽지 않는다) */
  private insideBox() {
    const b = new THREE.Box3();
    this.room?.group.traverse((o) => { if (o.name === 'floor' || o.name === 'living-floor') b.expandByObject(o); });
    const h = (this.design?.room.h ?? 2400) * S;
    b.min.y = -0.01; b.max.y = h + 0.01; b.expandByScalar(0.01);
    return b;
  }
  /** 라이트맵을 구울 안쪽 — 집 모드는 집 안 전체(바닥이 깔린 사각형들), 아니면 부엌 + 거실 상자 */
  private insideBoxes(): THREE.Box3 | THREE.Box3[] { return (this.design && houseInsideBoxes(this.design)) ?? this.insideBox(); }
  /** 창 — 유리를 평면(얇은 축 · 15cm)으로 묶어 상자 하나씩, 얇은 축(ax)과 안쪽 방향(n). 라이트맵 굽기(lightIn)와 창마다 조명(layoutWindowLights)이 같이 쓴다.
   *  mid = 안쪽 기준점(기본: 부엌 안 상자 가운데). 집 모드는 창 가운데에서 양쪽 0.4m 를 찔러 바닥이 깔린 쪽을 안쪽으로 */
  private windowGroups(root: THREE.Object3D, d: Design | null, mid?: THREE.Vector3): { b: THREE.Box3; ax: number; n: THREE.Vector3 }[] {
    root.updateMatrixWorld(true);
    const V = () => new THREE.Vector3(), m = mid ?? this.insideBox().getCenter(V()), hb = d ? houseInsideBoxes(d) : null;
    const groups = new Map<string, THREE.Box3>();
    root.traverse((o) => {
      if (o.name !== 'window-glass' || !(o as THREE.Mesh).isMesh) return;
      const b = new THREE.Box3().setFromObject(o), s = b.getSize(V());
      const ax = s.x < s.y && s.x < s.z ? 0 : s.y < s.z ? 1 : 2, c = b.getCenter(V());
      const k = `${ax}|${Math.round(c.getComponent(ax) / 0.15)}|${Math.round(c.getComponent((ax + 1) % 3) / 0.5)}|${Math.round(c.getComponent((ax + 2) % 3) / 3)}`;
      const g = groups.get(k); if (g) g.union(b); else groups.set(k, b);
    });
    const out: { b: THREE.Box3; ax: number; n: THREE.Vector3 }[] = [];
    for (const [k, b] of groups) {
      const ax = +k.split('|')[0], c = b.getCenter(V());
      const n = V(); n.setComponent(ax, Math.sign(m.getComponent(ax) - c.getComponent(ax)) || 1);
      // 집 모드 — 창의 안쪽은 「부엌 가운데 쪽」이 아니라 집 안(바닥이 깔린 곳) 쪽이다(다른 방 창 · 꺾인 집)
      if (hb) { const pr = c.clone(); pr.y = 0.5; const tst = (sg: number) => { pr.setComponent(ax, c.getComponent(ax) + sg * 0.4); return hb.some((bx) => bx.containsPoint(pr)); }; const ip = tst(1), im = tst(-1); if (ip !== im) n.setComponent(ax, ip ? 1 : -1); }
      out.push({ b, ax, n });
    }
    return out;
  }
  /** 공간 라이트맵 조명 — 해 · 창(유리 묶음 바깥면에서 하늘빛). 실시간 조명 값 그대로(해 = lux, 창 = nit) */
  private lightIn(): LightIn {
    this.scene.updateMatrixWorld(true);
    const V = () => new THREE.Vector3();
    const sunDir = this.sun.position.clone().sub(this.sun.target.position).normalize();
    const rgb = (c: THREE.Color, k: number) => [c.r * k, c.g * k, c.b * k];
    const inside = this.insideBox(), mid = inside.getCenter(V());
    // 창 — 유리 묶음(windowGroups) 바깥면 2cm 밖에서 빛이 들어온다(창틀이 가린다). 거실 창도 — 트인 곳으로 부엌까지 들어온다
    const wins: LightIn['wins'] = [];
    // 창 하늘빛 — 굽기 엔진이 쓰는 하늘 그림(public/env/sky.hdr)의 지평선 근처 평균 휘도(선형 rgb 0.23 · 0.33 · 0.49, 2026-11-17 실측)에 맞춘다.
    //   예전엔 실시간 창 면광원과 같은 값(흰빛 1 × 창 빛 1.8)이라 2 ~ 5 배 밝고 하얘서 그늘이 햇빛 자리만큼 밝았다 — 바닥 햇빛 · 나무색 번짐이 묻혔다.
    //   창 빛 설정은 기본(1.8) 대비 배율로만 쓴다
    //   세기는 굽지 않는다 — 기준 세기 1 로 굽고 지금 세기는 층 배율(lightGains)로 곱한다(spaceao LAYERS). 번짐 거리 · 퍼짐 각은 빛 모양이라 굽는다
    const wc = new THREE.Color(0.23, 0.33, 0.49), wi = 1, wsh = this.lightShape(false);
    // 집 모드 — 창 조명(houseWindowRects: 외벽 창마다 창 크기 그대로)을 그대로 굽는다. 창 조명이 먼저 있고 라이트맵은 그 빛을 받은 결과다
    //   (사용자 2026-12-03 「빛을 받는게 먼저고 그 후 라이트맵 굽는게 되어야 하지 않아?」). 예전엔 굽기만 유리 조각 묶음(실내 창 포함)에서 따로 빛을 넣어
    //   창 조명과 자리 · 세기가 달랐다. 창 방식(창마다 조명 · 라이트맵만)과 상관없이 같은 창에서 굽는다 — 라이트맵 면은 실시간 창 조명을 받지 않으니 두 번 더해지지 않는다
    const rects = this.room && this.design?.house ? this.houseWindowRects(this.room) : [];
    const up = new THREE.Vector3(0, 1, 0);
    for (const r of rects) {
      const u = new THREE.Vector3().crossVectors(up, r.dir).normalize().multiplyScalar(r.w / 2), v = new THREE.Vector3(0, r.h / 2, 0);
      wins.push({ c: r.out.toArray(), u: u.toArray(), v: v.toArray(), n: r.dir.toArray(), rgb: rgb(wc, wi), ...wsh });
    }
    // 부엌만 있는 방 · 창 크기(winRect)가 없는 예전 집 — 유리 묶음에서
    for (const { b, ax, n } of this.room && !rects.length ? this.windowGroups(this.room.group, this.design ?? null, mid) : []) {
      const c = b.getCenter(V()), s = b.getSize(V());
      c.setComponent(ax, (n.getComponent(ax) > 0 ? b.min : b.max).getComponent(ax) - n.getComponent(ax) * 0.02);
      const ua = (ax + 1) % 3, va = (ax + 2) % 3, u = V(), v = V();
      u.setComponent(ua, s.getComponent(ua) / 2); v.setComponent(va, s.getComponent(va) / 2);
      wins.push({ c: c.toArray(), u: u.toArray(), v: v.toArray(), n: n.toArray(), rgb: rgb(wc, wi), ...wsh });
    }
    // 조명 — 기준 세기(흰빛 × 기준 칸델라)로 굽는다. 지금 세기 · 색은 층 배율로(lightGains). 끈 층(세기 0 · 천장 조명 구성에서 뺀 쪽)은 굽지 않는다
    //   메인 조명은 사각 면광원(등기구의 빛나는 면) — 사용자 2026-12-04 「메인조명은 4각형 조명으로 적용되어야해」. 휘도 = 정면 광도 ÷ 넓이
    const spots: LightIn['spots'] = [], mrects: NonNullable<LightIn['rects']> = [], msh = this.lightShape(true), white = new THREE.Color(1, 1, 1);
    const rect = (c: THREE.Vector3, ux: THREE.Vector3, n: THREE.Vector3, hw: number, hd: number, cd: number) => {
      const u = ux.clone().addScaledVector(n, -ux.dot(n)).normalize(), v = new THREE.Vector3().crossVectors(n, u).normalize();
      mrects.push({ c: c.toArray(), u: u.multiplyScalar(hw).toArray(), v: v.multiplyScalar(hd).toArray(), n: n.toArray(), rgb: rgb(white, cd / (4 * hw * hd)), layer: 2, ...msh });
    };
    this.spots().forEach((l, i) => {
      const main = !!l.userData.main;
      if (this.lampK(main) <= 0 || l.userData.off) return;
      const p = l.getWorldPosition(V()), dd = l.target.getWorldPosition(V()).sub(p).normalize(), cd = (l.userData.cd as number | undefined) ?? DOWNLIGHT_CD;
      if (main) {
        // 부엌 메인 — 긴 평판 등기구(빛나는 면 1140 × 150, buildLampFx). 등기구가 돈 방향 그대로
        const fx = this.lampFx.children[i], ux = fx ? new THREE.Vector3(1, 0, 0).transformDirection(fx.matrixWorld) : new THREE.Vector3(1, 0, 0);
        rect(p, ux, dd, 0.57, 0.075, cd);
      } else spots.push({ p: p.toArray(), d: dd.toArray(), cosO: Math.cos(l.angle), cosI: Math.cos(l.angle * (1 - l.penumbra)), rgb: rgb(white, cd), bake: !l.castShadow, layer: 3 });
    });
    // 집 조명(방마다 메인 · 복도 다운라이트 — houseLights) — 라이트맵에만 굽는다(실시간 조명이 아니다). 세기 · 색은 부엌 조명과 같은 기준(실내 조명 패널)
    // 천장 조명 「없음」이면 공간 조명도 0 — 기본 밝기는 창 빛과 햇빛만으로(사용자 2026-12-03 「천장 조명이 일단 없는 상태에서 기본 창에서 들어오는 빛과 햇빛 만으로
    //   기본 밝기값을 맞춰야해」 · 「공간에 조명 값을 0으로해」). 예전엔 「없음」이어도 실내 조명 세기(기본 0.3)로 방마다 42개를 구웠다
    //   메인 · 다운라이트는 세기가 따로(lampK) — 천장 조명 구성(메인만 · 다운라이트만)도 굽기에 따른다. 예전엔 「메인만」이어도 다운라이트까지 구웠다
    if (this.design?.house && this.roomCfg.ceiling !== 'none') {
      const H = this.design.room.h * S - 0.02, a = 0.75, pen = 0.6, down = new THREE.Vector3(0, -1, 0), ex = new THREE.Vector3(1, 0, 0);
      for (const l of houseLamps(this.design)) {
        const main = l.kind === 'main';
        if (this.lampK(main) <= 0) continue;
        // 집 메인 — 천장 매입 사각 평판(빛나는 면 560 × 560, houseLampFx)
        if (main) rect(new THREE.Vector3(l.x * S, H, l.z * S), ex, down, 0.28, 0.28, MAIN_CD);
        else spots.push({ p: [l.x * S, H, l.z * S], d: [0, -1, 0], cosO: Math.cos(a), cosI: Math.cos(a * (1 - pen)), rgb: rgb(white, DOWNLIGHT_CD), bake: true, layer: 3 });
      }
    }
    const sunOn = this.sun.intensity > 0;
    return { sunDir: sunDir.toArray(), sunRgb: sunOn ? [1, 1, 1] : [0, 0, 0], spots, wins, rects: mrects, gain: this.lightGains() };
  }
  /** 빛 층 배율(rgb) — 0 해 · 1 창 하늘빛 · 2 메인 조명 · 3 다운라이트. 라이트맵은 층마다 기준 세기로 구워 두고 이 값을 곱해 더한다(spaceao setSpaceGain) */
  private lightGains(): number[][] {
    const g = (c: THREE.Color, k: number) => [c.r * k, c.g * k, c.b * k], wi = this.roomCfg.sky / 1.8 * (this.roomCfg.win ?? 1);
    return [g(this.sun.color, this.sun.intensity), [wi, wi, wi], g(this.lampCol(true), this.lampK(true)), g(this.lampCol(false), this.lampK(false))];
  }
  /** 면광원 빛 모양 — 퍼짐 각(코사인) · 번짐 거리. 끝 값이면 제한 없음(0) */
  private lightShape(main: boolean) {
    const c = this.roomCfg, ang = (main ? c.mainAngle : c.winAngle) ?? LIGHT_ANGLE_MAX, rng = (main ? c.mainRange : c.winRange) ?? LIGHT_RANGE_MAX;
    return { cosA: ang >= LIGHT_ANGLE_MAX - 0.5 ? 0 : Math.cos(THREE.MathUtils.degToRad(ang)), range: rng >= LIGHT_RANGE_MAX - 0.01 ? 0 : rng };
  }
  /** 구운 빛의 모양 지문 — 해 방향 · 퍼짐 각 · 번짐 거리. 이것이 바뀌면 다시 굽는다(세기 · 색은 층 배율로 바로) */
  private lmShapeKey() { const c = this.roomCfg, sn = this.sunCfg; return [sn.azimuth, sn.elevation, c.mainAngle ?? LIGHT_ANGLE_MAX, c.mainRange ?? LIGHT_RANGE_MAX, c.winAngle ?? LIGHT_ANGLE_MAX, c.winRange ?? LIGHT_RANGE_MAX].join('|'); }
  /** 지금 켜야 하는 층(비트) — 구울 때 없던 층이 켜지면 다시 굽는다 */
  private lmNeedMask() { return (this.sun.intensity > 0 ? 1 : 0) | 2 | (this.lampK(true) > 0 ? 4 : 0) | (this.lampK(false) > 0 ? 8 : 0); }
  /** 마지막으로 시작한 굽기의 빛 모양 · 켠 층 */
  private lmBaked: { key: string; mask: number } | null = null;
  private gainRaf = 0;
  private probeTimer = 0;
  /** 빛 설정이 바뀌었을 때 — 세기 · 색은 층 배율로 바로 다시 섞고(한 프레임에 한 번), 빛 모양이 바뀌었거나 구워 둔 적 없는 층이 켜졌을 때만 다시 굽는다.
   *  예전엔 무엇이 바뀌든 집 전체를 다시 구웠다(사용자 2026-12-04 「라이트맵이 적용되어도 빛을 받게 할 수는 없어?」) */
  private syncSpaceLight() {
    const b = this.lmBaked;
    if (!b || b.key !== this.lmShapeKey() || (this.lmNeedMask() & ~b.mask)) this.scheduleSpaceAO?.();
    if (this.gainRaf) return;
    this.gainRaf = requestAnimationFrame(() => {
      this.gainRaf = 0;
      if (!setSpaceGain(this.lightGains())) return;
      this.envDirty = true; this.invalidate(true);
      // 빛 탐침(라이트맵을 받지 않는 물체의 밝기)은 손을 뗀 뒤 한 번
      clearTimeout(this.probeTimer); this.probeTimer = window.setTimeout(() => this.reprobe(), 400);
    });
  }
  /** 공간 라이트맵을 재질에 — 공간 재질마다 라이트맵을 단 사본(원래 재질은 그대로: 실사 · 굽기 · 서펠이 원본을 쓴다).
   *  WebGPU 는 창 면광원(그림자 없는 가짜 하늘빛)을 뺀 조명만 받는다 — 창 하늘빛은 라이트맵이 그림자까지 담았다. 환경 반사는 조금만 */
  private lmMats = new Map<THREE.Material, THREE.MeshStandardMaterial>();
  /** 부엌 장에 단 라이트맵 사본 — 방을 다시 만들어도(disposeRoom) 장은 그대로라 놓지 않는다. 장 재질은 캐시라 여러 장이 같은 사본을 쓴다 */
  private lmK = new Set<THREE.Material>();
  /** 부엌을 새로 지었을 때 — 자리 · 모양 · 재질이 같은 장 면은 옛 라이트맵(uv1 을 깐 형상 사본)을 그대로 이어 단다. 편집 한 번에 장 전체가
   *  라이트맵 없이 몇 초 보였다가 다 구우면 바뀌던 깜빡임을 바뀐 장만으로 줄인다(사용자 2026-11-17 「변화가 실시간으로 되어야해」) */
  private carryKitchenLM(old: THREE.Object3D | null | undefined, k: THREE.Object3D) {
    if (!old || old === k || !spaceAOTexture().tex) return;
    const origOf = new Map<THREE.Material, THREE.Material>();
    this.lmMats.forEach((c, o) => origOf.set(c, o));
    const box = new THREE.Box3();
    // 재질은 이름 · 색 · 무늬로 본다 — 상판 · 걸레받이 · 찬넬처럼 지을 때마다 새로 만드는 재질도 같은 것으로(그런 장 면 19개가 다 구울 때까지 라이트맵 없이 보였다)
    const matKey = (mat: THREE.Material) => { const t = mat as THREE.MeshStandardMaterial; return `${t.name}#${t.color?.getHexString() ?? ''}#${t.map?.uuid ?? ''}`; };
    const sig = (m: THREE.Mesh, mat: THREE.Material, tris: number) => { box.setFromObject(m); return `${matKey(mat)}|${tris}|${[...box.min.toArray(), ...box.max.toArray()].map((x) => Math.round(x * 1000)).join(',')}`; };
    const pool = new Map<string, THREE.BufferGeometry[]>();
    const EMPTY = shared(new THREE.BufferGeometry());
    old.traverse((o) => {
      const m = o as THREE.Mesh, orig = m.isMesh && m.userData.lmK ? origOf.get(this.counterOrig(m.material as THREE.Material) ?? (m.material as THREE.Material)) : undefined;
      if (!orig || !m.geometry.getAttribute('uv1')) return;
      const key = sig(m, orig, m.geometry.getAttribute('position').count / 3);
      (pool.get(key) ?? pool.set(key, []).get(key)!).push(m.geometry);
      m.geometry = EMPTY;   // 옛 부엌을 놓을 때 같이 놓이지 않게
    });
    if (!pool.size) return;
    k.updateMatrixWorld(true);
    const got: THREE.Mesh[] = [], fresh: THREE.Mesh[] = [];
    k.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || Array.isArray(m.material)) return;
      const g = m.geometry, tris = (g.index ? g.index.count : g.getAttribute('position').count) / 3;
      const geo = pool.get(sig(m, m.material as THREE.Material, tris))?.pop();
      if (!geo) return;
      if (!isShared(g)) g.dispose();
      m.geometry = geo; m.userData.lmK = true;
      const c = this.lmMats.get(m.material as THREE.Material);
      if (c && this.lmK.has(c)) m.material = c; else fresh.push(m);   // 새로 만든 재질 — 사본은 아래에서
      got.push(m);
    });
    pool.forEach((gs) => gs.forEach((g) => g.dispose()));
    setKitchenLM(got);
    if (fresh.length) this.shellLightmapNow(fresh, spaceAOTexture().tex, undefined, 'keep');
  }
  /** 새 부엌에 안 쓰이는 장 재질의 라이트맵 사본을 놓는다 — 상판 · 걸레받이처럼 지을 때마다 새로 만드는 재질은 사본이 계속 쌓였다 */
  private pruneKitchenLM(k: THREE.Object3D) {
    if (!this.lmK.size) return;
    const used = new Set<THREE.Material>();
    for (const root of [k, this.room?.group]) root?.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) for (const mt of [this.ghostOrig.get(m) ?? m.material].flat()) used.add(mt); });
    for (const [o, c] of [...this.lmMats]) {
      if (!this.lmK.has(c) || used.has(o) || used.has(c)) continue;
      c.dispose(); this.lmMats.delete(o); this.lmAvg.delete(c); this.lmK.delete(c);
    }
  }
  /** 공간 라이트맵을 같이 굽는 부엌 장 면 — 판 모양(축에 맞는 면이 85% 이상) · 불투명 · 금속 아님 · 발광 아님 · 삼각형 4천 이하.
   *  손잡이 · 수전 · 싱크볼 · 쿡탑 유리 · 조명 기구는 빼고 지금처럼 실시간 빛만 받는다. 상판 반사가 켜져 있으면 상판도 뺀다(반사 사본과 겹친다) */
  private kitchenReceivers(): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    if (!this.kitchen && !this.room) return out;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    // 방의 나머지 면도 — 걸레받이 · 창틀 · 문틀 · 몰딩(벽 · 바닥 · 천장은 spaceao 가 따로 받는다). 예전엔 빠져 라이트맵 보기에서 회색이었다
    //   (사용자 2026-11-17 「벽하고 걸레받이는 해야하지 않아?」)
    const kBox = this.design?.house ? this.insideBox().expandByScalar(0.4) : null, wp = new THREE.Vector3();
    const SHELL = /^(room-shell|floor|living-floor|ceiling|curtain-box|wall-|roof-shadow|house-)/;   // house- = 집 모드 벽 · 바닥 · 바탕(방별 면은 spaceao 가 받고, 나머지는 받지 않는다)
    for (const root of [this.room?.group, this.kitchen]) root?.updateMatrixWorld(true);
    const visit = (o: THREE.Object3D) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || !m.geometry?.getAttribute('position')) return;
      if (SHELL.test(m.name)) return;
      for (let p: THREE.Object3D | null = m; p; p = p.parent) if (!p.visible) return;
      if (m.userData.noLM) return;   // 굽지 않기로 한 것(욕실 상품 모델 등)
      // 방 붙박이장은 받지 않는다(가리기만 — 벽 · 바닥에 지는 그늘은 구워진다). 붙박이장 플래너가 장마다 구운 그늘 지도(둘째 UV)를 그대로 쓰고,
      //   문 닫은 채 구운 값이 문을 열면 장 안을 새까맣게 했다(사용자 2026-11-24 「수납장은 너무 어두운데」 → 「붙박이장은 원래 장마다 라이트맵 갖고 있는데 또 굽는건가?」)
      for (let p: THREE.Object3D | null = m; p; p = p.parent) if (p.name === 'house-wardrobes') return;
      // 집 모드 — 집 3D 의 문 · 창 · 설비 모델은 주방(엔진 방 상자, 둘레 0.4m) 것만 받는다. 집 전체 문틀 · 창틀 240여 개가 표본의 절반을 넘겼다(2026-11-19 실측 50만 중)
      // 집 모드 — 집 3D 의 문 · 창호는 집 전체 것을 받는다(사용자 2026-11-19 「도어랑 창호도 라이트맵 만들어」). 주방(엔진 방 상자, 둘레 0.4m) 밖 것은 성기게(lmCoarse):
      //   집 전체 문틀 · 창틀 240여 개를 주방과 같은 칸으로 구우면 표본의 절반을 넘겼다(2026-11-19 실측 50만 중 21만). 설비 모델(에어컨 · 패널)은 주방 것만
      if (kBox) {
        let hp: THREE.Object3D | null = m; while (hp && hp.name !== 'house' && hp.name !== 'house-devices' && hp.name !== 'house-bath') hp = hp.parent;
        if (hp) {
          m.getWorldPosition(wp);
          const far = !kBox.containsPoint(wp);
          // 설비 모델(에어컨 · 패널 · 단자판 · 환기장치 · 실외기)도 집 전체 — 예전엔 주방 것만이라 다른 방 설비는 라이트맵이 없었다
          //   (사용자 2026-11-24 「라이트맵을 적용 안 된 것들도 다 만들어봐」). 먼 곳은 lmFar 로 빛 · 형상이 같으면 앞서 구운 값을 다시 쓴다
          // 주방 밖 문 · 창호도 같은 칸으로(예전엔 성기게 — 긴 쪽 8칸 · 2배 칸이라 벽과 만나는 테두리가 계단처럼 고르지 않았다, 사용자 2026-11-20).
          //   굽는 시간은 「먼 곳」(lmFar)으로 두어 빛 · 형상이 같으면 앞서 구운 값을 다시 쓴다
          m.userData.lmCoarse = undefined; m.userData.lmCell = undefined; m.userData.lmFar = far || undefined;
        }
      }
      if (/^(edge-lines|contact-shadow|lamp-fixture|lamp-glow|window-glass)$/.test(m.name)) return;
      const mm = this.ghostOrig.get(m) ?? m.material;
      if (Array.isArray(mm)) return;
      const mt = mm as THREE.MeshStandardMaterial;
      // 금속은 거울 같은 금속(0.85 넘게)만 뺀다 — 냉장고 · 현관 문틀 같은 도장 면(0.6 ~ 0.7)은 빛을 받아야 한다(SDF GI 와 같은 기준)
      if (!('roughness' in mt) || mt.transparent || mt.visible === false || mt.colorWrite === false || (mt.metalness ?? 0) > 0.85) return;
      if (mt.emissive && (mt.emissiveIntensity ?? 0) > 0 && mt.emissive.r + mt.emissive.g + mt.emissive.b > 0) return;
      const g = m.geometry, pos = g.getAttribute('position'), idx = g.index, nt = (idx ? idx.count : pos.count) / 3;
      // 삼각형 수 — 각진 모델은 12,000 까지(천장형 에어컨 9,060 · 98% 각짐). 아래 각짐 85% 검사가 펼침을 보장한다
      if (!nt || nt > 12000) return;
      let al = 0, all = 0;
      for (let t = 0; t < nt; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3, i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
        a.fromBufferAttribute(pos, i0).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(pos, i1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(pos, i2).applyMatrix4(m.matrixWorld);
        n.crossVectors(b.sub(a), c.sub(a)); const ar = n.length() / 2; all += ar;
        if (ar > 0 && Math.max(Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)) / (2 * ar) > 0.98) al += ar;
      }
      if (all > 0 && al / all >= 0.85) out.push(m);
    };
    this.room?.group.traverse(visit);
    this.kitchen?.traverse(visit);
    return out;
  }
  /** 라이트맵 사본(WebGPU)은 면별 평균(lmAvg) ↔ 라이트맵을 섞는다 — lmFade 0 = 평균 · 1 = 라이트맵, 사본 모두 같이. 방을 새로 만들면 0(굽는 동안 평균),
   *  다 구우면 LM_FADE_MS 에 걸쳐 1. 셰이더는 그대로이고 값만 바뀐다(사용자 2026-11-10 「깜빡이지말고 자연스럽게 생성해서 적용해」) */
  private lmFade = uniform(1);
  private lmFadeAt = 0;
  private lmAvg = new Map<THREE.Material, ReturnType<typeof uniform>>();
  private static readonly LM_FADE_MS = 1000;
  private static readonly LM_KEYS = ['color', 'map', 'roughness', 'roughnessMap', 'metalness', 'metalnessMap', 'normalMap', 'normalScale', 'bumpMap', 'bumpScale', 'emissive', 'emissiveMap',
    'emissiveIntensity', 'side', 'shadowSide', 'clearcoat', 'clearcoatRoughness', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'colorWrite', 'depthWrite'] as const;
  /** 라이트맵 면의 환경광 — 장면 환경광(실내 환경맵)의 이 비율만. 환경맵은 방 한 점(부엌 가운데)에서 찍은 빛이라 가림이 없다: 복도 끝 · 방 안쪽 벽도
   *  밝은 방을 마주 본 것처럼 받아 그늘이 빛이 새듯 밝아졌다. 튄 빛은 라이트맵이 가림까지 담았으니 환경광은 반사 기운만 조금 남긴다.
   *  주의: three 노드 재질은 재질에 envMap 이 없으면 envMapIntensity 를 무시하고 장면 environmentIntensity 를 쓴다(MaterialProperties materialEnvIntensity) —
   *  예전엔 사본에 0.25 를 넣었지만 먹지 않아 라이트맵 면이 장면 환경광을 100% 받았다(사용자 2026-11-19 「라이트맵으로 공간감이 나와야 되는데 적용이 안되고 있어」).
   *  그래서 사본에 장면 환경맵을 직접 달고(그러면 재질 세기가 먹는다) 세기를 장면 세기 × 비율로 맞춘다 */
  static LM_ENV = 0.1;
  private lmEnvSync() {
    const env = this.scene.environment, k = this.scene.environmentIntensity;
    for (const c of this.lmMats.values()) {
      const mt = c as THREE.MeshStandardMaterial, want = env as THREE.Texture | null;
      if (mt.envMap !== want) { mt.envMap = want; mt.needsUpdate = true; }
      mt.envMapIntensity = ((mt.userData.lmEnvK as number | undefined) ?? Stage.LM_ENV) * k;
    }
    // 라이트맵만 보기 재질 — 환경광 없이(장면 환경맵을 달고 세기 0)
    for (const v of this.viewMats.values()) { const mt = v as THREE.MeshStandardMaterial; if (!mt.lightMap) continue; if (mt.envMap !== env) { mt.envMap = env as THREE.Texture | null; mt.needsUpdate = true; } mt.envMapIntensity = 0; }
    // 빛 탐침 사본 — 그 자리 밝기 비만큼(probeLight)
    for (const pm of this.probeMats.values()) {
      const own = pm.userData.probeSpace ? this.spaceEnv.get(pm.userData.probeSpace as string)?.texture : undefined, want = (own ?? env) as THREE.Texture | null;
      if (pm.envMap !== want) { pm.envMap = want; pm.needsUpdate = true; }
      pm.envMapIntensity = (pm.userData.probeEnv as number) * (pm.userData.probeK as number) * k;
    }
    this.spaceEnvSync();
  }
  /** 라이트맵 사본에 단 빛 — 다운라이트 · 메인 조명은 뺀다(라이트맵에 그림자째 구웠다) */
  private lmLights(): ReturnType<typeof lights> | null {
    if (this.raster.kind !== 'webgpu') return null;
    const arr: THREE.Light[] = [this.sun, this.hemi];
    this.lamps.traverse((o) => { const l = o as THREE.SpotLight; if (l.isLight && !(l.isSpotLight && (!l.castShadow || l.userData.main))) arr.push(l); });
    return lights(arr);
  }
  /** 미리 짓는 동안 새 사본에 다는 라이트맵 자리(1×1) — 셰이더는 텍스처 자체가 아니라 형식 · 거르기 · 채널만 본다(구운 라이트맵과 같게) */
  private lmHold: THREE.DataTexture | null = null;
  /** 미리 짓기(lmPrewarm)가 만든 사본 — 처음 입힐 때 「새로 만든 사본」으로 센다(평균 · 장 표시) */
  private lmNew = new Set<THREE.Material>();
  /** 그 메시의 라이트맵 사본 — 없으면 만든다. 원래 재질 값 · 빛 · 장 표시 · 라이트맵(tex)을 맞춘다. tex 가 null 이면 라이트맵은 그대로(없으면 자리 텍스처) */
  private lmSetup(m: THREE.Mesh, ls: ReturnType<typeof lights> | null, tex: THREE.Texture | null, origOf: Map<THREE.Material, THREE.MeshStandardMaterial>): THREE.MeshStandardMaterial {
    const under = (mt: THREE.Material) => this.counterOrig(mt) ?? mt;   // 상판 반사 사본이면 그 밑(라이트맵 사본 또는 원래 재질)부터
    const cur = under(m.material as THREE.Material) as THREE.MeshStandardMaterial;
    const orig = origOf.get(cur) ?? cur;
    let c = this.lmMats.get(orig);
    if (!c) {
      c = (ls ? new MeshPhysicalNodeMaterial() : new THREE.MeshPhysicalMaterial()) as unknown as THREE.MeshStandardMaterial; c.name = orig.name; this.lmMats.set(orig, c); origOf.set(c, orig); this.lmNew.add(c);
      if (ls) {
        const ua = uniform(new THREE.Color(1, 1, 1)), cc = c;
        this.lmAvg.set(c, ua);
        (c as unknown as { setupLightMap: () => unknown }).setupLightMap = () => new IrradianceNode(mix(ua.mul(reference('lightMapIntensity', 'float', cc)), materialLightMap, this.lmFade));
      }
    }
    for (const k of Stage.LM_KEYS) if ((orig as any)[k] !== undefined) (c as any)[k] = (orig as any)[k];
    if (ls) (c as unknown as MeshPhysicalNodeMaterial).lightsNode = ls;
    // 부엌 장 사본 — 화면 그늘 · 간접광을 겹치지 않게 공간과 같은 표시(금속성 1/255, 금속성이 거의 0 인 재질만)
    if (m.userData.lmK && (orig.metalness ?? 0) < 0.02) c.metalness = SPACE_FLAG;
    c.userData.lmEnvK = (orig.envMapIntensity ?? 1) * Stage.LM_ENV;   // 환경광 세기는 lmEnvSync 가(장면 환경맵 · 세기를 따라)
    c.lightMapIntensity = this.raster.post.spaceLMStr ?? 1;
    if (tex) {
      const fresh = !c.lightMap || c.lightMap === this.lmHold;
      c.lightMap = tex;
      if (fresh) c.needsUpdate = true;
    } else if (!c.lightMap) {
      this.lmHold ??= Object.assign(new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType), { channel: 1, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, colorSpace: THREE.LinearSRGBColorSpace });
      c.lightMap = this.lmHold;
    }
    return c;
  }
  /** 라이트맵을 입히기 전에 사본 재질 셰이더를 미리 짓는다 — 그 메시가 그려지던 자리(화면 · 실내 / 공간 환경맵 · 반사)마다(render/prep.ts).
   *  geos = 입힌 뒤의 형상(둘째 UV 가 붙는다). 같은 재질 · 같은 형상 속성 · 같은 그림자 설정은 하나만 */
  private static mergedStub: THREE.BufferGeometry | null = null;
  private async lmPrewarm(meshes: THREE.Mesh[], geos: THREE.BufferGeometry[]) {
    if (this.raster.kind !== 'webgpu') return;
    const items = this.unghosted(() => {
      const origOf = new Map<THREE.Material, THREE.MeshStandardMaterial>();
      this.lmMats.forEach((c, o) => origOf.set(c, o as THREE.MeshStandardMaterial));
      const ls = this.lmLights(), seen = new Set<string>(), out: PrepItem[] = [];
      const ck = this.raster.post.counterRefl ?? 0;
      const add = (m: THREE.Mesh, c: THREE.Material, g: THREE.BufferGeometry) => {
        const at = drawnAt(m);   // 그려지는 자리마다 대표 하나 — 안 그려지는 물체를 고르면 그 재질은 못 짓는다
        if (!at) return;
        const k = `${c.uuid}|${Object.keys(g.attributes).sort().join(',')}|${m.receiveShadow ? 1 : 0}${m.castShadow ? 1 : 0}|${m.layers.mask}|${at}`;
        if (seen.has(k)) return;
        seen.add(k); out.push({ obj: m, material: c, geometry: g });
      };
      meshes.forEach((m, i) => {
        if (Array.isArray(m.material)) return;
        const c = this.lmSetup(m, ls, null, origOf);
        // 입힌 뒤 화면에 걸릴 모습 그대로 짓는다 — 상판은 상판 반사 사본. 빼먹으면 입히는 순간 그 자리에서 다시 짓고
        //   파이프라인 14개를 한꺼번에 만들어 화면이 몇 초 멈췄다(2026-12-22 실측)
        add(m, ck && m.name === 'counter' ? this.counterCopy(c, ck) : c, geos[i]);
        // 벽 조각은 화면에선 합친 사본(house-merged)이 대신 그린다 — 조각만 지으면 화면 · 반사 자리는 빠진다
        const mv = mergedViewOf(m);
        if (mv) add(mv, c, Stage.mergedStub ??= mergedStub());
      });
      return out;
    });
    this.lmEnvSync();   // 새 사본에도 장면 환경맵(셰이더 열쇠에 들어간다)
    const t = await prepSwap(items, () => this.mode === 'raster');
    if (import.meta.env.DEV && t.built) console.info(`[미리 짓기] 라이트맵 사본 ${items.length}종 · 셰이더 ${t.built}개 · ${Math.round(t.ms)}ms`);
  }
  /** how — set: 바로 · prov: 굽는 동안 면별 평균(avg) · fade: 평균에서 이번 라이트맵으로 서서히 */
  private shellLightmap(meshes: THREE.Mesh[], tex: THREE.Texture | null, avg?: SpaceAvg, how: 'set' | 'prov' | 'fade' | 'keep' = 'set') { this.unghosted(() => this.shellLightmapNow(meshes, tex, avg, how)); }
  private shellLightmapNow(meshes: THREE.Mesh[], tex: THREE.Texture | null, avg?: SpaceAvg, how: 'set' | 'prov' | 'fade' | 'keep' = 'set') {
    const origOf = new Map<THREE.Material, THREE.MeshStandardMaterial>();
    this.lmMats.forEach((c, o) => origOf.set(c, o as THREE.MeshStandardMaterial));
    this.invalidate();
    // 상판 반사 사본이면 그 밑(라이트맵 사본 또는 원래 재질)부터
    const under = (mt: THREE.Material) => this.counterOrig(mt) ?? mt;
    if (!tex) { this.probeClear(); for (const m of meshes) { const o = origOf.get(under(m.material as THREE.Material)); if (o) m.material = o; } this.envDirty = true; this.applyCounterReflection(); return; }
    const ls = this.lmLights();
    const made = new Set<THREE.Material>(), acc = new Map<THREE.Material, number[]>();
    for (const m of meshes) {
      const c = this.lmSetup(m, ls, tex, origOf);
      if (this.lmNew.delete(c)) made.add(c);
      const v = avg?.get(m);
      if (v) { const a = acc.get(c) ?? [0, 0, 0, 0]; a[0] += v[0]; a[1] += v[1]; a[2] += v[2]; a[3]++; acc.set(c, a); }
      // 부엌 장 사본 — 옛 부엌을 놓을 때 같이 놓이지 않게(shared)
      if (m.userData.lmK && made.has(c)) { shared(c); this.lmK.add(c); }
      m.material = c;
    }
    this.lmEnvSync();
    // 섞는 시작점(평균) — 서서히 바꿀 땐 굽는 동안 단 평균을 그대로 둔다(새로 만든 사본만 이번 평균)
    for (const [c, a] of acc) if (how !== 'fade' || made.has(c)) (this.lmAvg.get(c)?.value as THREE.Color | undefined)?.setRGB(a[0] / a[3], a[1] / a[3], a[2] / a[3]);
    if (how === 'prov') { this.lmFade.value = 0; this.lmFadeAt = 0; }
    else if (how === 'fade') this.lmFadeAt = performance.now();
    else if (how === 'set') { this.lmFade.value = 1; this.lmFadeAt = 0; }   // keep — 이어 단 장 몇 개만: 섞는 중이면 그대로 둔다
    this.envDirty = true;
    this.applyCounterReflection();   // 라이트맵 사본 상판에 반사를 다시 얹는다(반사가 켜져 있으면)
    if (this.unlitRoots.size) this.setUnlit([...this.unlitRoots]);   // 문을 연 장은 다시 원래 재질로
    if (tex === spaceAOTexture().tex && !spaceStagesLeft()) void this.probeLight();   // 다 구운 라이트맵일 때만(굽는 동안 다는 자리 텍스처 · 나눠 굽기 중간 단계 말고)
  }
  /* ───────── 빛 탐침 — 라이트맵을 받지 않는 물체(상품 모델 · 설비 · 문 손잡이 · 경첩 · 현관문 틀 등)의 환경광.
   *  환경광(환경맵)은 부엌 가운데 한 점에서 찍은 빛이라, 그 물체가 집 어디에 있든 그 밝기를 그대로 받았다 — 어두운 방 · 복도 구석의 설비 · 문 손잡이가
   *  주변 벽(라이트맵)보다 떠 보였다(사용자 2026-11-20 「라이트맵 적용이 안되는 영역도 체크해 … 상품들도 체크해」).
   *  구운 라이트맵에서 그 자리 밝기를 잰다: 물체 가운데서 사방 48 방향으로 공간 면(벽 · 바닥 · 천장)을 맞혀 구운 조도 평균 → 환경맵을 찍은 자리에서 같은 방법으로 잰
   *  값과의 비(0.06 ~ 1.3)만큼 그 물체의 환경광을 줄인다. 같은 재질 · 같은 비(¼ 단계)는 사본 하나 ───────── */
  /* ───────── 문을 연 부엌 장 — 그동안 라이트맵 사본 대신 원래 재질(실시간 빛). 라이트맵은 문 닫은 채 구워 열린 장 안이 새까맸다
   *  (사용자 2026-11-24 「부엌 장도 열면 안이 어두운지」 → 「A 로 진행해」). 닫으면 라이트맵 사본으로 되돌린다. 문 여닫기마다 다시 굽지는 않는다 ───────── */
  private unlitRoots = new Set<THREE.Object3D>();
  setUnlit(roots: THREE.Object3D[]) {
    const want = new Set(roots);
    // 닫힌 장 — 라이트맵 사본으로(그 사본이 아직 라이트맵을 달고 있을 때만)
    for (const r of this.unlitRoots) if (!want.has(r)) r.traverse((o) => {
      const m = o as THREE.Mesh, lm = m.userData?.unlitLm as THREE.MeshStandardMaterial | undefined;
      if (!m.isMesh || !lm) return;
      if (m.material === m.userData.unlitOrig && lm.lightMap) m.material = lm;
      delete m.userData.unlitLm; delete m.userData.unlitOrig;
    });
    // 열린 장 — 원래 재질로
    const origOf = new Map<THREE.Material, THREE.Material>();
    this.lmMats.forEach((c, o) => origOf.set(c, o));
    for (const r of want) r.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || Array.isArray(m.material)) return;
      const cur = m.material as THREE.Material;
      if (m.userData.unlitLm && cur === m.userData.unlitOrig) return;
      const orig = origOf.get(this.counterOrig(cur) ?? cur);
      if (!orig) return;
      m.userData.unlitLm = this.counterOrig(cur) ?? cur; m.userData.unlitOrig = orig; m.material = orig;
    });
    this.unlitRoots = want;
    this.invalidate(true);
  }
  private probed = new Set<THREE.Mesh>();
  private probeMats = new Map<string, THREE.MeshStandardMaterial>();
  /** 탐침 사본의 한 색 라이트맵(1×1) — 그 자리의 구운 빛 */
  private probeTex = new Map<string, THREE.DataTexture>();
  /** keep — 다시 달 사본(지우지 않고 남긴다 · 그 한 색 라이트맵도) */
  private probeClear(keep?: Set<THREE.Material>) {
    for (const m of this.probed) { const o = m.userData.probeOrig as THREE.Material | undefined; if (o) m.material = o; delete m.userData.probeOrig; }
    this.probed.clear();
    const keepTex = new Set<THREE.Texture>();
    for (const [k, pm] of [...this.probeMats]) {
      if (keep?.has(pm)) { if ((pm as THREE.MeshStandardMaterial).lightMap) keepTex.add((pm as THREE.MeshStandardMaterial).lightMap!); continue; }
      pm.dispose(); this.probeMats.delete(k);   // 사본만(텍스처는 원래 재질 것 — 남긴다)
    }
    for (const [k, t] of [...this.probeTex]) if (!keepTex.has(t)) { t.dispose(); this.probeTex.delete(k); }
  }
  private probeSeq = 0;
  /** 재는 데 집 한 채 0.8~1.4초(광선 48 × 자리 100~170) — 화면이 멈추지 않게 12ms 씩 나눠 잰다. 다 재면 한 번에 바꾼다 */
  /** 빛 탐침 다시 — 라이트맵은 그대로인데 물체만 바뀌었을 때(방 붙박이장을 메뉴로 바꿈). 다 구운 라이트맵이 있을 때만 */
  reprobe() { if (spaceAOTexture().tex && !spaceStagesLeft()) void this.probeLight(); }
  /** 지난 탐침 때 찍혀 있던 공간 환경맵 수 — 그 뒤 공간 환경맵이 새로 생겼으면 다시 잰다(처음엔 공간 환경맵이 탐침보다 늦게 찍힌다) */
  private probeSpaceN = -1;
  private async probeLight() {
    const cur = spaceAOTexture(), my = ++this.probeSeq;
    const lum = spaceLum();
    if (!lum || !cur.tex) { this.probeClear(); return; }
    const t0 = performance.now();
    const W = cur.tex.image.width as number, H = cur.tex.image.height as number;
    const lmv = (u: number, v: number) => {
      const x = u * W - 0.5, y = v * H - 0.5, x0 = Math.max(0, Math.min(W - 1, Math.floor(x))), y0 = Math.max(0, Math.min(H - 1, Math.floor(y)));
      const x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1), fx = Math.min(1, Math.max(0, x - x0)), fy = Math.min(1, Math.max(0, y - y0));
      const s = (xx: number, yy: number) => lum(yy * W + xx);
      return (s(x0, y0) * (1 - fx) + s(x1, y0) * fx) * (1 - fy) + (s(x0, y1) * (1 - fx) + s(x1, y1) * fx) * fy;
    };
    const live = (o: THREE.Object3D) => { let p = o; while (p.parent) p = p.parent; return p === this.scene; };
    const shell = cur.meshes.filter((m) => !m.userData.lmK && live(m));
    const N = 48, dirs: THREE.Vector3[] = [];
    for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963; dirs.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    const rc = new THREE.Raycaster(); rc.far = 30;
    rc.layers.enableAll();   // 화면에서만 숨긴 면(숨김 층 — 카메라 쪽 벽 · 위에서 본 천장 · 합친 사본이 대신 그리는 벽 조각)도 구운 빛은 그대로다
    const irr = (p: THREE.Vector3) => {
      let s = 0;
      for (const d of dirs) { rc.set(p, d); const h = rc.intersectObjects(shell, false)[0]; if (h?.uv1) s += lmv(h.uv1.x, h.uv1.y); }
      return s / N;
    };
    /** 그 자리의 구운 빛(색) — 사방 48 방향으로 맞힌 공간 면 텍셀의 평균(기본 + 조명 층). 가장 가까운 텍셀 */
    //   n = 그 물체가 바라보는 쪽(붙박이장 앞) — 주면 그쪽 반구만, 비스듬할수록 덜 센다. 사방으로 재면 장 뒤 벽(장에 가려 어두운 텍셀)이 절반 가까이 섞여
    //   장이 방보다 어둡게 나왔다(2026-11-26 전후 비교 — 침실 2). 아무것도 못 맞힌 방향(창 밖)은 평균에서 뺀다
    const lmd = cur.tex.image.data as Uint16Array, hf = THREE.DataUtils.fromHalfFloat;
    const irr3 = (p: THREE.Vector3, n?: THREE.Vector3): [number, number, number] => {
      const a: [number, number, number] = [0, 0, 0]; let ws = 0;
      for (const d of dirs) {
        const w = n ? d.dot(n) : 1; if (w < 0.1) continue;
        rc.set(p, d); const h = rc.intersectObjects(shell, false)[0]; if (!h?.uv1) continue;
        const x = Math.max(0, Math.min(W - 1, Math.floor(h.uv1.x * W))), y = Math.max(0, Math.min(H - 1, Math.floor(h.uv1.y * H))), i = (y * W + x) * 4;
        a[0] += hf(lmd[i]) * w; a[1] += hf(lmd[i + 1]) * w; a[2] += hf(lmd[i + 2]) * w; ws += w;   // 섞은 라이트맵 값(층 × 지금 배율)
      }
      return ws > 0 ? [a[0] / ws, a[1] / ws, a[2] / ws] : [0, 0, 0];
    };
    // 대상 — 라이트맵이 없는 보이는 물체(이미 탐침 사본이면 원래 재질 기준)
    const c = new THREE.Vector3(), bb = new THREE.Box3();
    const roots = [this.room?.group, this.kitchen].filter(Boolean) as THREE.Object3D[];
    const shown = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
    const todo: { m: THREE.Mesh; mt: THREE.MeshStandardMaterial; key: string; p: THREE.Vector3; sid: string; n?: THREE.Vector3 }[] = [];
    const wardProbe = new Map<THREE.Object3D, THREE.Vector3>(), wardFront = new Map<THREE.Object3D, THREE.Vector3>();
    // 부엌 밖 공간의 물체(방 붙박이장 · 설비)는 제 공간에서 찍은 환경맵을 쓴다 — 예전엔 집 전체가 부엌 가운데서 찍은 환경맵에 밝기 비만 곱해 써서
    //   침실 붙박이장이 부엌 원목 장 · 마루 빛을 받아 누렇고 어두웠다(사용자 2026-11-26 「왜 수납장의 도어나 EP 써라운딩 컬러는 원본하고 다르지?」 —
    //   도어 무늬 평균 225 · 225 · 221 이 화면에서 160 · 152 · 143). sid = 그 공간(환경맵을 찍어 둔 부엌 아닌 공간), 없으면 ''(부엌 환경맵)
    const spList = this.houseSpaceList();
    const spaceOfRoom = (rid?: string) => (rid ? spList.find((x) => x.rooms.includes(rid))?.id : undefined) ?? '';
    const sidOf = (m: THREE.Object3D, at: THREE.Vector3, wardRoom?: string) => {
      const id = wardRoom ? spaceOfRoom(wardRoom) : (spList.find((x) => x.polys.some((pl) => inPoly(pl, at.x, at.z)))?.id ?? '');
      const sp = spList.find((x) => x.id === id);
      return sp && !sp.kitchen && this.spaceEnv.has(id) && this.spaceBox.has(id) ? id : '';
    };
    // 공간 환경맵 사본이 아니라 원래 재질로 잰다 — 재질을 바꿔 끼우지 않고 사본의 원본(spaceSrc)을 읽기만 한다. 예전엔 여기서 원래 재질로
    //   되돌려 그 사이 그리기마다 원래 재질 셰이더를 그 자리에서 지어 멈췄다(2026-12-08). 바꾸는 건 아래 한 번에
    for (const r of roots) r.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || Array.isArray(m.material) || !shown(m) || m.userData.unlitLm || /^(roof-shadow|edge-lines|house-cap|house-end|house-out|house-solid|house-base|house-lowwall|house-merged)$/.test(m.name)) return;   // 문을 연 장(unlitLm)은 빼고 — 닫으면 라이트맵으로 돌아간다
      const shownMat = m.material as THREE.Material, base = (shownMat.userData?.spaceSrc as THREE.Material | undefined) ?? shownMat;
      const mt = ((m.userData.probeOrig as THREE.Material | undefined) ?? base) as THREE.MeshStandardMaterial & { transmission?: number; isMeshStandardMaterial?: boolean };
      if (!mt.isMeshStandardMaterial || mt.lightMap || (mt.transmission ?? 0) > 0 || (mt.transparent && mt.opacity < 0.5)) return;
      if (mt.emissiveIntensity > 0 && mt.emissive && mt.emissive.getHex() !== 0) return;   // 조명 기구의 빛나는 면
      // 방 붙박이장 — 장 하나를 한 자리(장 앞 0.5m · 눈높이)에서 한 번만 잰다. 도어마다 제 가운데(30cm 칸)에서 재면 옆 도어끼리 칸이 갈려
      //   한 칸 도어만 환경광이 15% 어두웠다(사용자 2026-11-24 「수납장이 라이트맵 안 지워진 장이 있어」 — 도어 envMapIntensity 1.42 / 1.68)
      let wr: THREE.Object3D | null = m;
      while (wr && !wr.userData.wardRoom) wr = wr.parent;
      if (wr) {
        let wp = wardProbe.get(wr);
        if (!wp) {
          const b = new THREE.Box3().setFromObject(wr), sz = b.getSize(new THREE.Vector3());
          wp = b.getCenter(new THREE.Vector3()); wp.y = 1.2;
          const front = new THREE.Vector3(0, 0, 1).applyQuaternion(wr.getWorldQuaternion(new THREE.Quaternion()));
          wp.addScaledVector(front, 0.5 + Math.min(sz.x, sz.z) / 2);
          wardProbe.set(wr, wp); wardFront.set(wr, front);
        }
        todo.push({ m, mt, key: 'ward:' + wr.uuid, p: wp, sid: sidOf(m, wp, wr.userData.wardRoom as string | undefined), n: wardFront.get(wr) });
        return;
      }
      bb.setFromObject(m).getCenter(c);
      todo.push({ m, mt, key: `${Math.round(c.x / 0.3)},${Math.round(c.y / 0.3)},${Math.round(c.z / 0.3)}`, p: c.clone(), sid: sidOf(m, c) });
    });
    const cells = new Map<string, [number, number, number]>();
    let e0 = 0, tick = performance.now();
    // 쉬어 가기는 nextFrame — 창이 가려져 그리기가 초당 1장이 돼도 오래 멈추지 않는다(render/prep.ts)
    const step = async () => { if (performance.now() - tick > 12) { await nextFrame(); tick = performance.now(); } return my === this.probeSeq && cur.tex === spaceAOTexture().tex; };
    e0 = Math.max(1e-4, irr(this.envPos));
    // 공간마다 기준 조도 — 그 공간 환경맵을 찍은 자리
    const eSp = new Map<string, number>();
    for (const t of todo) {
      if (t.sid && !eSp.has(t.sid)) { eSp.set(t.sid, Math.max(1e-4, irr(this.spaceBox.get(t.sid)!.p))); if (!(await step())) return; }
      if (!cells.has(t.key)) { cells.set(t.key, irr3(t.p, t.n)); if (!(await step())) return; }
    }
    // 다 쟀다 — 사본을 먼저 다 만들고 셰이더를 미리 지은 뒤(render/prep.ts) 한 번에 바꾼다. 바로 바꾸면 사본마다 그리기가 그 자리에서 지어 몇 초 멈췄다(2026-12-08)
    let n = 0;
    const plan: { m: THREE.Mesh; mt: THREE.MeshStandardMaterial; pm: THREE.MeshStandardMaterial }[] = [];
    const lmStr = this.raster.post.spaceLMStr ?? 1;
    // 한 색 라이트맵(1×1) — 밝기는 12% 걸음으로 묶어 사본 수를 줄인다
    const step12 = (v: number) => 2 ** (Math.round(Math.log2(Math.max(v, 1e-4)) * 6) / 6);
    const constLm = (c: number[]) => {
      const tk = c.map((v) => v.toFixed(5)).join(',');
      let t = this.probeTex.get(tk);
      if (!t) {
        t = new THREE.DataTexture(new Uint16Array([...c.map((v) => THREE.DataUtils.toHalfFloat(v)), THREE.DataUtils.toHalfFloat(1)]), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType);
        t.channel = 0; t.colorSpace = THREE.LinearSRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
        this.probeTex.set(tk, t);
      }
      return t;
    };
    for (const { m, mt, key, sid } of todo) {
      if (!live(m)) continue;
      const rgb = cells.get(key)!, L = (rgb[0] + rgb[1] + rgb[2]) / 3;
      // 퍼지는 면(거칠기 0.5 이상 · 금속 아님 — 도어 · EP · 몸통 · 설비 몸통) — 그 자리의 구운 빛을 벽 · 바닥과 같은 길(라이트맵)로 받는다.
      //   예전엔 환경맵(벽 · 바닥에서 한 번 튄 빛)에 밝기 비만 곱해, 창 하늘빛을 바로 받는 벽보다 어둡고 마루 색이 섞였다(사용자 2026-11-26
      //   「왜 수납장의 도어나 EP 써라운딩 컬러는 원본하고 다르지?」 — 제 공간 환경맵으로 바꿔도 144 · 136 · 127 로 그대로였다)
      if ((mt.roughness ?? 1) >= 0.5 && (mt.metalness ?? 0) <= 0.5 && L > 1e-5 && m.geometry.getAttribute('uv')) {
        const c = rgb.map(step12), ck = mt.uuid + '|lm|' + c.map((v) => v.toFixed(5)).join(',') + '|' + sid;
        let pm = this.probeMats.get(ck);
        if (!pm) {
          pm = mt.clone(); pm.lightMap = constLm(c); pm.lightMapIntensity = lmStr;
          pm.userData.probeK = Stage.LM_ENV; pm.userData.probeEnv = mt.envMapIntensity ?? 1; pm.userData.probeSpace = sid; pm.userData.probeLm = true;   // 환경광은 라이트맵 면과 같은 만큼만(lmEnvSync)
          this.probeMats.set(ck, pm);
        }
        plan.push({ m, mt, pm });
        continue;
      }
      const k = 2 ** (Math.round(Math.log2(THREE.MathUtils.clamp(L / (sid ? eSp.get(sid)! : e0), 0.06, 1.3)) * 4) / 4);
      if (!sid && Math.abs(k - 1) < 0.05) continue;   // 제 공간 환경맵을 쓰는 것은 밝기 비가 1 이어도 사본이 있어야 한다(환경맵이 다르다)
      const ck = mt.uuid + '|' + k + '|' + sid;
      let pm = this.probeMats.get(ck);
      if (!pm) { pm = mt.clone(); pm.userData.probeK = k; pm.userData.probeEnv = mt.envMapIntensity ?? 1; pm.userData.probeSpace = sid; this.probeMats.set(ck, pm); }
      plan.push({ m, mt, pm });
    }
    this.lmEnvSync();   // 새 사본에도 환경맵(셰이더 열쇠에 들어간다)
    if (this.raster.kind === 'webgpu') {
      const seenK = new Set<string>(), items: PrepItem[] = [];
      for (const { m, pm } of plan) {
        const at = drawnAt(m);   // 그려지는 자리마다 대표 하나
        if (pm.userData.prepped || !at) continue;
        const k = `${pm.uuid}|${Object.keys(m.geometry.attributes).sort().join(',')}|${m.receiveShadow ? 1 : 0}${m.castShadow ? 1 : 0}|${m.layers.mask}|${at}`;
        if (!seenK.has(k)) { seenK.add(k); items.push({ obj: m, material: pm }); }
      }
      const tp = await prepSwap(items, () => my === this.probeSeq);
      for (const it of items) (it.material as THREE.Material).userData.prepped = true;
      if (import.meta.env.DEV && tp.built) console.info(`[미리 짓기] 빛 탐침 사본 ${items.length}종 · 셰이더 ${tp.built}개 · ${Math.round(tp.ms)}ms`);
      if (my !== this.probeSeq || cur.tex !== spaceAOTexture().tex) return;
    }
    this.clearSpaceEnv();   // 아래 applySpaceEnv 가 같은 틱에 다시 단다 — 그 사이 그리기는 없다
    this.probeClear(new Set(plan.map((x) => x.pm)));   // 이번에도 쓰는 사본은 지우지 않는다 — 지우면 미리 지은 셰이더까지 버려져 그릴 때 다시 지었다
    for (const { m, mt, pm } of plan) { if (!live(m)) continue; m.userData.probeOrig = mt; m.material = pm; this.probed.add(m); n++; }
    this.probeSpaceN = this.spaceEnv.size;
    this.lmEnvSync(); this.invalidate();
    this.applySpaceEnv();
    console.info(`[빛 탐침] 물체 ${n}개 · 자리 ${cells.size}곳 · 기준 조도 ${e0.toFixed(3)} · 제 공간 환경맵 ${eSp.size}곳 · ${Math.round(performance.now() - t0)}ms`);
  }
  /** 공간 라이트맵 다시 굽기 — 0.6초 모아서(끌기 · 연속 변경 중엔 미룬다). 실시간 화면에서만.
   *  한 번에 하나씩 — 굽기(3~6초) 중에 다음 굽기가 시작되면 같은 작업자들의 응답 받는 곳을 덮어써 앞 굽기가 오류로 끝났다
   *  (되돌리기를 빠르게 이어 누를 때 실측 2026-11-06). 앞 굽기가 끝난 뒤 그때의 방으로 굽는다 */
  private aoTimer = 0;
  private aoRun: Promise<unknown> = Promise.resolve();
  /** 굽기 미루기 — 도면 불러오기의 3D 생성 애니메이션 동안(바닥은 숨어 있고 벽은 솟는 중이라 그대로 구우면 바닥 · 덜 솟은 벽이 빠지고 눌린 벽이 구워진다). 풀면 바로 굽기를 건다 */
  private bakeHeld = false;
  /** 생성 애니메이션이 거는 「완성 모습으로 잠깐」(buildAnim) — 있으면 굽기가 형상을 읽을 때 쓴다 */
  buildFinal?: <T>(fn: () => T) => T;
  /** 도면 불러오기의 생성 애니메이션 중인가 — 그동안은 프레임마다 화면을 읽는 진단 기록(main 공간 변경 기록)도 쉰다 */
  get building() { return this.bakeHeld; }
  /** 시험 도구용 — 지금 공간 라이트맵(조도 값 · 받는 면) */
  spaceLM() { return spaceAOTexture(); }
  holdBake(on: boolean) { this.bakeHeld = on; if (on) { clearTimeout(this.aoTimer); cancelSpaceAO(); } else this.scheduleSpaceAO(); }
  /** 숨겨 둔 묶음의 셰이더 · 파이프라인을 미리 준비한다 — 처음 그릴 때 한꺼번에 만들면 그 프레임이 몇 초 멈춘다(도면 불러오기에서 미리 보기 → 본 장면으로 바꿀 때 3초, 2026-11-19 실측).
   *  three 의 compileAsync 는 부른 순간(동기) 보이는 물체를 훑고 준비는 뒤에서 한다 — 그 순간만 보이게 했다가 되돌린다(그사이 그려지지 않는다). 못 하면 그냥 넘어간다 */
  async precompile(objs: (THREE.Object3D | undefined | null)[], maxMs = 8000): Promise<void> {
    const r = this.renderer as unknown as { compileAsync?: (o: THREE.Object3D, c: THREE.Camera, t: THREE.Scene) => Promise<unknown> };
    if (typeof r.compileAsync !== 'function') return;
    const ps: Promise<unknown>[] = [];
    for (const o of objs) {
      if (!o) continue;
      const v = o.visible; o.visible = true;
      try { ps.push(Promise.resolve(r.compileAsync(o, this.camera, this.scene)).catch(() => undefined)); } catch { /* 준비 못 해도 그리기는 된다 */ }
      o.visible = v;
    }
    await Promise.race([Promise.all(ps), new Promise((ok) => setTimeout(ok, maxMs))]);
  }
  /** 부엌을 처음 짓는 중 — 그동안 라이트맵을 굽지 않는다(main rebuildKitchen 이 끝나면 끈다) */
  kitchenSoon = false;
  scheduleSpaceAO() {
    clearTimeout(this.aoTimer);
    if (this.bakeHeld) return;
    if (this.mode !== 'raster' || !this.raster.post.spaceAO || !this.room) return;
    // 처음 열 때 부엌이 서기 전에는 굽지 않는다 — 방만 구운 것은 부엌이 들어오면 통째로 버렸고(작업자를 닫고 처음부터), 그동안 작업자 12개가
    //   부엌 원본 계산까지 늦췄다(2026-12-22 실측). 부엌을 달면(setKitchen — 부엌이 없는 집도 빈 묶음으로) 다시 온다. 짓다 실패하면 main 이 kitchenSoon 을 끈다
    if (!this.kitchen && this.kitchenSoon) return;
    if (wardrobesPending(this.room.group)) return;     // 붙박이장이 다 붙으면 다시 온다(houseWardrobes onAll)
    this.aoGen++;
    this.aoTimer = window.setTimeout(() => { this.aoRun = this.aoRun.then(() => this.bakeAO()); }, 600);
  }
  /** 굽기 예약 번호 — 굽기가 시작할 때의 번호를 적어 두고, 그 뒤 예약이 없었으면 줄 서 있던 굽기는 건너뛴다.
   *  처음 열 때 방(2.4초) · 부엌(7.8초)이 따로 예약해 둘 다 줄에 섰고, 첫 굽기가 셰이더 미리 짓기를 기다린 뒤 부엌까지 다 구웠는데도
   *  두 번째가 같은 집을 처음부터 또 구웠다 — 4분 동안 CPU 를 쓰고 빛 탐침 뒤 화면이 15초 멈췄다(2026-12-08 실측) */
  private aoGen = 0;
  private aoBakedGen = -1;
  private async bakeAO() {
    if (this.bakeHeld || this.mode !== 'raster' || !this.raster.post.spaceAO || !this.room) return;
    // 처음 열 때 — 셰이더 미리 짓기가 끝난 뒤에 굽는다(짓는 동안은 어차피 그리지 않는다)
    await this.warmWait();
    if (this.bakeHeld || this.mode !== 'raster' || !this.raster.post.spaceAO || !this.room) return;
    if (this.aoGen === this.aoBakedGen) return;   // 앞 굽기가 이미 이 상태로 구웠다
    this.aoBakedGen = this.aoGen;
    try {
      // 성능 단계 — 저사양은 성긴 판(텍셀 80mm · 튄 빛 광선 10): 굽는 시간이 4코어 노트북에서 몇 배 준다
      // 나눠 굽기 — 아직 구운 적 없는 먼 공간이 있으면 주방 공간부터 공간 순위대로 단계마다 굽고 입힌다(spaceao stageLeft).
      //   단계 사이에 다른 굽기가 걸리면(편집 · 방 바꿈) 그 굽기가 번호(seq)를 올려 이 단계는 null 로 끝난다
      for (let stage = 0; ; stage++) {
        if (this.bakeHeld || this.mode !== 'raster' || !this.raster.post.spaceAO || !this.room) { this.aoBakedGen = -1; return; }   // 다 못 구웠다 — 다음 굽기는 건너뛰지 않는다
        // 생성 애니메이션 중이면 형상을 읽는 순간(굽기의 동기 부분 — 첫 작업자 계산 전)만 완성 모습으로(buildAnim buildFinal)
        const room = this.room.group;
        // 굽기 품질은 화면 성능 단계와 따로 — 굽기는 CPU 작업자가 하므로 코어가 넉넉하면(8 이상) 늘 고품질로. 화면이 버벅여 저사양이 된 PC 에서
        //   라이트맵까지 성긴 판(80mm · 광선 16)으로 구워 얼룩 · 뭉갠 모서리가 났다(사용자 2026-11-23 「라이트맵 퀄리티가 너무 떨어지는데?」)
        const lmq = (navigator.hardwareConcurrency || 4) >= 8 ? QUALITY_TIERS.high.lightmap : QUALITY_TIERS[this.quality].lightmap;
        const run = () => {
          // 굽기 전에 화면 스레드에서 하는 일(빛 모으기 · 받는 면 고르기) — 오래 걸리면 개발 서버에 남긴다
          const t0 = performance.now(), light = this.lightIn(), inside = this.insideBoxes(), recv = this.kitchenReceivers(), dt = performance.now() - t0;
          this.lmBaked = { key: this.lmShapeKey(), mask: this.lmNeedMask() }; setSpaceGain(light.gain!);
          if (import.meta.env.DEV && dt > 40) console.info(`[공간 라이트맵] 화면 스레드 ${Math.round(dt)}ms — 빛 모으기 · 받는 면 고르기`);
          return bakeSpaceAO(room, this.kitchen ? [this.kitchen] : [], light, inside, (ms, tex, avg, fade) => this.shellLightmap(ms, tex, avg, fade ? 'fade' : 'set'), (ms) => this.shellLightmap(ms, null), lmq, recv, { stage, prewarm: (ms, gs) => this.lmPrewarm(ms, gs) });
        };
        const info = await (this.buildFinal ? this.buildFinal(run) : run());
        if (!info) { this.lmBaked = null; this.aoBakedGen = -1; return; }   // 끊긴 굽기 — 다음에 빛이 바뀌면 다시 굽게
        console.info('[공간 라이트맵]', info); this.envDirty = true; this.invalidate();
        if (!spaceStagesLeft()) return;
      }
    } catch (e) { this.aoBakedGen = -1; console.warn('[라이트맵] 실패', e); }
  }

  /* ───────── 조명 패널 ───────── */
  private saveLight() { try { localStorage.setItem(LIGHT_KEY, JSON.stringify({ sun: this.sunCfg, room: this.roomCfg, shadow: this.shadowCfg, sunUser: this.sunUser, sunV: SUN_V })); } catch { /* 이번 화면엔 반영 */ } }
  setSun(p: Partial<Sun>) { if ('azimuth' in p || 'elevation' in p) this.sunUser = true; Object.assign(this.sunCfg, p); this.applySun(); this.saveLight(); this.pushLight(); this.invalidate(true); }
  setRoomLight(p: Partial<RoomLight>) { Object.assign(this.roomCfg, p); if ('windowMode' in p) this.relayoutWindows(); this.applyRoom(); this.saveLight(); this.pushLight(); this.invalidate(true); }
  setShadow(p: Partial<ShadowCfg>) { Object.assign(this.shadowCfg, p); this.applySun(); this.saveLight(); this.invalidate(true); }
  /** 해를 방 가운데 기준으로 처음 자리로 — 방위 · 고도를 창 바깥 쪽으로 다시 */
  resetSunAuto() { this.sunUser = false; this.saveLight(); }
  private applySun() {
    const { azimuth, elevation, intensity, kelvin } = this.sunCfg;
    const az = THREE.MathUtils.degToRad(azimuth), el = THREE.MathUtils.degToRad(elevation);
    this.sun.position.copy(this.sun.target.position).add(new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)).multiplyScalar(12));
    this.sun.intensity = intensity;
    this.sun.color.copy(kelvinColor(kelvin));
    this.applyShadowStrength();
    this.sun.shadow.radius = this.shadowCfg.soft;
    softShadow(this.sun.shadow, this.pcssOn() ? sunPCSS : softPCF);
    this.envDirty = true; this.syncSpaceLight();
    for (const o of this.lamps.children) { const l = o as THREE.SpotLight; if (l.isSpotLight && l.castShadow) { l.shadow.radius = this.shadowCfg.soft; softShadow(l.shadow); } }
  }
  /** 그림자 세기 — 공간 라이트맵이 켜진 실시간 화면에서는 1(그림자 속에 해 · 조명이 새지 않게). 세기 0.8 이면 그림자 속에도 직사광의 20% 가 들어,
   *  집 모드의 복도 끝 · 방 안쪽처럼 햇빛이 닿을 수 없는 벽이 라이트맵 빛(0.03)의 30배로 밝아졌다(사용자 2026-11-19 「그림자로 어둡게 나와야하는 부분이 빛이 세어나오듯」).
   *  그림자 속 빛은 라이트맵(튄 빛 · 하늘빛)이 가림까지 담고 있으니 그림자를 덜 어둡게 할 까닭이 없다. 라이트맵이 꺼진 화면에서는 사용자 설정(그림자 세기) 그대로 */
  private applyShadowStrength() {
    const lm = this.mode === 'raster' && this.raster.kind === 'webgpu' && !!this.raster.post.spaceAO, k = lm ? 1 : Math.min(1, this.shadowCfg.strength);
    (this.sun.shadow as THREE.LightShadow & { intensity?: number }).intensity = k;
    for (const o of this.lamps.children) { const l = o as THREE.SpotLight; if (l.isSpotLight && l.castShadow) (l.shadow as THREE.LightShadow & { intensity?: number }).intensity = k; }
  }
  /** 조명 세기 — 메인(lampMain) · 다운라이트(lamp) 따로, 천장 조명 구성에서 끈 쪽은 0 */
  private lampK(main: boolean) {
    const { ceiling, lamp, lampMain } = this.roomCfg;
    const on = ceiling === 'both' || (ceiling === 'main' && main) || (ceiling === 'down' && !main);
    return on ? (main ? lampMain ?? lamp : lamp) : 0;
  }
  /** 빛 색 — 색온도 × 고른 색(흰색이면 색온도 그대로, 붙박이장 플래너와 같음). 다운라이트는 따로 정한 값이 있으면 그것 */
  private lampCol(main: boolean) {
    const c = this.roomCfg, k = main ? c.kelvin : c.kelvinDown ?? c.kelvin, hex = main ? c.lampColor : c.lampColorDown ?? c.lampColor;
    return kelvinColor(k).multiply(new THREE.Color(hex ?? '#ffffff'));
  }
  /** 실시간 조명은 세 개만 — 메인 + 다운라이트를 합친 하나 + 가장 큰 창 하나(사용자 2026-12-22 「조명 단순화 적용하고」, 전후 사진 확인).
   *  예전엔 다운라이트 9 · 창마다 하나씩 모두 셰이더에 들어가 셰이더 하나하나가 컸고, 처음 열 때 100개 넘게 짓느라 멈췄다(첫 화면 8.1 → 5.7초).
   *  방 밝기는 라이트맵이 담으므로(굽기는 원래 조명을 다 읽는다) 가구 · 소품의 실시간 빛만 바뀐다. 실사 방식은 장면의 조명을 그대로 읽으므로 거기선 모두 켠다.
   *  비교용 ?lights=all 이면 예전처럼 */
  private liteOff = new URLSearchParams(location.search).get('lights') === 'all';
  private liteDown: THREE.SpotLight | null = null;
  private applyLite() {
    const on = this.mode === 'raster' && !this.liteOff;
    const downs = this.spots().filter((l) => !l.userData.main), wins = this.windowLights.children as THREE.RectAreaLight[];
    for (const l of downs) l.visible = !on;
    // 창이 없으면 빈 자리 조명 하나(세기 0) — 조명 개수가 바뀌면 셰이더를 다시 짓는다
    let big: THREE.RectAreaLight | null = null;
    for (const w of wins) if (!w.userData.off && (!big || w.width * w.height > big.width * big.height)) big = w;
    big ??= wins[0] ?? null;
    for (const w of wins) w.visible = !on || w === big;
    if (on && !this.liteDown) { this.liteDown = new THREE.SpotLight(0xffffff, 0, 0, 1.2, 1, 2); this.liteDown.name = 'lite-down'; this.scene.add(this.liteDown, this.liteDown.target); }
    const m = this.liteDown;
    if (!m) return;
    m.visible = on;
    const lit = downs.filter((l) => !l.userData.off && l.intensity > 0);
    m.intensity = lit.reduce((a, l) => a + l.intensity, 0);
    if (!lit.length) return;
    m.color.copy(lit[0].color);
    m.position.set(0, 0, 0); for (const l of lit) m.position.add(l.position); m.position.divideScalar(lit.length);
    m.target.position.set(m.position.x, 0, m.position.z);
  }
  private applyRoom() {
    const { sky, lamp, kelvin, env, exposure, ceiling } = this.roomCfg;
    // 천장 조명 구성 — 고르지 않은 것은 밝기 0(숨기지 않는다: 조명 개수가 바뀌면 셰이더를 다시 짓는다)
    const on = (l: THREE.Object3D) => !l.userData.off && (ceiling === 'both' || (ceiling === 'main' && !!l.userData.main) || (ceiling === 'down' && !l.userData.main));
    for (const l of this.windowLights.children as THREE.RectAreaLight[]) l.intensity = l.userData.off ? 0 : WINDOW_NITS * sky * (this.roomCfg.win ?? 1);
    this.windowLights.visible = this.mode === 'raster' && sky > 0;
    this.envDirty = true; this.syncSpaceLight();
    for (const o of this.lamps.children) { const l = o as THREE.SpotLight; if (!l.isSpotLight) continue; l.intensity = on(l) ? (l.userData.cd ?? DOWNLIGHT_CD) * (l.userData.main ? this.roomCfg.lampMain ?? lamp : lamp) : 0; l.color.copy(this.lampCol(!!l.userData.main));
      // 메인 조명의 퍼짐 각 · 번짐 거리 — 실시간 빛(가구 · 소품)에도. 각은 63° 까지만(그 넘게 벌리면 그림자 지도가 뭉개진다 — 넓은 쪽은 라이트맵이 담는다)
      if (l.userData.main) { l.angle = Math.min(1.1, THREE.MathUtils.degToRad(this.roomCfg.mainAngle ?? LIGHT_ANGLE_MAX)); const rg = this.roomCfg.mainRange ?? LIGHT_RANGE_MAX; l.distance = rg >= LIGHT_RANGE_MAX - 0.01 ? 0 : rg; }
    }
    this.applyLite();
    // 등기구 — 켠 조명만 보인다(어디에 달렸는지 보이게)
    this.spots().forEach((l, i) => { const fx = this.lampFx.children[i]; if (fx) fx.visible = on(l); });
    if (this.lampHelpOn) this.updateLampHelp();   // 켬 · 끔 색
    // 창밖 하늘 = 「창 빛」 — 해 세기와 따로(붙박이장 skyLevel 과 같은 식)
    this.skyK = THREE.MathUtils.clamp(sky / 2, 0.02, 2);
    if (this.scene.background && (this.scene.background as THREE.Texture).isTexture) this.scene.backgroundIntensity = 0.9 * this.skyK * this.outsideGain;
    // 반구 보조광도 환경광과 같이 — 밤 · 해질녘에 보조광만 그대로 남아 하얗게 떴다
    this.hemi.intensity = 0;   // 붙박이장 플래너엔 반구 보조광이 없다 — 실내 환경맵 · 라이트맵이 대신
    if (this.mode === 'raster') { this.scene.environmentIntensity = env * RASTER_ENV; this.lmEnvSync(); }
    else if (this.rasterEnv) this.rasterEnv.intensity = env;
    this.renderer.toneMappingExposure = KITCHEN_EXPOSURE * exposure * this.raster.post.exposure;
    if (mt) mt.setMutracerExposure(exposure * 1.15);
  }
  /** 후처리 — 노출 배율이 바뀌면 화면 노출도 다시 */
  setPost(p: Partial<import('./render/raster').PostSettings>) {
    this.raster.setPost(p); this.applyRoom();
    this.unghosted(() => {
      if ('counterRefl' in p) this.applyCounterReflection();
      if ('spaceAO' in p) { if (this.raster.post.spaceAO) this.scheduleSpaceAO(); else clearSpaceAO(); this.applyShadowStrength(); }
    });
    if ('spaceLMStr' in p) { for (const c of this.lmMats.values()) c.lightMapIntensity = this.raster.post.spaceLMStr ?? 1; for (const pm of this.probeMats.values()) if (pm.userData.probeLm) pm.lightMapIntensity = this.raster.post.spaceLMStr ?? 1; }
    this.invalidate();
  }
  private pushLight() {
    if (this.mode !== 'bake' && this.mode !== 'surfel') return;
    this.embeds.get(`${this.mode}|${this.stateKey()}`)?.setLight(this.lightPayload());
  }

  /** 벽 타일만 바꿔 끼움 — 창을 끄는 동안 */
  setSplash(s: THREE.Object3D) {
    if (!this.kitchen) return;
    this.unghosted(() => {
      const old = this.kitchen!.getObjectByName('splash');
      if (old) { this.kitchen!.remove(old); if (old !== s) disposeTree(old); }
      this.kitchen!.add(s);
    });
    this.invalidate(true);
  }

  setKitchen(k: THREE.Object3D) {
    const ghosted = this.ghostOrig.size > 0;
    if (ghosted) this.ghost(false);
    const old = this.kitchen;
    if (old) this.scene.remove(old);
    this.kitchen = k;
    this.scene.add(k);
    this.carryKitchenLM(old, k);
    this.pruneKitchenLM(k);
    // 옛 부엌 놓기 — 장 형상 · 재질 캐시(shared)는 남기고 나머지(상판 · 걸레받이 · 찬넬 · EP 등 매번 새로 만든 것)와 렌더러 내부 객체를
    if (old && old !== k) {
      // 상판 반사 사본은 원래 재질로 되돌린 뒤 같이 놓는다(둘 다 이번 부엌을 만들 때 새로 만든 것)
      old.traverse((o) => {
        const m = o as THREE.Mesh, orig = m.isMesh && o.name === 'counter' ? this.counterOrig(m.material as THREE.Material) : undefined;
        if (orig) { this.counterNode.get(orig)!.mat.dispose(); this.counterNode.delete(orig); m.material = orig; }
      });
      disposeTree(old);
    }
    this.applyCounterReflection();
    if (this.lines) this.applyLines();
    if (ghosted) this.ghost(true);
    this.sceneChanged();
    this.envDirty = true;
    // 진행 중인 굽기는 옛 장(또는 장 없이)으로 굽고 있다 — 끝까지 기다리지 않고 끊고 새 장으로 다시 굽는다
    cancelSpaceAO();
    this.scheduleSpaceAO();
    this.invalidate(true);
  }

  /** 보기 — 정면 = 트인 쪽(거실)에서 안을 봄. 평면도도 트인 쪽이 아래라 방향이 같다 (트인 쪽 없으면 앞벽 쪽) */
  view(kind: ViewKind, d: Design) {
    const c = new THREE.Vector3(d.room.w * S / 2, 1.0, d.room.d * S / 2);
    const ext = Math.max(d.room.w, d.room.d) * S;
    const N: [number, number][] = [[0, 1], [-1, 0], [0, -1], [1, 0]];
    const ow = d.openWall ?? 2, n = N[ow];
    const half = (ow % 2 === 0 ? d.room.d : d.room.w) * S / 2;
    // 트인 쪽 = 가운데에서 -n 방향
    const at = (dist: number, y: number) => this.camera.position.set(c.x - n[0] * dist, y, c.z - n[1] * dist);
    if (kind === 'top') at(0.01, ext * 2.1 + 2);
    else if (kind === 'front') at(half + ext * 0.55, 1.45);
    else at(half + ext * 0.75, 3.1);
    this.controls.target.copy(c);
    this.controls.update();
  }

  /** 공간 하나(도면 mm 범위)를 화면에 꽉 차게 — 기본 시점과 같은 방향(트인 쪽에서 안쪽)으로, 35° 내려다보며 */
  frameSpace(box: [number, number, number, number], d: Design) {
    const [x0, z0, x1, z1] = box.map((v) => v * S);
    const N: [number, number][] = [[0, 1], [-1, 0], [0, -1], [1, 0]];
    const n = N[d.openWall ?? 2];
    const c = new THREE.Vector3((x0 + x1) / 2, 0.9, (z0 + z1) / 2);
    const spanPerp = Math.abs(n[0]) > 0.5 ? z1 - z0 : x1 - x0, spanPar = Math.abs(n[0]) > 0.5 ? x1 - x0 : z1 - z0;
    const vf = THREE.MathUtils.degToRad(this.camera.fov) / 2, hf = Math.atan(Math.tan(vf) * this.camera.aspect), el = THREE.MathUtils.degToRad(35);
    // 가로(시선에 수직)는 화면 폭에, 세로(시선 방향 깊이를 내려다본 높이)는 화면 높이에 — 둘 중 먼 쪽. 앞 가장자리가 잘리지 않게 깊이 절반을 더한다
    const dist = Math.max((spanPerp / 2) / Math.tan(hf), (spanPar * Math.sin(el) / 2 + 1.2) / Math.tan(vf)) * 1.04 + spanPar / 2 * Math.cos(el);
    this.camera.position.set(c.x - n[0] * dist * Math.cos(el), c.y + dist * Math.sin(el), c.z - n[1] * dist * Math.cos(el));
    this.controls.target.copy(c);
    this.controls.update();
  }

  /* ───────── 보기 — 재질 / 재질+라인 (모서리 선을 메시 자식으로 — 도어와 같이 움직인다) ───────── */
  lines = false;
  private edgeCache = new WeakMap<THREE.BufferGeometry, THREE.EdgesGeometry>();
  private edgeMat = shared(new THREE.LineBasicMaterial({ color: 0x2b2b2b }));
  setLines(on: boolean) { this.lines = on; this.unghosted(() => this.applyLines()); this.invalidate(); }
  /* ───────── 보기 점검 — 라인 · 라이트맵만 · AO만 · 라이트맵+AO(+라인) (사용자 2026-11-17) ─────────
   * 실시간(WebGPU) 화면을 그리는 그 순간만 재질을 바꿔 끼운다(withView) — 다른 기능(라이트맵 입히기 · 상판 반사 · 유령 등)은 늘 원래 재질을 본다.
   *  라인: 흰 면(빛 없음) + 모서리 선 · 라이트맵만: 흰 반사율 + 구운 빛만(실시간 조명 · 환경광 없음, 라이트맵 없는 면은 어둡게)
   *  AO만: 화면 AO 흑백 · 라이트맵+AO: 라이트맵만 × 화면 AO */
  look: ViewLook = 'mat';
  private viewMats = new Map<string, THREE.Material>();
  setLook(v: ViewLook) {
    this.look = v;
    this.setLines(v === 'line' || v === 'lineonly' || v === 'lmaoline');
    const dbg = v === 'ao' ? 'ao' : v === 'lineonly' || v === 'lm' ? 'flat' : v === 'lmao' || v === 'lmaoline' ? 'flatao' : 'off';
    this.raster.setDebug?.(dbg);
    this.invalidate(true);
  }
  /** 그 재질 대신 그릴 점검 재질 — 라이트맵 사본이면 같은 라이트맵을 단 흰 재질, 아니면 흰(라인 · AO) 또는 어두운 회색(라이트맵에 없는 면) */
  private viewMat(m: THREE.Material): THREE.Material | null {
    if (m.transparent || m.visible === false || m.colorWrite === false) return null;
    const lm = (m as THREE.MeshStandardMaterial).lightMap, lmView = this.look === 'lm' || this.look === 'lmao' || this.look === 'lmaoline';
    // 라이트맵 사본이면 그 사본의 면별 평균(ua)과 같은 섞기(lmFade)를 쓴다 — 굽는 동안 다는 자리 라이트맵(값 0)을 그대로 그려,
    //   도면 불러오기 뒤 라이트맵이 다 구워질 때까지 바닥 · 벽이 새까맣다가 한꺼번에 밝아졌다(사용자 2026-11-20 「몇번씩 꺼졌다 켜졌다 하면서 그리는 이유」)
    const ua = lm ? this.lmAvg.get(m) : undefined;
    const key = `${lmView ? (lm ? `lm:${lm.uuid}:${(m as THREE.MeshStandardMaterial).lightMapIntensity}${ua ? `:${m.uuid}` : ''}` : 'none') : 'white'}|${m.side}`;
    let v = this.viewMats.get(key);
    if (!v) {
      if (lmView && lm) {
        const s = new MeshStandardNodeMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: m.side });
        s.lightMap = lm; s.lightMapIntensity = (m as THREE.MeshStandardMaterial).lightMapIntensity; s.envMap = this.scene.environment; s.envMapIntensity = 0;   // 환경맵을 달아야 세기 0 이 먹는다(lmEnvSync)
        s.lightsNode = lights([]);
        if (ua) (s as unknown as { setupLightMap: () => unknown }).setupLightMap = () => new IrradianceNode(mix((ua as unknown as typeof this.lmFade).mul(reference('lightMapIntensity', 'float', s)), materialLightMap, this.lmFade));
        v = s;
      } else v = new MeshBasicNodeMaterial({ color: lmView ? 0x5a5a5a : 0xf2f2f2, side: m.side });   // 라이트맵 없는 면(금속 · 가전 · 손잡이)은 중간 회색
      this.viewMats.set(key, v);
    }
    return v;
  }
  /** 점검 보기면 그리는 동안만 재질을 바꿔 끼우고 돌려 놓는다 */
  private withView(fn: () => void) {
    if (this.look === 'mat' || this.look === 'line' || this.raster.kind !== 'webgpu') { fn(); return; }
    const back: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    for (const root of [this.room?.group, this.kitchen]) root?.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || (o as THREE.LineSegments).isLineSegments) return;
      const cur = m.material;
      const nv = Array.isArray(cur) ? cur.map((x) => this.viewMat(x) ?? x) : this.viewMat(cur);
      if (!nv || (Array.isArray(nv) && nv.every((x, i) => x === (cur as THREE.Material[])[i]))) return;
      back.push([m, cur]); m.material = nv as THREE.Material;
    });
    try { fn(); } finally { for (const [m, c] of back) m.material = c; }
  }
  private applyLines() {
    for (const root of [this.kitchen, this.room?.group]) {
      if (!root) continue;
      const meshes: THREE.Mesh[] = [];
      root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m.material as THREE.Material).transparent && (m.material as THREE.Material).visible !== false) meshes.push(m); });
      // 선이 면과 같은 깊이라 점선처럼 끊긴다 — 라인 보기에선 면을 살짝 뒤로 민다
      for (const m of meshes) for (const mt0 of [m.material].flat()) { mt0.polygonOffset = this.lines; mt0.polygonOffsetFactor = 1; mt0.polygonOffsetUnits = 1; }
      for (const m of meshes) {
        const old = m.children.find((c) => c.name === 'edge-lines');
        if (old) m.remove(old);
        if (!this.lines) continue;
        let eg = this.edgeCache.get(m.geometry);
        // 공유 형상(장 캐시)의 모서리 선은 다음 부엌도 같이 쓴다 — 옛 부엌을 놓을 때 건너뛰게
        if (!eg) { eg = new THREE.EdgesGeometry(m.geometry, 28); if (isShared(m.geometry)) shared(eg); this.edgeCache.set(m.geometry, eg); }
        const l = new THREE.LineSegments(eg, this.edgeMat);
        l.name = 'edge-lines'; l.raycast = () => {};
        m.add(l);
      }
    }
  }

  /* ───────── 실사 렌더 ───────── */
  mode: RenderMode = 'raster';
  onStatus?: (t: string) => void;
  /** 고른 화면 방식을 못 켜 실시간으로 되돌릴 때 — 이유 */
  onFail?: (t: string) => void;
  /** 화면 방식이 바뀌었을 때(실사 방식) — 메뉴 표시를 실제 상태로 맞춘다 */
  onModeChange?: () => void;
  /** 굽기 · 서펠 결과를 다시 쓸지 — 설계 · 문 열림이 같으면 같은 결과 */
  stateKey: () => string = () => '';
  private sky?: THREE.Texture;
  private rasterEnv?: { env: THREE.Texture | null; intensity: number };
  private embeds = new Map<string, EmbedHandle>();
  private embedPending = new Set<string>();
  private resendTimer = 0;
  /** 해 방향(굽기 엔진 aimSun 과 같은 각 — x = cos 고도 cos 방위, z = cos 고도 sin 방위) · 노출 */
  private lightPayload(): LightPayload {
    const d = this.sun.position.clone().sub(this.sun.target.position).normalize();
    const el = THREE.MathUtils.radToDeg(Math.asin(d.y)), az = THREE.MathUtils.radToDeg(Math.atan2(d.z, d.x));
    return {
      // 해 세기는 실시간과 같은 값 — 예전엔 굽기에만 1.4 배를 보내 두 화면의 햇빛 자리 밝기가 달랐다(2026-11-17 같은 시점 비교)
      sun: { azimuth: az, elevation: el, intensity: this.sun.intensity }, sunTarget: this.sun.target.position.toArray(),
      spot: { intensity: DOWNLIGHT_CD * this.roomCfg.lamp, color: this.lampCol(false).getHex() }, glow: { intensity: Math.max(0.05, this.roomCfg.lamp * 2.2), color: kelvinColor(this.roomCfg.kelvin).getHex() },
      exposure: this.renderer.toneMappingExposure,
    };
  }
  private async loadSky() {
    if (!this.sky) {
      // 하늘 HDR 속 태양은 눌러 둔 것 — 경로 추적에서 패널 해와 별개인 「두 번째 해」가 되지 않게(붙박이장 플래너 실측)
      this.sky = await new HDRLoader().loadAsync(`${import.meta.env.BASE_URL}env/sky_nosun.hdr`);
      this.sky.mapping = THREE.EquirectangularReflectionMapping;
    }
    return this.sky;
  }
  /** ④ 경로 추적에 장면을 넘긴다 — 준비되는 동안 앞 화면이 그대로 보인다 */
  private sendGpuPt() {
    void gpt!.showGpuPt(this.renderer as WebGPURenderer, this.scene, this.camera, this.renderer.toneMappingExposure)
      .then((ok) => { if (ok) { this.invalidate(); this.onStatus?.('④ 경로 추적 · three-gpu-pathtracer — 절반 해상도 6샘플 + OIDN + FSR'); } })
      .catch((e) => { console.error('[경로 추적]', e); if (this.mode === 'gpupt') { this.onFail?.('④ 경로 추적을 켜지 못했습니다'); void this.setMode('raster'); } });
  }
  /** 장면이 바뀌었다 — 굽기 · 서펠이면 새 장면을 다시 넘긴다(MuTracer 는 자동 반영) */
  sceneChanged() {
    // ④ 경로 추적은 장면을 통째로 넘겨 BVH 를 짓는다 — 바뀌면 다시 넘긴다
    if (this.mode === 'gpupt') { clearTimeout(this.resendTimer); this.resendTimer = window.setTimeout(() => { if (this.mode === 'gpupt') this.sendGpuPt(); }, 300); return; }
    if (this.mode !== 'bake' && this.mode !== 'surfel') return;
    // 굽기 — 옛 장면 결과는 바로 내리고 실시간 화면으로 바뀐 장면을 보인다(새로 구운 것이 볼 만해지면 다시 굽기 화면 — embed.ts ready)
    if (this.mode === 'bake') { this.embeds.forEach((h) => h.setActive(false)); this.invalidate(true); }
    clearTimeout(this.resendTimer);
    this.resendTimer = window.setTimeout(() => { if (this.mode === 'bake' || this.mode === 'surfel') void this.showEmbed(this.mode); }, 400);
  }
  private async showEmbed(kind: EmbedKind) {
    const key = `${kind}|${this.stateKey()}`;
    this.embeds.forEach((h, k) => h.setActive(k === key));
    const hit = this.embeds.get(key);
    if (hit) { this.embeds.delete(key); this.embeds.set(key, hit); hit.setLight(this.lightPayload()); this.invalidate(true); this.onStatus?.(hit.status || '저장해 둔 결과'); return; }
    if (!this.room || !this.kitchen || this.embedPending.has(key)) return;
    this.embedPending.add(key);
    const sel = this.selBox; if (sel) sel.visible = false;
    try {
      this.scene.updateMatrixWorld(true);
      const h = await startEmbed(kind, this.host, [this.room.group, this.kitchen], this.camera, this.controls.target, this.lightPayload(), (t) => this.onStatus?.(t), () => this.invalidate(true));
      this.embeds.set(key, h);
      h.setActive(this.mode === kind && `${kind}|${this.stateKey()}` === key);
      // 엔진 화면마다 GPU 장치 · 장면 · 라이트맵을 따로 쓴다 — 지금 것 + 직전 것 하나만(예전 3개)
      while (this.embeds.size > 2) { const [k0, h0] = this.embeds.entries().next().value!; h0.dispose(); this.embeds.delete(k0); }
    } finally {
      this.embedPending.delete(key);
      if (sel) sel.visible = true;
    }
  }
  /* 안 쓰는 실사 엔진 놓기 — 떠난 뒤 RELEASE_MS 동안 다시 안 켜면 GPU 자원(장치 · 장면 · 누적 버퍼 · 신경망)을 놓는다.
   * 끈 엔진은 그리기는 멈추지만(MuTracer 멈춤 · 굽기/서펠 화면 숨김) 메모리는 그대로 잡고 있었다. 곧바로 다시 켜면 그대로 이어진다 */
  private releaseTimer = 0;
  private releaseIdle() {
    clearTimeout(this.releaseTimer);
    this.releaseTimer = window.setTimeout(() => {
      if (this.mode !== 'mutracer') mt?.disposeMutracer();
      if (this.mode !== 'gpupt') gpt?.disposeGpuPt();
      if (this.mode !== 'bake' && this.mode !== 'surfel') { this.embeds.forEach((h) => h.dispose()); this.embeds.clear(); }
    }, RELEASE_MS);
  }
  private modeReq = 0;
  async setMode(mode: RenderMode) {
    try { await this.switchMode(mode); } finally { this.onModeChange?.(); }
  }
  private async switchMode(mode: RenderMode) {
    // 실사(경로 추적 · 굽기 · 서펠)로 가면 설비 보기를 끈다
    if (mode !== 'raster' && this.mep) this.setMep(null);
    // 늦게 끝난 앞 요청이 뒤 요청을 덮지 않게 — MuTracer 를 받는 동안 「실시간」을 누르면, 받은 뒤 MuTracer 로 바뀌어
    // 메뉴는 실시간인데 경로 추적이 계속 돌았다
    const req = ++this.modeReq;
    this.invalidate(true);
    if (mode === this.mode) return;
    if (mode === 'gpupt' && this.raster.kind !== 'webgpu') { this.onStatus?.('이 방식은 WebGPU 화면에서만 됩니다'); return; }
    const m = mode === 'mutracer' ? await loadMt() : mt;
    if (mode === 'gpupt') await loadGpt();
    const sky = mode === 'mutracer' || mode === 'gpupt' ? await this.loadSky() : undefined;
    if (req !== this.modeReq) return;
    // WebGPU 캔버스는 화면에 내보낸 뒤 복사하면 비어 있다 — MuTracer 덮개로 쓸 실시간 화면을 다시 그려 둔다
    if (mode === 'mutracer' && this.raster.kind === 'webgpu' && this.raster.ready) this.raster.render();
    mt?.hideMutracer();
    if (this.mode === 'gpupt') gpt?.hideGpuPt(this.renderer as WebGPURenderer);
    if (this.mode === 'sdfgi') (await import('./render/sdfgi')).hideSdfGi();
    this.embeds.forEach((h) => h.setActive(false));
    if (this.mode === 'raster') this.rasterEnv = { env: this.scene.environment, intensity: this.scene.environmentIntensity };
    this.mode = mode;
    this.releaseIdle();
    this.invalidate(true);
    // three 캔버스는 투명하게 두고 마우스는 그대로 받는다(궤도 회전) — MuTracer 가 밑 캔버스에 그린다
    this.renderer.domElement.style.opacity = mode === 'mutracer' ? '0' : '';
    // 경로 추적은 손을 떼면 바로 멈춰야 수렴을 시작한다
    this.controls.enableDamping = mode === 'raster';
    if (mode === 'gpupt') { this.scene.updateMatrixWorld(true); }
    if (sky) { this.setSceneEnv(sky); this.scene.environmentIntensity = 1; }
    else if (this.rasterEnv) { this.setSceneEnv(this.rasterEnv.env); this.scene.environmentIntensity = this.roomCfg.env * RASTER_ENV; this.lmEnvSync(); }
    // 공간 라이트맵은 실시간에서만 — 경로 추적 · 굽기 · 서펠은 빛을 직접 계산한다
    if (mode === 'raster') { this.envDirty = true; this.scheduleSpaceAO(); } else clearSpaceAO();
    this.applyShadowStrength();
    // 상판 반사 — 실시간에서만(실사 엔진은 원래 재질을 읽는다)
    this.applyCounterReflection();
    // 숨긴 벽 · 천장 방식이 바뀐다 — 다음 프레임에 다시 정한다
    this.room?.group.traverse((o) => { delete o.userData.hid; o.layers.set(0); if (o.name === 'roof-shadow') o.visible = mode === 'raster'; else if (o.name === 'house-merged') o.visible = false; });   // 합친 벽 사본은 실시간 화면에서만(다음 프레임에 다시 켠다) — 실사 방식에 조각과 겹쳐 넘어가지 않게
    this.kitchen?.traverse((o) => { delete o.userData.hid; o.layers.set(0); });
    this.windowLights.visible = mode === 'raster' && this.roomCfg.sky > 0;
    this.applyLite();   // 실사 방식은 조명을 모두 켠 채로 읽는다
    if (mode === 'mutracer') {
      this.scene.updateMatrixWorld(true);
      m!.showMutracer(this.host, this.scene, this.camera, this.controls, (t) => this.onStatus?.(t), this.renderer.domElement);
    } else if (mode === 'gpupt') {
      this.onStatus?.('④ 경로 추적 준비 중…');
      this.sendGpuPt();
    } else if (mode === 'bake' || mode === 'surfel') await this.showEmbed(mode);
    else if (mode === 'sdfgi') {
      // ⑤ SDF GI — 장면(공간 · 장 · 가구)을 넘기고 거리장을 굽는다. 품질은 성능 단계를 따른다(저사양 low · 보통 medium · 고품질 high)
      this.scene.updateMatrixWorld(true);
      const sg = await import('./render/sdfgi'), sun = this.sun.position.clone().sub(this.sun.target.position);
      if (req !== this.modeReq || this.mode !== 'sdfgi') return;
      let last = '';
      const ok = await sg.showSdfGi(this.host, [this.room?.group, this.kitchen], this.camera, this.controls.target, sun, this.quality === 'low' ? 'low' : this.quality === 'mid' ? 'medium' : 'high', (t) => { last = t; this.onStatus?.(t); });
      // 못 켰으면 실시간으로 되돌린다 — 예전엔 오류가 그대로 새어 SDF GI 방식에 아무것도 안 그린 채 화면이 굳었다(사용자 2026-11-24 「지금 멈췄는데」)
      if (!ok && req === this.modeReq && this.mode === 'sdfgi') { this.onFail?.(last); queueMicrotask(() => void this.setMode('raster')); }
    }
  }

  private frame() {
    // 카메라가 움직였으면(손 · 관성 · 코드로 옮긴 시점) 그린다
    const pt0 = performance.now();
    let moved = this.controls.update();
    this.placeRingLabel();
    this.placeDims();
    perfSec('카메라 · 치수표', performance.now() - pt0);
    const cam = this.camera;
    cam.updateMatrixWorld();
    // 시점이 실제로 움직였나(해상도 조절용) — 투영 행렬만 바뀐 것(화면 크기 · 해상도 바꿈)은 움직임이 아니다. 섞으면 해상도를 되돌린 장을
    //   「움직임」으로 알고 다시 낮췄다가 되돌리기를 되풀이한다
    const viewMoved = moved || !cam.matrixWorld.equals(this.lastView);
    if (!cam.matrixWorld.equals(this.lastView) || !cam.projectionMatrix.equals(this.lastProj)) { this.lastView.copy(cam.matrixWorld); this.lastProj.copy(cam.projectionMatrix); moved = true; }
    if (moved) this.invalidate();
    // 실내 환경맵은 실시간 화면에서만 다시 찍는다 — 실사 모드에선 표시가 남아 있어도 그릴 이유가 아니다(④ 경로 추적이 다 그린 뒤에도 계속 그렸다)
    if (this.envDirty && this.mode === 'raster') this.invalidate();
    // 카메라 쪽 벽 · 천장 숨기기 — 그 벽에 붙은 장 · 상판 · 마감도 같이. 시점이 바뀌었거나 그릴 일이 있을 때만
    // (예전엔 가만히 있어도 매 틱 방 · 부엌을 훑었다 — 저사양 노트북에서 쉬는 동안에도 CPU 를 썼다)
    const cp = this.camera.position;
    const pt1 = performance.now();
    if (this.room && (moved || this.wake > 0)) {
      const shown = new Map<number, boolean>();
      // 굽기도 층으로 숨긴다 — 장면은 그대로 두어야 다시 넘길 때(편집 뒤) 카메라 쪽 벽 · 천장이 빠지지 않는다(빠지면 빛이 샌다).
      //   숨긴 것은 굽기 화면에도 「화면에서만」 숨기라고 보낸다(아래)
      const live = this.mode === 'raster' || this.mode === 'bake';
      const hide = (o: THREE.Object3D, on: boolean) => { if (live) { o.visible = true; setLayer(o, !on); } else o.visible = on; };
      // 벽 너머 공간(userData.sideRoom)은 붙은 벽과 따로 — 공간은 늘 보이고 그 공간의 세 벽만 각각 카메라 쪽(바깥)이면 숨긴다. 천장은 아래 천장 단계가
      const rooms = new Set<THREE.Object3D>(), roomAnc = new Set<THREE.Object3D>();
      this.room.group.traverse((o) => { if (o.userData.sideRoom || o.userData.roomPart) { rooms.add(o); for (let p = o.parent; p; p = p.parent) roomAnc.add(p); } });
      const wn = new THREE.Vector3(), wp = new THREE.Vector3();
      const showRoom = (g: THREE.Object3D) => {
        if (!g.userData.sideRoom) { hide(g, true); return; }
        g.visible = true;
        for (const c of g.children) {
          if (c.name === 'ceiling') continue;
          const rw = c.userData.roomWall as { n: [number, number]; p: [number, number] } | undefined;
          if (!rw) { hide(c, true); continue; }
          wn.set(rw.n[0], 0, rw.n[1]).transformDirection(g.matrixWorld);
          wp.set(rw.p[0], 0, rw.p[1]).applyMatrix4(g.matrixWorld);
          hide(c, new THREE.Vector3().subVectors(cp, wp).dot(wn) > -0.05);
        }
      };
      const hideWall = (o: THREE.Object3D, on: boolean) => {
        if (rooms.has(o)) { showRoom(o); return; }
        if (!roomAnc.has(o)) { hide(o, on); return; }
        o.visible = true;   // 공간을 품은 묶음 — 묶음째 숨기지 않고 안을 하나씩
        for (const c of o.children) hideWall(c, on);
      };
      // 집 모드 벽 보기 — 쿠지알러 방식(사용자 2026-11-24 「벽 사라지는 게 좀 이상함 쿠지알러 설계를 참고해서 구현해봐」):
      //   벽은 저절로 숨지 않는다. 보기 메뉴에서 외벽 · 벽 전체를 켜고 끄고, 공간을 고르면 다른 공간은 숨고 그 공간의 카메라 쪽 벽은 반투명.
      //   예전 자동 숨김(보는 곳 앞 벽 · 방마다 카메라 쪽 벽)은 고를 수 있게 남김(기본 끔). 벽에 붙은 문 · 창 · 붙박이장 · 패널은 그 벽을 따른다(userData.houseWall · wallAt)
      const hg = this.room.group.getObjectByName('house');
      const segs = hg?.userData.wallSegs as WallSeg[] | undefined;
      let segHid: Set<string> | null = null;
      let inSp: Set<string> | null = null;
      /** 방 안에서 볼 때 보일 수 있는 방들(houseScene roomsSeenFrom) — null 이면 가리지 않는다 */
      let seen: Set<string> | null = null;
      let kitchenRoom = '';
      // 고른 방 안인가(고르지 않았으면 늘 참) — 천장 등기구도 쓴다(아래)
      let inRoom: (o: THREE.Object3D) => boolean = () => true;
      // 위에서 내려다봄(천장을 숨김) — 천장에 붙은 조명 · 에어컨 · 환기구도 같이 숨긴다(사용자 2026-11-25 「거실만 보는데 천장에 거실하고 다른 공간의 천장이 보이는데」 —
      //   천장판만 숨겨 그 아래 붙은 등 · 에어컨이 허공에 떠 보였다)
      const dz = this.getDesign?.();
      const above = !!dz && cp.y >= dz.room.h * S;
      const onCeil = (o: THREE.Object3D) => (o.userData.onCeil ??= !!dz && new THREE.Box3().setFromObject(o).min.y > dz.room.h * S - 0.25) as boolean;
      if (segs && hg) {
        const T = this.controls.target, wv = this.wallView;
        type Face = { seg: string; room: string; n: [number, number]; p: [number, number] };
        type Space = { id: string; rooms: string[]; polys: [number, number][][]; kitchen: boolean };
        const faces = (hg.userData.wallFaces ?? []) as Face[];
        // 고른 것 = 방 하나(평면도에서 누른 방) — 벽 없이 이어진 옆 방은 숨는다(트인 경계는 벽 없이 끊김)
        const rm = wv.space ? ((hg.userData.rooms ?? []) as { id: string; poly: [number, number][]; kitchen: boolean }[]).find((x) => x.id === wv.space) : undefined;
        const sp: Space | null = rm ? { id: rm.id, rooms: [rm.id], polys: [rm.poly], kitchen: rm.kitchen } : null;
        inSp = sp ? new Set(sp.rooms) : null;
        // 벽 마디 → 닿은 방 · 외벽(한쪽에만 방)
        let info = hg.userData.segInfo as Map<string, { rooms: Set<string>; sides: Set<string> }> | undefined;
        if (!info) {
          info = new Map();
          for (const f of faces) { let x = info.get(f.seg); if (!x) info.set(f.seg, x = { rooms: new Set(), sides: new Set() }); x.rooms.add(f.room); x.sides.add(f.n.map((v) => Math.round(v * 10)).join(',')); }
          hg.userData.segInfo = info;
        }
        segHid = new Set();
        const trans = new Set<string>();
        let vx = T.x - cp.x, vz = T.z - cp.z; const vl = Math.hypot(vx, vz);
        if (vl > 1e-4) { vx /= vl; vz /= vl; }
        for (const s of segs) {
          const x = info.get(s.id), exterior = !x || x.sides.size < 2;
          if (!wv.walls || (!wv.exterior && exterior) || (inSp && !(x && [...x.rooms].some((r) => inSp!.has(r))))) segHid.add(s.id);
        }
        if (inSp) {
          // 고른 공간의 카메라 쪽 벽 — 그 공간 안쪽을 보는 면이 시선과 같은 쪽(70° 안)을 보고 카메라가 그 면 바깥이면 반투명
          if (vl > 1e-4) for (const f of faces) if (inSp.has(f.room) && !segHid.has(f.seg) && f.n[0] * vx + f.n[1] * vz > 0.34 && (cp.x - f.p[0]) * f.n[0] + (cp.z - f.p[1]) * f.n[1] < -0.05) trans.add(f.seg);
        } else if (wv.auto === 'between') {
          for (const s of segs) {
            const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], L = Math.hypot(dx, dz) || 1e-9, nx = -dz / L, nz = dx / L;
            const sc = (cp.x - s.a[0]) * nx + (cp.z - s.a[1]) * nz, st = (T.x - s.a[0]) * nx + (T.z - s.a[1]) * nz, m = s.t / 2 + 0.05;
            if (sc * st < 0 && Math.abs(sc) > m && Math.abs(st) > m) segHid.add(s.id);
          }
        } else if (wv.auto === 'room' && vl > 1e-4) {
          for (const f of faces) if (f.n[0] * vx + f.n[1] * vz > 0.5 && (cp.x - f.p[0]) * f.n[0] + (cp.z - f.p[1]) * f.n[1] < -0.05) segHid.add(f.seg);
        }
        const hid = segHid;
        // 방 안에서 볼 때(카메라가 천장 아래 · 어느 방 안 · 숨기거나 반투명한 벽이 없을 때) — 벽과 닫힌 문 너머의 방은 화면에서 뺀다(그림자 · 라이트맵 · 환경맵에는 남는다)
        const roomList = (hg.userData.rooms ?? []) as { id: string; poly: [number, number][]; kitchen: boolean }[];
        kitchenRoom = roomList.find((r) => r.kitchen)?.id ?? '';
        if (!PVS_OFF && this.mode === 'raster' && !inSp && !hid.size && !trans.size && dz && cp.y < dz.room.h * S - 0.05) {
          const cur = roomList.find((r) => inPoly(r.poly, cp.x, cp.z));
          if (cur) seen = roomsSeenFrom(hg, cur.id);
        }
        const sees = (rid?: string) => !seen || !rid || seen.has(rid);
        /** 물체가 놓인 방(가운데 기준 · 한 번만 잰다) */
        const roomOf = (o: THREE.Object3D) => { let v = o.userData.pvsRoom as string | undefined; if (v === undefined) { const q = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); o.userData.pvsRoom = v = roomList.find((r) => inPoly(r.poly, q.x, q.z))?.id ?? ''; } return v; };
        const WALL = /^house-(wall|out|cap)$/;
        // 합친 사본(house-merged) — 그 사본이 맡은 벽 마디에 숨김 · 반투명이 하나도 없고 실시간 화면이면 조각 대신 사본을 그린다(그리기 호출 줄이기).
        //   조각은 숨김 층으로 — 그림자 · 실내 환경맵 · 라이트맵은 계속 조각으로
        const whole = new Map<THREE.Object3D, boolean>();
        for (const M of houseMerged(hg)) whole.set(M, this.mode === 'raster' && !(M.userData.houseWall as string[]).some((x) => hid.has(x) || trans.has(x)) && syncMerged(M));
        const polys = sp?.polys ?? null;
        const inPolys = (o: THREE.Object3D) => { if (!polys) return true; const q = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); return polys.some((pl) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, zi] = pl[i], [xj, zj] = pl[j]; if ((zi > q.z) !== (zj > q.z) && q.x < ((xj - xi) * (q.z - zi)) / (zj - zi) + xi) c = !c; } return c; }); };
        this.room.group.traverse((o) => {
          if (o.userData.houseWall == null && o.userData.wallAt) o.userData.houseWall = nearestSeg(segs, o.userData.wallAt[0], o.userData.wallAt[1])?.id ?? '';
          const hw = o.userData.houseWall as string | string[] | undefined;
          if (hw == null || hw === '') return;
          const ids = [hw].flat();
          // 겹친 칸(벽 모서리 · T자 이음 — houseJoint)은 남는 벽 것 — 마디가 하나라도 보이면 보인다. 반투명은 보이는 마디가 모두 반투명일 때
          const joint = !!o.userData.houseJoint && !NO_JOINT;
          const live = joint ? ids.filter((x) => !hid.has(x)) : ids;
          const off = joint ? !live.length : ids.some((x) => hid.has(x)), see = joint ? live.length > 0 && live.every((x) => trans.has(x)) : ids.some((x) => trans.has(x));
          // 이음 면(칸 마디 묶음이 갈리는 변) — 한쪽 칸만 남을 때 남은 벽의 잘린 끝을 막는다. 묶음은 마디가 모두 숨거나 반투명해야 사라진 쪽
          if (o.name === 'house-end') { const gone = (side: string[]) => side.every((x) => hid.has(x) || trans.has(x)); const sd = o.userData.endSides as string[][]; hide(o, gone(sd[0]) !== gone(sd[1])); return; }
          if (o.name === 'house-merged') { o.visible = whole.get(o) === true && sees(o.userData.mergedRoom as string | undefined); return; }
          if (WALL.test(o.name)) {
            const mv = mergedViewOf(o);
            if (mv && whole.get(mv)) { o.visible = true; setLayer(o, true); return; }
            hide(o, !off && sees(o.userData.houseRoom as string | undefined)); this.setSeeThrough(o as THREE.Mesh, see && !off); return;
          }
          // 벽에 붙은 것 — 숨은 벽 · 반투명 벽이면 같이 숨김. 붙박이장은 고른 공간 것만
          const wr = o.userData.wardRoom as string | undefined;
          // 설비(스위치 · 콘센트 · 랜 단자)는 벽 어느 쪽 면에 붙었는지로 — 옆 방 쪽 면에 붙은 것은 고른 방에서 숨긴다
          const dev = o.parent?.name === 'house-devices';
          hide(o, !off && !see && (!inSp || !wr || inSp.has(wr)) && (!inSp || !dev || inPolys(o)) && sees(wr) && (!seen || !dev || sees(roomOf(o))));
        });
        inRoom = inPolys;
        // 고른 공간 밖 — 바닥 · 바탕 · 막힌 덩어리 · 설비 · 조명 기구
        for (const c of hg.children) {
          if (c.name === 'house-floor') hide(c, (!inSp || inSp.has(c.userData.houseRoom as string)) && sees(c.userData.houseRoom as string));
          else if (c.name === 'house-base' || c.name === 'house-solid') hide(c, !inSp);
          // 벽 마디에 안 붙은 조각(막힌 자리 위 벽 윗면 등) — 고른 방 밖이면 숨김. 예전엔 어느 규칙에도 안 걸려 다른 공간 위에 검은 판이 떠 있었다
          else if ((c as THREE.Mesh).isMesh && c.name !== 'ceiling' && c.name !== 'roof-shadow' && (c.userData.houseWall == null || c.userData.houseWall === '')) hide(c, inPolys(c));
        }
        for (const gname of ['house-devices', 'house-lamps', 'house-bath']) for (const c of this.room.group.getObjectByName(gname)?.children ?? []) if (c.userData.houseWall == null || c.userData.houseWall === '') hide(c, inPolys(c) && !(above && onCeil(c)) && (!seen || sees(roomOf(c))));
      }      // 부엌 엔진 벽 — 집 모드면 같은 줄에 선 집 벽을 따른다(집 벽과 부엌 장이 따로 숨지 않게). 그 줄에 집 벽이 없으면 예전 규칙
      // 같은 줄 = 방향이 같고 벽 면에서 벽 두께 안, 그리고 벽을 따라 실제로 겹친다. 예전엔 겹침을 안 봐 같은 줄 위 집 반대편 벽 마디까지 잡혔다 —
      //   「현재 공간만」으로 부엌 방을 고르면 그 마디(부엌에 안 닿아 숨는다) 때문에 부엌 벽이 숨은 것으로 쳐져 그 벽의 장이 사라졌다
      //   (사용자 2026-11-25 「부엌 공간만 보기가 되면 일부장이 안보여」)
      const dWall = this.getDesign?.();
      /** 벽 마디가 이 부엌 벽과 겹치는 길이(m) — 같은 줄이 아니면 0 */
      const onLine = (w: { wall: number; p: THREE.Vector3; n: THREE.Vector3 }, s: WallSeg) => {
        const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], L = Math.hypot(dx, dz) || 1e-9;
        if (!(Math.abs((dx * w.n.x + dz * w.n.z) / L) < 0.02 && Math.abs(((s.a[0] + s.b[0]) / 2 - w.p.x) * w.n.x + ((s.a[1] + s.b[1]) / 2 - w.p.z) * w.n.z) < s.t / 2 + 0.06)) return 0;
        if (!dWall || w.wall > 3) return L;   // 부엌 네 벽만 길이를 안다(p = 벽 가운데)
        const tx = -w.n.z, tz = w.n.x, half = (Math.abs(w.n.x) > 0.5 ? dWall.room.d : dWall.room.w) * S / 2;
        const c = w.p.x * tx + w.p.z * tz, u0 = s.a[0] * tx + s.a[1] * tz, u1 = s.b[0] * tx + s.b[1] * tz;
        return Math.max(0, Math.min(Math.max(u0, u1), c + half) - Math.max(Math.min(u0, u1), c - half));
      };
      for (const w of this.room.walls) {
        // 그 벽과 겹치는 집 벽 마디 — 겹친 길이의 절반 넘게 숨었으면 부엌 벽도 숨은 것(벽 한 줄이 마디 여럿에 걸칠 수 있다)
        let lenAll = 0, lenHid = 0;
        if (segs && segHid) for (const s of segs) { const ov = onLine(w, s); if (ov > 0.1) { lenAll += ov; if (segHid.has(s.id)) lenHid += ov; } }
        const on = w.keep || (lenAll > 0 ? lenHid <= lenAll / 2 : new THREE.Vector3().subVectors(cp, w.p).dot(w.n) > -0.05);
        hideWall(w.obj, on);
        if (!w.keep) shown.set(w.wall, on);
      }
      if (this.kitchen) for (const o of this.kitchen.children) {
        if (o.userData.wall != null) hide(o, shown.get(o.userData.wall) !== false);
        if (o.name === 'splash') for (const s of o.children) if (s.userData.wall != null) hide(s, shown.get(s.userData.wall) !== false);
      }
      // 고른 공간에 부엌이 없으면 부엌 장 · 식탁 전부 숨김
      //   공간 필터로 숨긴 것은 표시(spaceHid)해 두고, 필터가 풀리면 그것만 되돌린다 — 벽에 안 붙은 아일랜드 · 식탁은 위 벽 규칙이 다시 켜 주지 않아
      //   공간을 골랐다 「전체」로 돌아와도 숨은 채 남았다(사용자 2026-11-24 「아일랜드 장이 배치 안 되고 있어」)
      if (this.kitchen) {
        const spK = (inSp ? ((this.room.group.getObjectByName('house')?.userData.rooms ?? []) as { id: string; kitchen: boolean }[]).find((x) => x.id === this.wallView.space)?.kitchen : true) && (!seen || !kitchenRoom || seen.has(kitchenRoom));
        for (const o of this.kitchen.children) {
          if (!spK) { hide(o, false); o.userData.spaceHid = true; }
          else if (o.userData.spaceHid) { o.userData.spaceHid = false; if (o.userData.wall == null) hide(o, true); }
        }
      }
      // 천장 — 부엌 · 거실 · 벽 너머 공간 전부 (위에서 내려다보면 숨김)
      const d = this.getDesign?.();
      // 위에서 내려다보면 — 실시간 화면은 천장을 화면에만 안 보이게(색 · 깊이 안 씀) 두어 그림자는 계속 드리운다(햇빛이 뚫고 들어오지 않게).
      // 실사 방식(경로 추적 · 굽기 · 서펠)은 재질 쓰기 설정을 보지 않으므로 예전처럼 숨긴다
      if (d) this.room.group.traverse((o) => {
        if (o.name === 'ceiling') hide(o, cp.y < d.room.h * S && (!inSp || inSp.has(o.userData.houseRoom as string)) && (!seen || !o.userData.houseRoom || seen.has(o.userData.houseRoom as string)));
        // 지붕판 — 실시간은 늘 숨김 층(그림자만), 실사는 안 넣는다(위에서 볼 때 화면을 가린다)
        else if (o.name === 'roof-shadow') { o.visible = this.mode === 'raster'; setLayer(o, true); }
      });
      // 부엌 천장 등기구 — 켜고 끄기(visible)는 조명 설정이 정하므로 층으로만 숨긴다: 고른 방 밖이면.
      //   위에서 볼 때는 남긴다 — 등기구는 위에서 눌러 고르고 천장을 따라 끌어 옮긴다
      for (const fx of this.lampFx.children) setLayer(fx, !inRoom(fx) || (!!seen && !!kitchenRoom && !seen.has(kitchenRoom)));
      // 굽기 화면 — 시점과 화면에서만 숨길 것(카메라 쪽 벽 · 위에서 본 천장 · 그 벽 장). 실시간 화면과 같은 집 모형 보기(그 화면은 마우스를 안 받는다 — embed.ts)
      if (this.mode === 'bake') {
        const hid: number[] = [];
        for (const g of [this.room.group, this.kitchen]) g?.traverse((o) => { if (o.userData.hid && (o as THREE.Mesh).isMesh) hid.push(o.id); });
        this.embeds.get(`bake|${this.stateKey()}`)?.setCamera(cam, this.controls.target, hid);
      }
    }
    perfSec('벽 · 천장 숨김', performance.now() - pt1);
    // 설비 이름표 — 카메라 쪽 벽을 숨긴 뒤에 가려짐을 본다(움직였을 때만)
    const pt2 = performance.now();
    this.placeMepLabels(moved);
    perfSec('설비 이름표', performance.now() - pt2);
    // ④ 경로 추적 — 다 쌓이고 노이즈 제거까지 끝나면 같은 그림을 다시 내보내지 않는다(예전엔 매 프레임 FSR 확대 + 화면 복사)
    if (this.mode === 'gpupt') {
      // 위에서 숨기고 보인 것(카메라 쪽 벽 · 천장) · 여닫은 도어를 넘긴 장면에도 — 안 넘긴 것이 드러났으면 다시 넘긴다
      if (this.wake > 0 && gpt && !gpt.syncGpuPt(this.scene)) this.sceneChanged();
      if (this.wake > 0 || !gpt?.gpuPtDone()) { if (this.wake > 0) this.wake--; gpt?.renderGpuPt(); }
      return;
    }
    // MuTracer · 굽기 · 서펠은 제 캔버스에 따로 그린다 — 가려진 실시간 화면은 그리지 않는다(예전엔 그동안에도 매 프레임 그렸다)
    // 라이트맵 서서히 바꾸기(shellLightmapNow 'fade') — 끝나면 실내 환경맵도 바뀐 모습으로 다시 찍는다
    if (this.lmFadeAt) { const t = Math.min(1, (performance.now() - this.lmFadeAt) / Stage.LM_FADE_MS); this.lmFade.value = t; if (t >= 1) { this.lmFadeAt = 0; this.envDirty = true; } this.invalidate(); }
    // 멈춘 지 0.22초 — 낮춰 둔 해상도를 원래대로 돌리고 수렴 프레임을 더 그린다(선명하게 마무리)
    const motion = viewMoved || this.dragging();
    if (this.resScale < 1 && !motion && performance.now() - this.resMoveAt > 220) { this.setResScale(1); this.resDts.length = 0; this.invalidate(); }
    // 굽기 중 아직 볼 만한 결과가 없으면(편집 직후 · 엔진 시작 · UV 펴기) 실시간 화면을 그린다
    const bakeWait = this.mode === 'bake' && !this.embeds.get(`bake|${this.stateKey()}`)?.ready;
    if ((this.mode !== 'raster' && !bakeWait) || this.wake <= 0) return;
    this.wake--;
    if (motion && this.resScale !== this.resMotion) this.setResScale(this.resMotion);
    this.moving = motion;
    if (this.shadowDirty) {
      this.shadowDirty = false;
      this.sun.shadow.needsUpdate = true;
      // 꺼진(밝기 0) 조명은 그림자 맵을 그리지 않는다 — 예전엔 천장 조명 「없음」이어도 메인 조명 그림자 맵(2048²)을 매 프레임 그렸다
      for (const o of this.lamps.children) { const l = o as THREE.SpotLight; if (l.isSpotLight && l.castShadow && l.intensity > 0) l.shadow.needsUpdate = true; }
    }
    // 처음 열 때 — 셰이더 · 파이프라인을 다 지을 때까지 그리지 않는다(warm)
    if (!this.warmed && this.mode === 'raster' && this.raster.kind === 'webgpu' && this.raster.ready && this.design) {
      if (!this.warmJob) this.warmJob = this.warm().catch((e) => console.warn('[성능] 셰이더 미리 짓기 실패 — 그냥 그린다', e)).finally(() => { this.warmed = true; this.warmJob = null; this.invalidate(true); for (const ok of this.warmWaiters.splice(0)) ok(); });
      if (this.reflStep === 0) this.reflHold = true;
      return;
    }
    if (this.reflStep === 2 && this.mode === 'raster') return;
    if (this.reflStep === 1 && this.mode === 'raster' && this.warmCam) { this.warmReflLater(); return; }
    const pt3 = performance.now();
    if (this.envJob) { if (this.raster.ready) this.envStep(); }
    else if (this.envDirty && this.raster.ready && performance.now() - this.envAt > 100) this.updateEnv();
    else if (this.spaceEnvTodo.length && this.mode === 'raster' && this.raster.ready && performance.now() - this.envAt > 30) this.captureSpaceEnv();
    perfSec('환경맵 찍기', performance.now() - pt3);
    if (!this.raster.ready) return;
    const pt4 = performance.now();
    this.withView(() => this.raster.render());
    perfSec('그리기(제출)', performance.now() - pt4);
    this.renders++;
    if (this.reflHold && this.reflStep === 0) { this.reflStep = 1; this.invalidate(); }
    // 사용자가 3D 를 돌리는 동안 이어서 그린 프레임 사이 간격 — 처음 열 때 모델을 읽느라 느린 프레임 · 쉬었다 다시 그린 첫 장(간격 0.25초 넘음)은 뺀다. 최근 90장
    const now = performance.now();
    if (this.orbiting && moved && this.lastRenderAt && now - this.lastRenderAt < 250) { this.frameDts.push(now - this.lastRenderAt); if (this.frameDts.length > 90) this.frameDts.shift(); }
    if (motion) { if (this.lastRenderAt && now - this.lastRenderAt < 250) this.resSample(now - this.lastRenderAt, now); this.resMoveAt = now; }
    this.lastRenderAt = now;
  }

  private ndc(e: PointerEvent) {
    const r = this.renderer.domElement.getBoundingClientRect();
    return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }
  /** 마우스 → 바닥 위 높이 h(m) 평면 점 (mm) */
  private floorPoint(e: PointerEvent, h = 1): [number, number] | null {
    this.ray.setFromCamera(this.ndc(e), this.camera);
    const p = new THREE.Vector3();
    return this.ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -h), p) ? [p.x / S, p.z / S] : null;
  }
  private down(e: PointerEvent) {
    if (!this.room || e.button !== 0) return;
    this.downAt = { x: e.clientX, y: e.clientY };
    // 벽 화살표 — 다른 것보다 먼저
    const wa = this.arrowAt(e);
    if (wa) {
      this.arrowDrag = { i: wa.i, s0: wa.along, d: 0 };
      this.controls.enabled = false;
      this.renderer.domElement.style.cursor = 'grabbing';
      try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      return;
    }
    // 아일랜드 회전 고리 — 다른 것보다 먼저
    const ra = this.ringAt(e);
    if (ra != null) {
      this.ringDrag = { a0: ra, deg: 0 };
      this.controls.enabled = false;
      this.renderer.domElement.style.cursor = 'grabbing';
      try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      return;
    }
    // 설비 상자(인입점 · 콘센트) — 설비 보기 중엔 장 · 벽보다 먼저(장은 반투명). 누르면 바로 끌 준비, 안 움직이고 떼면 고르기
    const mr = this.mepAt(e);
    if (mr) {
      this.mepDrag = { ref: mr, moved: false };
      const r = this.rayMm(e);
      this.onDragMep?.(mr, r.o, r.dir, 'down');
      this.controls.enabled = false;
      this.renderer.domElement.style.cursor = 'grabbing';
      try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      return;
    }
    // 천장 등기구 — 누르면 바로 끌 준비, 안 움직이고 떼면 고르기
    const li = this.lampHit(e);
    if (li != null) {
      const l = this.spots()[li], fp = this.floorPoint(e, l.position.y);
      if (fp) {
        this.lampDrag = { i: li, dx: l.position.x / S - fp[0], dz: l.position.z / S - fp[1], moved: false, x0: l.position.x / S, z0: l.position.z / S };
        this.controls.enabled = false;
        this.renderer.domElement.style.cursor = 'grabbing';
        try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
        return;
      }
    }
    this.ray.setFromCamera(this.ndc(e), this.camera);
    const hits = this.ray.intersectObjects(this.room.pick.filter((o) => o.parent?.parent?.visible !== false), false).filter((h) => isShown(h.object));
    const id = hits[0]?.object.userData.openingId as string | undefined;
    // 집 모드 방 붙박이장 — 집 벽 · 부엌 장 · 공간 요소보다 앞이면 그 붙박이장(끌지 않고 떼면 고르기 — onPickWardrobe)
    this.wardPending = undefined;
    const wg = this.room.group.getObjectByName('house-wardrobes');
    const wh = wg ? shown(this.ray.intersectObject(wg, true)) : undefined;
    if (wh) {
      const hg = this.room.group.getObjectByName('house');
      const front = Math.min(hg ? shown(this.ray.intersectObject(hg, true))?.distance ?? Infinity : Infinity, this.kitchen ? shown(this.ray.intersectObject(this.kitchen, true))?.distance ?? Infinity : Infinity, hits[0]?.distance ?? Infinity);
      let rid: string | undefined;
      for (let o: THREE.Object3D | null = wh.object; o && !rid; o = o.parent) rid = o.userData.wardRoom as string | undefined;
      if (rid && wh.distance <= front + 0.001) { this.wardPending = { id: rid, x: e.clientX, y: e.clientY, obj: wh.object, point: wh.point.clone() }; return; }
    }
    // 벽 줄 하부장 — 그 장을 눌러 옆 장들 사이로 끌어 끼우기
    this.pickPending = undefined;
    if (this.kitchen) {
      // 벽(두께 면 포함)이 장 · 상품보다 앞이면 장 · 상품을 잡지 않는다 — 예전엔 벽 뒤 장도 먼저 잡혀 벽 끝면을 누르면 장이 골라졌다
      const wallD = this.ray.intersectObjects(this.room.walls.filter((w) => w.obj.visible).map((w) => w.obj), true).find((h) => h.object.userData.wallId != null)?.distance ?? Infinity;
      const khAll = shown(this.ray.intersectObject(this.kitchen, true));
      const kh0 = khAll && khAll.distance < wallD ? khAll : undefined;
      // 쿡탑 기기 — 장보다 먼저 (기기 윗면을 누르면 기기, 장 몸통을 누르면 장)
      let onHob = false;
      for (let o: THREE.Object3D | null = kh0?.object ?? null; o; o = o.parent) if (o.userData.hobTop) { onHob = true; break; }
      if (onHob && (!hits[0] || hits[0].distance > kh0!.distance)) {
        if (!this.getSel?.().hob) { this.hobPending = { x: e.clientX, y: e.clientY }; return; }
        this.dragY = kh0!.point.y;
        const fp = this.floorPoint(e, this.dragY) ?? [0, 0];
        this.hobDrag = { p0: fp, p: fp, moved: false };
        this.onPickOpening?.(null);
        this.controls.enabled = false;
        try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
        return;
      }
      let it: { tag?: string; wall?: 0 | 1 | 2 | 3; t: number; w: number } | undefined;
      for (let o: THREE.Object3D | null = kh0?.object ?? null; o; o = o.parent) if (o.userData.item) { it = o.userData.item; break; }
      if (it && (!hits[0] || hits[0].distance > kh0!.distance)) this.pickPending = { item: it, x: e.clientX, y: e.clientY };
      else this.clearPending = { x: e.clientX, y: e.clientY };   // 빈 곳 — 끌지 않고 떼면 선택 해제(누를 때 바로 풀면 카메라 돌릴 때마다 풀렸다)
      // 식탁 · 의자 — 장 · 개구부보다 앞이면
      this.diningPending = undefined;
      if (!it && kh0 && (!hits[0] || hits[0].distance > kh0.distance)) for (let o: THREE.Object3D | null = kh0.object; o; o = o.parent) if (o.userData.dining) { this.diningPending = { x: e.clientX, y: e.clientY }; break; }
      // 고른 식탁을 다시 누르면 끌기 — 누른 점 높이 수평면에서 움직인 만큼
      if (this.diningPending && this.getSel?.().dining && this.getDining) {
        const c = this.getDining();
        this.dragY = kh0!.point.y;
        const fp = this.floorPoint(e, this.dragY);
        if (c && fp) {
          this.diningPending = undefined; this.clearPending = undefined;
          this.dinDrag = { dx: c.x - fp[0], dz: c.z - fp[1], moved: false, x0: c.x, z0: c.z };
          this.onPickOpening?.(null);
          this.controls.enabled = false;
          try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
          return;
        }
      }
      // 벽 마감 — 장이 아니고 개구부보다 앞이면
      this.splashPending = undefined;
      if (!it && kh0 && (!hits[0] || hits[0].distance > kh0.distance) && kh0.object.userData.splashWall != null) this.splashPending = { w: kh0.object.userData.splashWall, x: e.clientX, y: e.clientY };
      // 벽 — 장 · 개구부보다 앞에 있을 때
      this.wallPending = undefined;
      if (!it && !hits[0]) {
        const wh = this.ray.intersectObjects(this.room.walls.filter((w) => w.obj.visible).map((w) => w.obj), true).find((h) => h.object.userData.wallId != null);
        if (wh && (!kh0 || wh.distance < kh0.distance)) {
          // 두께 면 — 면 방향이 수평이고 그 벽 면 방향과 직각이면 끝면
          const entry = this.room.walls.find((w) => { let hit = false; w.obj.traverse((o) => { if (o === wh.object) hit = true; }); return hit; });
          const fn = wh.face ? wh.face.normal.clone().transformDirection(wh.object.matrixWorld) : null;
          const end = !!(fn && entry && Math.abs(fn.y) < 0.5 && Math.abs(fn.dot(entry.n)) < 0.3);
          this.wallPending = { w: wh.object.userData.wallId, x: e.clientX, y: e.clientY, end: end ? [wh.point.x / S, wh.point.z / S] : undefined };
        }
      }
      if (it && it === this.getSel?.().item && slotMovable(it as Item) && (!hits[0] || hits[0].distance > kh0!.distance)) {
        // 누른 점 높이의 수평면 기준 — 누른 자리에서 움직인 만큼만 옮긴다
        this.dragY = kh0!.point.y;
        const fp = this.floorPoint(e, this.dragY) ?? [0, 0];
        this.itemDrag = { item: it as Item, p0: fp, p: fp, moved: false };
        this.onPickOpening?.(null);
        this.controls.enabled = false;
        try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
        return;
      }
    }
    // 아일랜드 — 장 · 상판을 눌러 끌기
    let isl = false;
    if (this.kitchen) {
      const kh0w = shown(this.ray.intersectObject(this.kitchen, true));
      const wallD = this.ray.intersectObjects(this.room.walls.filter((w) => w.obj.visible).map((w) => w.obj), true).find((h) => h.object.userData.wallId != null)?.distance ?? Infinity;
      const kh = kh0w && kh0w.distance < wallD ? kh0w : undefined;
      for (let o: THREE.Object3D | null = kh?.object ?? null; o; o = o.parent) if (o.userData.island) { isl = true; break; }
      if (isl && hits[0] && kh && hits[0].distance < kh.distance) isl = false;
    }
    if (isl && this.getIsland && !this.getSel?.().island) { if (!this.pickPending) this.islPending = { x: e.clientX, y: e.clientY }; return; }
    if (isl && this.getIsland) {
      this.dragY = shown(this.ray.intersectObject(this.kitchen!, true))?.point.y ?? 0.9;
      const fp = this.floorPoint(e, this.dragY), c = this.getIsland();
      if (fp && c) {
        this.islDrag = { dx: c.x - fp[0], dz: c.z - fp[1], moved: false, x0: c.x, z0: c.z };
        this.onPickOpening?.(null);
        this.controls.enabled = false;
        try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
        return;
      }
    }
    // 개구부 — 선택된 것만 끌기. 아니면 떼면 고르기(빈 곳이면 해제)
    if (!id || this.getSel?.().opening !== id) { this.opPending = { id: id ?? null, x: e.clientX, y: e.clientY }; return; }
    const d = this.getDesign(); const o = d.openings.find((x) => x.id === id)!;
    this.dragY = hits[0].point.y;
    const fp = this.floorPoint(e, this.dragY);
    const nw = fp ? nearestAnyWall(d, fp[0], fp[1]) : null;
    this.drag = { id, offset: nw && nw.wall === o.wall ? nw.t - o.t : o.w / 2, moved: false, wall0: o.wall, t0: o.t };
    this.controls.enabled = false;
    try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
  }
  private move(e: PointerEvent) {
    if (this.arrowDrag) {
      const a = this.arrowAt(e, this.arrowDrag.i);
      if (!a) return;
      const dd = Math.round((a.along - this.arrowDrag.s0) / 10) * 10;
      if (dd !== this.arrowDrag.d) {
        this.arrowDrag.d = dd;
        const w = this.wallArrows[this.arrowDrag.i];
        w.g.position.set(w.base.x + w.dir[0] * dd * S, w.base.y, w.base.z + w.dir[1] * dd * S);
        this.onDragWallArrow?.(this.arrowDrag.i, dd, false);
      }
      return;
    }
    if (this.ringDrag) {
      const a = this.ringAt(e, true);
      if (a == null) return;
      let da = a - this.ringDrag.a0;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      const st = this.islRing?.step ?? 90, deg = Math.round(da * 180 / Math.PI / st) * st;
      if (deg !== this.ringDrag.deg) {
        this.ringDrag.deg = deg;
        if (this.islRing) this.islRing.g.rotation.y = deg * Math.PI / 180;
        this.onRotateIsland?.(deg, false);
      }
      return;
    }
    if (this.mepDrag) {
      if (!this.mepDrag.moved && !this.far(e)) return;
      this.mepDrag.moved = true;
      const r = this.rayMm(e);
      this.onDragMep?.(this.mepDrag.ref, r.o, r.dir, 'move');
      return;
    }
    if (this.lampDrag) {
      if (!this.lampDrag.moved && !this.far(e)) return;
      const fp = this.floorPoint(e, this.spots()[this.lampDrag.i].position.y);
      if (!fp) return;
      this.lampDrag.moved = true;
      this.onDragLamp?.(this.lampDrag.i, Math.round((fp[0] + this.lampDrag.dx) / 10) * 10, Math.round((fp[1] + this.lampDrag.dz) / 10) * 10, false);
      return;
    }
    if (!e.buttons) this.renderer.domElement.style.cursor = this.ringAt(e) != null || this.arrowAt(e) || this.mepAt(e) || this.lampHit(e) != null ? 'grab' : '';
    if (this.hobDrag) {
      if (!this.hobDrag.moved && !this.far(e)) return;
      const fp = this.floorPoint(e, this.dragY);
      if (!fp) return;
      Object.assign(this.hobDrag, { p: fp, moved: true });
      this.onDragHob?.(fp, this.hobDrag.p0, false);
      return;
    }
    if (this.dinDrag) {
      if (!this.dinDrag.moved && !this.far(e)) return;
      const fp = this.floorPoint(e, this.dragY);
      if (!fp) return;
      this.dinDrag.moved = true;
      this.onDragDining?.(Math.round((fp[0] + this.dinDrag.dx) / 10) * 10, Math.round((fp[1] + this.dinDrag.dz) / 10) * 10, false);
      return;
    }
    if ((this.itemDrag && !this.itemDrag.moved) || (this.islDrag && !this.islDrag.moved) || (this.drag && !this.drag.moved)) if (!this.far(e)) return;
    if (this.itemDrag) {
      const fp = this.floorPoint(e, this.dragY);
      if (!fp) return;
      Object.assign(this.itemDrag, { p: fp, moved: true });
      this.onDragItem?.(this.itemDrag.item, fp, this.itemDrag.p0, false);
      return;
    }
    if (this.islDrag) {
      const fp = this.floorPoint(e, this.dragY);
      if (!fp) return;
      this.islDrag.moved = true;
      this.onDragIsland?.(Math.round((fp[0] + this.islDrag.dx) / 10) * 10, Math.round((fp[1] + this.islDrag.dz) / 10) * 10, false);
      return;
    }
    if (!this.drag) return;
    const fp = this.floorPoint(e, this.dragY);
    if (!fp) return;
    const d = this.getDesign();
    // 부엌 · 거실 벽 중 가장 가까운 벽 — 거실 벽에도 놓는다(사용자 2026-11-10)
    const nw = nearestAnyWall(d, fp[0], fp[1]);
    this.drag.moved = true;
    this.onDragOpening?.(this.drag.id, nw.wall, nw.t - this.drag.offset, false);
  }
  /** ESC — 끄는 중이면 원래 자리로 되돌리고 끝낸다. 되돌린 게 있으면 true (없으면 main 이 선택을 푼다) */
  cancelDrag(): boolean {
    const end = () => { this.controls.enabled = true; this.renderer.domElement.style.cursor = ''; };
    if (this.mepDrag) { const m = this.mepDrag; this.mepDrag = undefined; end(); this.onDragMep?.(m.ref, [0, 0, 0], [0, 0, 0], 'cancel'); return true; }
    if (this.itemDrag) { const f = this.itemDrag; this.itemDrag = undefined; end(); if (f.moved) this.onDragItem?.(f.item, f.p0, f.p0, true); return true; }
    if (this.hobDrag) { const h = this.hobDrag; this.hobDrag = undefined; end(); if (h.moved) this.onDragHob?.(h.p0, h.p0, true); return true; }
    if (this.islDrag) { const i = this.islDrag; this.islDrag = undefined; end(); if (i.moved) this.onDragIsland?.(i.x0, i.z0, true); return true; }
    if (this.dinDrag) { const i = this.dinDrag; this.dinDrag = undefined; end(); if (i.moved) this.onDragDining?.(i.x0, i.z0, true); return true; }
    if (this.lampDrag) { const i = this.lampDrag; this.lampDrag = undefined; end(); if (i.moved) this.onDragLamp?.(i.i, i.x0, i.z0, true); return true; }
    if (this.drag) { const r = this.drag; this.drag = undefined; end(); if (r.moved) { this.onDragOpening?.(r.id, r.wall0, r.t0, false); this.onDragOpening?.(r.id, r.wall0, r.t0, true); } return true; }
    if (this.ringDrag) { this.ringDrag = undefined; end(); if (this.islRing) this.islRing.g.rotation.y = 0; this.onRotateIsland?.(0, true); return true; }
    if (this.arrowDrag) { const a = this.arrowDrag; this.arrowDrag = undefined; end(); this.onDragWallArrow?.(a.i, 0, true); return true; }
    return false;
  }
  private up(e: PointerEvent) {
    if (this.arrowDrag) {
      const a = this.arrowDrag; this.arrowDrag = undefined;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = '';
      try { this.renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      this.onDragWallArrow?.(a.i, a.d, true);
      return;
    }
    if (this.ringDrag) {
      const r = this.ringDrag; this.ringDrag = undefined;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = '';
      try { this.renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      this.onRotateIsland?.(r.deg, true);
      return;
    }
    if (this.dinDrag) {
      const i = this.dinDrag; this.dinDrag = undefined;
      this.controls.enabled = true;
      try { this.renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      if (i.moved) { const c = this.getDining?.(); if (c) this.onDragDining?.(c.x, c.z, true); }
      return;
    }
    if (this.mepDrag) {
      const m = this.mepDrag; this.mepDrag = undefined;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = '';
      try { this.renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      if (m.moved) { const r = this.rayMm(e); this.onDragMep?.(m.ref, r.o, r.dir, 'up'); } else this.onPickMep?.(m.ref);
      return;
    }
    if (this.lampDrag) {
      const m = this.lampDrag; this.lampDrag = undefined;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = '';
      try { this.renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      if (m.moved) { const l = this.spots()[m.i]; this.onDragLamp?.(m.i, Math.round(l.position.x / S), Math.round(l.position.z / S), true); } else this.onPickLamp?.(m.i);
      return;
    }
    // 거의 안 움직이고 뗐으면 장 · 벽 고르기 (움직였으면 카메라를 돌린 것)
    const near = (p?: { x: number; y: number }) => !!p && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 5;
    const hp = this.hobPending, ip = this.islPending, op = this.opPending, cp = this.clearPending;
    this.hobPending = this.islPending = this.opPending = this.clearPending = undefined;
    if (near(hp)) { this.onPickHob?.(); return; }
    const wdp = this.wardPending; this.wardPending = undefined;
    if (near(wdp)) { this.onPickWardrobe?.(wdp!.id, wdp!.obj, wdp!.point); return; }
    // 빈 곳 해제 — 먼저. 공간 요소(창 · 팬트리 등)를 고른 클릭이면 해제하지 않는다(예전엔 고르자마자 풀려 표시가 안 됐다)
    const opHit = near(op) && op!.id != null;
    const dp = this.diningPending; this.diningPending = undefined;
    if (near(dp)) { this.onPickDining?.(); return; }
    if (near(cp) && !opHit) this.onPickItem?.(null);
    // 아무것도 안 고른 빈 곳(벽 · 벽 마감 고르기도 아님) — 오른쪽 메뉴를 숨긴다(onPickEmpty)
    if (near(cp) && !opHit && !near(this.wallPending) && !near(this.splashPending)) this.onPickEmpty?.();
    if (near(op)) this.onPickOpening?.(op!.id);
    const wp = this.wallPending; this.wallPending = undefined;
    if (wp && Math.hypot(e.clientX - wp.x, e.clientY - wp.y) < 5) { if (wp.end && this.onPickWallEnd) this.onPickWallEnd(wp.w, wp.end); else this.onPickWall?.(wp.w); }
    const sp = this.splashPending; this.splashPending = undefined;
    if (sp && Math.hypot(e.clientX - sp.x, e.clientY - sp.y) < 5) { this.onPickSplash?.(sp.w); return; }
    const pp = this.pickPending; this.pickPending = undefined;
    const click = pp && Math.hypot(e.clientX - pp.x, e.clientY - pp.y) < 5;
    if (this.hobDrag) {
      const h = this.hobDrag; this.hobDrag = undefined;
      this.controls.enabled = true;
      try { this.renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      if (h.moved) this.onDragHob?.(h.p, h.p0, true); else this.onPickHob?.();
      return;
    }
    if (this.itemDrag) {
      const f = this.itemDrag; this.itemDrag = undefined;
      this.controls.enabled = true;
      try { this.renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      if (f.moved && !click) this.onDragItem?.(f.item, f.p, f.p0, true);
      if (click) this.onPickItem?.(pp!.item);
      return;
    }
    // 아일랜드를 끌지 않고 뗐으면 — 누른 장이 있으면 그 장(구성 바꾸기), 상판 등이면 아일랜드 전체
    if (this.islDrag && !this.islDrag.moved) { this.islDrag = undefined; this.controls.enabled = true; if (click && pp) this.onPickItem?.(pp.item); else this.onPickIsland?.(); return; }
    if (click && !this.drag) { this.onPickItem?.(pp!.item); return; }
    if (near(ip)) { this.onPickIsland?.(); return; }
    if (this.islDrag) {
      const moved = this.islDrag.moved; this.islDrag = undefined;
      this.controls.enabled = true;
      try { this.renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      if (moved) { const c = this.getIsland?.(); if (c) this.onDragIsland?.(c.x, c.z, true); }
      return;
    }
    if (!this.drag) return;
    const dr = this.drag; this.drag = undefined;
    this.controls.enabled = true;
    try { this.renderer.domElement.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
    if (dr.moved) {
      const d = this.getDesign(); const o = d.openings.find((x) => x.id === dr.id)!;
      this.onDragOpening?.(dr.id, o.wall, o.t, true);
    }
  }
}
