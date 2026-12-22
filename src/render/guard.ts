// 그리는 도중 예외가 나도 렌더러 상태를 되돌린다.
//   three 는 render() 안에서 예외가 나면 바꿔 둔 상태(출력 대상 · MRT · 톤매핑 · 호출 깊이 …)를 되돌리지 않는다. MRT 가 걸린 채 남으면 다음 그리기가
//   출력이 빈 셰이더(「structures must have at least one member / struct OutputType」)를 물체마다 지어 화면이 깨지고, 호출 깊이가 남으면 그리기 자리(render context)가
//   달라져 모든 셰이더를 다시 지어 4초 넘게 멈췄다(2026-12-09 기록 — writeBuffer 예외 한 번 뒤 셰이더 오류 수십 건). 예외는 그대로 다시 던진다(기록 · 다음 프레임은 정상)
/* eslint-disable @typescript-eslint/no-explicit-any */
const PUBLIC = ['toneMapping', 'outputColorSpace', 'autoClear', 'autoClearColor', 'autoClearDepth', 'autoClearStencil', 'transparent', 'opaque', 'lighting', 'contextNode'] as const;
const INNER = ['_currentRenderContext', '_currentRenderObjectFunction', '_handleObjectFunction', '_callDepth', '_compilationPromises', '_isPreCompiling'] as const;
export type Guarded = { scene?: { name: string; overrideMaterial: unknown }; camera?: { layers: { mask: number } }; /** 더 되돌릴 것 */ undo?: () => void };

export function guarded<T>(renderer: unknown, own: Guarded, f: () => T): T {
  const r = renderer as any, { scene, camera } = own;
  const vals = [...PUBLIC, ...INNER].filter((k) => k in r).map((k) => [k, r[k]] as const);
  const rt = r.getRenderTarget(), face = r.getActiveCubeFace(), mip = r.getActiveMipmapLevel(), mrt = r.getMRT?.(), xr = r.xr?.enabled;
  const nf = r._nodes?.nodeFrame, rid = nf?.renderId, name = scene?.name, over = scene?.overrideMaterial, mask = camera?.layers.mask;
  try { return f(); } catch (e) {
    for (const [k, v] of vals) r[k] = v;
    r.setRenderTarget(rt, face, mip); r.setMRT?.(mrt); if (r.xr) r.xr.enabled = xr;
    if (nf) nf.renderId = rid;
    if (scene) { scene.name = name!; scene.overrideMaterial = over; }
    if (camera) camera.layers.mask = mask!;
    own.undo?.();
    throw e;
  }
}
