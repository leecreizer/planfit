// ④ 경로 추적 · three-gpu-pathtracer(WebGPU) — 실시간과 같은 WebGPU 렌더러로 같은 캔버스에 그린다(사용자 지시 2026-11-03).
// 설정은 공식 예제 denoise.html 그대로 — 절반 해상도로 6 샘플 추적 → OIDN 노이즈 제거 → FSR 로 화면 크기까지 키움(선명도 1) · ACES 톤매핑.
// 패키지는 vendor/ 사본(three-gpu-pathtracer 0.0.27 · @pmndrs/upscaler 0.3.0) — node_modules 를 다른 프로젝트와 같이 쓰므로 거기에 깔면
// 그쪽(0.0.24 를 쓴다)까지 바뀐다. three · three-mesh-bvh 0.9.16 · oidn-webgpu 0.6.0 은 그 node_modules 것을 그대로 쓴다
import * as THREE from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import { WebGPUPathTracer, OIDNDenoiser, FSRUpscaler } from '../../vendor/three-gpu-pathtracer/src/webgpu/index.js';
import { Upscaler } from '../../vendor/pmndrs-upscaler/dist/index.js';
import { initUNetFromURL } from 'oidn-webgpu';
import { glowPassesLight, SentScene, visibleList, visibleOnly } from './ptscene';
import { applyPt, dropPt, preparePt } from './ptbvh';

/** 예제 denoise.js 의 params 그대로 */
export const GPUPT = { renderScale: 0.5, maxSamples: 6, denoise: true, upscale: true, sharpness: 1 };
// OIDN 가중치 — MuTracer 와 같은 파일(public/oidn). 예제의 rt_hdr.tza(색만 쓰는 모델)는 보조 버퍼를 끌 때만 필요하다
const AUX_WEIGHTS = `${import.meta.env.BASE_URL}oidn/rt_hdr_alb_nrm.tza`;

type PT = InstanceType<typeof WebGPUPathTracer>;
let pt: PT | null = null;
let den: InstanceType<typeof OIDNDenoiser> | null = null;
let saved: { tm: THREE.ToneMapping; exp: number } | null = null;
let owner: WebGPURenderer | null = null;
let sent = new SentScene();
/** 넘긴 장면이 있어 그려도 되는가 — 켜는 동안(첫 장면 준비)은 앞 실시간 화면을 그대로 둔다 */
let ready = false;

function make(renderer: WebGPURenderer) {
  if (pt) return pt;
  owner = renderer;
  pt = new WebGPUPathTracer(renderer);
  pt.renderScale = GPUPT.renderScale;
  pt.maxSamples = GPUPT.maxSamples;
  den = new OIDNDenoiser({ initUNetFromURL, auxWeightsUrl: AUX_WEIGHTS });
  pt.setDenoiser(GPUPT.denoise ? den : null);
  const up = new FSRUpscaler({ Upscaler });
  up.sharpness = GPUPT.sharpness;
  pt.setUpscaler(GPUPT.upscale ? up : null);
  (window as any).__gpupt = pt;
  return pt;
}
const now = () => performance.now(), breathe = () => new Promise<void>((r) => setTimeout(r));
/** 장면을 넘긴다 — 밝기 0 인 채움 조명(조명 개수 고정용 10여 개)은 빼고. 경로 추적은 조명을 무작위로 골라 샘플하므로
 *  꺼진 조명도 샘플을 나눠 가져가 노이즈가 더디게 걷혔다.
 *  한 번에 하면 2 ~ 3초 멈추므로 SLICE 씩 나눠 한다 — 그동안 앞 장면을 계속 그린다. false = 그 사이 필요 없어졌다(live) */
const SLICE = 20;
async function capture(p: PT, scene: THREE.Scene, camera: THREE.Camera, live: () => boolean) {
  glowPassesLight(scene);
  applyPt(scene);
  const next = new SentScene(), list = visibleList(scene), steps = (p as any).setSceneSteps(scene, camera) as Generator<void>;
  next.mark(scene);   // 시작할 때 모습 — 넘기는 사이 움직인 문은 다음 syncGpuPt 가 맞춘다
  const lights: THREE.Light[] = [];
  scene.traverse((o) => { const l = o as THREE.Light; if (l.isLight && !(l as THREE.AmbientLight).isAmbientLight) lights.push(l); });
  for (;;) {
    const off = lights.filter((l) => l.visible && l.intensity <= 0), t = now();
    off.forEach((l) => (l.visible = false));
    try { if (visibleOnly(scene, () => { while (now() - t < SLICE) if (steps.next().done) return true; return false; }, list)) break; }
    finally { off.forEach((l) => (l.visible = true)); }
    await breathe();
    if (!live()) return false;
  }
  sent = next;
  return true;
}
/** 켠 뒤 보임 · 자리가 바뀌었으면 따라간다(카메라 쪽 벽 · 위에서 본 천장 · 도어). false = 안 넘긴 것이 드러났다 — 장면을 다시 넘겨야 한다 */
export function syncGpuPt(scene: THREE.Scene) {
  if (!pt || !ready) return true;
  const c = sent.check(scene);
  if (c !== 'same') pt.updateTransforms();
  return c !== 'missing';
}

let req = 0;
/** 켜기 · 장면이 바뀌었을 때(도어를 열어 소품이 드러남 · 편집) — 새 형상의 BVH 는 작업자에서, 버퍼로 묶기는 여러 프레임에 나눠 하고 다 되면 바꾼다.
 *  예전엔 한 번에 해서 도어를 처음 열 때 화면이 17초 멈췄다(2026-12-28). false = 그 사이 더 새 요청이 왔거나 껐다 */
export async function showGpuPt(renderer: WebGPURenderer, scene: THREE.Scene, camera: THREE.Camera, exposure: number) {
  const p = make(renderer), id = ++req, live = () => id === req && pt === p;
  await preparePt(scene, p.commonAttributes);
  if (!live() || !await capture(p, scene, camera, live)) return false;
  if (!saved) saved = { tm: renderer.toneMapping, exp: renderer.toneMappingExposure };
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  ready = true;
  // 숨긴 것(닫힌 장 속 옷 · 소품)도 뒤에서 미리 — 도어를 열면 바로 넘길 수 있게
  void preparePt(scene, p.commonAttributes, true);
  return true;
}
export function hideGpuPt(renderer: WebGPURenderer) {
  req++; ready = false;
  if (saved) { renderer.toneMapping = saved.tm; renderer.toneMappingExposure = saved.exp; saved = null; }
}
/** 매 프레임 — 다 쌓이면(6 샘플 + 노이즈 제거) 마지막 그림만 다시 내보낸다 */
export function renderGpuPt() { if (ready) pt?.renderSample(); }
export const gpuPtCamera = () => pt?.updateCamera();
/** 다 그렸는지 — 모든 화소가 샘플을 다 쌓고 노이즈 제거 · 서서히 보이기까지 끝났으면 같은 그림을 다시 내보낼 필요가 없다
 *  (캔버스가 마지막 그림을 그대로 보여 준다). 노이즈 제거 완료는 라이브러리 내부 상태(complete)를 읽는다 */
export function gpuPtDone() {
  const p = pt as any;
  if (!p?._lastSampleCounts) return false;
  return p._lastSampleCounts.min >= p.maxSamples && (!p._denoiser || p._denoiser.complete) && p.fadeState >= 1;
}
/** 경로 추적이 만든 저장 버퍼(BVH · 광선 대기열 · 조명 표) — 라이브러리 dispose 는 이것을 놓지 않는다. three 는 형상에 붙지 않은
 *  저장 버퍼를 스스로 해제하지 않아 정리해도 115MB 가 남았다(실측 2026-11-06). 경로 추적 객체 아래만 훑는다(장면 · 렌더러 · 텍스처는 건드리지 않음) */
function storageBuffersOf(root: unknown): object[] {
  const out = new Set<object>(), seen = new Set<object>();
  const walk = (o: any, depth: number) => {
    if (!o || typeof o !== 'object' || seen.has(o) || depth > 10) return;
    seen.add(o);
    if (o.isStorageBufferAttribute || o.isStorageInstancedBufferAttribute) { out.add(o); return; }
    if (o.isObject3D || o.isTexture || o.isRenderTarget || o.isRenderer || o.isWebGPURenderer || o.isBufferGeometry || o.isMaterial && o !== (root as any).material || ArrayBuffer.isView(o) || o instanceof ArrayBuffer || o instanceof Node) return;
    if (o instanceof Map || o instanceof Set) { for (const v of o.values()) walk(v, depth + 1); return; }
    for (const k of Object.keys(o)) if (k !== '_renderer' && k !== 'renderer' && k !== '_scene' && k !== 'scene') walk(o[k], depth + 1);
  };
  walk(root, 0);
  return [...out];
}
/** 경로 추적을 통째로 놓는다(BVH · 텍스처 묶음 · OIDN 신경망 · FSR · 저장 버퍼) — 끄고 한동안 다시 안 켤 때. 다시 켜면 처음부터 */
export function disposeGpuPt() {
  if (!pt) return;
  req++; ready = false; dropPt();
  const bufs = storageBuffersOf(pt);
  try { pt.dispose(); } catch (e) { console.warn('[경로 추적] 정리', e); }
  const attrs = (owner as any)?._attributes;
  if (attrs) for (const b of bufs) { try { attrs.delete(b); } catch { /* 이미 놓음 */ } }
  pt = null; den = null;
  if ((window as any).__gpupt) delete (window as any).__gpupt;
}
