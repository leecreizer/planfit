// ④ 경로 추적 형상 정리(src/render/ptbvh*.ts) — 작업자에서 지어 붙인 것이 라이브러리가 화면 스레드에서 지은 것과 같은가(BVH · 색인 · 접선 · 법선) ·
// 노이즈 제거 보조 화면의 출력 설정(MRT)을 다시 만들지 않는가(만들면 재질마다 셰이더를 매번 다시 짓는다 — 한 번에 4.5초, 2026-12-28)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH, SAH } from 'three-mesh-bvh';
import { setCommonAttributes } from '../vendor/three-gpu-pathtracer/src/core/utils/GeometryPreparationUtils.js';
import { OIDNDenoiser } from '../vendor/three-gpu-pathtracer/src/webgpu/denoise/OIDNDenoiser.js';
import { BVHComputeData } from 'three-mesh-bvh/webgpu';
import { PathtracerBVHComputeData } from '../vendor/three-gpu-pathtracer/src/webgpu/nodes/PathtracerBVHComputeData.js';
// @ts-ignore 라이브러리 안쪽 파일
import { AtlasTexture } from '../vendor/three-gpu-pathtracer/src/webgpu/AtlasTexture.js';
import { attachPt, packPt } from '../src/render/ptbvh';
import { buildPt } from '../src/render/ptbvh.build';
const ATTRS = ['normal', 'tangent'], knot = () => new THREE.TorusKnotGeometry(1, 0.3, 80, 12);
const inter = () => { const g = knot(), n = g.attributes.position.count, d = new Float32Array(n * 8); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { d[i * 8 + k] = g.attributes.position.getComponent(i, k); d[i * 8 + 3 + k] = g.attributes.normal.getComponent(i, k); } d[i * 8 + 6] = g.attributes.uv.getX(i); d[i * 8 + 7] = g.attributes.uv.getY(i); } const b = new THREE.InterleavedBuffer(d, 8); g.setAttribute('position', new THREE.InterleavedBufferAttribute(b, 3, 0)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(b, 3, 3)); g.setAttribute('uv', new THREE.InterleavedBufferAttribute(b, 2, 6)); return g; };
const quant = () => { const g = knot(), a = g.attributes.position, q = new Int16Array(a.count * 3); for (let i = 0; i < q.length; i++) q[i] = Math.round((a.array[i] / 2) * 32767); g.setAttribute('position', new THREE.BufferAttribute(q, 3, true)); return g; };
const cases: Record<string, () => THREE.BufferGeometry> = {
  색인: knot, 색인없음: () => knot().toNonIndexed(), 묶음: () => mergeGeometries([knot(), new THREE.BoxGeometry(), new THREE.SphereGeometry(1, 40, 20)], true)!,
  섞어담음: inter, 정수: quant, 법선없음: () => { const g = knot(); g.deleteAttribute('normal'); return g; }, uv없음: () => { const g = knot(); g.deleteAttribute('uv'); return g; },
};
const same = (a?: ArrayLike<number>, b?: ArrayLike<number>) => !!a && !!b && a.length === b.length && Array.prototype.every.call(a, (v: number, i: number) => Object.is(v, b[i]) || v === b[i]);
let bad = 0, n = 0;
for (const [name, mk] of Object.entries(cases)) {
  const a = mk() as any, b = mk() as any; n++;
  setCommonAttributes(a, ATTRS); a.boundsTree = new MeshBVH(a, { strategy: SAH, targetLeafSize: 5 });
  attachPt(b, buildPt(structuredClone(packPt(b, ATTRS))));
  const why = [!same(a.index.array, b.index.array) && '색인', !same(a.attributes.normal.array, b.attributes.normal.array) && '법선', !same(a.attributes.tangent.array, b.attributes.tangent.array) && '접선',
    (a.boundsTree._roots.length !== b.boundsTree._roots.length || !a.boundsTree._roots.every((r: ArrayBuffer, i: number) => same(new Uint32Array(r), new Uint32Array(b.boundsTree._roots[i])))) && 'BVH', !a.boundingBox.equals(b.boundingBox) && '상자'].filter(Boolean);
  if (why.length) { bad++; console.log(name, '다름:', why.join(' · ')); }
}
const got: unknown[] = [], den = new OIDNDenoiser({ auxWeightsUrl: 'x', initUNetFromURL: () => null } as any) as any;
den.renderer = { getRenderTarget: () => null, getMRT: () => null, lighting: { enabled: true }, setRenderTarget() {}, setMRT(m: unknown) { if (m) got.push(m); }, render() {} }; den.scene = den.camera = {};
den._renderAuxiliaryBuffers(8, 8); den._renderAuxiliaryBuffers(16, 8);
if (got.length !== 2 || got[0] !== got[1]) { bad++; console.log('보조 화면 출력 설정을 다시 만든다'); }
// 장면 묶기 — 나눠 하는 것(packScene.js)과 라이브러리 원본 update 의 버퍼가 같은가. 위치 · 회전 · 크기(뒤집힘 포함) · 형상 나눠 쓰기 · 묶음 재질
{
  const scene = new THREE.Scene(), mats = [0, 1, 2].map((i) => new THREE.MeshStandardMaterial({ color: i * 99 }));
  Object.entries(cases).forEach(([, mk], i) => { const g = mk() as any; setCommonAttributes(g, ATTRS); g.boundsTree = new MeshBVH(g, { strategy: SAH, targetLeafSize: 5 }); for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(g, g.groups.length ? mats : mats[k]); m.position.set(i * 3, k * 2, i - k); m.rotation.set(i, k, 0.3); m.scale.set(1 + k * 0.4, k === 2 ? -1 : 1, 0.7); scene.add(m); } });
  const inst = new THREE.InstancedMesh((scene.children[0] as THREE.Mesh).geometry, mats[0], 4); for (let k = 0; k < 4; k++) inst.setMatrixAt(k, new THREE.Matrix4().makeTranslation(k, 9, 0)); scene.add(inst);
  scene.updateMatrixWorld(true);
  class Ref extends PathtracerBVHComputeData { *packSteps() { BVHComputeData.prototype.update.call(this); } }
  const a = new Ref(scene) as any, b = new PathtracerBVHComputeData(scene) as any; a.update();
  let steps = 0; for (const _ of b.updateSteps()) steps++;
  const cmp = (when: string) => { for (const k of ['nodes', 'index', 'attributes', 'transforms', 'materials']) { const u = (d: any) => { const x = d.storage[k].value.array; return new Uint32Array(x.buffer, x.byteOffset, x.byteLength >> 2); }; if (!same(u(a), u(b))) { bad++; const x = u(a), y = u(b); console.log(`${when} 묶기 ${k} 다름 — 길이 ${x.length}/${y.length} · 다른 칸 ${x.reduce((q, v, i) => q + (v !== y[i] ? 1 : 0), 0)}`); } } };
  cmp('처음'); if (steps < 10) { bad++; console.log('나누지 않았다', steps); }
  scene.children[2].position.x += 5; scene.children[4].visible = false; scene.updateMatrixWorld(true); a.updateTransforms(); b.updateTransforms(); cmp('옮긴 뒤');
}
// 셰이더가 다시 지어지지 않게 — 안 쓰는 좌표(uv2 …)는 올리지 않고, 쓰면 올린다 · 텍스처 표 길이는 64 단위
{
  const g = knot() as any; g.setAttribute('uv2', g.attributes.uv.clone()); setCommonAttributes(g, ATTRS); g.boundsTree = new MeshBVH(g); const m = new THREE.MeshStandardMaterial(), s = new THREE.Scene().add(new THREE.Mesh(g, m)); s.updateMatrixWorld(true);
  const keys = () => { const d = new PathtracerBVHComputeData(s) as any; d.update(); return Object.keys(d.attributes).join(); }, off = keys(); m.map = new THREE.Texture(); m.map.channel = 2; const on = keys();
  if (/uv2/.test(off) || !/uv,uv1$/.test(off) || !/uv2/.test(on)) { bad++; console.log('좌표 묶음', off, '|', on); }
  const at = new AtlasTexture() as any, pl = (k: number) => { at._buildTextureInfo(Array.from({ length: k }, () => ({ x: 0, y: 0, w: 1, h: 1, page: 0 }))); return at.textureInfo.length; };
  if ([pl(0), pl(27), pl(43), pl(65)].join() !== '64,64,64,128') { bad++; console.log('텍스처 표 길이'); }
}
console.log(`경로 추적 형상 정리 경우 ${n} · 어긋남 ${bad}`);
