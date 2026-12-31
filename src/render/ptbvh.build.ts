// ④ 경로 추적용 형상 정리 — 색인 · 접선 채우기와 BVH 짓기를 화면 스레드 밖(작업자)에서. 옷 · 소품 형상 359개(삼각형 289만)를 도어를 여는 순간
// 화면 스레드에서 지어 약 17초 멈췄다(2026-12-28 실측). 설정은 라이브러리 setScene 이 짓는 것과 같아야 한다(WebGPUPathTracer.js — SAH · 잎 5)
import type * as THREE from 'three';
import { BufferAttribute, BufferGeometry } from 'three';
import { MeshBVH, SAH } from 'three-mesh-bvh';
// @ts-expect-error 라이브러리 안쪽 파일이라 형 선언이 없다
import { setCommonAttributes } from '../../vendor/three-gpu-pathtracer/src/core/utils/GeometryPreparationUtils.js';

export interface PtAttr { array: THREE.TypedArray; size: number; norm: boolean }
export interface PtPacked { position: PtAttr; normal?: PtAttr; uv?: PtAttr; tangent: boolean; index?: Uint16Array | Uint32Array; groups: { start: number; count: number; materialIndex?: number }[]; range: [number, number]; attrs: string[] }
export interface PtBuilt { roots: ArrayBuffer[]; index: Uint16Array | Uint32Array; normal?: Float32Array; tangent?: Float32Array }

export function buildPt(p: PtPacked): PtBuilt {
  const g = new BufferGeometry(), put = (n: string, a?: PtAttr) => { if (a) g.setAttribute(n, new BufferAttribute(a.array, a.size, a.norm)); };
  put('position', p.position); put('normal', p.normal); put('uv', p.uv);
  if (p.index) g.setIndex(new BufferAttribute(p.index, 1));
  g.groups = p.groups; g.setDrawRange(p.range[0], p.range[1]);
  setCommonAttributes(g, p.tangent ? p.attrs.filter((a) => a !== 'tangent') : p.attrs);
  const made = (n: string, had: boolean) => (had ? undefined : (g.attributes[n] as BufferAttribute | undefined)?.array as Float32Array | undefined);
  const s = MeshBVH.serialize(new MeshBVH(g, { strategy: SAH, targetLeafSize: 5 }), { cloneBuffers: false });
  return { roots: s.roots as ArrayBuffer[], index: s.index as Uint32Array, normal: made('normal', !!p.normal), tangent: made('tangent', p.tangent) };
}
