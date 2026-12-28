// 실시간(기본) 화면 렌더러 — 기본 WebGPU: 화면 AO(GTAO) + TRAA(시간 누적 안티앨리어싱) + 공간감·색 보정.
// ?webgl 이면 예전 WebGL: GTAO + SMAA (WebGPU 가 없거나 비교할 때).
//
// 화면 간접광(SSGI) · 화면 반사(SSR) · 노이즈 제거 · 빛 번짐(블룸) · 바닥 반사 · 접촉 그림자(SSS)는 지웠다(사용자 2026-12-22
// 「적용 전후 비교가 크게 차이 없으면 해당 기능을 삭제하자」) — 여섯 시점에서 켜고 끈 화면 차이가 평균 0.1~0.7/255 인데 후처리 GPU 시간의 대부분이었다.
// 간접광은 라이트맵 · 실내 환경맵이 담는다.
//
// GTAO 는 매 프레임 샘플 방향을 돌려 가며 TRAA 가 쌓아 노이즈를 지운다 — 멈춘 뒤에도 settleFrames 만큼 더 그려야 깨끗해진다.
// 후처리 값(PostSettings)은 화면의 「후처리」 메뉴에서 바꾸고, 이 브라우저에 기억한다
import * as THREE from 'three';
import { WebGPURenderer, RenderPipeline, PMREMGenerator as GPUPMREMGenerator, RectAreaLightNode } from 'three/webgpu';
import {
  pass, mrt, output, normalView, packNormalToRGB, unpackRGBToNormal, sample, velocity, vec4,
  uniform, float, renderOutput, saturation, screenUV, smoothstep, materialMetalness, abs, step, mix,
  vec3, getViewPosition, cameraProjectionMatrixInverse, cameraWorldMatrix,
} from 'three/tsl';
import { warmParallel, atDepth, passDepth } from './warm';
import { devlog } from '../devlog';
import { traa } from 'three/addons/tsl/display/TRAANode.js';
import { ao as gtaoNode } from 'three/addons/tsl/display/GTAONode.js';
import { RectAreaLightTexturesLib } from 'three/addons/lights/RectAreaLightTexturesLib.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { installPrep } from './prep';
import { guarded } from './guard';

export type ToneMap = 'agx' | 'neutral' | 'aces';
export type PostSettings = {
  /** 화면 AO(GTAO) — 켜기 · 세기 · 반경(m) · 샘플 수(성능 단계가 정한다) */
  aoOn: boolean; ao: number; aoRadius: number; aoSamples: number;
  traa: boolean;
  toneMapping: ToneMap; exposure: number; contrast: number; saturation: number; vignette: number;
  /** 창밖 환경맵 — off = 단색 하늘, sky = 기본 하늘(구름), 그 외 = Poly Haven CC0 풍경 HDRI */
  outside: 'off' | 'sky' | 'park' | 'city' | 'river' | 'skyline';
  /** 창밖 풍경 돌리기(도) */
  outsideRot: number;
  /** 카메라 — 화각(세로, 도) · 회전(고개 돌리기)·확대(휠)·이동(오른쪽 끌기) 속도 배율 · 관성 */
  camFov: number; camRot: number; camZoom: number; camPan: number; camDamping: boolean;
  /** 회전 방향 — false = 마우스 방향으로 고개, true = 화면을 잡아끄는 반대 방향 */
  camGrab: boolean;
  /** 공간 라이트맵(spaceao.ts) — 켜기 · 세기 */
  spaceAO: boolean; spaceLMStr: number;
  /** 공간 라이트맵이 덮는 벽·바닥·천장에도 화면 AO 를 남길지 — 끄면(기본) 라이트맵만, 켜면 라이트맵 위에 화면 AO 도 */
  spaceKeepAO: boolean;
  /** 공간감 — 창에서 멀수록 · 창을 등진 면(창 옆 벽)일수록 어둡게(0 = 끔). 천장 조명·환경광처럼 고르게 비추는 빛이 창 쪽 밝기 흐름을 지워 깊이가 약했다 */
  depthFx: number;
  /** 상판 반사 배율 — 상판 종류마다 정한 세기에 곱한다(마블 0.35 · HS스톤 0.2 · 테라조 0.15 …, 0 = 끔). 방을 한 번 더 그린다 */
  counterRefl: number;
};
/** 기본값 — 실사(MuTracer) 기준 사진에 맞춘 값(2026-10-29) */
export const POST_DEFAULTS: PostSettings = {
  // 기본값 = 사용자가 후처리 메뉴에서 맞춘 값 그대로(사용자 지시 2026-11-03 「현재 설정값을 기본값으로, 리셋해도 유지」)
  aoOn: true, ao: 0.7, aoRadius: 0.15, aoSamples: 24,
  traa: true,
  // 노출 배율 — 조명 패널 노출 × 이 값. 실사(AgX)는 ×1.5, 실시간은 같은 AgX 로 1.4 에서 밝기 170(실사 158)이라 1.25
  toneMapping: 'neutral', exposure: 1.5, contrast: 1, saturation: 1, vignette: 0.06,
  // 창밖이 하늘만 보였다 → 풍경 환경맵(사용자 지시 2026-10-30)
  outside: 'sky', outsideRot: -20,
  camFov: 60, camRot: 1, camZoom: 1, camPan: 1, camDamping: true, camGrab: false,
  // 공간 그늘 유지 켬 · 공간감 0.5 — 사용자 PC 설정 그대로(2026-11-11 「PC에서 셋팅한 기준으로 기본 셋팅」, 공간감 2026-12-09 0.45 → 0.5)
  spaceAO: true, spaceLMStr: 1, spaceKeepAO: true, depthFx: 0.5,
  // 상판 반사(사용자 지시 2026-11-06 「대리석 상판들도 텍스쳐에 따라서 반사값을」) — 종류별 세기 그대로(배율 1)
  counterRefl: 1,
};
const TONE: Record<ToneMap, THREE.ToneMapping> = { agx: THREE.AgXToneMapping, neutral: THREE.NeutralToneMapping, aces: THREE.ACESFilmicToneMapping };

export type RasterRenderer = THREE.WebGLRenderer | WebGPURenderer;
export type RasterDebug = 'off' | 'ao' | 'flat' | 'flatao';
export interface Raster {
  kind: 'webgpu' | 'webgl';
  renderer: RasterRenderer;
  /** 실내 환경맵(큐브) → 환경광 — 렌더러마다 PMREM 이 따로다 */
  pmremFromCubemap(cube: THREE.CubeTexture, target: THREE.RenderTarget | null): THREE.RenderTarget;
  /** WebGPU 는 장치 준비가 비동기 — 끝나기 전엔 그리지 않는다 */
  ready: boolean;
  init(): Promise<void>;
  setSize(w: number, h: number): void;
  render(): void;
  /** 멈춘 뒤 더 그릴 프레임 수 — 시간 누적(TRAA·GTAO)이 수렴하도록. WebGL(GTAO)은 0 */
  settleFrames: number;
  post: PostSettings;
  /** 보기 점검용 출력 — ao: 화면 AO 만(흑백) · flat: 장면 색 그대로(후처리 빛 없음) · flatao: 장면 색 × AO. WebGPU 만 */
  setDebug?(d: RasterDebug): void;
  /** 이 렌더러가 반영하는 후처리 항목 — 나머지는 메뉴에서 끈다 */
  supports: ReadonlySet<keyof PostSettings>;
  setPost(p: Partial<PostSettings>): void;
  /** 공간감 기준 창 — 창 면 가운데 c · 방 안쪽 법선 n · 창에서 맞은편 벽까지 거리 depth(m). null = 창 없음(효과 끔) */
  setWindow(w: { c: number[]; n: number[]; depth: number } | null): void;
  /** 셰이더 · 파이프라인 미리 짓기(WebGPU) — 장면 그리기 패스와 같은 대상 · MRT 로, 물체마다 쉬어 가며(three compileAsync) */
  warm?(cam?: THREE.Camera): Promise<void>;
}

const params = new URLSearchParams(location.search);
/** 후처리 저장 — 키 고정(새 항목만 기본값으로 채운다). 예전 키(v2 → v1 · 붙박이장 플래너에서 옮겨 온 값)는 처음 한 번 가져온다 */
const POST_KEY = 'kitchen-planner.post';
const POST_OLD = ['kitchen-planner.post.v2', 'kitchen-planner.post.v1'];
function loadPost(): PostSettings {
  try {
    let raw = localStorage.getItem(POST_KEY);
    if (!raw) for (const k of POST_OLD) { raw = localStorage.getItem(k); if (raw) { localStorage.setItem(POST_KEY, raw); break; } }
    const saved = JSON.parse(raw || '{}');
    // 예전 「간접광 · AO」 끔은 이제 AO 끔
    if (saved.aoOn == null && saved.ssgi === false) saved.aoOn = false;
    // 지금 쓰는 항목만 읽는다 — 지운 효과(화면 반사 · 간접광 · 블룸 …)의 값이 예전 저장에 남아 있어도 무시
    for (const k of Object.keys(saved)) if (!(k in POST_DEFAULTS)) delete saved[k];
    return { ...POST_DEFAULTS, ...saved };
  } catch { return { ...POST_DEFAULTS }; }
}
function savePost(p: PostSettings) {
  try { localStorage.setItem(POST_KEY, JSON.stringify(p)); } catch { /* 저장 못 해도 이번 화면엔 반영된다 */ }
}

export function createRaster(scene: THREE.Scene, camera: THREE.PerspectiveCamera): Raster {
  return params.has('webgl') ? webgl(scene, camera) : webgpu(scene, camera);
}

/** 셰이더 캐시 붙잡기 — three 는 같은 셰이더를 쓰던 마지막 물체가 버려지면 그 셰이더 캐시도 지운다.
 *  장·방을 고칠 때마다 옛 것을 버리고 새로 만드므로, 새 것의 모든 재질을 메인 화면·환경맵 12면·그림자마다 처음부터 다시 지었다
 *  (실측 2026-11-02: 도어 색 한 번에 1.7초 + 0.9초 멈춤 → 붙잡으면 환경맵 0.07초).
 *  버려지는 셰이더를 최근 쓴 순서로 KEEP 개까지 붙잡는다 — 거울 반사처럼 만들 때마다 새로 생기는 셰이더(편집마다 몇 개)가 끝없이 쌓이지 않게 */
function keepShaderCache(renderer: WebGPURenderer, KEEP = 600) {
  // ① 노드 셰이더(JS 에서 짓는 셰이더 코드)
  const nodes = (renderer as any)._nodes;
  const keptStates = new Map<any, unknown>();                  // 붙잡은 상태 → 캐시 키 (넣은 순서 = 오래된 순)
  const del = nodes.delete.bind(nodes);
  nodes.delete = (o: any) => {
    const s = o?.isRenderObject ? nodes.get(o).nodeBuilderState : undefined;
    if (s) {
      if (keptStates.has(s)) keptStates.delete(s); else s.usedTimes++;
      keptStates.set(s, nodes.getForRenderCacheKey(o));
      for (const [old, key] of keptStates) {
        if (keptStates.size <= KEEP) break;
        keptStates.delete(old);
        if (--old.usedTimes === 0) nodes.nodeBuilderCache.delete(key);
      }
    }
    return del(o);
  };
  // ② GPU 파이프라인(그래픽카드가 컴파일한 셰이더) — 같은 식으로 버려졌다 다시 컴파일돼 화면이 JS 밖에서 멈췄다
  const pipes = (renderer as any)._pipelines;
  const keptPipes = new Set<any>();
  const pdel = pipes.delete.bind(pipes);
  pipes.delete = (o: any) => {
    const p = pipes.get(o).pipeline;
    if (p && !p.isComputePipeline) {
      if (keptPipes.has(p)) keptPipes.delete(p);
      else { p.usedTimes++; p.vertexProgram.usedTimes++; p.fragmentProgram.usedTimes++; }
      keptPipes.add(p);
      for (const old of keptPipes) {
        if (keptPipes.size <= KEEP) break;
        keptPipes.delete(old);
        if (--old.usedTimes === 0) pipes._releasePipeline(old);
        for (const pr of [old.vertexProgram, old.fragmentProgram]) if (--pr.usedTimes === 0) pipes._releaseProgram(pr);
      }
    }
    return pdel(o);
  };
}

/** 버퍼 크기 한도를 그래픽 카드가 되는 만큼 올려 달라고 한다. 말하지 않으면 WebGPU 기본(버퍼 256MB · 묶음 128MB)으로 막혀, 붙박이장 도어를 다 열고
 *  ④ 경로 추적을 켜면(형상 한 버퍼 312MB) 화면이 까맣게 나왔다(2026-12-28). 1GB 까지만 — 한도일 뿐 메모리를 미리 잡지 않는다 */
async function raiseLimits(renderer: WebGPURenderer) {
  const p = (renderer.backend as any).parameters;
  const a = await navigator.gpu?.requestAdapter({ powerPreference: p?.powerPreference, featureLevel: 'compatibility' } as GPURequestAdapterOptions).catch(() => null);
  if (!p || !a) return;
  const GB = 2 ** 30;
  p.requiredLimits = { ...p.requiredLimits, maxBufferSize: Math.min(GB, a.limits.maxBufferSize), maxStorageBufferBindingSize: Math.min(GB, a.limits.maxStorageBufferBindingSize) };
}

function webgpu(scene: THREE.Scene, camera: THREE.PerspectiveCamera): Raster {
  // ?gputime — 프레임 GPU 시간 측정(타임스탬프 쿼리). 성능 비교·최적화 시험용
  // 고성능 그래픽 카드 — 노트북(내장 + 외장)에서 외장을 쓰게. 성능 단계 자동 판정도 이 렌더러가 실제로 쓰는 카드를 본다(main detectQuality)
  const renderer = new WebGPURenderer({ antialias: false, powerPreference: 'high-performance', trackTimestamp: params.has('gputime') });
  RectAreaLightNode.setLTC(RectAreaLightTexturesLib.init());
  installPrep(renderer);   // 그릴 때마다 물체가 그려지는 자리를 적어 둔다 — 재질을 바꿔 끼우기 전에 미리 짓기(render/prep.ts)
  const post = loadPost();
  renderer.toneMapping = TONE[post.toneMapping];
  let pmrem: GPUPMREMGenerator | null = null;
  let pipeline: RenderPipeline | null = null;
  let gtao: any = null;
  let rebuild = () => {};
  let debug: RasterDebug = 'off';
  let scenePassRef: any = null;
  // 색 보정은 톤매핑 뒤(화면 색) — 값만 바뀌면 그래프를 다시 만들지 않는다
  const u = { contrast: uniform(post.contrast), saturation: uniform(post.saturation), vignette: uniform(post.vignette) };
  const gtaoMix = uniform(Math.min(1, post.ao));   // GTAO 를 섞는 세기(AO 세기 슬라이더)
  // 공간감 — 창 면(점·안쪽 법선)·방 깊이·세기
  const winP = uniform(new THREE.Vector3()), winN = uniform(new THREE.Vector3(0, 0, 1)), winDepth = uniform(3), winOn = uniform(0), depthAmt = uniform(post.depthFx);
  const spaceAOOff = uniform(post.spaceAO && !post.spaceKeepAO ? 1 : 0);   // 라이트맵 자리에서 화면 AO 를 끄는지(메뉴 체크)
  const applyAO = () => {
    gtaoMix.value = Math.min(1, post.ao);
    if (gtao) { gtao.radius.value = post.aoRadius; gtao.samples.value = post.aoSamples; }
  };
  const me: Raster = {
    kind: 'webgpu', renderer, ready: false, settleFrames: 48, post,
    supports: new Set(Object.keys(POST_DEFAULTS) as (keyof PostSettings)[]),
    async init() {
      await raiseLimits(renderer);
      await renderer.init();
      keepShaderCache(renderer);         // 노드 관리자는 init 안에서 생긴다
      pmrem = new GPUPMREMGenerator(renderer);
      // 장면 한 번 그리기 — 색·깊이·법선·움직임(TRAA)을 함께
      const scenePass = pass(scene, camera);
      scenePassRef = scenePass;
      // 금속성은 법선 a 에 — 라이트맵 자리 표시(1/255, spaceao.ts)를 읽는다
      scenePass.setMRT(mrt({ output, normal: vec4(packNormalToRGB(normalView).rgb, materialMetalness), velocity }));
      const color = scenePass.getTextureNode('output');
      const depth = scenePass.getTextureNode('depth');
      const normalTex = scenePass.getTextureNode('normal');
      const vel = scenePass.getTextureNode('velocity');
      // 법선은 8비트로 충분 — 화면 크기 버퍼 대역폭을 줄인다(three 공식 예제와 같음)
      scenePass.getTexture('normal').type = THREE.UnsignedByteType;
      const sceneNormal = sample((uv: any) => unpackRGBToNormal(normalTex.sample(uv).rgb));
      // 화면 AO 를 남길 정도 — 라이트맵이 덮는 공간에서 메뉴 체크(spaceKeepAO)를 끄면 0(그늘 = 1)
      const keepA = float(1).sub(spaceAOOff.mul(step(abs(normalTex.a.sub(1 / 255)), 0.5 / 255)));
      // 노드는 쓸 때 처음 한 번 만든다(GTAO 는 버퍼를 가진다)
      const cache = new Map<string, any>();
      const once = (k: string, make: () => any) => cache.get(k) ?? cache.set(k, make()).get(k);
      // GTAO — 깨끗한 AO(세기 = AO 슬라이더로 섞는다)
      const gtaoAO = () => once('gtao', () => {
        const n: any = gtaoNode(depth, sceneNormal, camera);
        n.useTemporalFiltering = true;              // TRAA 와 함께 — 프레임마다 방향을 돌려 쌓는다
        (me as any).gtao = gtao = n; applyAO();
        return float(1).sub(gtaoMix).add(gtaoMix.mul(n.getTextureNode().r));
      });
      const beauty = () => post.aoOn ? once('ao', () => vec4(color.rgb.mul(mix(float(1), gtaoAO(), keepA)), color.a)) : color;
      // 켜고 끄는 항목(AO·TRAA·톤매핑)은 그래프를 다시 만든다. TRAA 노드는 버퍼를 가지므로 경우별로 한 번만 만든다
      const traaOf = new Map<any, any>();
      const getTraa = (b: any) => traaOf.get(b) ?? traaOf.set(b, traa(b, depth, vel, camera)).get(b);
      // 공간감(사용자 지시 2026-11-05 「창문에서 멀어지는 쪽이 어두워지고 창 바로 옆 빛이 닿지 않는 곳이 어두워야」) — 화소의 월드 위치·법선으로
      //  ① 창 면에서 방 안쪽으로 멀수록(맞은편 벽에서 최대) ② 창을 등진 면(창이 있는 벽 · 가구 뒷면)일수록 어둡게.
      // 공간 라이트맵만으로는 흐름이 약했다 — 벽 밝기의 절반 이상이 천장 조명·다운라이트·환경광처럼 고르게 비추는 빛이었다(실측: 라이트맵 감마를 키워도 화면 변화 미미)
      // 창 밖(창 면 너머)·배경은 그대로
      const depthFactor = (() => {
        const wp = cameraWorldMatrix.mul(vec4(getViewPosition(screenUV, depth, cameraProjectionMatrixInverse), 1)).xyz;
        const wn = cameraWorldMatrix.mul(vec4(unpackRGBToNormal(normalTex.rgb), 0)).xyz;
        const s = wp.sub(winP).dot(winN);
        const far = smoothstep(0.3, winDepth, s);
        const back = smoothstep(0.2, 0.9, wn.dot(winN));
        const f = float(1).sub(depthAmt.mul(0.6).mul(far)).mul(float(1).sub(depthAmt.mul(0.45).mul(back)));
        return mix(float(1), f, winOn.mul(step(-0.05, s)).mul(step(depth, 0.99999)));
      })();
      pipeline = new RenderPipeline(renderer);
      pipeline.outputColorTransform = false;       // 톤매핑은 아래 renderOutput 에서 — 그 뒤에 색 보정
      rebuild = () => {
        // 보기 점검(라이트맵만 · AO만 …) — 공간감은 빼고 장면 색 · AO 만
        const input = debug === 'ao' ? once('dbg-ao', () => vec4(vec3(gtaoAO()), float(1)))
          : debug === 'flat' ? color
          : debug === 'flatao' ? once('dbg-flatao', () => vec4(color.rgb.mul(gtaoAO()), color.a))
          : beauty();
        if (post.traa) for (const [b, t] of traaOf) if (b !== input) { t.dispose(); traaOf.delete(b); }
        let c: any = post.traa ? getTraa(input) : input;
        if (debug === 'off') c = vec4(c.rgb.mul(depthFactor), c.a);
        const shown: any = renderOutput(c);          // 렌더러의 톤매핑·노출 → sRGB
        let rgb = saturation(shown.rgb, u.saturation);
        rgb = rgb.sub(0.5).mul(u.contrast).add(0.5);
        const d = screenUV.sub(0.5).length().mul(1.4142);
        rgb = rgb.mul(float(1).sub(u.vignette.mul(smoothstep(0.35, 1.0, d))));
        pipeline!.outputNode = vec4(rgb.clamp(0, 1), shown.a);
        pipeline!.needsUpdate = true;
      };
      rebuild();
      me.ready = true;
    },
    pmremFromCubemap(cube, target) {
      return pmrem!.fromCubemap(cube, target as any) as unknown as THREE.RenderTarget;
    },
    setSize(w, h) { renderer.setSize(w, h); },
    // 그리다 예외가 나도 MRT · 톤매핑 · 호출 깊이가 남지 않게(render/guard.ts)
    render() { if (pipeline) guarded(renderer, { scene, camera, undo: () => (velocity as unknown as { setProjectionMatrix(m: null): void }).setProjectionMatrix(null) }, () => pipeline!.render()); },
    setDebug(d) { if (d === debug) return; debug = d; rebuild?.(); },
    async warm(cam) {
      if (!scenePassRef) return;
      // 장면 패스의 대상 · MRT 로(PassNode.compileAsync 와 같음) — three 는 셰이더를 지을 때(비동기) 렌더러의 지금 대상 · MRT 를 읽으므로 다 지을 때까지 그대로 둔다.
      //   시작 직후 되돌렸더니 MRT 없는 셰이더가 지어져 파이프라인 오류(「Color target has no corresponding fragment stage output」)가 났다(2026-12-03).
      //   cam — 집 전체가 들어오는 카메라(화면 카메라는 시야 밖 물체를 빼 그 물체는 나중에 그 자리에서 짓는다). 짓는 동안 장면은 그리지 않는다(scene.ts warm)
      //   톤매핑 · 출력 색 공간도 그릴 때와 같게 — RenderPipeline.render 는 장면 패스를 톤매핑 없이 · 작업 색 공간으로 그린다(톤매핑은 마지막 출력에서).
      //   렌더러 값(톤매핑 켬)으로 지었더니 셰이더 열쇠가 달라 화면이 처음 그릴 때 큰 셰이더 16개를 다시 지어 2.6초 멈췄다(2026-12-08 실측)
      const rt0 = renderer.getRenderTarget(), mrt0 = renderer.getMRT(), tm0 = renderer.toneMapping, cs0 = renderer.outputColorSpace;
      renderer.setRenderTarget(scenePassRef.renderTarget); renderer.setMRT(scenePassRef._mrt);
      renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.ColorManagement.workingColorSpace;
      //   TRAA 는 장면 패스를 그리는 동안 움직임(velocity) 노드에 흔들기 전 투영 행렬을 넣는다(TRAANode.setViewOffset) — 그러면 셰이더에 행렬 하나가 붙는다.
      //   안 넣고 지으면 다른 셰이더가 된다(같은 날 실측 — 위 톤매핑을 맞춘 뒤에도 16개를 다시 지었다)
      const vel = velocity as unknown as { setProjectionMatrix(m: THREE.Matrix4 | null): void };
      if (post.traa) vel.setProjectionMatrix(camera.projectionMatrix);
      try { await atDepth(renderer, passDepth(!!post.traa), () => warmParallel(renderer as never, scene, cam ?? camera)); } finally { renderer.setRenderTarget(rt0); renderer.setMRT(mrt0); renderer.toneMapping = tm0; renderer.outputColorSpace = cs0; if (post.traa) vel.setProjectionMatrix(null); }
    },
    setPost(p) {
      const structural = (['aoOn', 'traa', 'toneMapping'] as const).some(k => k in p && p[k] !== post[k]);
      // 무거운 효과가 바뀌면 누가 바꿨는지 개발 기록에 — 노트북에서 「저사양」인데 네 효과가 다시 켜진 경로를 못 찾았다(2026-12-03)
      if (structural) devlog('post-change', { set: Object.fromEntries((['aoOn', 'traa'] as const).filter((k) => k in p && p[k] !== post[k]).map((k) => [k, [post[k], p[k]]])), by: new Error().stack?.split(/\r?\n/).slice(2, 8).map((x) => x.trim().replace(/^at /, '')).join(' < ') });
      Object.assign(post, p);
      renderer.toneMapping = TONE[post.toneMapping];
      spaceAOOff.value = post.spaceAO && !post.spaceKeepAO ? 1 : 0;
      u.contrast.value = post.contrast; u.saturation.value = post.saturation; u.vignette.value = post.vignette;
      depthAmt.value = post.depthFx;
      applyAO();
      if (structural) rebuild();
      savePost(post);
    },
    setWindow(w) {
      winOn.value = w ? 1 : 0;
      if (w) { winP.value.fromArray(w.c); winN.value.fromArray(w.n); winDepth.value = Math.max(0.5, w.depth); }
    },
  };
  return me;
}

function webgl(scene: THREE.Scene, camera: THREE.PerspectiveCamera): Raster {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  RectAreaLightUniformsLib.init();
  const post = loadPost();
  renderer.toneMapping = TONE[post.toneMapping];
  const pmrem = new THREE.PMREMGenerator(renderer);
  // 안티알리아싱 — 후처리(AO)를 거치면 화면이 별도 버퍼에 그려져 renderer 의 antialias 가 안 먹는다. 그 버퍼에 MSAA 4배
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: params.get('msaa') === '0' ? 0 : 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const gtao = new GTAOPass(scene, camera, 1, 1);
  gtao.updateGtaoMaterial({ radius: 0.3, distanceExponent: 1.5, thickness: 1, scale: 0.8, samples: 16 });
  // AO 는 안티알리아싱 없는 깊이·노멀로 계산해 도어 틈(4~5mm)·경계가 점선처럼 반짝였다(AO 끄면 깨끗 — 실측).
  // 노이즈 제거 반경을 넓히고 세기를 낮춘 뒤, 최종 화면에 SMAA 를 한 번 더
  gtao.updatePdMaterial({ radius: 14, lumaPhi: 10, depthPhi: 1, normalPhi: 2 });
  // WebGL 은 AO 만 — 「화면 AO」 켜기 = GTAO 켜기, AO 세기 = 섞는 세기(실사 비교에서 1.0 은 대비가 세져 기본 0.7 ≈ 예전 0.5)
  const applyAO = () => { gtao.enabled = post.aoOn && params.get('ao') !== '0'; gtao.blendIntensity = Math.min(1, post.ao * 0.7); };
  applyAO();
  composer.addPass(gtao);
  composer.addPass(new OutputPass());
  composer.addPass(new SMAAPass());
  return {
    kind: 'webgl', renderer, ready: true, settleFrames: 0, post,
    supports: new Set<keyof PostSettings>(['aoOn', 'ao', 'toneMapping', 'exposure']),
    async init() {},
    pmremFromCubemap(cube, target) { return pmrem.fromCubemap(cube, (target as THREE.WebGLRenderTarget) ?? undefined); },
    setSize(w, h) { renderer.setSize(w, h); composer.setSize(w, h); },
    render() { composer.render(); },
    setPost(p) { Object.assign(post, p); renderer.toneMapping = TONE[post.toneMapping]; applyAO(); savePost(post); },
    setWindow() { /* WebGL 은 공간감 효과 없음 */ },
  };
}
