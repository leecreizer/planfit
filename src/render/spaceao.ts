// 공간 라이트맵 — 벽·바닥·천장에 실제 빛을 굽는다(사용자 지시 2026-11-04 「AO 말고 라이트맵으로 구워줘」).
// 처음 만든 판은 반경 0.8m 안 가림만 재는 AO 였다 — 빛이 어디서 오는지 몰라 구석만 고르게 어두워지고 창 쪽이 밝고 안쪽이 어두운 흐름이 없었다.
//  1) 공간 면(벽·바닥·천장·몰딩)을 평면 조각으로 나눠 겹치지 않는 둘째 UV(uv1)를 깐다 — 텍셀 4cm 안팎
//  2) 텍셀마다(작업자 · three-mesh-bvh)
//     - 창 하늘빛: 창 면을 5×5 로 나눠 그림자 광선 — 가구·커튼·창틀이 가리면 그늘, 창에서 멀수록 약해진다
//     - 해·조명이 직접 닿는 빛: 실시간이 그대로 그리므로 굽지 않고 튄 빛의 씨앗으로만 쓴다
//     - 한 번 튄 빛: 반구 광선이 맞은 면의 (반사율 × 그 면에 든 빛) — 해가 든 바닥 자리가 벽·천장을 밝힌다. 여러 번 튐은 배율로 어림
//  3) 결과(조도, 실시간 조명과 같은 단위)를 공간 재질의 lightMap 으로 — 실시간 창 면광원(그림자 없음)과 환경광은 공간 면에서 빼고
//     이 라이트맵이 대신한다(scene.ts shellLightmap). 해·조명 직접광과 그 그림자는 실시간 그대로
// 방·장·가구·해·조명이 바뀌면 다시 굽는다(0.6초 모아서, 화면은 멈추지 않는다). 실사(경로 추적)는 빛을 직접 계산하므로 뺀다
import * as THREE from 'three';
import { firstHit } from './rayfast';
// @ts-expect-error — 타입 선언이 없는 three 부속(상자 묶어 넣기)
import { potpack } from 'three/addons/libs/potpack.module.js';
import type { LightIn } from './spaceao.worker';
import { isShared, shared } from '../dispose';
import { loadLM, saveLM, type SavedChart } from './lmstore';
export type { LightIn };

const LIFT = 0.015, PAD = 2, MAX_SIDE = 2048, CELL_MIN = 0.04, WORKERS = Math.min(12, Math.max(1, (navigator.hardwareConcurrency || 4) - 2));   // 4개 고정이었다 — 코어 24 PC 에서 광선이 대부분이라 작업자 수만큼 빨라진다
const BOUNCE_RAYS = 24;
/** 작업자에게 한 번에 주는 표본 수 — 한 토막 30 ~ 60ms */
const CHUNK = 2048;
/** 두 번 튄 빛까지 광선으로 센 뒤 나머지 튐 어림 배율 — 예전엔 한 번만 세고 1.6 을 곱해 바닥 나무색 · 햇빛 자리 빛이 벽 · 천장에 번지지 않았다
 *  (사용자 2026-11-17 「라이트맵 공간감이 라이트맵 굽기랑 차이가 심한데」 → 2번 — 여러 번 튐까지) */
const MULTI = 1.2;
/** 공간 면 — buildRoom 이 만든 이름. 합친(batch) 뒤엔 room-shell */
const SHELL = /^(room-shell|floor|living-floor|ceiling|curtain-box|wall-|house-floor|house-wall)/;   // 부엌: 부엌·거실 바닥 · 천장 · wall-k{벽}·wall-l{거실 벽}

/** 굽기 뒤 손질(메우기 · 고르기 · 번짐)은 화면 스레드에서 돈다 — 한 번에 돌리면 집 전체에서 0.5초 안팎 화면이 멈춰, 장을 고친 뒤 돌리는 동안 프레임이
 *  절반으로 떨어졌다(2026-11-25 실측: 돌리는 중 한 장 18 → 36ms). 6ms 마다 끊어 화면에 차례를 넘긴다(사용자 「저사양에서의 최대성능 60프레임」).
 *  작업자로 통째 옮기지 않는 까닭: 조각 · 방 묶음 · 다시 쓰는 값과 수백 줄에 걸쳐 얽혀 있다 — 끊어 돌려도 끊김은 같은 만큼 없어진다 */
let sliceAt = 0;
/** 끊지 않고 이어 돈 구간 재기(개발 서버에서만 기록) — 화면 스레드를 40ms 넘게 붙잡은 구간을 그 단계 이름과 함께 남긴다. 어디를 더 끊어야 하는지 보려고 */
let runAt = 0, runTag = '';
const lap = (tag: string) => { stretch(); runAt = performance.now(); runTag = tag; };
const stretch = () => { const d = performance.now() - runAt; if (import.meta.env.DEV && runTag && d > 40) console.info(`[공간 라이트맵] 화면 스레드 ${Math.round(d)}ms — ${runTag}`); };
const sliceCh = new MessageChannel(), sliceWait: (() => void)[] = [];
sliceCh.port1.onmessage = () => { sliceAt = runAt = performance.now(); sliceWait.shift()?.(); };
const pause = () => new Promise<void>((r) => { stretch(); sliceWait.push(r); sliceCh.port2.postMessage(0); });
const due = () => performance.now() - sliceAt > 6;
/** 옛 형상 놓기를 끊어서 — 집 첫 굽기는 받는 면 959개가 색인 형상(합친 물체)이라 제 사본으로 바꾸는데, 옛 것을 한 번에 놓으면(GPU 버퍼 해제 · 그리기 묶음 정리)
 *  1.2초 화면이 멈췄다(2026-12-08 실측 — 바꾸기 1ms · 놓기 1202ms). 메시에서 이미 뗐으니 급하지 않다 — 6ms 씩 끊어 놓는다 */
function freeLater(gs: THREE.BufferGeometry[]) {
  if (!gs.length) return;
  void (async () => { for (const g of gs) { if (due()) await new Promise<void>((r) => { sliceWait.push(r); sliceCh.port2.postMessage(0); }); g.dispose(); } })();
}

/** 빛 층 — 0 해(튄 빛만: 직접광은 실시간이 그린다) · 1 창 하늘빛 · 2 메인 조명 · 3 다운라이트.
 *  층마다 기준 세기(슬라이더와 무관)로 따로 구워 두고, 화면에 낼 땐 지금 세기 · 색(gain — 층마다 rgb 배율)을 곱해 더한다. 빛은 더해지므로 한 장으로 구운 것과 같다.
 *  예전엔 한 장에 합쳐 구워 조명 세기 · 색 하나만 바꿔도 집 전체를 다시 구웠다(약 2분) — 사용자 2026-12-04 「라이트맵이 적용되어도 빛을 받게 할 수는 없어?」 → 「나눠굽기로 진행해」 */
const NL = 4;
let gains: number[][] = [[1, 1, 1], [1, 1, 1], [1, 1, 1], [1, 1, 1]];
const cur: { meshes: THREE.Mesh[]; tex: THREE.DataTexture | null; lay?: (Float32Array | null)[]; provisional?: boolean } = { meshes: [], tex: null };
/** 면별 평균 밝기(이름별 · 전체) — 마지막 굽기. [층마다 rgb 합 × 4, 텍셀 수, log(그때 섞은 값) rgb 합] · g0 = 그때 층 배율 */
let means: { by: Map<string, number[]>; all: number[]; g0: number[][] } | null = null;
/** 면 하나의 대표 밝기 — 기하 평균(로그 평균). 산술 평균으로 평평하게 칠하면 톤 매핑 뒤 구운 모습보다 8% 밝아 보였다(측정 2026-11-10).
 *  층 배율이 바뀌었으면 산술 평균 비율만큼 */
const meanOf = (name: string): number[] => {
  const ml = meanLayers(name);
  return [0, 1, 2].map((c) => { let v = 0; for (let l = 0; l < NL; l++) v += ml[l * 3 + c] * gains[l][c]; return v; });
};
/** 면 하나의 층별 대표 밝기(12 칸) — 층별 산술 평균 × (기하 평균 / 산술 평균). 지금 배율로 섞으면 meanOf 와 같다 */
const meanLayers = (name: string): number[] => {
  const a = means!.by.get(name) ?? means!.all, n = Math.max(1, a[12]), out = new Array(12).fill(0);
  for (let c = 0; c < 3; c++) {
    let am0 = 0; for (let l = 0; l < NL; l++) am0 += a[l * 3 + c] * means!.g0[l][c];
    am0 /= n;
    const r = am0 > 0 ? Math.exp(a[13 + c] / n) / am0 : 1;
    for (let l = 0; l < NL; l++) out[l * 3 + c] = a[l * 3 + c] / n * r;
  }
  return out;
};
/** 굽는 동안 다는 자리 라이트맵 — 값은 쓰지 않는다(scene 이 면별 평균으로 섞는다). 둘째 UV(채널 1)를 읽는 같은 셰이더가 되게 */
const HOLD = shared(new THREE.DataTexture(new Uint16Array(4), 1, 1, THREE.RGBAFormat, THREE.HalfFloatType));
// 거르기를 진짜 라이트맵과 같게(선형) — 사본 재질이 이 자리 텍스처를 단 채 처음 그려지면 three(WebGPU)가 그때의 샘플러(DataTexture 기본 = 가장 가까운 텍셀)를
//   붙잡아 두고, 다 구운 라이트맵으로 바꿔 끼워도 바꾸지 않는다. 텍셀 하나(집 방 160mm)가 평평한 네모로 찍혀 벽 · 바닥이 도트처럼 보였다
//   (사용자 2026-11-20 「바닥과 벽이 도트처럼 4각형태로」 — 라이트맵만 보기는 따로 만든 재질이라 멀쩡했다)
HOLD.magFilter = HOLD.minFilter = THREE.LinearFilter;
HOLD.channel = 1; HOLD.colorSpace = THREE.LinearSRGBColorSpace; HOLD.needsUpdate = true;
export type SpaceAvg = Map<THREE.Mesh, number[]>;
export const SPACE_AO_NAME = 'space-ao';
/** 화면 그늘(AO)·화면 간접광(SSGI)을 뺄 자리 표시 — 재질 금속성에 눈에 안 띄는 값을 넣어 화면 버퍼(재질 색 a = 금속성, 8비트)로 구분한다(raster.ts).
 *  라이트맵이 켜진 공간엔 화면 그늘·간접광을 겹치지 않는다(사용자 지시 2026-11-04 「공간 라이트맵이 적용되면 AO 는 공간 적용 안 하는 게 맞다」) */
export const SPACE_FLAG = 1 / 255, PROD_FLAG = 2 / 255;
const workers: Worker[] = [];
let seq = 0;

/** 라이트맵을 뗀다 — 방을 다시 만들기 전·실사 모드. 재질 되돌리기는 굽기 때 받은 clear(scene.ts) */
let onClear: ((meshes: THREE.Mesh[]) => void) | null = null;
export function clearSpaceAO() {
  carry?.forEach(c => c.geo.dispose()); carry = null;
  onClear?.(cur.meshes);
  cur.meshes = []; cur.provisional = false;
  cur.tex?.dispose(); cur.tex = null; cur.lay = undefined; mix = null;
  seq++;                                     // 진행 중인 계산 결과는 버린다
}
/** 방을 새로 만들었을 때 — 새 라이트맵을 굽는 몇 초 동안 공간 면이 라이트맵 없이(다른 빛으로) 보였다가 다 구우면 확 바뀌었다
 *  (사용자 2026-11-10 「라이트맵 생성 문제면 깜빡이지말고 자연스럽게 생성해서 적용해」). 마지막 굽기의 면별 평균 밝기를 바로 단다(scene 이 섞는다).
 *  둘째 UV 는 아직 없으니 0 — 다 구우면 굽기가 지오메트리째 바꾸고 apply(…, fade=true)로 이어받는다. 구운 적이 없으면 null */
export function provisionalSpaceAO(room: THREE.Object3D): { meshes: THREE.Mesh[]; tex: THREE.DataTexture; avg: SpaceAvg } | null {
  if (!means) return null;
  const R = SHELL_OF(room);
  if (!R.length) return null;
  for (const m of R) { const g = m.geometry; if (!g.getAttribute('uv1')) g.setAttribute('uv1', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count * 2), 2)); }
  carry?.forEach(c => c.geo.dispose()); carry = null;
  cur.tex?.dispose(); cur.tex = null; cur.lay = undefined;   // 앞 방 라이트맵 — 그 방 메시는 이미 버려졌다
  cur.meshes = R; cur.provisional = true;
  return { meshes: R, tex: HOLD, avg: new Map(R.map((m) => [m, meanOf(m.name)])) };
}
/** 진행 중인 굽기만 버린다 — 지금 단 라이트맵은 그대로. 개구부를 끄는 동안(scene beginLiveRoom): 굽기가 끝나며 벽 판을 굽기 때 모양(옛 구멍 자리)으로
 *  되바꾸지 않게. 라이트맵을 통째로 떼면(clearSpaceAO) 재질을 모두 되돌리고 실내 환경맵 · 바닥 반사를 다시 지어 끌기 첫 프레임이 0.18초 멈췄다 */
export function cancelSpaceAO() { seq++; abortJobs(); }
/** 하던 계산을 끊는다 — 번호(seq)만 올리면 단계(직접 빛 · 튄 빛)가 끝날 때까지 기다렸다 버려서, 처음 열 때 장이 서기 전에 시작한 굽기가 18초를 다 쓰고 나서야
 *  장을 넣은 굽기가 돌았다(2026-11-20 실측). 기다리던 쪽엔 빈 결과를 주고(번호가 바뀐 것을 보고 버린다) 남은 토막을 더 주지 않는다 — 작업자는 받아 둔 토막(두 개, 0.5초 안)만 마친다.
 *  작업자를 닫지 않는다: 계산 중인 작업자를 terminate 하면 크롬(159)이 드물게 탭째 죽었다(blink V8PerIsolateData::HasInstance 접근 위반 — 2026-12-22 덤프 · 닫기 시험 60여 번에 1번).
 *  열어 둔 채라 지어 둔 가속 구조도 다시 쓴다 */
let epoch = 0;
const pending = new Set<() => void>();
function abortJobs() {
  epoch++;
  const fs = [...pending]; pending.clear(); fs.forEach((f) => f());
}
// ---- 가구를 옮길 때 — 라이트맵을 떼지 않고 이어 단다(사용자 지시 2026-11-05 「상품 이동하면 라이트맵이 새로 생성되는데 상품 바닥 그림자 아니면 다시 그리지마」).
// 가구를 옮기면 방을 다시 만들지만 벽·바닥·천장 모양은 그대로다. 옛 공간 메시의 지오메트리(uv1 포함)를 떠 두었다가, 새 방의 공간 메시가
// 같은 모양이면 그대로 끼우고 지금 라이트맵을 단다. 바닥 그림자가 바뀐 새 라이트맵은 이어서 굽고, 다 구우면 한 번에 바꾼다
let carry: { name: string; geo: THREE.BufferGeometry }[] | null = null;
// ---- 집 모드 — 주방에서 먼 방은 구운 값을 다시 쓴다. 장을 옮길 때마다 집 전체(방 20칸)를 다시 구우면 14초가 걸렸다(2026-11-19 실측).
// 조각(방의 한 면)마다 텍셀 묶음을 떠 두었다가, 빛 · 집 모양 · 품질이 같고(keepSig) 주방 물체 둘레(지금 · 앞 굽기) 밖이면 표본을 쏘지 않고 그대로 넣는다.
// 묶음 = 텍셀마다 36칸: 씨앗 12(튄 빛이 읽는다 — 층마다 rgb) · 한 번 튄 뒤 내보내는 빛 12 · 라이트맵 층 12
//   저장해 둔 것(lmstore)에서 온 가까운 조각은 라이트맵 층 12칸만(st 12) — 이웃을 새로 구울 때는 쓰지 않는다(전부 저장본일 때만 쓰므로)
type Keep = { w: number; h: number; d: ArrayLike<number>; st: 36 | 12 };
/** 굽기 판 — 굽는 계산이 바뀌면 저장해 둔 라이트맵을 버리고 새로 굽는다. 값은 이 파일 · 작업자 · 광선 코드의 지문(tools/probe-lmver.ts 가 맞는지 보고, 틀리면 새 값을 알려 준다) */
const LM_VER = 'b4e7c50b';
/** 단계 사이에 다시 쓰는 준비 — 조각 · 자리 · 가림 형상은 단계마다 같다. 예전엔 여섯 단계가 저마다 다시 해 단계마다 1초 가까이 들었다(2026-12-22 실측).
 *  물체 · 형상 · 자리 · 색이 하나라도 달라졌으면(늦게 들어온 가구 등) 다시 한다 */
type Prep = { seq: number; R: THREE.Mesh[]; geo: THREE.BufferGeometry[]; sig: string; list: Chart[]; W: number; H: number; cell: number; dummy: { w: number; h: number; x: number; y: number }; nWall: number; nShell: number; key: string; print: string };
let prep: Prep | null = null, stagePrint = '';
const F16 = (globalThis as unknown as { Float16Array?: { new (n: number): Float32Array; new (b: ArrayBufferLike, o: number, n: number): Float32Array } }).Float16Array;
/** 섞기(지문) 하나 — 순서와 상관없이 더할 수 있게 물체마다 따로 내서 합친다. 두 벌(h[0] · h[1]) */
const mixIn = (h: Uint32Array, a: number, b: number) => { h[0] = (h[0] + Math.imul(a ^ (a >>> 15), 0x85ebca6b)) >>> 0; h[1] = (h[1] + Math.imul(b ^ (b >>> 13), 0xc2b2ae35)) >>> 0; };
const strHash = (t: string) => { let a = 0x811c9dc5; for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 0x01000193); return a >>> 0; };
let keepSig = '', keep = new Map<string, Keep>(), keepDyn: THREE.Box3 | null = null;
// ---- 나눠 굽기(단계) — 집 모드에서 아직 구운 적 없는 먼 공간이 있으면 공간 순위(houseScene lmRank)대로 나눠 굽고 단계마다 입힌다.
//   0 단계 = 주방이 든 공간 · 부엌 장(먼 곳 아님), 다음 단계 = 먼 공간을 순위 하나씩. 앞 단계에서 구운 조각은 다음 단계에서 그대로 다시 쓰고(stageKeep),
//   아직 안 구운 조각은 평균 밝기로 칠해 둔다. 예전엔 집 전체를 한 번에 구워 끝날 때까지 그대로라 멈춘 것처럼 보였다
//   (사용자 2026-11-20 「불러오기할때 라이트맵도 공간별로 우선순위 … 먼저 돌려서 실시간 반영 … 한번에 처리되니 멈춘것 처럼」)
let stageKeep = new Map<string, Keep>(), stageLeft = 0;
/** 앞 굽기 때 장 · 상품 메시 지문 → 상자 — 다음 굽기에서 바뀐 것만 찾는다 */
let prevKSig: Map<string, THREE.Box3> | null = null;
/** 이어 구울 단계가 남았나(scene 이 바로 다음 단계를 부른다) */
export function spaceStagesLeft() { return stageLeft; }
/** 방을 버리기 전 — 라이트맵 텍스처는 두고 옛 메시 지오메트리만 떠 둔다(옛 메시는 곧 버려진다). 진행 중 굽기는 버린다 */
export function detachSpaceAO() {
  carry?.forEach(c => c.geo.dispose());
  // 부엌 장(받는 면 · userData.lmK)은 방과 따로 산다 — 방을 다시 만들어도 장 메시는 그대로라 라이트맵을 단 채 둔다
  carry = cur.tex ? cur.meshes.filter(m => !m.userData.lmK).map(m => ({ name: m.name, geo: m.geometry.clone() })) : null;
  cur.meshes = cur.meshes.filter(m => m.userData.lmK && m.parent);
  seq++;
}
const SHELL_OF = (room: THREE.Object3D) => {
  const R: THREE.Mesh[] = [];
  room.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh && m.visible && SHELL.test(m.name) && !m.userData.noLM && !Array.isArray(m.material) && !(m.material as THREE.Material).transparent) R.push(m); });
  return R;
};
/** 새 방에 옛 라이트맵을 이어 단다 — 공간 메시가 순서·이름·꼭짓점까지 같을 때만. 못 이으면 라이트맵을 버린다(다음 굽기가 새로) */
export function carrySpaceAO(room: THREE.Object3D, apply: (meshes: THREE.Mesh[], tex: THREE.DataTexture) => void): boolean {
  const old = carry; carry = null;
  if (!old || !cur.tex) return false;
  room.updateMatrixWorld(true);
  const R = SHELL_OF(room);
  const same = R.length === old.length && R.every((m, i) => {
    if (m.name !== old[i].name) return false;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
    const a = g.getAttribute('position'), b = old[i].geo.getAttribute('position');
    let ok = a.count === b.count;
    for (let k = 0; ok && k < a.count; k += Math.max(1, a.count >> 6)) ok = Math.abs(a.getX(k) - b.getX(k)) + Math.abs(a.getY(k) - b.getY(k)) + Math.abs(a.getZ(k) - b.getZ(k)) < 1e-4;
    if (g !== m.geometry) g.dispose();
    return ok;
  });
  if (!same) {
    // 장에 단 라이트맵도 같이 뗀다 — 텍스처를 놓으므로(장은 다음 굽기에서 다시)
    onClear?.(cur.meshes.filter(m => m.userData.lmK)); cur.meshes = [];
    old.forEach(c => c.geo.dispose()); cur.tex.dispose(); cur.tex = null; cur.lay = undefined; return false;
  }
  R.forEach((m, i) => { const g = m.geometry; m.geometry = old[i].geo; g.dispose(); });
  cur.meshes = [...R, ...cur.meshes.filter(m => m.userData.lmK && m.parent)];
  apply(R, cur.tex);
  return true;
}
/** 시험 도구용 — 지금 라이트맵(조도, 반정밀 RGBA) */
export function spaceAOTexture() { return cur; }
/** 장면에 붙어 있나 — 부엌을 새로 지으면 옛 장 메시는 옛 묶음(장면에서 뗀)에 그대로 붙어 있어 parent 만으로는 모른다 */
const live = (m: THREE.Object3D) => { let p = m; while (p.parent) p = p.parent; return !!(p as THREE.Scene).isScene; };
/** 부엌을 새로 지었을 때 — 라이트맵을 이어 단 새 장 메시로 바꾼다(scene.ts setKitchen). 옛 장 메시는 뺀다 */
export function setKitchenLM(meshes: THREE.Mesh[]) { cur.meshes = [...cur.meshes.filter(m => !m.userData.lmK), ...meshes]; }

type Chart = { /** 합친 물체에서 합치기 전 몇 번째 부품인가(houseScene mergeInto) */ part?: number; /** 나눠 굽기에서 이번 단계 뒤에 구울 조각 — 평균으로 칠해 둔다 */ pend?: boolean; /** 나눠 굽기 열쇠(메시 번호 포함) */ skey?: string; skip?: boolean; cell?: number; /** 조각 둘레 여백(텍셀) — 보통 2, 성긴 조각(주방 밖 문 · 창호)은 1 */ pad?: number; /** 집 모드 먼 방 조각 — 값을 떠 둘 열쇠 · 이번에 다시 쓰는 묶음 */ key?: string; kept?: Keep; /** 첫 삼각형 무게중심(월드) — 조각 가운데가 방 밖(ㄱ자 방의 같은 면 두 조각 사이)이어도 이 점이 안이면 굽는다 */ rep?: number[]; mesh: number; tris: number[]; ax: number; sg: number; plane: number; u: number; v: number; u0: number; v0: number; u1: number; v1: number; box?: { w: number; h: number; x: number; y: number } };

/** 무늬 이미지의 평균 색(선형) — 8×8 로 줄여 평균. 못 읽으면 회색 0.5 */
const texAvgCache = new WeakMap<THREE.Texture, [number, number, number]>();
let avgCanvas: HTMLCanvasElement | null = null;
function texAvg(t: THREE.Texture): [number, number, number] {
  const hit = texAvgCache.get(t); if (hit) return hit;
  let out: [number, number, number] = [0.5, 0.5, 0.5];
  try {
    const img = t.image as CanvasImageSource & { width?: number };
    if (img && (img.width ?? 0) > 0) {
      avgCanvas ??= document.createElement('canvas'); avgCanvas.width = avgCanvas.height = 8;
      const g = avgCanvas.getContext('2d', { willReadFrequently: true })!;
      g.clearRect(0, 0, 8, 8); g.drawImage(img, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data, srgb = t.colorSpace === THREE.SRGBColorSpace;
      const lin = (v: number) => (srgb ? THREE.SRGBToLinear(v / 255) : v / 255);
      const a = [0, 0, 0]; for (let i = 0; i < 64; i++) for (let c = 0; c < 3; c++) a[c] += lin(d[i * 4 + c]);
      out = [a[0] / 64, a[1] / 64, a[2] / 64];
    }
  } catch { /* 다른 출처 · 압축 텍스처 — 어림값 */ }
  texAvgCache.set(t, out);
  return out;
}
/** 재질 반사율(rgb) — 색 × 무늬 이미지 평균 색. 예전엔 무늬가 있으면 0.5 로 어림해 나무 바닥이 회색처럼 빛을 돌려줬다(나무색이 벽 · 천장에 안 묻었다) */
function albedoOf(m: THREE.Mesh): [number, number, number] {
  const mt = [m.material].flat()[0] as THREE.MeshStandardMaterial | undefined;
  const c = mt?.color ?? new THREE.Color(0.6, 0.6, 0.6), k = mt?.map ? texAvg(mt.map) : [1, 1, 1];
  const cl = (x: number) => Math.min(0.9, Math.max(0.04, x));
  return [cl(c.r * k[0]), cl(c.g * k[1]), cl(c.b * k[2])];
}

/** 굽기 — room 의 공간 면에, room · extra(장)의 보이는 불투명 메시를 가림으로. 끝나면 apply(공간 메시, 라이트맵)를 부르고 걸린 시간을 돌려준다 */
export async function bakeSpaceAO(room: THREE.Object3D, extra: THREE.Object3D[], light: LightIn, inside: THREE.Box3 | THREE.Box3[],
  apply: (meshes: THREE.Mesh[], tex: THREE.DataTexture, avg?: SpaceAvg, fade?: boolean) => void, clear: (meshes: THREE.Mesh[]) => void,
  qual: { cell: number; bounce: number } = { cell: CELL_MIN, bounce: BOUNCE_RAYS }, kitchen: THREE.Mesh[] = [], opts: { stage?: number; prewarm?: (meshes: THREE.Mesh[], geos: THREE.BufferGeometry[]) => Promise<void> } = {}): Promise<string | null> {
  const my = ++seq, t0 = performance.now(), stage = opts.stage ?? 0;
  runAt = t0; runTag = '조각 나누기';
  // 구간별 걸린 시간(개발 서버에만 남긴다) — 어디를 줄일지 보려고
  const steps: string[] = []; let stepAt = t0;
  const step = (n: string) => { const t = performance.now(); steps.push(`${n} ${Math.round(t - stepAt)}`); stepAt = t; };
  if (stage === 0) { stageKeep = new Map(); stageLeft = 0; }
  room.updateMatrixWorld(true); extra.forEach(o => o.updateMatrixWorld(true));
  // ---- 받는 면 — 공간 면 메시(불투명) + 부엌 장의 판 면(kitchen — 고르기는 scene.ts kitchenReceivers). 한 장의 라이트맵에 같이 굽는다:
  //   장 면에 든 빛 · 튄 빛이 벽 · 바닥과 같은 계산 · 같은 단위라 이음이 없고, 장 면을 맞은 튄 광선도 그 자리 빛을 읽는다
  //   (사용자 2026-11-17 「SSR 모드에서는 왜 라이트맵을 구워서 적용이 안되지?」 → 1번 — 공간 라이트맵을 장까지)
  const shellR = SHELL_OF(room);
  if (!shellR.length) return null;
  const R = [...shellR, ...kitchen.filter(live)];
  for (const m of R) m.userData.lmK = !shellR.includes(m);

  // ---- 조각(평면) 나누기 — 월드 좌표 축 정렬 면. 삼각형 법선의 큰 축 · 방향 · 평면 위치(5mm)
  const srcGeo = R.map(m => m.geometry);   // 굽기 시작 때의 형상 — 끝에서 그대로면 uv1 값만 옮긴다(아래 입히기)
  const occM = occMeshes(room, extra, new Set(R)), occSig = `${qual.cell}|${qual.bounce}|${sigOf(R)}|${sigOf(occM.ms)}`;
  const again = stage > 0 && prep && prep.seq === my - 1 && prep.sig === occSig && prep.R.length === R.length && R.every((m, i) => m === prep!.R[i] && m.geometry === prep!.geo[i]) ? prep : null;
  prep = null;
  const geos = again ? [] : R.map(m => (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()));
  const charts = new Map<string, Chart>();
  const p = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nn = new THREE.Vector3();
  // 굽기 준비(조각 나누기 · 장 속 면 판정 · 가림 형상 모으기)도 끊어 돈다 — 집 전체에서 한 번에 0.66초 멈췄다(2026-11-25 실측). 끊은 사이 다른 굽기가 시작됐으면 버린다
  const gone = () => { if (my === seq) return false; geos.forEach(g => g.dispose()); return true; };
  for (let mi = 0; mi < geos.length; mi++) {
    if (due()) { await pause(); if (gone()) return null; }
    const g = geos[mi];
    const pos = g.getAttribute('position'), mw = R[mi].matrixWorld;
    // 합친 물체(houseScene mergeInto) — 조각은 합치기 전 부품별로(부품의 첫 꼭짓점 목록). 색인 없는 형상일 때만 맞는다
    const ps = (R[mi].geometry.index ? undefined : g.userData.partStart) as number[] | undefined;
    let part = 0;
    for (let tri = 0; tri < pos.count / 3; tri++) {
      if (ps) while (part + 1 < ps.length && ps[part + 1] <= tri * 3) part++;
      for (let k = 0; k < 3; k++) p[k].fromBufferAttribute(pos, tri * 3 + k).applyMatrix4(mw);
      nn.crossVectors(e1.subVectors(p[1], p[0]), e2.subVectors(p[2], p[0]));
      if (nn.lengthSq() < 1e-12) continue;
      const a = [Math.abs(nn.x), Math.abs(nn.y), Math.abs(nn.z)], ax = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2;
      const sg = Math.sign(nn.getComponent(ax)), plane = Math.round((p[0].getComponent(ax) + p[1].getComponent(ax) + p[2].getComponent(ax)) / 3 / 0.005) * 0.005;
      const key = ps ? `${mi}|${ax}|${sg}|${plane.toFixed(3)}|${part}` : `${mi}|${ax}|${sg}|${plane.toFixed(3)}`;
      const u = (ax + 1) % 3, v = (ax + 2) % 3;
      let c = charts.get(key);
      if (!c) charts.set(key, c = { mesh: mi, tris: [], ax, sg, plane, u, v, u0: Infinity, v0: Infinity, u1: -Infinity, v1: -Infinity, part: ps ? part : undefined });
      c.tris.push(tri);
      c.rep ??= [(p[0].x + p[1].x + p[2].x) / 3, (p[0].y + p[1].y + p[2].y) / 3, (p[0].z + p[1].z + p[2].z) / 3];
      for (const q of p) { c.u0 = Math.min(c.u0, q.getComponent(u)); c.u1 = Math.max(c.u1, q.getComponent(u)); c.v0 = Math.min(c.v0, q.getComponent(v)); c.v1 = Math.max(c.v1, q.getComponent(v)); }
    }
  }
  step('조각');
  const list: Chart[] = again ? again.list.map((c) => ({ ...c, pend: undefined, kept: undefined, key: undefined })) : [...charts.values()];
  runTag = '장 속 면 판정';
  // 장 안쪽 면 — 면 앞 5cm 가 장 메시 상자 안이면(문 뒤 · 장 속 칸 · 장끼리 맞붙은 옆면 · 상판 밑) 굽지 않고 방 평균 한 칸(아래 dummy)을 같이 쓴다.
  //   보통 안 보이는데 장 표본의 대부분이었다(2026-11-17 실측 장 표본 15만 · 굽기 15초)
  const kMeshes = R.slice(shellR.length), kBoxes = again ? [] : kMeshes.map((m) => new THREE.Box3().setFromObject(m));
  /** 그 메시가 속한 장(배치 항목 묶음) — 없으면 메시 자신 */
  const itemOf = (m: THREE.Object3D) => { for (let p: THREE.Object3D | null = m; p; p = p.parent) if (p.userData.item) return p; return m; };
  if (kBoxes.length && !again) {
    const pr = new THREE.Vector3(), rc = new THREE.Raycaster(), o = new THREE.Vector3(), dir = new THREE.Vector3(), hitOf = firstHit(kMeshes, kBoxes);   // 삼각형을 다 훑지 않고(render/rayfast.ts)
    for (const c of list) {
      if (c.mesh < shellR.length) continue;
      if (due()) { await pause(); if (gone()) return null; }
      pr.setComponent(c.ax, c.plane + c.sg * 0.05); pr.setComponent(c.u, (c.u0 + c.u1) / 2); pr.setComponent(c.v, (c.v0 + c.v1) / 2);
      if (!kBoxes.some((b) => b.containsPoint(pr))) continue;
      // 상자(메시 테두리 네모) 안이라도 그 앞이 실제로 막혔을 때만 뺀다 — 광선이 5cm 안에서 무엇이든 맞거나(맞붙은 옆면 · 상판 밑) 같은 장의 판을 맞으면(문 뒤 · 장 속 칸) 장 속.
      //   상자만 보면 ㄱ자 필러 앞면 앞이 제 상자 · 옆 개수대장 상자 안이라 장 속 면으로 빠져 방 평균 한 값으로 칠해졌다(사용자 2026-11-20 「아직도 코너장 휠라부분이 라이트맵 이상하게」)
      //   면 위 다섯 곳(가운데 · 네 귀퉁이 안쪽 30%)에서 쏴 과반이 막혀야 — 한 점만 보면 꺾인 판의 턱 뒤 점이 걸렸다
      dir.set(0, 0, 0).setComponent(c.ax, c.sg); rc.far = 1.2;
      let shut = 0;
      for (const [a, b2] of [[0.5, 0.5], [0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8]]) {
        o.set(0, 0, 0).setComponent(c.ax, c.plane + c.sg * 0.002); o.setComponent(c.u, c.u0 + (c.u1 - c.u0) * a); o.setComponent(c.v, c.v0 + (c.v1 - c.v0) * b2);
        rc.set(o, dir);
        const h = hitOf(rc)!;
        // 합친 물체(문선 + 문틀을 한 물체로 — houseScene mergeInto)가 제 몸을 맞은 것은 같은 부품일 때만 「같은 장」 — 물체로만 보면 문틀 안쪽 면에서 쏜 광선이
        //   맞은편 문틀(같은 물체)에 맞아 장 속 면으로 빠지고 방 평균 한 값으로 칠해졌다(2026-11-25 합치기 전후 비교 — 문틀 안쪽이 회색)
        const same = (): boolean => {
          if (itemOf(h.object) !== itemOf(R[c.mesh])) return false;
          if (h.object !== R[c.mesh] || c.part == null) return true;
          const st = (h.object as THREE.Mesh).geometry.userData.partStart as number[] | undefined, vi = (h.faceIndex ?? 0) * 3;
          if (!st) return true;
          let k = 0; while (k + 1 < st.length && st[k + 1] <= vi) k++;
          return k === c.part;
        };
        if (h && (h.distance < 0.05 || same())) shut++;
      }
      if (shut >= 3) c.skip = true;
    }
  }
  step('장 속');
  runTag = '칸 크기 · 자리 잡기 · 표본 만들기';
  const dummy = again?.dummy ?? { w: 3, h: 3, x: 0, y: 0 };
  // ---- 텍셀 크기 — 전체 면적이 한 장(최대 2048)에 들어가게, 4cm 보다 촘촘하진 않게
  const houseMode = shellR.some((m) => m.userData.houseRoom);
  const area = list.reduce((s, c) => s + (c.u1 - c.u0 + 0.04) * (c.v1 - c.v0 + 0.04) / ((R[c.mesh].userData.lmCell as number | undefined) ?? 1) ** 2, 0);
  let cell = Math.max(qual.cell, Math.sqrt(area / (0.55 * 1024 * 1024)));
  if (houseMode) cell = Math.ceil(cell / 0.005 - 1e-6) * 0.005;   // 다시 쓰는 묶음의 칸 수가 장 넓이에 따라 달라지지 않게
  if (again) cell = again.cell;
  let dims = { w: again?.W ?? 0, h: again?.H ?? 0 };
  for (let tries = 0; tries < 6 && !again; tries++) {
    // 얇은 조각(한 변 25cm 미만 — 걸레받이 6cm·몰딩·창대 옆면)은 텍셀을 1/4(1cm)로 — 4cm 면 두 칸뿐이라 바닥 모서리 쪽 그늘 변화가 안 담겨
    // 밝은 띠로 보였다(사용자 지적 2026-11-04 「걸레받이 라이트맵도 공간하고 똑같이」)
    list.forEach(c => {
      if (c.skip) return;
      // 장 면은 얇은 조각도 같은 칸 — 장 판 옆면(두께 18mm) · 문 테두리가 수천 개라 1/4 칸이면 표본이 7배(33만)로 늘고 굽기가 27초 걸렸다(2026-11-17 실측)
      // 집 모드 방 면(userData.lmCell — 주방이 든 방 1 · 나머지 2)은 그 배율만큼 성기게, 얇은 조각(문 · 창 옆면 — 집 전체에 수십 개)은 1/2 까지만
      const hk = (R[c.mesh].userData.lmCell as number | undefined) ?? 0, base = cell * (hk || 1);
      c.cell = c.mesh < shellR.length && Math.min(c.u1 - c.u0, c.v1 - c.v0) < 0.25 ? Math.max(0.01, base / (hk ? 2 : 4)) : base;
      // 주방 밖 문 · 창호(lmCoarse) — 긴 쪽을 8칸까지만(문틀 2.1m → 26cm 칸), 여백 1. 면마다 빛 하나에 가까운 성긴 판이다(그늘 경계는 담지 않는다)
      c.pad = PAD;
      if (R[c.mesh].userData.lmCoarse) { c.cell = Math.max(c.cell, Math.max(c.u1 - c.u0, c.v1 - c.v0) / 8); c.pad = 1; }
      c.box = { w: Math.ceil((c.u1 - c.u0) / c.cell) + 1 + 2 * c.pad, h: Math.ceil((c.v1 - c.v0) / c.cell) + 1 + 2 * c.pad, x: 0, y: 0 };
    });
    const boxes = [...list.filter(c => !c.skip).map(c => c.box!), dummy];
    dims = potpack(boxes) as { w: number; h: number };
    if (Math.max(dims.w, dims.h) <= MAX_SIDE) break;
    cell *= Math.max(dims.w, dims.h) / MAX_SIDE * 1.05;
  }
  const W = Math.ceil(dims.w), H = Math.ceil(dims.h);
  // ---- uv1 — 조각 안 위치를 텍셀 단위로
  geos.forEach(g => g.setAttribute('uv1', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count * 2), 2)));
  const q = new THREE.Vector3();
  if (!again) for (const c of list) {
    const g = geos[c.mesh], pos = g.getAttribute('position'), uv1 = g.getAttribute('uv1') as THREE.BufferAttribute, mw = R[c.mesh].matrixWorld;
    if (c.skip) { for (const tri of c.tris) for (let k = 0; k < 3; k++) uv1.setXY(tri * 3 + k, (dummy.x + 1.5) / W, (dummy.y + 1.5) / H); continue; }
    for (const tri of c.tris) for (let k = 0; k < 3; k++) {
      const vi = tri * 3 + k; q.fromBufferAttribute(pos, vi).applyMatrix4(mw);
      uv1.setXY(vi, (c.box!.x + c.pad! + (q.getComponent(c.u) - c.u0) / c.cell! + 0.5) / W, (c.box!.y + c.pad! + (q.getComponent(c.v) - c.v0) / c.cell! + 0.5) / H);
    }
  }
  stretch(); runAt = performance.now(); runTag = '가림 형상 모으기';
  // ---- 가림 형상 — 공간 면 삼각형을 앞에(아틀라스 UV 를 안다 — 튄 빛이 그 자리 빛을 읽는다), 그다음 나머지. 앞 단계와 같으면 작업자가 갖고 있는 것을 그대로 쓴다
  const r3 = (a: number[]) => a.map((v) => Math.round(v * 1000) / 1000).join(',');
  const lightSig = [qual.cell, qual.bounce, cell.toFixed(4), r3(light.sunDir), r3(light.sunRgb), light.wins.map((w) => r3([...w.c, ...w.u, ...w.v, ...w.n, ...w.rgb, w.cosA ?? 0, w.range ?? 0])).join(';'), light.spots.map((sp) => r3([...sp.p, ...sp.d, ...sp.rgb, sp.cosO, sp.layer ?? 3])).join(';'), (light.rects ?? []).map((w) => r3([...w.c, ...w.u, ...w.v, ...w.n, ...w.rgb, w.layer ?? 2, w.cosA ?? 0, w.range ?? 0])).join(';')].join('|');
  let geo: { occ: Float32Array; uv: Float32Array; alb: Float32Array; nShell: number } | null = null, key = again?.key ?? '', nShell = again?.nShell ?? 0, nWall = again?.nWall ?? 0, print = again?.print ?? '';
  if (!again) {
    let nv = 0; for (const g of geos) nv += g.getAttribute('position').count;
    nShell = nv / 3;
    const occ = new Float32Array(nv * 3 + occM.nv * 3), uvA = new Float32Array(nv * 2), alb = new Float32Array(nShell * 3 + occM.nt * 3), hash = new Uint32Array(2);
    let po = 0, uo = 0, ao = 0;
    for (let mi = 0; mi < geos.length; mi++) {
      if (due()) { await pause(); if (gone()) return null; }
      const g = geos[mi], pos = g.getAttribute('position'), uv1 = g.getAttribute('uv1'), mw = R[mi].matrixWorld, al = albedoOf(R[mi]), p0 = po;
      for (let i = 0; i < pos.count; i++) { q.fromBufferAttribute(pos, i).applyMatrix4(mw); occ[po++] = q.x; occ[po++] = q.y; occ[po++] = q.z; uvA[uo++] = uv1.getX(i); uvA[uo++] = uv1.getY(i); }
      for (let t = 0; t < pos.count / 3; t++) { alb[ao++] = al[0]; alb[ao++] = al[1]; alb[ao++] = al[2]; }
      hashMesh(hash, occ, p0, po, al, strHash(R[mi].name) ^ (mi < shellR.length ? 1 : 2));
    }
    if (!await collectOcc(occM.ms, occ, po, alb, ao, hash, () => my === seq)) { geos.forEach(g => g.dispose()); return null; }
    // 형상 지문 — 같으면 작업자가 가속 구조를 그대로 쓴다(가림 형상 · 반사율은 다시 보내지 않는다). 작업자가 가진 삼각형 순서까지 같아야 하므로 순서대로 훑은 값도
    let hsum = occ.length; for (let i = 0; i < occ.length; i += 97) hsum = (hsum * 31 + Math.round(occ[i] * 1000)) | 0;
    key = `${occ.length}:${hsum}:${hash[0]}:${hash[1]}`;
    // 묻힘 검사의 「벽 뒤」는 공간 면만 — 장 판을 맞은 것은 벽 속이 아니다(받는 면엔 장도 있지만 앞쪽 nWall 개만 공간 면)
    nWall = geos.slice(0, shellR.length).reduce((s, g) => s + g.getAttribute('position').count / 3, 0);
    geo = { occ, uv: uvA, alb, nShell };
    const ins = (Array.isArray(inside) ? inside : [inside]).map((b) => r3([...b.min.toArray(), ...b.max.toArray()])).join(';');
    print = houseMode ? `${LM_VER}|${W}x${H}|${occ.length}:${hash[0]}:${hash[1]}|${list.length}|${lightSig}|${ins}` : '';
  }
  if (stage === 0) stagePrint = print; else if (stagePrint !== print) stagePrint = '';   // 단계 사이에 집이 달라졌으면 저장하지 않는다
  step('형상');
  // ---- 표본 — 조각 상자(여백 포함)의 텍셀 가운데마다, 면 위 1.5cm. 텍셀마다 조각 번호(번짐·메우기를 조각 안에서만)
  const texOf: number[] = [], smp: number[] = [];
  const chartOf = new Int32Array(W * H).fill(-1);
  // 방 밖을 보는 조각(벽 바깥면·벽 윗면)은 재지 않는다 — 안 보이는데 표본의 1/3 이었다(실측 137k 중 45k 가 벽 속·밖)
  const probe = new THREE.Vector3();
  // 집 모드 다시 쓰기 준비 — 빛 · 집 모양 · 품질 지문이 바뀌면 떠 둔 것을 버린다
  // 바뀐 물체 둘레 — 앞 굽기와 비교해 실제로 바뀐(새로 생기거나 · 옮겨지거나 · 없어진) 장 · 상품 메시의 상자만, 1m 둘레.
  //   예전엔 부엌 묶음 전체 상자를 썼다 — 장 하나만 옮겨도 부엌 · 거실 둘레 문틀 · 천장 · 벽(1m 안)과 그 공간들 단계가 매번 다시 구워졌다
  //   (사용자 2026-11-23 「상품이 움직이면 관계없는 라이트맵을 왜 다시 생성하지? 도어프레임들이 다시 생성되고있어」). 처음 굽기는 부엌 전체
  const kSig = new Map<string, THREE.Box3>(), kb = new THREE.Box3();
  for (const o of extra) o.traverse((q) => {
    const m = q as THREE.Mesh; if (!m.isMesh || !m.geometry?.getAttribute('position')) return;
    for (let p: THREE.Object3D | null = m; p; p = p.parent) if (!p.visible) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    kb.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld);
    const mt = [m.material].flat()[0] as THREE.MeshStandardMaterial | undefined;
    const sig = `${m.name}|${mt?.name ?? ''}#${mt?.color?.getHexString() ?? ''}|${m.geometry.getAttribute('position').count}|${[...kb.min.toArray(), ...kb.max.toArray()].map((x) => Math.round(x * 200)).join(',')}`;
    kSig.set(sig, kb.clone());
  });
  const dyn = new THREE.Box3();
  if (!prevKSig) for (const b of kSig.values()) dyn.union(b);
  else { for (const [k, b] of kSig) if (!prevKSig.has(k)) dyn.union(b); for (const [k, b] of prevKSig) if (!kSig.has(k)) dyn.union(b); }
  if (!dyn.isEmpty()) dyn.expandByScalar(1);
  if (houseMode) {
    let hh = 7; for (const m of shellR) if (m.userData.houseRoom) { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const bs = g.boundingSphere!; hh = (hh * 31 + (g.index ? g.index.count : g.getAttribute('position').count) + Math.round((bs.center.x + bs.center.y * 3 + bs.center.z * 7 + bs.radius * 11) * 1000)) | 0; }
    const sig = `${lightSig}|${hh}`;
    if (sig !== keepSig) { keep = new Map(); keepSig = sig; keepDyn = null; }
  } else if (keep.size) { keep = new Map(); keepSig = ''; keepDyn = null; }
  const cbx = new THREE.Box3(), dynPrev = prevKSig ? null : keepDyn;   // 바뀐 것만 비교할 수 있으면 앞 굽기 둘레는 다시 굽지 않는다(그때 이미 반영)
  const farOf = (c: Chart) => {
    const m = R[c.mesh];
    // 먼 곳 — 주방 밖 공간(houseScene lmFar) · 주방 밖 문 · 창호(scene). 빛 · 형상이 같으면 앞서 구운 값을 다시 쓴다(텍셀 크기와는 따로)
    if (!houseMode || !(m.userData.lmCoarse || m.userData.lmFar || (m.userData.houseRoom && ((m.userData.lmCell as number | undefined) ?? 1) >= 2))) return false;
    cbx.min.setComponent(c.ax, c.plane - 0.05); cbx.max.setComponent(c.ax, c.plane + 0.05);
    cbx.min.setComponent(c.u, c.u0); cbx.max.setComponent(c.u, c.u1); cbx.min.setComponent(c.v, c.v0); cbx.max.setComponent(c.v, c.v1);
    return !(!dyn.isEmpty() && dyn.intersectsBox(cbx)) && !(dynPrev && dynPrev.intersectsBox(cbx));
  };
  let nKept = 0;
  // 저장해 둔 라이트맵 — 지문이 같으면 굽지 않고 그대로 입힌다. 조각이 하나라도 없으면 쓰지 않는다
  const pkSeen = new Map<string, number>(), pk = list.map((c) => {
    if (c.skip) return '';
    const m = R[c.mesh], k = `${m.name}|${m.userData.houseRoom ?? ''}|${c.part ?? ''}|${c.ax}|${c.sg}|${c.plane.toFixed(3)}|${c.u0.toFixed(3)},${c.v0.toFixed(3)},${c.u1.toFixed(3)},${c.v1.toFixed(3)}|${c.cell!.toFixed(4)}`, n = pkSeen.get(k) ?? 0;
    pkSeen.set(k, n + 1); return `${k}#${n}`;
  });
  const saved = stage === 0 && print ? await loadLM(print) : null;
  if (gone()) return null;
  const savedAt = saved ? new Map(saved.charts.map((c) => [c.k, c])) : null;
  const fromSaved = (ci: number): Keep | undefined => {
    const v = savedAt?.get(pk[ci]), b = list[ci].box!; if (!v || v.w !== b.w || v.h !== b.h) return undefined;
    const st = v.far ? 36 : 12, n = v.w * v.h * st;
    if (F16) return { w: v.w, h: v.h, st, d: new F16(saved!.data.buffer, saved!.data.byteOffset + v.at * 2, n) };
    const d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = THREE.DataUtils.fromHalfFloat(saved!.data[v.at + i]);
    return { w: v.w, h: v.h, st, d };
  };
  /** 집(방) 밖을 보는 조각 — 굽지 않는다. 예전엔 0(검정)으로 남아 창틀 · 문틀 바깥면이 밖에서 보면 새까맸다(사용자 2026-11-20 외부 사진). 아래에서 집 안 평균으로 채운다 */
  const outside: number[] = [];
  // 먼저 조각마다 — 집 밖인가 · 다시 쓸 값이 있나(먼 곳 keep · 앞 단계 stageKeep). 안 구운 조각의 순위 가운데 가장 앞선 것이 이번 단계
  const rankOf = (c: Chart) => { const m = R[c.mesh]; return houseMode && m.userData.lmFar ? 1 + ((m.userData.lmRank as number | undefined) ?? 9) : 0; };
  const todo: Chart[] = [];
  list.forEach((c, ci) => {
    if (c.skip) return;
    const b = c.box!;
    probe.setComponent(c.ax, c.plane + c.sg * 0.05); probe.setComponent(c.u, (c.u0 + c.u1) / 2); probe.setComponent(c.v, (c.v0 + c.v1) / 2);
    const isIn = (q2: THREE.Vector3) => (Array.isArray(inside) ? inside.some((bx) => bx.containsPoint(q2)) : inside.containsPoint(q2));
    if (!isIn(probe)) { if (!c.rep) { outside.push(ci); return; } probe.fromArray(c.rep); probe.setComponent(c.ax, c.plane + c.sg * 0.05); if (!isIn(probe)) { outside.push(ci); return; } }
    const m = R[c.mesh];
    c.skey = `${c.mesh}|${m.name}|${c.ax}|${c.sg}|${c.plane.toFixed(3)}|${c.u0.toFixed(3)},${c.v0.toFixed(3)},${c.u1.toFixed(3)},${c.v1.toFixed(3)}|${c.cell!.toFixed(4)}`;
    if (farOf(c)) {
      c.key = `${m.name}|${m.userData.houseRoom ?? 'part'}|${c.ax}|${c.sg}|${c.plane.toFixed(3)}|${c.u0.toFixed(3)},${c.v0.toFixed(3)},${c.u1.toFixed(3)},${c.v1.toFixed(3)}|${c.cell!.toFixed(4)}`;
      const kp = keep.get(c.key);
      if (kp && kp.w === b.w && kp.h === b.h) c.kept = kp;
    }
    if (!c.kept && stage > 0) { const kp = stageKeep.get(c.skey); if (kp && kp.w === b.w && kp.h === b.h) c.kept = kp; }
    if (savedAt) c.kept = fromSaved(ci) ?? c.kept;
    if (c.kept) { nKept += b.w * b.h; for (let ty = 0; ty < b.h; ty++) for (let tx = 0; tx < b.w; tx++) chartOf[(b.y + ty) * W + b.x + tx] = ci; return; }
    todo.push(c);
  });
  if (todo.length && savedAt) for (const c of list) if (c.kept?.st === 12) { c.kept = undefined; nKept -= c.box!.w * c.box!.h; todo.push(c); }   // 모자란 저장본 — 가까운 조각은 새로 굽는다
  const level = todo.length ? Math.min(...todo.map(rankOf)) : 0;
  stageLeft = new Set(todo.map(rankOf).filter((r) => r > level)).size;
  const todoSet = new Set(todo);
  list.forEach((c, ci) => {
    if (c.skip || c.kept || !todoSet.has(c)) return;
    const b = c.box!;
    if (rankOf(c) > level) { c.pend = true; for (let ty = 0; ty < b.h; ty++) for (let tx = 0; tx < b.w; tx++) chartOf[(b.y + ty) * W + b.x + tx] = ci; return; }
    // 면 위 텍셀은 표본을 가장자리에서 2cm 안으로 — 모서리 선 위 표본은 광선이 옆 면에 겹쳐 시작해 막히지 않고 빠져나가, 가장 어두워야 할 모서리가
    //   밝은 줄(빛 반사처럼)로 구워졌다(사용자 2026-11-20 「모서리 부분에 그림자가 왜 안생기냐」). 여백 텍셀(면 밖)은 그대로 — 묻힘으로 빠져 이웃 값으로 메운다
    const nu = Math.ceil((c.u1 - c.u0) / c.cell!), nv = Math.ceil((c.v1 - c.v0) / c.cell!);
    const iu = Math.min(0.02, (c.u1 - c.u0) / 2), iv = Math.min(0.02, (c.v1 - c.v0) / 2);
    for (let ty = 0; ty < b.h; ty++) for (let tx = 0; tx < b.w; tx++) {
      let uu = c.u0 + (tx - c.pad!) * c.cell!, vv = c.v0 + (ty - c.pad!) * c.cell!;
      if (tx - c.pad! >= 0 && tx - c.pad! <= nu) uu = Math.min(c.u1 - iu, Math.max(c.u0 + iu, uu));
      if (ty - c.pad! >= 0 && ty - c.pad! <= nv) vv = Math.min(c.v1 - iv, Math.max(c.v0 + iv, vv));
      const w = [0, 0, 0]; w[c.ax] = c.plane + c.sg * LIFT; w[c.u] = uu; w[c.v] = vv;
      const n = [0, 0, 0]; n[c.ax] = c.sg;
      const ti = (b.y + ty) * W + b.x + tx;
      smp.push(w[0], w[1], w[2], n[0], n[1], n[2]); texOf.push(ti); chartOf[ti] = ci;
    }
  });
  step('표본');
  const tPrep = performance.now() - t0;
  const smpA = new Float32Array(smp);

  // ---- 1단계: 직접 닿는 빛(씨앗) · 창 하늘빛 · 다운라이트 층 · 묻힘
  runTag = '가림 형상 묶기 · 작업자로 보내기'; stretch();
  // 입힐 때 쓸 재질 셰이더는 광선을 쏘는 동안 미리 짓는다(끝에서 한 번 더 확인 — 그사이 바뀐 것만)
  const early = !again && opts.prewarm ? opts.prewarm(R, geos).catch(() => undefined) : null;
  const d1 = !texOf.length ? { out: new Float32Array(0), ms: [0, 0], tris: occM.nt + nShell } : await runJobs(key, geo, smpA, 20, { mode: 'direct', light, rays: 32, nWall }, undefined, String(my));
  if (my !== seq || R.some(m => !live(m))) { geos.forEach(g => g.dispose()); return null; }
  step('직접 광선');
  runAt = performance.now(); runTag = '직접 빛 받아 담기 · 메우기';
  const N = W * H;
  // 켠 층 — 그 층에 빛이 하나라도 있나. 안 켠 층은 배열을 만들지 않고 손질(메우기 · 고르기)도 건너뛴다(천장 조명 「없음」이면 해 · 창 두 층뿐 — 예전과 같은 양)
  const on = [light.sunRgb[0] + light.sunRgb[1] + light.sunRgb[2] > 0, light.wins.length > 0, false, false];
  for (const sp of light.spots) on[sp.layer === 2 ? 2 : 3] = true;
  for (const w of light.rects ?? []) on[w.layer === 3 ? 3 : 2] = true;
  const act = [0, 1, 2, 3].filter((l) => on[l]);
  // 이번에 구운 조각 · 그 텍셀만 손질한다 — 예전엔 단계마다 집 전체 텍셀(93만)을 여러 번 훑어, 굽는 양이 적은 단계도 2.5초씩 걸렸다(2026-12-22 실측)
  const fresh: number[] = []; list.forEach((c, ci) => { if (c.box && !c.skip && !c.kept && !c.pend && todoSet.has(c)) fresh.push(ci); });
  const boxes = fresh.map((ci) => ({ ci, ...list[ci].box! }));
  const AT = new Int32Array(texOf);
  // seed = 12 칸(층마다 rgb). dLay[층] = 라이트맵에 담을 직접광(1 창 하늘빛 · 2 메인 · 3 다운라이트 — 해는 실시간이 그린다). cav = 가까운 트임(50cm 안 가림, 1 = 트임)
  const seed = new Float32Array(N * 12), has = new Uint8Array(N), cav = new Float32Array(N).fill(1);
  const dLay: (Float32Array | null)[] = [null, on[1] ? new Float32Array(N * 3) : null, on[2] ? new Float32Array(N * 3) : null, on[3] ? new Float32Array(N * 3) : null];
  const dAll = dLay.filter((a): a is Float32Array => !!a);
  let buried = 0;
  for (let i = 0; i < texOf.length; i++) {
    if ((i & 16383) === 0 && due()) await pause();
    const ti = texOf[i], o = i * 20;
    if (d1.out[o + 18]) { buried++; continue; }          // 벽 속 · 물체 속 표본 — 아래에서 이웃 값으로
    cav[ti] = d1.out[o + 19];
    for (let c = 0; c < 12; c++) seed[ti * 12 + c] = d1.out[o + c];
    for (let c = 0; c < 3; c++) {
      if (dLay[1]) dLay[1][ti * 3 + c] = d1.out[o + 3 + c];
      if (dLay[2]) dLay[2][ti * 3 + c] = d1.out[o + 12 + c];
      if (dLay[3]) dLay[3][ti * 3 + c] = d1.out[o + 15 + c];
    }
    has[ti] = 1;
  }
  // 방 평균 빛(가구가 내보내는 빛 어림) — 두 층
  /** 다시 쓰는 조각의 텍셀마다 — (라이트맵 텍셀 번호, 묶음, 묶음 안 자리) */
  const fromKeep = (fn: (ti: number, d: ArrayLike<number>, o: number, full: boolean) => void) => { for (const c of list) { const kp = c.kept; if (!kp) continue; const b = c.box!; for (let ty = 0; ty < b.h; ty++) for (let tx = 0; tx < b.w; tx++) fn((b.y + ty) * W + b.x + tx, kp.d, (ty * b.w + tx) * kp.st, kp.st === 36); } };
  fromKeep((ti, d, o, full) => { if (full) for (let c = 0; c < 12; c++) seed[ti * 12 + c] = d[o + c]; has[ti] = 1; });
  const avg: number[] = new Array(12).fill(0); let cnt = 0;
  for (let i = 0; i < N; i++) if (has[i]) { for (let c = 0; c < 12; c++) avg[c] += seed[i * 12 + c]; cnt++; }
  avg.forEach((_, c) => (avg[c] /= Math.max(1, cnt)));
  /** 뒤 단계 조각의 텍셀마다 */
  const forPend = (fn: (ti: number) => void) => { for (const c of list) { if (!c.pend) continue; const b = c.box!; for (let ty = 0; ty < b.h; ty++) for (let tx = 0; tx < b.w; tx++) fn((b.y + ty) * W + b.x + tx); } };
  forPend((ti) => { for (let c = 0; c < 12; c++) seed[ti * 12 + c] = avg[c]; });   // 튄 광선이 아직 안 구운 공간을 맞으면 방 평균 빛으로
  if (dAll.length) await dilate(dAll, has, boxes, chartOf, W, 3);
  await dilate([seed], has, boxes, chartOf, W, 12);
  await dilate([cav], has, boxes, chartOf, W, 1);
  // 트임 고르기 — 광선 16개를 텍셀마다 돌려 쏴 값이 텍셀마다 흔들렸다. 그대로 튄 빛을 나누고 곱하면(하늘빛까지) 벽 · 천장에 10~30cm 얼룩이 남았다
  //   (사용자 2026-11-23 「라이트맵 퀄리티가 너무 떨어지는데?」). 트임은 50cm 에 걸쳐 천천히 변하는 값이라 같은 조각 안 3×3 두 번으로 고르게 해도 모서리 그늘 모양은 남는다
  {
    await blurChart(cav, boxes, chartOf, W, 1, 2);
  }
  // 창 · 문 부품(창틀 · 창짝 · 문틀 · 문짝)은 트임을 쓰지 않는다 — 벽 속 개구부(창틀이 벽면에서 2cm · 창짝은 더 들어감)에 박혀 있어
  //   50cm 광선 대부분이 옆 벽 두께 · 이웃 틀에 바로 닿아, 방 모서리 그늘용 값이 틀 앞면을 벽보다 한참 어둡게 · 부품마다 다른 판처럼 만들었다
  //   (사용자 2026-11-23 「창문 프레임은 라이트맵이 이상한데?」 — 트임을 빼면 틀 밝기가 옆 벽과 같아짐, 시험 A/C)
  {
    const open = list.map((c) => /^(window-|door-|entry-)/.test(R[c.mesh].name));
    for (const i of AT) if (open[chartOf[i]]) cav[i] = 1;
  }

  /** 세계 좌표 격자 고르기 — 표본 자리를 G(m) 격자에 세모꼴(삼선형)로 나눠 담고 같은 가중으로 다시 읽는다. 면 방향(6) · 방 · 격자 칸이 열쇠 */
  const smoothWorld = async (arrs: Float32Array[], G: number, wt?: Float32Array) => {
    // 묶음 — 벽 없이 이어진 방들은 한 공간(houseScene lmGroup). 부엌 장은 장끼리 — 들어간 걸레받이(장 앞면 5cm 뒤)가 앞면 빛과 섞여 밝아지지 않게
    // 열쇠는 숫자로 — 글자 열쇠(44만 표본 × 8 칸)는 화면 스레드를 1.7초 멈췄다(2026-11-20 실측). 방향 6 · 묶음 번호 · 칸(각 축 ±512)
    const gid = new Map<string, number>();
    const grp = list.map((c) => { const m = R[c.mesh]; const s = (m.userData.lmGroup as string | undefined) ?? (m.userData.houseRoom as string | undefined) ?? (m.userData.lmK ? 'k' : '-'); let g = gid.get(s); if (g === undefined) gid.set(s, g = gid.size); return g; });
    const per = arrs.length * 3 + 1, cells = new Map<number, Float64Array>();
    const dirOf = (i: number) => { const nx = smpA[i * 6 + 3], ny = smpA[i * 6 + 4], nz = smpA[i * 6 + 5]; return nx > 0.5 ? 0 : nx < -0.5 ? 1 : ny > 0.5 ? 2 : ny < -0.5 ? 3 : nz > 0.5 ? 4 : 5; };
    const corners = (i: number, fn: (key: number, w: number) => void) => {
      const ti = texOf[i], ci = chartOf[ti]; if (ci < 0) return;
      const fx = smpA[i * 6] / G - 0.5, fy = smpA[i * 6 + 1] / G - 0.5, fz = smpA[i * 6 + 2] / G - 0.5;
      const x0 = Math.floor(fx), y0 = Math.floor(fy), z0 = Math.floor(fz), tx = fx - x0, ty = fy - y0, tz = fz - z0, pre = (dirOf(i) * 4096 + grp[ci]) * 1073741824;
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
        const w = (a ? tx : 1 - tx) * (b ? ty : 1 - ty) * (c ? tz : 1 - tz);
        if (w > 1e-6) fn(pre + ((x0 + a + 512) * 1024 + (y0 + b + 512)) * 1024 + (z0 + c + 512), w);
      }
    };
    for (let i = 0; i < texOf.length; i++) {
      if ((i & 2047) === 0 && due()) await pause();
      const ti = texOf[i];
      if (!has[ti]) continue;
      const wk = wt ? wt[ti] : 1;   // 가중 — 가려진 표본(장 속 판 · 깊은 모서리)은 이웃 칸에 덜 섞인다
      corners(i, (k, w0) => {
        const w = w0 * wk;
        let cell = cells.get(k); if (!cell) cells.set(k, cell = new Float64Array(per));
        arrs.forEach((a, j) => { for (let ch = 0; ch < 3; ch++) cell![j * 3 + ch] += a[ti * 3 + ch] * w; });
        cell[per - 1] += w;
      });
    }
    const out = arrs.map((a) => a.slice());
    for (let i = 0; i < texOf.length; i++) {
      if ((i & 2047) === 0 && due()) await pause();
      const ti = texOf[i];
      if (!has[ti]) continue;
      const acc = new Float64Array(per - 1); let ws = 0;
      corners(i, (k, w) => { const cell = cells.get(k); if (!cell || cell[per - 1] <= 0) return; for (let j = 0; j < per - 1; j++) acc[j] += w * cell[j] / cell[per - 1]; ws += w; });
      if (ws <= 0) continue;
      arrs.forEach((_, j) => { for (let ch = 0; ch < 3; ch++) out[j][ti * 3 + ch] = acc[j * 3 + ch] / ws; });
    }
    arrs.forEach((a, j) => a.set(out[j]));
    await dilate(arrs, has, boxes, chartOf, W, 3);   // 조각 둘레 여백 텍셀을 고른 값으로 다시
  };

  step('메우기 · 트임');
  // ---- 2단계: 한 번 튄 빛(켠 층마다)
  stretch();
  const d2 = !texOf.length ? d1 : await runJobs(key, null, smpA, 12, { mode: 'bounce', light, rays: qual.bounce, src: seed, W, H, avg, act }, new Int32Array(texOf), String(my));
  if (my !== seq || R.some(m => !live(m))) { geos.forEach(g => g.dispose()); return null; }
  step('튄 광선 1');
  runAt = performance.now(); runTag = '튄 빛 받아 담기';
  const bnc: (Float32Array | null)[] = on.map((v) => (v ? new Float32Array(N * 3) : null));
  const bAll = bnc.filter((a): a is Float32Array => !!a);
  const takeBounce = async (out: Float32Array) => {
    for (const a of bAll) a.fill(0);
    for (let i = 0; i < texOf.length; i++) { if ((i & 16383) === 0 && due()) await pause(); const ti = texOf[i]; if (has[ti]) for (const l of act) { const a = bnc[l]!; for (let c = 0; c < 3; c++) a[ti * 3 + c] = out[i * 12 + l * 3 + c]; } }
    await dilate(bAll, has, boxes, chartOf, W, 3);
  };
  await takeBounce(d2.out);
  // ---- 3단계: 두 번 튄 빛 — 면이 내보내는 빛 = 직접 든 빛 + 한 번 튄 빛. 다시 모으면 1 · 2 번 튐이 같이 담긴다(햇빛 자리 → 바닥 → 벽 · 천장)
  const src2 = new Float32Array(N * 12);
  {
    const avg2: number[] = new Array(12).fill(0); let n2 = 0;
    for (let i = 0; i < N; i++) { if ((i & 65535) === 0 && due()) await pause(); for (const l of act) { const a = bnc[l]!; for (let c = 0; c < 3; c++) src2[i * 12 + l * 3 + c] = seed[i * 12 + l * 3 + c] + a[i * 3 + c]; } }
    fromKeep((ti, d, o, full) => { if (full) for (let c = 0; c < 12; c++) src2[ti * 12 + c] = d[o + 12 + c]; });
    for (let i = 0; i < N; i++) { if ((i & 65535) === 0 && due()) await pause(); if (has[i]) { for (let c = 0; c < 12; c++) avg2[c] += src2[i * 12 + c]; n2++; } }
    avg2.forEach((_, c) => (avg2[c] /= Math.max(1, n2)));
    forPend((ti) => { for (let c = 0; c < 12; c++) src2[ti * 12 + c] = avg2[c]; });
  step('담기 2');
    stretch();
    const d3 = !texOf.length ? d1 : await runJobs(key, null, smpA, 12, { mode: 'bounce', light, rays: qual.bounce, src: src2, W, H, avg: avg2, act }, new Int32Array(texOf), String(my));
    if (my !== seq || R.some(m => !live(m))) { geos.forEach(g => g.dispose()); return null; }
  step('튄 광선 2');
    runAt = performance.now(); runTag = '두 번 튄 빛 받아 담기 · 고르기';
    await takeBounce(d3.out);
  }
  // 튄 빛 — 실제 자리(세계 좌표) 격자로 고르게. 예전엔 조각(문짝 하나 · 벽 판 하나) 안에서만 흐려 조각마다 광선 잡티가 달리 남아
  //   이웃 문짝 · 벽 판끼리 밝기 · 색이 따로 놀았다(사용자 2026-11-20 「라이트맵이 일정하게 맞춰서 변화되는게 아니라 색이 다르게 적용되서 자연스럽지가 않아」).
  //   같은 쪽을 보는 면끼리 · 같은 방(부엌 장은 장끼리)끼리만 섞는다 — 벽 너머 방 · 반대쪽 면의 빛이 넘어오지 않게
  //   격자 30cm — 20cm 로는 광선 잡티가 천장에 얼룩으로 남았다(사용자 2026-11-20 「천장에 라이트맵이 얼룩처럼」)
  //   고르면 30cm 보다 작은 그늘(모서리 · 상부장 밑 · 장 사이)이 지워진다 — 그래서 「가까운 트임」으로 나눈 값을 고르고 다시 트임을 곱한다:
  //   큰 흐름(방 어디가 밝은가)은 격자로 고르게, 가까운 그늘은 텍셀마다(사용자 2026-11-20 「라이트맵 잘 안구워지는」 · 「코너쪽 라이트맵이 이상해」).
  //   트임이 아주 작은 곳(장 속 판)은 나눌 때 값이 튀지 않게 바닥값을 두고, 고를 때 덜 섞는다
  const CAV_MIN = 0.2;
  for (const i of AT) { const f = 1 / Math.max(cav[i], CAV_MIN); for (const a of bAll) for (let c = 0; c < 3; c++) a[i * 3 + c] *= f; }
  step('담기 3');
  await smoothWorld(bAll, 0.3, cav);
  for (const i of AT) { const f = cav[i]; for (const a of bAll) for (let c = 0; c < 3; c++) a[i * 3 + c] *= f; }
  // 창 하늘빛 · 다운라이트 직접 빛 — 창마다 광선이 몇 개뿐이라(먼 창 2×2) 텍셀마다 잡티가 벽에 세로 줄무늬로 남았다(같은 지적).
  //   그늘 경계가 살 만큼 촘촘한 12cm 격자로 고르게(조각 경계도 넘어서)
  step('고르기 30cm');
  if (dAll.length) await smoothWorld(dAll, 0.12);
  if (my !== seq || R.some(m => !live(m))) { geos.forEach(g => g.dispose()); return null; }   // 끊어 도는 사이 다른 굽기가 시작됐으면 버린다
  step('고르기 12cm');
  // 모서리 그늘 — 위의 튄 빛 그늘(트임 1제곱)만으로는 모서리가 거의 안 어두웠다: 이 집들은 창으로 드는 하늘빛 비중이 크다(사용자 2026-11-20 「별 차이가 없는데?」).
  //   튄 빛은 트임을 한 번 더(제곱), 하늘빛 · 다운라이트 직접 빛도 트임²의 70% 만큼 줄인다. 그리고 공간 묶음(벽 없이 이어진 방들 · 부엌 장)마다
  //   빛 총량(넓이 가중)을 그대로 되돌린다 — 막힌 공간에서 빛은 사라지지 않는다: 모서리가 덜 받은 만큼 트인 곳이 받는다(사용자 「빛이 사라지진 안잖아」)
  {
    const grpKey = list.map((c) => { const m = R[c.mesh]; return String((m.userData.lmGroup as string | undefined) ?? (m.userData.houseRoom as string | undefined) ?? (m.userData.lmK ? 'k' : '-')); });
    // 텍셀마다 글자 열쇠 Map 을 두드리면 110만 텍셀 × 2번에 80ms 화면이 멈췄다(2026-11-26 실측) — 조각마다 묶음 번호를 미리 구해 배열에 모은다
    const gIdx = new Map<string, number>(), gOf = grpKey.map((k) => { let v = gIdx.get(k); if (v === undefined) gIdx.set(k, v = gIdx.size); return v; });
    // 층마다 따로 — 층 하나의 빛 총량을 그 층 안에서 되돌린다(층끼리 섞어 재면 세기 배율을 바꿨을 때 한 장으로 구운 것과 달라진다)
    const lum = (l: number) => { const acc = new Float64Array(gIdx.size), dA = dLay[l], bA = bnc[l]!; for (const i of AT) { const ci = chartOf[i]; if (!has[i]) continue; const cc = list[ci].cell ?? cell; acc[gOf[ci]] += ((dA ? dA[i * 3 + 1] : 0) + bA[i * 3 + 1] * MULTI) * cc * cc; } return acc; };
    const before = act.map(lum);
    for (const i of AT) {
      const cv = cav[i], fs = 1 - 0.7 * (1 - cv * cv);
      for (const a of bAll) for (let c = 0; c < 3; c++) a[i * 3 + c] *= cv;
      for (const a of dAll) for (let c = 0; c < 3; c++) a[i * 3 + c] *= fs;
    }
    act.forEach((l, li) => {
      const after = lum(l), k = new Float64Array(gIdx.size), dA = dLay[l], bA = bnc[l]!;
      for (let g = 0; g < k.length; g++) k[g] = after[g] > 0 ? Math.min(1.6, before[li][g] / after[g]) : 1;
      for (const i of AT) { const f = k[gOf[chartOf[i]]]; if (f === 1) continue; for (let c = 0; c < 3; c++) { if (dA) dA[i * 3 + c] *= f; bA[i * 3 + c] *= f; } }
    });
  }
  // ---- 층 = 직접광 + 튄 빛 × 여러 번 튐. 라이트맵 = Σ 층 × 지금 배율(gain) — 세기 · 색은 다시 굽지 않고 바로(setSpaceGain)
  //   튄 빛 배열을 그대로 층 배열로 쓴다(새로 잡지 않는다)
  const lay = bnc, layAll = bAll;
  for (const l of act) { const a = lay[l]!, dA = dLay[l]; for (const ti of AT) for (let i = ti * 3; i < ti * 3 + 3; i++) a[i] = a[i] * MULTI + (dA ? dA[i] : 0); }
  // 창 · 문 부품 조각은 조각 안에서 한 번 더 고르게(반경 2칸 네 번 — 두 번은 옅은 점선이 남았다) — 창짝 · 문틀은 폭 5cm 안팎이라 텍셀(5.5cm)보다 좁고 틀 · 벽 두께와 몇 mm 틈으로 맞붙어,
  //   길이 방향으로 텍셀마다 표본이 틈 속 · 밖을 번갈아 맞아 밝은 점선이 생겼다(사용자 2026-11-23 「안방에 프레임봐봐 아직 라이트맵 이상해」 — 창짝을 숨기면 점선이 사라짐).
  //   이 부품들은 작아 그늘 모양을 담을 것이 없다 — 고르게 펴도 잃는 것이 없다. 다시 쓰는 조각(앞서 고른 값)은 아래 fromKeep 이 덮으니 두 번 고르지 않는다
  {
    const open = list.map((c) => !!c.box && !c.kept && !c.pend && /^(window-|door-|entry-)/.test(R[c.mesh].name));
    // 조각 상자만 떠서 고른다 — 라이트맵 전체(텍셀 90만 × 3)를 매번 복사하면 한 번 굽기에 88MB 를 새로 잡았다
    for (let ci = 0; ci < list.length; ci++) {
      if (!open[ci]) continue;
      if (due()) await pause();
      const c = list[ci], b = c.box!, n = b.w * b.h, own = new Uint8Array(n);
      for (let ty = 0; ty < b.h; ty++) for (let tx = 0; tx < b.w; tx++) own[ty * b.w + tx] = chartOf[(b.y + ty) * W + b.x + tx] === ci ? 1 : 0;
      for (const arr of layAll) {
        let src = new Float32Array(n * 3), dst = new Float32Array(n * 3);
        for (let ty = 0; ty < b.h; ty++) for (let tx = 0; tx < b.w; tx++) { const ti = (b.y + ty) * W + b.x + tx, k = ty * b.w + tx; for (let ch = 0; ch < 3; ch++) src[k * 3 + ch] = arr[ti * 3 + ch]; }
        for (let pass = 0; pass < 4; pass++) {
          for (let ty = 0; ty < b.h; ty++) for (let tx = 0; tx < b.w; tx++) {
            const k = ty * b.w + tx; let r = 0, g = 0, bl = 0, m = 0;
            for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
              const xx = tx + dx, yy = ty + dy; if (xx < 0 || yy < 0 || xx >= b.w || yy >= b.h) continue;
              const j = yy * b.w + xx; if (!own[j]) continue;
              r += src[j * 3]; g += src[j * 3 + 1]; bl += src[j * 3 + 2]; m++;
            }
            if (m) { dst[k * 3] = r / m; dst[k * 3 + 1] = g / m; dst[k * 3 + 2] = bl / m; } else { dst[k * 3] = src[k * 3]; dst[k * 3 + 1] = src[k * 3 + 1]; dst[k * 3 + 2] = src[k * 3 + 2]; }
          }
          [src, dst] = [dst, src];
        }
        for (let ty = 0; ty < b.h; ty++) for (let tx = 0; tx < b.w; tx++) { const k = ty * b.w + tx; if (!own[k]) continue; const ti = (b.y + ty) * W + b.x + tx; for (let ch = 0; ch < 3; ch++) arr[ti * 3 + ch] = src[k * 3 + ch]; }
      }
    }
  }
  step('모서리 · 문틀');
  stretch(); runAt = performance.now(); runTag = '마무리 계산(다시 쓸 값 · 면 평균 · 텍스처 값)';
  // 마무리 — 무거운 계산(텍셀 100만 개를 여러 번 훑는다)은 여기서 끊어 가며 지역 값으로 먼저 하고, 모듈 값을 바꾸고 화면에 거는 일만 맨 끝에 한 번에.
  //   예전엔 통째로 한 번에 돌아 굽기가 끝날 때마다 0.22 ~ 0.25초 화면이 멈췄다(2026-11-26 실측)
  if (my !== seq || R.some(m => !live(m))) { geos.forEach(g => g.dispose()); return null; }
  fromKeep((ti, d, o, full) => { const p = full ? o + 24 : o; for (const l of act) { const a = lay[l]!; for (let c = 0; c < 3; c++) a[ti * 3 + c] = d[p + l * 3 + c]; } });
  // 구운 텍셀의 층별 평균(12 칸) — 아직 안 구운 조각 · 집 밖 조각 · 장 속 칸을 채운다. 층마다 채우므로 배율을 바꿔도 같이 따라간다
  const lsum = new Float64Array(12); let lnn = 0;
  for (let i = 0; i < N; i++) { if ((i & 65535) === 0 && due()) await pause(); if (has[i]) { for (const l of act) { const a = lay[l]!; for (let c = 0; c < 3; c++) lsum[l * 3 + c] += a[i * 3 + c]; } lnn++; } }
  const lavg = Array.from(lsum, (v) => v / Math.max(1, lnn));
  // 뒤 단계 조각 — 그 면 이름의 지난 굽기 평균(있으면), 없으면 이번에 구운 곳 평균. 굽는 동안 자리 라이트맵(평균)과 같은 모습
  if (stageLeft) {
    for (const c of list) {
      if (!c.pend) continue;
      const mv = means ? meanLayers(R[c.mesh].name) : lavg, b = c.box!;
      for (let ty = 0; ty < b.h; ty++) for (let tx = 0; tx < b.w; tx++) {
        const ti = (b.y + ty) * W + b.x + tx;
        for (const l of act) { const a = lay[l]!; for (let ch = 0; ch < 3; ch++) a[ti * 3 + ch] = mv[l * 3 + ch]; }
      }
    }
  }
  // 집 밖을 보는 조각 — 집 안 평균 조도(해 · 창 층만)로 고르게. 라이트맵을 받지 않는 바깥벽(house-out)은 실내 환경광(부엌 가운데에서 찍은 빛)을 받으니
  //   그와 비슷한 밝기다. 해 직사광은 실시간이 그대로 더한다. 윗면은 조금 밝게 · 밑면(처마 · 창 위 밑면)은 어둡게
  if (outside.length) {
    for (const ci of outside) {
      const c = list[ci], bx = c.box; if (!bx) continue;
      const k = c.ax === 1 ? (c.sg > 0 ? 1.2 : 0.5) : 1;
      for (let ty = 0; ty < bx.h; ty++) for (let tx = 0; tx < bx.w; tx++) {
        const ti = (bx.y + ty) * W + bx.x + tx; chartOf[ti] = ci;
        for (const l of act) { const a = lay[l]!; for (let ch = 0; ch < 3; ch++) a[ti * 3 + ch] = l < 2 ? lavg[l * 3 + ch] * k : 0; }
      }
    }
  }
  // 다시 쓸 값(조각마다 텍셀 36칸) — 지역 목록으로 먼저 만들고, 모듈 값(keep · stageKeep)에는 맨 끝에 넣는다
  const kpNew: { c: Chart; kp: Keep }[] = [], keepAll = !stageLeft && !!stagePrint && !saved;   // 마지막 단계 — 브라우저에 남길 것까지 모두
  if (houseMode) for (const c of list) {
    if (!c.box || c.pend || c.skip) continue;
    if (!c.key && !(c.skey && (stageLeft || keepAll))) continue;
    let kp = c.kept;
    if (!kp) {
      if (due()) await pause();
      const bx = c.box, d = new Float32Array(bx.w * bx.h * 36);
      for (let ty = 0; ty < bx.h; ty++) for (let tx = 0; tx < bx.w; tx++) {
        const ti = (bx.y + ty) * W + bx.x + tx, o = (ty * bx.w + tx) * 36;
        for (let k = 0; k < 12; k++) { d[o + k] = seed[ti * 12 + k]; d[o + 12 + k] = src2[ti * 12 + k]; }
        for (const l of act) { const a = lay[l]!; for (let k = 0; k < 3; k++) d[o + 24 + l * 3 + k] = a[ti * 3 + k]; }
      }
      kp = { w: bx.w, h: bx.h, d, st: 36 };
    }
    kpNew.push({ c, kp });
  }
  // 장 안쪽 면이 같이 쓰는 칸 — 방 평균의 절반(장 속은 바깥보다 어둡다)
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const i = (dummy.y + y) * W + dummy.x + x; for (const l of act) { const a = lay[l]!; for (let c = 0; c < 3; c++) a[i * 3 + c] = lavg[l * 3 + c] * 0.5; } }
  // 텍스처 값(반정밀) — 지금 층 배율로 섞는다. compose 와 같은 식(끊어 가며). 그사이 배율이 바뀌었으면 맨 끝에서 한 번 더 섞는다
  const g0 = gains;
  const half = new Uint16Array(N * 4), half16 = F16 ? new F16(half.buffer, 0, N * 4) : null, one = THREE.DataUtils.toHalfFloat(1), px = [0, 0, 0];
  // ---- 면별 평균 — 다음에 방을 새로 만들면 굽는 동안 그 면에 먼저 단다(provisionalSpaceAO)
  const by = new Map<string, number[]>(), all: number[] = new Array(16).fill(0);
  const nameOf = list.map((c) => R[c.mesh].name), accOf: (number[] | undefined)[] = new Array(list.length);
  let mean = 0, meanL = 0;
  for (let i = 0; i < N; i++) {
    if ((i & 65535) === 0 && due()) await pause();
    px[0] = px[1] = px[2] = 0; let gb = 0, gl = 0;
    for (const l of act) { const a = lay[l]!, g = g0[l]; for (let c = 0; c < 3; c++) px[c] += a[i * 3 + c] * g[c]; const v = a[i * 3 + 1] * g[1]; if (l < 2) gb += v; else gl += v; }
    if (half16) { half16[i * 4] = px[0]; half16[i * 4 + 1] = px[1]; half16[i * 4 + 2] = px[2]; half16[i * 4 + 3] = 1; }
    else { for (let c = 0; c < 3; c++) half[i * 4 + c] = THREE.DataUtils.toHalfFloat(px[c]); half[i * 4 + 3] = one; }
    if (!has[i]) continue;
    mean += gb; meanL += gl;
    const ci = chartOf[i]; if (ci < 0) continue;
    let a = accOf[ci]; if (!a) { const nm = nameOf[ci]; a = by.get(nm); if (!a) by.set(nm, a = new Array(16).fill(0)); accOf[ci] = a; }
    for (const l of act) { const la = lay[l]!; for (let c = 0; c < 3; c++) { const v = la[i * 3 + c]; a[l * 3 + c] += v; all[l * 3 + c] += v; } }
    for (let c = 0; c < 3; c++) { const g = Math.log(px[c] + 1e-4); a[13 + c] += g; all[13 + c] += g; }
    a[12]++; all[12]++;
  }
  // 받는 면 종류별 표본 수(굽는 시간이 어디서 나오는지) — 이름별
  const byName = new Map<string, number>();
  for (let i = 0; i < texOf.length; i++) { if ((i & 65535) === 0 && due()) await pause(); const nm = nameOf[chartOf[texOf[i]]] || '(이름 없음)'; byName.set(nm, (byName.get(nm) ?? 0) + 1); }
  const kinds = [...byName].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(' · ');
  // 바꿔 끼울 재질 · 형상의 셰이더를 먼저 짓는다(render/prep.ts) — 입히고 나서 그리기가 지으면 1단계 직후 2.8초 멈췄다(2026-12-08).
  //   형상은 끝에서 제 사본(geos)으로 바꾸거나 같은 속성의 옛 사본에 값만 옮긴다 — 어느 쪽이든 속성 이름은 geos 와 같다
  step('마무리');
  if (early) await early;
  if (opts.prewarm) await opts.prewarm(R, again ? R.map((m) => m.geometry) : geos);   // 그사이 다른 굽기가 시작됐으면 바로 아래에서 버린다
  // ── 여기부터 끝까지는 끊지 않는다 — 끊어 도는 사이 다른 굽기가 시작됐으면 버리고, 아니면 다시 쓸 값 · 면 평균 · 라이트맵을 한 번에 바꾼다
  step('셰이더');
  stretch(); runAt = performance.now(); runTag = '입히기';
  if (my !== seq || R.some(m => !live(m))) { geos.forEach(g => g.dispose()); return null; }
  if (houseMode) {
    const nk = new Map<string, Keep>();
    for (const { c, kp } of kpNew) {
      if (c.key) nk.set(c.key, kp);
      if (stageLeft && c.skey) stageKeep.set(c.skey, kp);   // 다음 단계가 이 조각을 그대로 쓴다
    }
    // 먼 곳 다시 쓰기 — 뒤 단계 조각(아직 안 구움)은 지난 값이 있으면 그대로 둔다
    for (const c of list) if (c.pend && c.key && keep.has(c.key)) nk.set(c.key, keep.get(c.key)!);
    keep = nk; keepDyn = dyn.isEmpty() ? null : dyn.clone(); prevKSig = kSig;
    if (!stageLeft) stageKeep = new Map();
    if (keepAll) { const at = new Map(list.map((c, i) => [c, i])); storeLater(stagePrint, kpNew.map(({ c, kp }) => ({ k: pk[at.get(c)!], far: !!c.key, kp })), my); }
  }
  means = { by, all, g0 };
  const tex = new THREE.DataTexture(half, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.channel = 1; tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.colorSpace = THREE.LinearSRGBColorSpace;
  // ---- 입히기 — 지오메트리에 uv1, 재질은 scene.ts 가(apply). 자리 라이트맵(평균)을 달아 둔 방이면 그 평균에서 서서히(fade)
  const fade = !!cur.provisional && cur.meshes.length === R.length && cur.meshes.every((m, i) => m === R[i]);
  lap('입히기 — 앞 라이트맵 지우기');
  clearSpaceAO(); seq = my;                  // clearSpaceAO 가 seq 를 올리지만 이 결과는 살린다
  lap('입히기 — 형상 바꾸기');
  // 장 형상은 캐시(여러 장이 같이 쓴다)라 놓지 않는다 — 이 메시만 uv1 이 있는 제 사본으로 바꾼다
  //   앞서 구운 제 사본(색인 없음 · 혼자 씀 · uv1 있음)이 그대로면 형상은 두고 uv1 값만 옮긴다 — 다시 구울 때마다 받는 면 수백 개의 형상을 새것으로 바꾸면
  //   옛 형상을 놓는 데 0.14초, 바꾼 다음 장에서 그리기 준비를 전부 다시 하느라 0.2 ~ 0.3초 화면이 멈췄다(2026-11-26 실측)
  const toFree: THREE.BufferGeometry[] = [];
  if (!again) R.forEach((m, i) => {
    const old = m.geometry, nu = geos[i].getAttribute('uv1') as THREE.BufferAttribute, ou = old.getAttribute('uv1') as THREE.BufferAttribute | undefined;
    if (old === srcGeo[i] && !old.index && !isShared(old) && ou && ou.array.length === nu.array.length) { (ou.array as Float32Array).set(nu.array as Float32Array); ou.needsUpdate = true; geos[i].dispose(); }
    else { m.geometry = geos[i]; if (!isShared(old)) toFree.push(old); }
  });
  freeLater(toFree);
  prep = stageLeft ? { seq: my, R, geo: R.map((m) => m.geometry), sig: occSig, list, W, H, cell, dummy, nWall, nShell, key, print } : null;
  cur.tex = tex; cur.meshes = R; cur.lay = lay; onClear = clear;
  tex.needsUpdate = true;                    // 텍스처 값은 위에서 채웠다(그때 층 배율 g0)
  if (gains !== g0) compose();               // 끊어 섞는 사이 배율이 바뀌었다
  lap('입히기 — 재질(화면 쪽)');
  apply(R, tex, new Map(R.map((m) => [m, meanOf(m.name)])), fade);
  stretch();
  step('입히기');
  if (import.meta.env.DEV) console.info(`[시간표] 단계 ${stage + 1} · ${Math.round(performance.now() - t0)}ms = ${steps.join(' · ')}`);
  return `${stage || stageLeft ? `단계 ${stage + 1}(순위 ${level}${stageLeft ? ` · 남은 ${stageLeft}` : ' · 끝'}) · ` : ''}${qual.cell > CELL_MIN ? '성긴 판' : '고운 판'} · 면별 표본 [${kinds}]${nKept ? ` · 다시 쓴 텍셀 ${nKept}` : ''} · 작업자 ${WORKERS} · ${W}×${H} · 텍셀 ${Math.round(cell * 1000)}mm · 표본 ${texOf.length} · 벽 속 ${buried} · 가림 삼각형 ${d1.tris} · 빛 층 [${act.map((l) => ['해', '창', '메인', '다운'][l]).join(' · ')}] · 평균 조도(G) 해+창 ${(mean / Math.max(1, cnt)).toFixed(2)} · 조명 ${(meanL / Math.max(1, cnt)).toFixed(2)} · 준비 ${Math.round(tPrep)}ms · BVH ${d1.ms[0]}ms · 직접 ${d1.ms[1]}ms · 튄 빛 ${d2.ms[1]}ms · 전체 ${Math.round(performance.now() - t0)}ms`;
}

/** 섞는 데 쓰는 합 배열 — skip 층을 뺀 나머지 층 × 배율의 합(lay = 그때 층 묶음). 슬라이더 하나를 끄는 동안은 그 층만 다시 더한다 */
let mix: { buf: Float32Array; lay: unknown; skip: number } | null = null;
/** 라이트맵 = Σ 층 × 지금 배율 (반정밀 RGBA). 배율 0 인 층 · 안 구운 층은 건너뛴다.
 *  only = 배율이 바뀐 층이 하나뿐일 때 그 층 — 나머지 층의 합은 떠 둔 것을 쓴다. 텍셀 155만 × 네 층을 매번 다 더하고 반정밀로 바꾸면 한 번에 90ms 가 걸려
 *  슬라이더를 끄는 동안 화면이 초당 10장으로 떨어졌다(2026-12-04 실측) */
function compose(only = -1) {
  const t = cur.tex, lay = cur.lay; if (!t || !lay) return;
  const d = t.image.data as Uint16Array, n3 = d.length / 4 * 3;
  const add = (dst: Float32Array, l: number) => {
    const a = lay[l], g = gains[l]; if (!a || g[0] + g[1] + g[2] <= 0) return;
    const gr = g[0], gg = g[1], gb = g[2];
    for (let i = 0; i < n3; i += 3) { dst[i] += a[i] * gr; dst[i + 1] += a[i + 1] * gg; dst[i + 2] += a[i + 2] * gb; }
  };
  const buf = mix && mix.buf.length === n3 ? mix.buf : new Float32Array(n3);
  if (!(only >= 0 && mix && mix.buf === buf && mix.lay === lay && mix.skip === only)) {
    buf.fill(0);
    for (let l = 0; l < NL; l++) if (l !== only) add(buf, l);
    mix = { buf, lay, skip: only >= 0 ? only : -2 };
  }
  const a = only >= 0 ? lay[only] : null, g = only >= 0 ? gains[only] : [0, 0, 0], gr = g[0], gg = g[1], gb = g[2];
  // 반정밀로 — 브라우저에 Float16Array 가 있으면 그 배열에 바로 쓴다(변환을 브라우저가 한다 — 표 찾기보다 몇 배 빠르다)
  const MAXH = 65000;
  if (F16) {
    const f = new F16(d.buffer, d.byteOffset, d.length);
    if (a) for (let i = 0, j = 0; i < n3; i += 3, j += 4) { f[j] = Math.min(MAXH, buf[i] + a[i] * gr); f[j + 1] = Math.min(MAXH, buf[i + 1] + a[i + 1] * gg); f[j + 2] = Math.min(MAXH, buf[i + 2] + a[i + 2] * gb); }
    else for (let i = 0, j = 0; i < n3; i += 3, j += 4) { f[j] = Math.min(MAXH, buf[i]); f[j + 1] = Math.min(MAXH, buf[i + 1]); f[j + 2] = Math.min(MAXH, buf[i + 2]); }
  } else {
    const h = THREE.DataUtils.toHalfFloat;
    if (a) for (let i = 0, j = 0; i < n3; i += 3, j += 4) { d[j] = h(buf[i] + a[i] * gr); d[j + 1] = h(buf[i + 1] + a[i + 1] * gg); d[j + 2] = h(buf[i + 2] + a[i + 2] * gb); }
    else for (let i = 0, j = 0; i < n3; i += 3, j += 4) { d[j] = h(buf[i]); d[j + 1] = h(buf[i + 1]); d[j + 2] = h(buf[i + 2]); }
  }
  t.needsUpdate = true;
}
/** 빛의 세기 · 색만 바뀌었을 때 — 층마다 rgb 배율(지금 값 ÷ 구울 때 기준 값)로 바로 다시 섞는다. 바뀐 것이 없으면 false */
export function setSpaceGain(g: number[][]): boolean {
  const ch: number[] = [];
  for (let l = 0; l < NL; l++) if (!g[l] || g[l].some((v, c) => Math.abs(v - gains[l][c]) > 1e-6)) ch.push(l);
  if (!ch.length) return false;
  gains = Array.from({ length: NL }, (_, l) => { const a = g[l] ?? [0, 0, 0]; return [a[0], a[1], a[2]]; });
  compose(ch.length === 1 ? ch[0] : -1);
  return true;
}
/** 지금 라이트맵에 구워 둔 층(0 해 · 1 창 · 2 메인 · 3 다운라이트) */
export function spaceLayers(): boolean[] { return [0, 1, 2, 3].map((l) => !!cur.lay?.[l]); }
/** 텍셀 하나의 지금 밝기(rgb 평균 — 층 × 배율을 더한 값)를 읽는 함수. 라이트맵이 없으면 null (scene 빛 탐침) */
export function spaceLum(): ((texel: number) => number) | null {
  const lay = cur.lay; if (!lay || !cur.tex) return null;
  const use: { a: Float32Array; g: number[] }[] = [];
  for (let l = 0; l < NL; l++) { const a = lay[l], g = gains[l]; if (a && g[0] + g[1] + g[2] > 0) use.push({ a, g }); }
  return (t) => { let v = 0; const o = t * 3; for (const u of use) v += u.a[o] * u.g[0] + u.a[o + 1] * u.g[1] + u.a[o + 2] * u.g[2]; return v / 3; };
}

type ChartBox = { ci: number; x: number; y: number; w: number; h: number };
/** 표본이 없는 텍셀(벽 속 · 여백)을 같은 조각 안 이웃 평균으로 채운다(최대 8칸). 여러 지도를 한 번에 — 지도마다 st 칸. 조각끼리는 섞이지 않으므로 조각마다 따로, 구운 조각만 */
async function dilate(maps: Float32Array[], has0: Uint8Array, boxes: ChartBox[], chartOf: Int32Array, W: number, st: number) {
  // 빈 텍셀마다 합 배열을 새로 만들면 쓰레기 치우기까지 겹쳐 느렸다(2026-11-26 실측) — 합 배열 하나를 돌려 쓴다
  const M = maps.length, sum = new Float64Array(M * st);
  for (const { ci, x: bx, y: by, w, h } of boxes) {
    if (due()) await pause();
    const has = new Uint8Array(w * h); let left = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (by + y) * W + bx + x; if (has0[i]) has[y * w + x] = 1; else if (chartOf[i] === ci) left++; }
    for (let it = 0; it < 8 && left; it++) {
      const add: number[] = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const k0 = y * w + x, i = (by + y) * W + bx + x; if (has[k0] || chartOf[i] !== ci) continue;
        let c = 0; sum.fill(0);
        for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++) for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) {
          if (!has[yy * w + xx]) continue;
          const j = (by + yy) * W + bx + xx;
          for (let k = 0; k < M; k++) { const m = maps[k], o = k * st, jo = j * st; for (let q = 0; q < st; q++) sum[o + q] += m[jo + q]; }
          c++;
        }
        if (!c) continue;
        for (let k = 0; k < M; k++) { const m = maps[k], o = k * st, io = i * st; for (let q = 0; q < st; q++) m[io + q] = sum[o + q] / c; }
        add.push(k0);
      }
      if (!add.length) break;
      for (const k of add) has[k] = 1; left -= add.length;
    }
  }
}
/** 조각 안에서만 상자 번짐(반경 r, passes 번) — 한 칸 지도 */
async function blurChart(m: Float32Array, boxes: ChartBox[], chartOf: Int32Array, W: number, r: number, passes: number) {
  for (const { ci, x: bx, y: by, w, h } of boxes) {
    if (due()) await pause();
    const tmp = new Float32Array(w * h);
    for (let p = 0; p < passes; p++) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let a = 0, n = 0;
        for (let yy = Math.max(0, y - r); yy <= Math.min(h - 1, y + r); yy++) for (let xx = Math.max(0, x - r); xx <= Math.min(w - 1, x + r); xx++) { const j = (by + yy) * W + bx + xx; if (chartOf[j] === ci) { a += m[j]; n++; } }
        tmp[y * w + x] = n ? a / n : 0;
      }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (by + y) * W + bx + x; if (chartOf[i] === ci) m[i] = tmp[y * w + x]; }
    }
  }
}

/** 붙박이장 안 옷·소품 — 장 안에 갇혀 방 빛에 영향이 없는데 삼각형이 53만 개였다(실측). 장 몸통·도어는 가린다 */
const SKIP_OCC = /^(slot-props|prop-garment)$/;
/** 가림 형상으로 셀 메시 — 보이는 불투명 메시 전부. 그늘판·그늘막·유리·선·빼라는 메시(공간 면)는 뺀다. 크기(꼭짓점 · 삼각형 수)를 먼저 세고 한 번에 채운다 */
function occMeshes(room: THREE.Object3D, extra: THREE.Object3D[], skip: Set<THREE.Object3D>) {
  const ms: THREE.Mesh[] = []; let nv = 0, nt = 0;
  const addOcc = (o: THREE.Object3D) => o.traverse(x => {
    const m = x as THREE.Mesh;
    if (!m.isMesh || (m as any).isInstancedMesh || !m.geometry?.getAttribute('position') || skip.has(m)) return;
    for (let pp: THREE.Object3D | null = m; pp; pp = pp.parent) if (!pp.visible || SKIP_OCC.test(pp.name)) return;
    // 아주 작은 것(책·소품 20cm 미만)은 방 빛을 거의 가리지 않는다 — 삼각형만 많다
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    if (m.geometry.boundingSphere!.radius * m.matrixWorld.getMaxScaleOnAxis() < 0.1) return;
    // 조명 기구(빛나는 원판·테두리)는 빛을 가리지 않는다 — 조명 바로 옆이라 그림자 광선이 늘 걸린다
    if (m.name === 'house-lowwall' || m.name === 'house-merged' || m.name === 'contact-shadow' || m.name === SPACE_AO_NAME || m.name === PROD_AO_NAME || m.name === 'window-glass' || m.name === 'edge-lines' || m.name === 'lamp-fixture' || m.name === 'lamp-glow') return;
    const mt = [m.material].flat()[0] as THREE.Material | undefined; if (mt?.transparent && (mt.opacity ?? 1) < 0.6) return;
    // 그리지 않는 판정 상자(창 · 문 고르기 — 재질만 숨김, 물체는 보임) — 창 구멍을 꽉 채워 창 하늘빛이 0 이 됐다(2026-11-17 실측: 라이트맵 평균 0.00)
    if ([m.material].flat().every((x) => x && (x.visible === false || x.colorWrite === false))) return;
    const n = m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute('position').count;
    ms.push(m); nv += n; nt += Math.floor(n / 3);
  });
  addOcc(room); extra.forEach(addOcc);
  return { ms, nv, nt };
}
/** 메시 묶음이 그대로인가 보는 지문 — 물체 · 형상 · 자리 · 색(재질은 환경맵 사본으로 바뀌기도 하므로 색으로 본다) */
function sigOf(ms: THREE.Mesh[]) {
  let a = ms.length, b = 7;
  for (const m of ms) {
    a = (Math.imul(a, 31) + m.id) | 0; b = (Math.imul(b, 31) + (m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute('position').count)) | 0;
    for (const e of m.matrixWorld.elements) a = (Math.imul(a, 31) + Math.round(e * 10000)) | 0;
    for (const c of albedoOf(m)) b = (Math.imul(b, 31) + Math.round(c * 1000)) | 0;
  }
  return `${ms.length}:${a}:${b}`;
}
/** 메시 하나의 지문을 더한다 — 월드 좌표 0.1mm · 반사율. 물체가 들어온 순서가 달라도(모델을 받는 차례) 같은 집이면 같은 값 */
function hashMesh(h: Uint32Array, p: Float32Array, a: number, b: number, al: number[], seed: number) {
  let x = seed | 0, y = (b - a) | 0;
  for (let i = a; i < b; i++) { const v = Math.round(p[i] * 10000); x = Math.imul(x ^ v, 0x01000193); y = (Math.imul(y, 31) + v) | 0; }
  for (const c of al) { x = Math.imul(x ^ Math.round(c * 1000), 0x01000193); y = (Math.imul(y, 31) + Math.round(c * 1000)) | 0; }
  mixIn(h, x, y);
}
/** 가림 형상 채우기 — 월드 삼각형(pos 의 po 부터) + 삼각형 반사율(alb 의 ao 부터) */
async function collectOcc(ms: THREE.Mesh[], pos: Float32Array, po: number, alb: Float32Array, ao: number, hash: Uint32Array, alive: () => boolean) {
  // 메시마다 끊어 화면에 차례를 넘긴다 — 한 번에 채우면 42만 삼각형에서 0.38초 화면이 멈췄다(2026-11-25 실측)
  const v = new THREE.Vector3();
  for (const m of ms) {
    if (due()) { await pause(); if (!alive()) return false; }
    const src = m.geometry.getAttribute('position'), idx = m.geometry.index, n = idx ? idx.count : src.count, mw = m.matrixWorld, p0 = po;
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(src, idx ? idx.getX(i) : i).applyMatrix4(mw); pos[po++] = v.x; pos[po++] = v.y; pos[po++] = v.z; }
    const al = albedoOf(m); for (let t = 0; t < Math.floor(n / 3); t++) { alb[ao++] = al[0]; alb[ao++] = al[1]; alb[ao++] = al[2]; }
    hashMesh(hash, pos, p0, po, al, 3);
  }
  return true;
}
/** 다 구운 라이트맵을 브라우저에 남긴다 — 화면이 한가해진 뒤, 끊어 가며 반정밀로. 그사이 다른 굽기가 시작됐으면 그만둔다 */
function storeLater(print: string, items: { k: string; far: boolean; kp: Keep }[], my: number) {
  window.setTimeout(() => void (async () => {
    const charts: SavedChart[] = []; let n = 0;
    for (const { k, far, kp } of items) { charts.push({ k, w: kp.w, h: kp.h, far, at: n }); n += kp.w * kp.h * (far ? 36 : 12); }
    const data = new Uint16Array(n), f = F16 ? new F16(data.buffer, 0, n) : null;
    for (let i = 0; i < items.length; i++) {
      if (due()) await new Promise<void>((ok) => window.setTimeout(ok, 8));
      if (due()) sliceAt = performance.now();
      if (my !== seq) return;
      const { far, kp } = items[i], at = charts[i].at, T = kp.w * kp.h, st = far ? 36 : 12, o0 = far || kp.st === 12 ? 0 : 24;
      if (far && kp.st !== 36) return;
      for (let t = 0; t < T; t++) for (let c = 0; c < st; c++) { const v = kp.d[t * kp.st + o0 + c]; if (f) f[at + t * st + c] = v; else data[at + t * st + c] = THREE.DataUtils.toHalfFloat(v); }
    }
    const ok = await saveLM(print, { charts, data });
    if (import.meta.env.DEV) console.info(`[시간표] 라이트맵 저장 ${ok ? `${Math.round(n * 2 / 1e6)}MB` : '못 함'}`);
  })(), 2500);
}
/** 표본을 작업자 수만큼 나눠 동시에. 가림 형상은 작업자가 열쇠로 기억해 2단계에선 다시 보내지 않는다(BVH 도 다시 짓지 않는다) */
let lastShell = 0, sentKey = '', bulkN = 0;
/** 작업자를 연다 — 0 → 1 · 2 → 3 · 4 · 5 · 6 → … 두 갈래로 이어 전달하는 통로(MessageChannel)를 같이 단다. 큰 배열(가림 형상 50MB · 튄 빛 씨앗 89MB)은 화면 스레드가 0 번에만
 *  복사 없이 넘기고, 작업자끼리 다음으로 넘긴다(복사는 작업자 스레드에서). 예전엔 화면 스레드가 12 개에 하나씩 복사해 보내 보낼 때마다 20 ~ 85ms,
 *  굽기 단계마다 1.9초 화면이 멈췄다(2026-12-08 실측 — 사용자 「현재 PC사양이면 고품질에서 버벅이면 안되는거 아니야?」). 일부만 살아 있으면 다 닫고 새로 */
function openWorkers() {
  if (workers.length === WORKERS) return;
  for (const w of workers) w.terminate();
  workers.length = 0; sentKey = '';
  while (workers.length < WORKERS) workers.push(new Worker(new URL('./spaceao.worker.ts', import.meta.url), { type: 'module' }));
  for (let k = 1; k < WORKERS; k++) {
    const ch = new MessageChannel();
    workers[(k - 1) >> 1].postMessage({ link: 'next', port: ch.port1 }, [ch.port1]);
    workers[k].postMessage({ link: 'prev', port: ch.port2 }, [ch.port2]);
  }
}
/** 넘길 사본 — 부른 쪽이 원본을 계속 쓰므로. 잘라 복사하며 화면에 차례를 넘긴다(89MB 한 번에 17ms) */
async function copyOut<T extends Float32Array | Int32Array>(a: T): Promise<T> {
  const b = new (a.constructor as new (n: number) => T)(a.length), C = 1 << 21;
  for (let i = 0; i < a.length; i += C) { if (i && due()) await pause(); b.set(a.subarray(i, Math.min(a.length, i + C)), i); }
  return b;
}
async function runJobs(key: string, geo: { occ: Float32Array; uv: Float32Array; alb: Float32Array; nShell: number } | null, smp: Float32Array, stride: number, extra: Record<string, unknown>, tix?: Int32Array, run = key) {
  openWorkers();
  if (geo) lastShell = geo.nShell;
  const nS = smp.length / 6, ws = workers.slice(), ep = epoch, out = new Float32Array(nS * stride);
  // 큰 배열 묶음 — 0 번에 넘기면 작업자끼리 이어 전달한다(openWorkers). 작업은 묶음 번호로 짝을 찾는다
  const bulk = `${run}:${extra.mode}:${++bulkN}`;
  const { src, ...rest } = extra as { src?: Float32Array } & Record<string, unknown>;
  const big: Record<string, Float32Array> = geo ? (sentKey === key ? { uv: geo.uv } : { occ: geo.occ, uv: geo.uv, alb: geo.alb }) : {};
  if (src) big.src = src;
  const give: Record<string, Float32Array> = {}, dead = { out: new Float32Array(0), ms: [0, 0], tris: 0 };
  for (const [k, a] of Object.entries(big)) { give[k] = await copyOut(a); if (epoch !== ep) return dead; }
  ws[0].postMessage({ bulkData: { bulk, ...give } }, Object.values(give).map((a) => a.buffer));
  if (geo) sentKey = key;                              // 통로는 보낸 차례대로라, 이 굽기를 중간에 끊어도 다음 굽기는 같은 형상을 다시 보내지 않아도 된다
  // 표본을 토막으로 — 작업자마다 두 개씩 걸어 두고 끝나는 대로 다음 토막을 준다. 예전엔 표본을 작업자 수로 똑같이 갈라, 빛이 많이 닿는 자리를 맡았거나
  //   다른 프로그램에 코어를 뺏긴 작업자 하나를 나머지가 다 놀며 기다렸다(2026-12-22)
  let at = 0, left = 0, build = 0, tris = 0; const busy = new Float64Array(ws.length), t0 = performance.now();
  const ok = await new Promise<boolean>((done, bad) => {
    const stop = () => done(false);
    pending.add(stop);
    const end = (v: boolean) => { pending.delete(stop); done(v); };
    const feed = (w: Worker) => {
      const i0 = at, i1 = Math.min(nS, at + CHUNK); if (i0 >= i1 || epoch !== ep) return;   // 끊은 굽기는 더 주지 않는다
      at = i1; left++;
      const s = smp.slice(i0 * 6, i1 * 6);
      w.postMessage({ id: `${bulk}:${i0}`, i0, bulk, nShell: lastShell, ...rest, samples: s, tix: tix?.slice(i0, i1) }, [s.buffer]);
    };
    ws.forEach((w, k) => {
      w.onmessage = (e) => {
        const d = e.data as { id: string; out: Float32Array; ms: number[]; tris: number }, c = d.id.lastIndexOf(':');
        if (d.id.slice(0, c) !== bulk) return;
        out.set(d.out, +d.id.slice(c + 1) * stride); busy[k] += d.ms[1]; build = Math.max(build, d.ms[0]); tris = d.tris; left--;
        feed(w); if (!left) end(true);
      };
      w.onerror = (ev) => { pending.delete(stop); sentKey = ''; bad(ev); };
    });
    for (let d = 0; d < 2; d++) for (const w of ws) feed(w);
    if (!left) end(true);                              // 새로 구울 표본이 없다(모두 다시 쓴다)
  });
  if (!ok) return dead;
  return { out, ms: [Math.round(build), Math.round(performance.now() - t0 - build)], tris: tris || (geo ? geo.occ.length / 9 : 0) };
}

// ---------------------------------------------------------------- 상품(가구) 라이트맵
// 모델이 그늘을 갖고 다닌다 — tools/bake_hv_ao.py 가 Blender 로 모델마다 미리 구워 GLB 에 넣었다(두 번째 UV + occlusionTexture).
// 앱은 굽지 않고 배치만 한다(사용자 지시 2026-11-04 「원본 소스로 갖고 있어서 그냥 배치만 되도록」).
// 재질 aoMap 은 간접광에만 곱해져 해·조명이 센 실시간 화면에선 거의 안 보인다(공간 라이트맵 실측) — 공간처럼 그늘막으로 최종 밝기를 어둡게 한다.
//  - 그늘막은 원래 메시의 지오메트리를 함께 쓴다(복사 없음 · 두 번째 UV 그대로). 재질은 모델 그늘 이미지마다 하나(검정 · 투명도 = 1 - 그늘)
//  - 원래 재질의 aoMap 은 세기 0 으로 둔다(furnish.ts) — 간접광까지 두 번 어두워지지 않게
export const PROD_AO_NAME = 'prod-ao';
const pmats = new Map<THREE.Texture, THREE.MeshBasicMaterial>();
const povers: THREE.Mesh[] = [];
let pk = 0.6;
export function clearProdAO() { for (const o of povers) o.removeFromParent(); povers.length = 0; pdone = new WeakSet(); }
/** 그늘막을 이미 단 메시 — 가구를 옮겨도 그대로 둔다(사용자 지시 2026-11-04 「상품이 이동한다고 상품 라이트맵은 꺼지거나 다시 생성하면 안 되고 그대로 유지」) */
let pdone = new WeakSet<THREE.Mesh>();
export function setProdAOIntensity(k: number) { pk = k; pmats.forEach(m => (m.opacity = k)); vmat.opacity = k; }
/** 정점 그늘(_AO — 조각이 많은 촘촘한 모델, bake_hv_ao.py) 그늘막 — 위치·인덱스는 원래 지오메트리 것을 함께 쓰고 색(검정 · 투명도 = 1 - 그늘)만 따로 */
const vmat = new THREE.MeshBasicMaterial({ color: 0x000000, vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false,
  polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 });
const vgeo = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
function vertexOverlayOf(src: THREE.BufferGeometry) {
  let g = vgeo.get(src);
  if (g) return g;
  const a = src.getAttribute('_ao') as THREE.BufferAttribute, col = new Float32Array(a.count * 4);
  for (let i = 0; i < a.count; i++) col[i * 4 + 3] = 1 - a.getX(i);
  g = new THREE.BufferGeometry();
  g.setAttribute('position', src.getAttribute('position')); g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  if (src.index) g.setIndex(src.index);
  g.groups = src.groups; g.drawRange = src.drawRange; g.boundingSphere = src.boundingSphere; g.boundingBox = src.boundingBox;
  vgeo.set(src, g);
  return g;
}

/** 그늘 이미지 → 투명도 판(1 - 그늘). alphaMap 은 초록 칸을 투명도로 읽는다 */
function overlayMatOf(t: THREE.Texture) {
  let m = pmats.get(t);
  if (m) return m;
  const img = t.image as CanvasImageSource & { width: number; height: number };
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const cx = cv.getContext('2d', { willReadFrequently: true })!; cx.drawImage(img, 0, 0);
  const d = cx.getImageData(0, 0, cv.width, cv.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const v = 255 - a[i]; a[i] = a[i + 1] = a[i + 2] = v; a[i + 3] = 255; }
  cx.putImageData(d, 0, 0);
  const at = new THREE.CanvasTexture(cv);
  at.flipY = t.flipY; at.channel = t.channel; at.colorSpace = THREE.NoColorSpace; at.wrapS = at.wrapT = THREE.ClampToEdgeWrapping; at.anisotropy = 4;
  m = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: at, transparent: true, opacity: pk, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 });
  pmats.set(t, m);
  return m;
}

/** 방의 홈뷰 모델 중 구운 그늘을 가진 메시에 그늘막을 단다 — 이미 단 메시는 건드리지 않고 새로 생긴 메시에만(가구를 옮겨도 그늘막은 그대로 따라간다).
 *  떨어져 나간 메시(가구 삭제·교체)의 그늘막만 뗀다. 단 메시 수 · 새로 단 수 · 모델 메시 수 */
export function applyProdAO(room: THREE.Object3D, intensity: number) {
  pk = intensity;
  for (let i = povers.length - 1; i >= 0; i--) if (!povers[i].userData.src?.parent || !povers[i].parent) { povers[i].removeFromParent(); povers.splice(i, 1); }
  const list: THREE.Mesh[] = [];
  let total = 0;
  room.traverse(o => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.name === PROD_AO_NAME || !m.parent || pdone.has(m)) { if (pdone.has(m)) total++; return; }
    let u: THREE.Object3D | null = m; while (u && u.name !== 'hv-unit') u = u.parent;
    if (!u) return;
    total++;
    const mt = [m.material].flat()[0] as THREE.MeshStandardMaterial;
    // 구운 그늘 — 정점(userData.vao · _ao) 또는 지도(userData.prodAOMap — furnish.ts 가 재질에서 빼 둔 aoMap)
    const aoT = (mt?.userData.prodAOMap ?? mt?.aoMap) as THREE.Texture | undefined;
    if (mt && !mt.transparent && ((mt.userData.vao && m.geometry.getAttribute('_ao')) || (aoT && m.geometry.getAttribute(`uv${aoT.channel || ''}`)))) list.push(m);
  });
  for (const m of list) {
    const mt = [m.material].flat()[0] as THREE.MeshStandardMaterial;
    const o = mt.userData.vao ? new THREE.Mesh(vertexOverlayOf(m.geometry), vmat) : new THREE.Mesh(m.geometry, overlayMatOf((mt.userData.prodAOMap ?? mt.aoMap)!));
    o.name = PROD_AO_NAME; o.castShadow = o.receiveShadow = false; o.raycast = () => {}; o.renderOrder = 1;
    o.matrixAutoUpdate = false; o.matrix.copy(m.matrix); o.visible = m.visible; o.userData.src = m;
    m.parent!.add(o); povers.push(o); pdone.add(m);
  }
  pmats.forEach(x => (x.opacity = pk)); vmat.opacity = pk;
  return { hit: povers.length, added: list.length, total };
}
