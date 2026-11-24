// ⑥ SDF GI — Fast-SDF-AO(https://github.com/wrong-nebula/Fast-SDF-AO, MIT) WebGPU 백엔드로 그리는 실시간 모드.
// 지금 장면(공간 · 장 · 가구)의 불투명 메시를 한 덩어리로 넘기고, 거리장(SDF)을 브라우저 GPU 에서 굽는다. 그 뒤로는 라이트맵 · 탐침 없이
// SDF 를 따라가며 AO · 여러 번 튄 간접광 · 부드러운 해 그림자 · 반사를 매 프레임 계산한다(사용자 2026-11-23 「실시간 렌더 모드로 해당 모드를 추가해서
// 퀄리티와 저사양 퍼포먼스 테스트해」).
//  - 그 렌더러는 자체 G 버퍼로 그린다 — 무늬(텍스처)는 못 쓰고 꼭짓점 색(재질 색 × 무늬 평균)만 쓴다. 실내 조명(다운라이트 등)도 없다: 해 + 하늘빛
//  - 좌표는 Z 위(그 렌더러) — 장면(Y 위)을 (x, y, z) → (x, -z, y) 로 돌려 넘긴다(회전이라 감김 방향이 그대로)
//  - 별도 캔버스(자기 WebGPU 장치)를 three 캔버스 위에 덮고 마우스는 밑으로 흘린다(궤도 회전은 그대로)
import * as THREE from 'three';
import { WebGPUFastSDFAO, type SdfGiQuality } from '../vendor/fast-sdf-ao/webgpu.js';
import { buildContactBVH } from '../vendor/fast-sdf-ao/contact-bvh.js';

/** 넘기지 않는 메시 — 선 · 그늘막 · 유리 · 표기 · 지붕판 */
// 붙박이장 안 옷 · 소품(slot-props · prop-*)은 뺀다 — 옷 한 벌이 꼭짓점 2~4만이라 장 하나로 삼각형이 접촉 BVH 한도(텍스처 4096줄)를 넘어
//   켜다가 오류로 멈추고 화면이 굳었다(사용자 2026-11-24 「지금 멈췄는데」 — Contact BVH triangle texture exceeds device limit 4096). 거리장 그늘에 영향이 거의 없다
const SKIP = /^(edge-lines|contact-shadow|lamp-glow|lamp-fixture|window-glass|prod-ao|space-ao|plan-marks|roof-shadow|house-out|house-lowwall|slot-props|prop-[a-z-]+)$/;

let gpu: WebGPUFastSDFAO | null = null, canvas: HTMLCanvasElement | null = null, raf = 0, seq = 0;
const stat = { tris: 0, dims: [0, 0, 0], bakeMs: 0, prepMs: 0, frames: [] as number[], last: 0, quality: 'medium' as SdfGiQuality };

/** 무늬 평균 색(선형) — 8×8 로 줄여 평균 */
const avgCache = new WeakMap<THREE.Texture, number[]>();
function texAvg(t: THREE.Texture): number[] {
  const hit = avgCache.get(t); if (hit) return hit;
  let out = [0.6, 0.6, 0.6];
  try {
    const img = t.image as CanvasImageSource & { width?: number };
    if (img && (img.width ?? 0) > 0) {
      const c = document.createElement('canvas'); c.width = c.height = 8;
      const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0, 8, 8);
      const d = g.getImageData(0, 0, 8, 8).data, srgb = t.colorSpace === THREE.SRGBColorSpace, a = [0, 0, 0];
      for (let i = 0; i < 64; i++) for (let k = 0; k < 3; k++) a[k] += srgb ? THREE.SRGBToLinear(d[i * 4 + k] / 255) : d[i * 4 + k] / 255;
      out = a.map((v) => v / 64);
    }
  } catch { /* 읽지 못하는 무늬 — 어림값 */ }
  avgCache.set(t, out);
  return out;
}

/** Y 위 → Z 위 */
const toZ = (v: THREE.Vector3): number[] => [v.x, -v.z, v.y];

export function sdfGiStats() {
  const f = stat.frames, ms = f.length ? f.reduce((s, x) => s + x, 0) / f.length : 0, sorted = f.slice().sort((a, b) => a - b);
  return { 품질: stat.quality, 삼각형: stat.tris, SDF: stat.dims.join('×'), 준비_ms: Math.round(stat.prepMs), 굽기_ms: Math.round(stat.bakeMs), 프레임_ms: +ms.toFixed(2), 느린10퍼_ms: +(sorted[Math.floor(sorted.length * 0.9)] ?? 0).toFixed(2), fps: ms ? +(1000 / ms).toFixed(1) : 0, GPU_ms: gpu?.hasTimestamp ? +gpu.lastGpuMs.toFixed(2) : null, 장수: f.length };
}
export function setSdfGiQuality(q: SdfGiQuality) { stat.quality = q; stat.frames.length = 0; gpu?.setQuality(q); }
// 시험 도구용 — 개발 서버가 모듈을 다시 불러와도(HMR) 앱이 쓰는 그 인스턴스를 본다
(globalThis as unknown as { __sdfgi: unknown }).__sdfgi = { stats: sdfGiStats, setQuality: setSdfGiQuality };

/** 켜기 — roots 의 보이는 불투명 메시로 장면을 만들고 굽는다. 끝나면 매 프레임 camera · target 을 따라 그린다 */
export async function showSdfGi(host: HTMLElement, roots: (THREE.Object3D | null | undefined)[], camera: THREE.PerspectiveCamera, target: THREE.Vector3, sunDir: THREE.Vector3, quality: SdfGiQuality, onStatus?: (s: string) => void): Promise<boolean> {
  hideSdfGi();
  const my = ++seq, t0 = performance.now();
  if (!navigator.gpu) { onStatus?.('이 브라우저는 WebGPU 가 없어 SDF GI 를 쓸 수 없습니다'); return false; }
  onStatus?.('SDF GI — 장면을 모으고 거리장을 굽는 중…');
  // ---- 장면 → 꼭짓점 배열(Z 위)
  const pos: number[] = [], nor: number[] = [], col: number[] = [], rough: number[] = [], idx: number[] = [];
  const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  const shown = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
  for (const root of roots) root?.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || SKIP.test(m.name) || !shown(m)) return;
    // 아주 작은 것(8cm 미만 — 손잡이 · 소품)은 거리장 칸(8cm)보다 작아 그늘에 안 보이고 삼각형만 많다
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    if (m.geometry.boundingSphere!.radius * m.matrixWorld.getMaxScaleOnAxis() < 0.04) return;
    const mt = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
    if (!mt || mt.visible === false || mt.colorWrite === false || mt.transparent || (mt.opacity ?? 1) < 0.99) return;
    const g = m.geometry, pa = g.getAttribute('position'); if (!pa) return;
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const na = g.getAttribute('normal'), ia = g.index;
    m.updateWorldMatrix(true, false); nm.getNormalMatrix(m.matrixWorld);
    const k = mt.map ? texAvg(mt.map) : [1, 1, 1], c = mt.color ?? new THREE.Color(0.7, 0.7, 0.7);
    const e = mt.emissive ? [mt.emissive.r, mt.emissive.g, mt.emissive.b].map((x) => x * (mt.emissiveIntensity ?? 1)) : [0, 0, 0];
    const rgb = [c.r * k[0] + e[0], c.g * k[1] + e[1], c.b * k[2] + e[2]].map((x) => Math.min(1, Math.max(0.02, x)));
    // 금속(거울 반사)은 금속성 0.85 이상만 — 0.6 인 냉장고 도장이 거울로 잡혀 새까맣게 나왔다(시험 2026-11-23)
    const metal = (mt.metalness ?? 0) >= 0.85, r0 = mt.roughness ?? 0.6;
    const enc = metal ? -Math.max(0.03, Math.min(0.95, r0)) : Math.max(0.04, Math.min(0.98, r0));   // 금속은 음수(그 렌더러 약속)
    const base = pos.length / 3;
    for (let i = 0; i < pa.count; i++) {
      v.fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld); pos.push(...toZ(v));
      n.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); nor.push(...toZ(n));
      col.push(rgb[0], rgb[1], rgb[2]); rough.push(enc);
    }
    if (ia) for (let i = 0; i < ia.count; i++) idx.push(base + ia.getX(i)); else for (let i = 0; i < pa.count; i++) idx.push(base + i);
  });
  if (idx.length < 3) { onStatus?.('SDF GI — 그릴 메시가 없습니다'); return false; }
  const data = { positions: new Float32Array(pos), normals: new Float32Array(nor), colors: new Float32Array(col), roughness: new Float32Array(rough), indices: new Uint32Array(idx) };
  // ---- 거리장 범위 · 칸 — 집 둘레 30cm 여백, 칸은 8cm 이상 · 한 축 256 이하 · 모두 약 120만 칸 안
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], pos[i + a]); hi[a] = Math.max(hi[a], pos[i + a]); }
  const sdfMin = lo.map((x) => x - 0.3), sdfSpan = hi.map((x, a) => x - lo[a] + 0.6);
  let vox = Math.max(0.08, Math.cbrt((sdfSpan[0] * sdfSpan[1] * sdfSpan[2]) / 1.2e6));
  vox = Math.max(vox, ...sdfSpan.map((s) => s / 256));
  const sdfDims = sdfSpan.map((s) => Math.max(8, Math.ceil(s / vox)));
  const contactRange = Math.max(0.18, 0.12 + 0.5 * Math.hypot(...sdfSpan.map((s, a) => s / sdfDims[a])));
  // ---- 캔버스 · 장치
  const cv = document.createElement('canvas'), dpr = Math.min(1, window.devicePixelRatio || 1);
  cv.width = Math.max(64, Math.round(host.clientWidth * dpr)); cv.height = Math.max(64, Math.round(host.clientHeight * dpr));
  cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:1;';
  host.append(cv);
  let g: WebGPUFastSDFAO;
  try { g = await WebGPUFastSDFAO.create(cv); } catch (e) { cv.remove(); onStatus?.(`SDF GI 를 시작하지 못했습니다 — ${(e as Error).message}`); return false; }
  if (my !== seq) { cv.remove(); return true; }
  // ---- BVH(굽기용 전체 · 접촉용 격자) → GPU 굽기 → 장면 올리기
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3)); geo.setIndex(new THREE.BufferAttribute(data.indices, 1));
  const mesh = new THREE.Mesh(geo);
  let globalBvh: ReturnType<typeof buildContactBVH>, contact: ReturnType<typeof buildContactBVH>, sdfTex: GPUTexture, bakeMs: number;
  try {
    globalBvh = buildContactBVH([mesh], THREE, { gridSize: 0, range: 1e4 });
    contact = buildContactBVH([mesh], THREE, { gridSize: 'auto', range: contactRange + 0.0005 });
    stat.prepMs = performance.now() - t0;
    ({ sdfTex, bakeMs } = await g.bakeSDF(globalBvh, { sdfMin, sdfSpan, sdfDims, clip: 1.5 }));
    globalBvh.dispose();
  } catch (e) {
    // 장면이 너무 커서(삼각형 한도) 등 — 캔버스 · 장치를 놓고 알린다. 부른 쪽이 실시간으로 되돌린다
    geo.dispose(); try { g.device.destroy(); } catch { /* 이미 놓음 */ } cv.remove();
    onStatus?.(`SDF GI 를 켜지 못했습니다 — 삼각형 ${(idx.length / 3).toLocaleString()}개 · ${(e as Error).message}`);
    return false;
  }
  geo.dispose();
  if (my !== seq) { sdfTex.destroy(); cv.remove(); return true; }
  g.sunDir = toZ(sunDir.clone().normalize());
  g.loadScene({ ...data, sdfTex, sdfDims, sdfMin, sdfSpan, bvh: contact, contactRange, useGI: true });
  g.setQuality(quality);
  gpu = g; canvas = cv;
  Object.assign(stat, { tris: idx.length / 3, dims: sdfDims, bakeMs, quality, last: 0 }); stat.frames.length = 0;
  onStatus?.(`⑥ SDF GI · Fast-SDF-AO — 삼각형 ${(idx.length / 3).toLocaleString()} · 거리장 ${sdfDims.join('×')}(${Math.round(vox * 1000)}mm) · GPU 굽기 ${Math.round(bakeMs)}ms · 준비 ${Math.round(stat.prepMs)}ms`);
  // ---- 그리기 — 매 프레임 장면 카메라를 따라
  const frame = () => {
    if (my !== seq || !gpu) return;
    const now = performance.now();
    if (stat.last) { stat.frames.push(now - stat.last); if (stat.frames.length > 240) stat.frames.shift(); }
    stat.last = now;
    gpu.render(toZ(camera.position), toZ(target), { fovDeg: camera.fov, up: [0, 0, 1] });
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return true;
}

/** 해 방향이 바뀌었을 때 — 다시 비춘다(굽기는 그대로) */
export function sdfGiSun(sunDir: THREE.Vector3) { if (!gpu) return; gpu.sunDir = toZ(sunDir.clone().normalize()); gpu.relight(true); }

export function hideSdfGi() {
  seq++; cancelAnimationFrame(raf); raf = 0;
  try { gpu?.device.destroy(); } catch { /* 이미 놓음 */ }
  gpu = null; canvas?.remove(); canvas = null;
}
