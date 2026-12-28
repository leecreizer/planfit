// 재질 · 형상을 바꿔 끼우기 전에 셰이더를 미리 짓기 — 화면이 돌아가는 동안에.
//   라이트맵을 단계마다 입힐 때(라이트맵 사본 재질) · 빛 탐침 · 공간 환경맵 사본처럼 재질을 바꿔 끼우면, 그다음 그리기가 바뀐 물체마다
//   셰이더를 그 자리에서 지었다(three NodeBuilder.build — 큰 셰이더 하나 0.3 ~ 0.9초). 라이트맵 1단계를 입힌 직후 2.8초 멈춤의 594 / 674 표본이
//   실내 환경맵을 다시 찍을 때(envFace) 새 재질을 짓는 것이었다(2026-12-08 프로파일 · 사용자 「현재 PC사양이면 고품질에서 버벅이면 안되는거 아니야?」).
//
//   그래서 (1) 그릴 때마다 물체가 어느 자리(화면 패스 · 실내 환경맵 · 공간 환경맵 · 바닥 / 상판 반사 · 그림자)에서 그려지는지 적어 두고
//   (2) 바꾸기 전에 같은 모양의 대역 물체(같은 형상 · 새 재질 · 같은 그림자 설정)로 그 자리마다 셰이더 · 파이프라인을 짓는다.
//   셰이더 캐시 열쇠는 물체가 아니라 재질 · 형상 속성 · 빛 · 자리라서, 지어 두면 진짜 물체가 처음 그릴 때 캐시에서 꺼내 쓴다.
//
//   three 의 compileAsync 를 쓰지 않는 까닭 — 짓는 도중 쉬어 갈 때(yieldToMain) 렌더러의 지금 대상 · MRT 를 다시 읽는데, 그사이 화면이 그려지며
//   대상이 바뀌어 다른 자리용 셰이더가 지어진다. 여기선 짓는 단계(재질 설정 · 꼭짓점 / 조각 셰이더의 세 단계)마다 그 자리의 대상 · MRT 를 걸었다 푼다.
//
//   three 0.186 내부(_objects · _nodes · _pipelines · _bindings · NodeBuilder 단계)를 쓴다 — 없으면 아무것도 안 하고(지금처럼 그릴 때 짓는다) 넘어간다.
import * as THREE from 'three';
import { velocity } from 'three/tsl';
import { NodeMaterial } from 'three/webgpu';

/* eslint-disable @typescript-eslint/no-explicit-any */
type R = any;
/** 그려진 자리 하나 — 같은 물체라도 자리마다 셰이더(출력 · MRT · 톤매핑)와 파이프라인(대상 형식 · 표본 수)이 다르다 */
type Spot = {
  scene: THREE.Scene; camera: THREE.Camera; lights: unknown; clip: unknown; pass: string | null | undefined;
  rc: { id: number }; rt: THREE.RenderTarget | null; face: number; mip: number; mrt: unknown; tm: THREE.ToneMapping; cs: string; vel: THREE.Matrix4 | null;
  /** 그림자 패스(장면 덮어쓰기 재질) — 작은 깊이 셰이더라 미리 짓지 않는다 */ shadow: boolean; /** 마지막으로 그린 때 */ at: number;
};
/** 자리가 아직 쓰이나 — 그 물체가 그 자리의 마지막 그리기에 들어 있었으면(LAST_MS 안) 쓰인다. 화면은 다 그려지면 더 그리지 않아
 *  (가만히 둔 화면) 「최근 2분 안에 그렸나」로 가르면 빛 탐침 때(열고 2분 남짓) 화면 · 바닥 반사 자리가 다 빠져 적용 순간 36개를 그 자리에서
 *  지었다(2026-12-08 실측 — 7초 멈춤). 그 자리 자체를 DEAD_MS 동안 안 썼으면(창 크기를 바꿔 새로 만든 대상 등) 버린다 */
const LAST_MS = 1000, DEAD_MS = 30 * 60000;
const rcLast = new WeakMap<object, number>();
// 환경맵(큐브)은 여섯 면을 프레임마다 한 면씩 · 공간마다 돌아가며 찍어, 물체가 보인 면과 마지막 면 사이가 1초를 쉽게 넘는다 — 다음에 찍을 때 또 그려지니 그 자리는 늘 쓰이는 것으로
const cube = (s: Spot) => (s.rt as { isCubeRenderTarget?: boolean; isWebGLCubeRenderTarget?: boolean } | null)?.isCubeRenderTarget === true || (s.rt as { isWebGLCubeRenderTarget?: boolean } | null)?.isWebGLCubeRenderTarget === true;
const live = (s: Spot, now: number) => { const last = rcLast.get(s.rc) ?? s.at; return !s.shadow && !(s.rt && deadRT.has(s.rt)) && now - last < DEAD_MS && (cube(s) || last - s.at < LAST_MS); };
/** 그 물체가 지금 그려지는 자리들(빈 글자 = 안 그려진다) — 미리 지을 대표를 고를 때 열쇠에 넣는다. 같은 사본을 여러 물체가 쓸 때
 *  실내 환경맵에서만 그려지는 물체를 대표로 고르면 화면 · 바닥 반사 자리는 못 지어 적용 순간 그 자리에서 지었다(2026-12-08 실측) */
export function drawnAt(o: THREE.Object3D): string {
  const m = spotsOf.get(o), now = performance.now();
  if (!m) return '';
  const ids: string[] = [];
  for (const s of m.values()) if (live(s, now)) ids.push(`${s.rc.id}${s.pass ?? ''}`);
  return ids.sort().join(',');
}

const spotsOf = new WeakMap<THREE.Object3D, Map<unknown, Spot>>();
const vel = velocity as unknown as { projectionMatrix: THREE.Matrix4 | null; setProjectionMatrix(m: THREE.Matrix4 | null): void };
let rr: R = null;

/** 한 번도 준비(초기화)되지 않은 그리기 단위를 버릴 때 공용 묶음의 사용 횟수를 내리지 않게.
 *  three 0.186 Bindings.deleteForRender 는 준비된 적 없는 단위여도 묶음마다 사용 횟수를 하나 내린다(올리는 건 getForRender 에서 준비할 때뿐). 단위만 만들고 준비하지 않은
 *  대역(셰이더가 겹쳐 건너뛴 것 · 짓는 사이 재질이 바뀐 것)이 재질과 함께 버려지면 횟수가 일찍 0 이 돼, 다른 물체가 쓰는 유니폼 버퍼까지 지워졌다 —
 *  다음 그리기에서 「writeBuffer … parameter 1 is not of type 'GPUBuffer'」 예외(2026-12-08 ~ 09 다섯 번, 2026-12-22 재현: 재질 32개를 버리면 쓰는 묶음 3개가 지워짐).
 *  three compileAsync 도 단위를 만들고 기다리는 사이 재질이 버려지면 같은 일이 난다 — 그래서 여기 한 곳에서 막는다 */
export function guardBindings(r: R): void {
  const b = r._bindings;
  if (!b || typeof b.deleteForRender !== 'function' || b.__guard) return;
  b.__guard = true;
  const del = b.deleteForRender;
  b.deleteForRender = function (this: R, ro: unknown) { if (this.get(ro).initialized === true) del.call(this, ro); else this.delete(ro); };
}

/** 환경맵이 다른 재질은 다른 셰이더로 — three 0.186 은 셰이더 열쇠에 환경맵의 종류(mapping)만 넣는데, 환경맵 텍스처는 처음 지은 재질 것이 셰이더 상태에 박힌다(EnvironmentNode 의
 *  pmremTexture(value)). 그래서 공간마다 환경맵이 다른 재질끼리 같은 상태를 나눠 쓰면 먼저 지은 쪽 반사가 나왔다(2026-12-22 — 부엌 수전에 어두운 욕실이 비쳐 검게) */
function keyEnvMap(proto: R): void {
  if (!proto || proto.__envKey) return;
  proto.__envKey = true;
  const key = proto.customProgramCacheKey;
  proto.customProgramCacheKey = function (this: { envMap?: THREE.Texture | null }) { const k = key.call(this); return this.envMap ? `${k}|env${this.envMap.id}` : k; };
}

/** 그릴 때마다 자리를 적는다 — renderer.renderObject 를 감싼다. 그리기 함수(setRenderObjectFunction)로 달면 장면 패스 · 반사처럼
 *  렌더러 상태를 비우고 그리는 곳(three resetRendererState — 그리기 함수를 null 로)에서 빠져 실내 환경맵 자리만 적혔다(2026-12-08).
 *  그리기 함수가 null 이면 three 는 renderer.renderObject 를 부르므로 감싸면 모든 자리에서 적힌다. 미리 짓는 중(compileAsync · 여기 prepSwap)은 적지 않는다 */
export function installPrep(renderer: unknown): boolean {
  const r = renderer as R;
  if (!r || typeof r.renderObject !== 'function' || r.__prep) return false;
  rr = r; r.__prep = true;
  keyEnvMap(THREE.Material.prototype); keyEnvMap(NodeMaterial.prototype);
  // three 의 바인딩 · 그리기 단위는 init 뒤에 생긴다 — 첫 그리기 전에 건다
  const init = r.init;
  if (r._bindings) guardBindings(r); else if (typeof init === 'function') r.init = async function (this: R, ...a: unknown[]) { const v = await init.apply(this, a); guardBindings(this); return v; };
  const base = r.renderObject;
  r.renderObject = function (this: R, object: THREE.Object3D, scene: THREE.Scene, camera: THREE.Camera, geometry: unknown, material: unknown,
    group: unknown, lights: unknown, clip: unknown, pass?: string | null) {
    const rc = this._currentRenderContext;
    if (rc && this._compilationPromises === null) {
      let m = spotsOf.get(object);
      if (!m) spotsOf.set(object, (m = new Map()));
      const k = pass == null ? rc : `${rc.id}|${pass}`;
      const s = m.get(k);
      const at = performance.now();
      rcLast.set(rc, at);
      const rt = this.getRenderTarget() as THREE.RenderTarget | null;
      if (rt) { watchRT(rt); deadRT.delete(rt); }   // 크기를 바꾸면(setSize) 버렸다가 같은 것을 다시 쓴다 — 그려지고 있으면 살아 있다
      if (!s) m.set(k, { scene, camera, lights, clip, pass, rc, rt: this.getRenderTarget(), face: this.getActiveCubeFace(), mip: this.getActiveMipmapLevel(), mrt: this.getMRT(), tm: this.toneMapping, cs: this.outputColorSpace, vel: vel.projectionMatrix, shadow: !!scene.overrideMaterial, at });
      else { s.rt = rt; s.scene = scene; s.camera = camera; s.lights = lights; s.clip = clip; s.at = at; }
    }
    return base.call(this, object, scene, camera, geometry, material, group, lights, clip, pass);
  };
  return true;
}

/** 그 자리의 렌더러 상태를 걸고 f 를 부른 뒤 되돌린다(동기 — 사이에 그리기가 끼지 않는다) */
function pinned<T>(r: R, s: Spot, f: () => T): T {
  const rt0 = r.getRenderTarget(), face0 = r.getActiveCubeFace(), mip0 = r.getActiveMipmapLevel(), mrt0 = r.getMRT(), tm0 = r.toneMapping, cs0 = r.outputColorSpace;
  const rc0 = r._currentRenderContext, vel0 = vel.projectionMatrix;
  r.setRenderTarget(s.rt, s.face, s.mip); r.setMRT(s.mrt); r.toneMapping = s.tm; r.outputColorSpace = s.cs; r._currentRenderContext = s.rc;
  vel.setProjectionMatrix(s.vel ? s.vel : null);
  try { return f(); } finally {
    r.setRenderTarget(rt0, face0, mip0); r.setMRT(mrt0); r.toneMapping = tm0; r.outputColorSpace = cs0; r._currentRenderContext = rc0; vel.setProjectionMatrix(vel0);
  }
}

/** 화면에 차례를 넘긴다 — 한 프레임에 한 조각만 */
// 한 조각 짓고 화면 한 장 그릴 틈을 준다. 창이 가려져 크롬이 그리기를 초당 1장으로 낮추거나 탭이 숨으면 requestAnimationFrame 만 기다리다
//   라이트맵 사본 15개 짓기가 4초 → 119초로 늘고 그동안 굽기도 멈췄다(2026-12-08 실측) — 그릴 일이 없으면 오래 기다리지 않는다
const yieldCh = new MessageChannel(), yieldWait: (() => void)[] = [];
yieldCh.port1.onmessage = () => yieldWait.shift()?.();
export const nextFrame = () => new Promise<void>((ok) => {
  let done = false;
  const go = () => { if (done) return; done = true; yieldWait.push(ok); yieldCh.port2.postMessage(0); };
  requestAnimationFrame(go);
  if (document.hidden) go(); else setTimeout(go, 50);
});

/** 한 프레임에 SLICE_MS 만큼 몰아 하고 넘긴다 — 단계마다 한 프레임씩 쉬었더니 셰이더 127개에 29초가 걸려 라이트맵이 27초 → 47초로 밀렸다(2026-12-22 실측) */
const SLICE_MS = 10;
let sliceAt = 0;
const pause = async () => { if (performance.now() - sliceAt < SLICE_MS) return; await nextFrame(); sliceAt = performance.now(); };
/** 급한 것 먼저 — 라이트맵 · 빛 탐침(0)을 짓는 동안 공간 환경맵 사본(1)은 기다린다. 숫자 = 지금 짓고 있는 일 수 */
const busy = [0, 0];
/** 동시에 맡길 GPU 파이프라인 수 — 하나씩 기다리면 GPU 프로세스가 놀았다 */
const LANES = 4;
/** 버린 렌더 타깃 — 효과를 바꾸면 장면 패스의 대상이 새로 생긴다. 버린 대상으로 지으면 깊이 형식이 없어 파이프라인 오류가 났다(2026-12-22 실측) */
const deadRT = new WeakSet<object>(), watchedRT = new WeakSet<object>();
const watchRT = (t: THREE.RenderTarget | null) => { if (!t || watchedRT.has(t)) return; watchedRT.add(t); t.addEventListener('dispose', () => deadRT.add(t)); };

/** 재질의 그림 · 값을 가리키는 노드(MaterialReferenceNode)를 지금 짓는 재질로 되돌린다. three 는 이 노드 하나를 모든 재질이 돌려 쓰며 그릴 때마다 가리키는 재질을 바꾼다 —
 *  쉬어 가는 사이 화면이 다른 물체를 그리면 라이트맵 자리의 그림이 바뀌어(1×1 빛 탐침 ↔ 공간 라이트맵), 샘플러 없이 묶음을 만들고 셰이더에는 샘플러를 적었다
 *  (2026-12-22 「Binding doesn't exist」 — 처음 굽기의 마지막 단계와 빛 탐침 짓기가 겹치면 거의 매번) */
const aim = (nb: any) => { for (const n of nb.nodes) if (n.isMaterialReferenceNode && n.node) { n.updateReference(nb); n.updateValue(); } };
/** 셰이더 하나를 단계마다 쉬어 가며 짓는다(three NodeBuilder.buildAsync 와 같은 순서 — 단계마다 자리 상태를 건다) */
/** 짓는 동안 재질 · 빛 · 환경이 바뀌었나 — 쉬어 가는 사이 재질이 바뀌면 앞 단계와 뒤 단계가 다른 재질로 지어져 바인딩이 어긋난
 *  셰이더가 나왔다(2026-12-08 「Async render pipeline creation failed … Binding doesn't exist」 — 그 물체가 안 그려질 수 있다). 바뀌었으면 버린다 */
const stamp = (ro: any) => `${ro.material.version}|${ro.getMaterialCacheKey?.() ?? ''}|${ro.getDynamicCacheKey?.() ?? ''}`;
async function buildPinned(r: R, s: Spot, ro: any): Promise<boolean> {
  const nodes = r._nodes, key = nodes.getForRenderCacheKey(ro), st0 = stamp(ro);
  if (nodes.nodeBuilderCache.has(key)) return true;
  let nb = nodes._createNodeBuilder(ro, ro.material);
  try {
    pinned(r, s, () => nb.prebuild());
    for (const stage of ['setup', 'analyze', 'generate']) {
      // 순서는 three 와 같이 조각 → 꼭짓점(constants.js shaderStages). 거꾸로 돌렸더니 꼭짓점 셰이더가 위치(positionLocal)를 정하기 전에 월드 위치를 계산해
      //   햇빛 · 그림자 · 무늬가 틀어졌다(2026-12-22 — 벽에 드는 햇빛이 없어지고 하부장 옆판이 하얗게)
      for (const sh of ['fragment', 'vertex']) {
        await pause();
        if (s.rt && deadRT.has(s.rt)) return false;
        if (nodes.nodeBuilderCache.has(key)) return true;   // 그사이 그리기가 먼저 지었다
        if (stamp(ro) !== st0) return false;
        pinned(r, s, () => {
          aim(nb);
          nb.setBuildStage(stage);
          if (sh === 'fragment' && nb.context.position && nb.context.position.isNode) nb.flowNodeFromShaderStage('vertex', nb.context.position);
          nb.setShaderStage(sh);
          for (const n of nb.flowNodes[sh]) { if (stage === 'generate') nb.flowNode(n); else n.build(nb); }
        });
      }
    }
    await pause();
    if (nodes.nodeBuilderCache.has(key)) return true;
    if (stamp(ro) !== st0) return false;
    pinned(r, s, () => { aim(nb); nb.setBuildStage(null); nb.setShaderStage(null); nb.buildCode(); nb.buildUpdateNodes(); });
  } catch (e) {
    console.warn('[미리 짓기] 셰이더 짓기 실패 — 그릴 때 짓는다', e);
    nb = null;
  }
  if (!nb) return false;
  if (nodes.nodeBuilderCache.has(key)) return true;
  const st = nodes._createNodeBuilderState(nb);
  nodes.nodeBuilderCache.set(key, st);
  st.usedTimes++;
  nodes.get(ro).nodeBuilderState = st;
  return true;
}

/** 쓰지 않을 그리기 단위를 바로 버린다 — 두면 재질을 버릴 때까지 three 가 잡고 있다(_renderObjects) */
const drop = (r: R, ro: any) => { if (r._bindings.get(ro).initialized !== true) ro.dispose(); };

/** ?noprep — 미리 짓지 않고 그릴 때 짓는다(멈춤 비교 시험용) */
const NOPREP = typeof location !== 'undefined' && new URLSearchParams(location.search).has('noprep');

export type PrepItem = { obj: THREE.Object3D; material: THREE.Material | THREE.Material[]; geometry?: THREE.BufferGeometry };

/** 바꿔 끼울 재질(· 형상)을 그 물체가 그려지던 자리마다 미리 짓는다. 끝나면 지은 셰이더 수 · 걸린 시간.
 *  한 번도 그려진 적 없는 물체는 건너뛴다(그릴 때 짓는다). 대역 물체는 진짜 물체가 캐시를 잡은 뒤 놓는다 */
export async function prepSwap(items: PrepItem[], alive: () => boolean = () => true, prio: 0 | 1 = 0): Promise<{ built: number; ms: number }> {
  const r = rr, t0 = performance.now();
  if (NOPREP || !r || !r._objects || !r._nodes || !r._pipelines || !r._bindings || !r._geometries || typeof r._createObjectPipeline !== 'function') return { built: 0, ms: 0 };
  const proxies: THREE.Object3D[] = [], done = new Set<string>();
  const flying = new Set<Promise<unknown>>();
  let built = 0;
  busy[prio]++;
  try {
    for (const it of items) {
      const spots = spotsOf.get(it.obj);
      if (!spots?.size) continue;
      const src = it.obj as THREE.Mesh, geo = it.geometry ?? src.geometry;
      if (it.material === src.material && geo === src.geometry) continue;   // 이미 그렇게 그려지고 있다
      const mats = Array.isArray(it.material) ? it.material : [it.material];
      const p = new THREE.Mesh(geo, it.material);
      p.matrixAutoUpdate = false; p.matrixWorld.copy(src.matrixWorld);
      p.castShadow = src.castShadow; p.receiveShadow = src.receiveShadow; p.layers.mask = src.layers.mask;
      proxies.push(p);
      const groups = Array.isArray(it.material) ? geo.groups.map((g) => [g, mats[g.materialIndex ?? 0]] as const).filter(([, m]) => m) : [[null, mats[0]] as const];
      const now = performance.now();
      for (const s of spots.values()) {
        if (!live(s, now)) continue;
        for (const [g, mt] of groups) {
          // 그 자리에서 three 가 그릴 그리기 단위를 모은다(재질 바꿔치기 · 양면 투명 두 번 · 그림자 재질 포함) — compileAsync 와 같은 방식
          const work: any[] = [];
          pinned(r, s, () => {
            const h0 = r._handleObjectFunction, c0 = r._compilationPromises;
            r._compilationPromises = work; r._handleObjectFunction = r._createObjectPipeline;
            try { r.renderObject(p, s.scene, s.camera, geo, mt, g, s.lights, s.clip, s.pass); } finally { r._handleObjectFunction = h0; r._compilationPromises = c0; }
          });
          for (const w of work) {
            while (prio && busy[0] && alive()) await nextFrame();
            if (s.rt && deadRT.has(s.rt)) continue;
            if (!alive()) return { built, ms: performance.now() - t0 };
            const ro = r._objects.get(w.object, w.material, w.scene, w.camera, w.lightsNode, w.renderContext, w.clippingContext, w.passId);
            ro.drawRange = geo.drawRange; ro.group = w.group;
            const key = `${s.rc.id}|${ro.initialCacheKey}`;
            if (done.has(key)) { drop(r, ro); continue; }   // 같은 셰이더는 이미 지었다
            done.add(key);
            const had = r._nodes.nodeBuilderCache.has(r._nodes.getForRenderCacheKey(ro));
            if (!had) { if (!(await buildPinned(r, s, ro))) { drop(r, ro); continue; } built++; }   // 짓는 사이 재질이 바뀌었다 — 그릴 때 짓는다
            const promises: Promise<unknown>[] = [];
            pinned(r, s, () => {
              r._isPreCompiling = true;
              try {
                r._nodes.updateBefore(ro); r._geometries.updateForRender(ro); r._nodes.updateForRender(ro); r._bindings.updateForRender(ro);
                r._pipelines.getForRender(ro, promises);
                r._nodes.updateAfter(ro);
              } finally { r._isPreCompiling = false; }
            });
            for (const q of promises) { const f: Promise<unknown> = q.catch(() => { /* 그릴 때 다시 짓는다 */ }).finally(() => flying.delete(f)); flying.add(f); }
            while (flying.size >= LANES) await Promise.race(flying);
            if (!had) await pause();
          }
        }
      }
    }
    await Promise.all(flying);   // 다 지어진 뒤에 갈아 끼운다
  } catch (e) {
    console.warn('[미리 짓기] 실패 — 그릴 때 짓는다', e);
  } finally {
    busy[prio]--;
    // 대역 물체는 놓지 않는다 — 'dispose' 를 보내면 three 가 같이 쓰던 묶음(bind group)까지 지워 다음 그리기에서
    //   writeBuffer 오류가 났다(2026-12-08 실측). 대역은 어디서도 잡지 않으니 그리기 단위 캐시(WeakMap)와 함께 사라진다
    proxies.length = 0;
  }
  return { built, ms: performance.now() - t0 };
}
