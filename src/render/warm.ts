// 셰이더 · 파이프라인 미리 짓기를 여러 개 동시에.
//   three 의 compileAsync(장면) 는 물체마다 파이프라인 하나를 지어 다 될 때까지 기다린 뒤 다음으로 간다(three 0.186 Renderer.compileAsync).
//   파이프라인 하나가 GPU 쪽에서 1.0 ~ 1.8초 걸려 44개를 줄지어 짓느라 처음 열 때 38초 동안 화면이 그대로였다(2026-12-08 실측 —
//   동시에 짓는 수 최대 1, 기다린 시간 합 34.8초 · 사용자 「현재 PC사양이면 고품질에서 버벅이면 안되는거 아니야?」).
//   그래서 같은 셰이더를 쓸 물체끼리 묶어 대표 하나씩만 골라 몇 줄로 나눠 동시에 짓고, 마지막에 장면 전체를 한 번 훑어 빠진 것을 채운다(이미 지은 건 캐시).
import * as THREE from 'three';

type Compiler = { compileAsync(o: THREE.Object3D, c: THREE.Camera, t?: THREE.Scene | null): Promise<unknown> };

/** 같은 셰이더 · 파이프라인이 될 물체끼리 같은 열쇠 — 재질 · 형상 속성 · 물체 종류 · 그림자 받기 */
function keyOf(o: THREE.Object3D): string | null {
  const m = o as THREE.Mesh & { isLine?: boolean; isPoints?: boolean; isSprite?: boolean; isInstancedMesh?: boolean; isSkinnedMesh?: boolean; isBatchedMesh?: boolean };
  if (!m.material || !m.geometry) return null;
  const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((x) => x.uuid).join(',');
  const g = m.geometry as THREE.BufferGeometry;
  const attrs = Object.keys(g.attributes ?? {}).sort().join(',');
  const morph = Object.keys(g.morphAttributes ?? {}).join(',');
  const kind = m.isInstancedMesh ? 'I' : m.isSkinnedMesh ? 'S' : m.isBatchedMesh ? 'B' : m.isLine ? 'L' : m.isPoints ? 'P' : m.isSprite ? 'Sp' : 'M';
  return `${kind}|${mats}|${attrs}|${morph}|${g.index ? 1 : 0}|${m.receiveShadow ? 1 : 0}`;
}

/** 장면에서 보이는 물체 중 열쇠마다 하나 */
export function warmReps(scene: THREE.Object3D): THREE.Object3D[] {
  const seen = new Set<string>(), out: THREE.Object3D[] = [];
  scene.traverseVisible((o) => { const k = keyOf(o); if (k && !seen.has(k)) { seen.add(k); out.push(o); } });
  return out;
}

/** 대표 물체들을 lanes 줄로 나눠 동시에 짓고(줄마다는 하나씩), 끝나면 장면 전체를 한 번 — 렌더러의 지금 대상 · MRT 는 부른 쪽이 다 끝날 때까지 그대로 둔다 */
/** 동시에 지을 줄 수 — 셰이더는 GPU 프로세스가 CPU 로 짓는다. 이 PC(24 스레드)에서 8줄 13.7초 · 16줄 18.9초(2026-12-08), 코어가 적은 노트북은 그만큼 적게 */
export const WARM_LANES = Math.max(2, Math.min(8, Math.floor((navigator.hardwareConcurrency || 4) / 3)));
/** 겹쳐 그리는 깊이 — three 는 그리기 안에서 또 그릴 때의 깊이(_callDepth)까지 자리(RenderContext) 열쇠에 넣고, 그 자리 번호가 셰이더 열쇠에 들어간다.
 *  화면은 후처리 출력(0) → (시간 안정화 TRAA 가 켜져 있으면 그 패스 1) → 장면 패스 → 바닥 · 상판 반사 순으로 겹쳐 그린다. compileAsync 는 늘 깊이 0 으로 지어서 화면 · 반사용으로 지은 것이
 *  하나도 안 쓰이고 첫 그리기가 58개를 다시 지었다(2026-12-22 실측). 짓는 동안(장면을 그리지 않는다) 깊이를 안 준 자리 찾기만 이 깊이로 바꾼다 */
export const passDepth = (traa: boolean) => (traa ? 2 : 1);
export async function atDepth<T>(renderer: unknown, depth: number, f: () => Promise<T>): Promise<T> {
  const rcs = (renderer as { _renderContexts?: { get(rt?: unknown, mrt?: unknown, d?: number): unknown } })._renderContexts;
  if (!rcs || typeof rcs.get !== 'function') return f();
  const get = rcs.get;
  rcs.get = function (rt, mrt, d) { return get.call(this, rt, mrt, d === undefined && mrt !== undefined ? depth : d); };
  try { return await f(); } finally { rcs.get = get; }
}
export async function warmParallel(r: Compiler, scene: THREE.Scene, cam: THREE.Camera, lanes = WARM_LANES): Promise<{ reps: number }> {
  const reps = warmReps(scene);
  let i = 0;
  const lane = async () => {
    while (i < reps.length) {
      const o = reps[i++];
      try { await r.compileAsync(o, cam, scene); } catch { /* 못 지어도 아래 전체 훑기 · 그리기에서 짓는다 */ }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, lanes) }, lane));
  await r.compileAsync(scene, cam);
  return { reps: reps.length };
}
