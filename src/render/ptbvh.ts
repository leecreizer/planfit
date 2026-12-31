// ④ 경로 추적용 형상 정리를 작업자 여러 개에 나눠 맡긴다(계산은 ptbvh.build.ts). 결과는 들고만 있다가 장면을 넘기는 순간(applyPt)에 붙인다 —
// 기다리는 동안 실시간 화면이 쓰는 형상은 건드리지 않는다. 못 지은 것(작업자 오류 · 그 사이 바뀐 형상)은 라이브러리가 예전처럼 화면 스레드에서 짓는다
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import type { PtAttr, PtBuilt, PtPacked } from './ptbvh.build';

type Geo = THREE.BufferGeometry & { boundsTree?: MeshBVH };
type Attr = THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
interface Job { stamp: unknown[]; started: boolean; res?: PtBuilt; done: Promise<void>; end: () => void }

const ver = (a?: Attr | null) => (a ? ((a as THREE.InterleavedBufferAttribute).data?.version ?? (a as THREE.BufferAttribute).version) : 0);
/** 맡긴 뒤 형상이 바뀌었는지 볼 표 */
const stampOf = (g: Geo) => [g.attributes.position, ver(g.attributes.position), g.index, ver(g.index), g.attributes.normal, g.attributes.uv, g.groups.length, g.drawRange.start, g.drawRange.count];
const fresh = (g: Geo, j: Job) => stampOf(g).every((v, i) => v === j.stamp[i]);

/** 작업자로 보낼 사본 — 섞어 담은(interleaved) 속성은 풀어서. 정수로 줄인 것은 정수 그대로(미리 소수로 풀면 접선 · BVH 끝자리가 달라진다) */
export function packPt(g: Geo, attrs: string[]): PtPacked {
  const copy = (a?: Attr): PtAttr | undefined => {
    if (!a) return undefined;
    const n = a.itemSize, norm = a.normalized, src = a.array as THREE.TypedArray, d = (a as THREE.InterleavedBufferAttribute).data;
    if (!d) return { array: src.slice(0, a.count * n), size: n, norm };
    const out = new (src.constructor as Float32ArrayConstructor)(a.count * n), off = (a as THREE.InterleavedBufferAttribute).offset;
    for (let i = 0; i < a.count; i++) for (let k = 0; k < n; k++) out[i * n + k] = src[i * d.stride + off + k];
    return { array: out, size: n, norm };
  };
  const ix = g.index?.array, index = ix ? (ix instanceof Uint16Array || ix instanceof Uint32Array ? ix.slice() : Uint32Array.from(ix)) : undefined;
  return { position: copy(g.attributes.position)!, normal: copy(g.attributes.normal), uv: copy(g.attributes.uv), tangent: !!g.attributes.tangent, index, groups: g.groups.map((x) => ({ ...x })), range: [g.drawRange.start, g.drawRange.count], attrs };
}
/** 지은 것을 형상에 붙인다 — 라이브러리는 boundsTree · 접선이 있으면 다시 짓지 않는다 */
export function attachPt(g: Geo, r: PtBuilt) {
  if (r.normal) g.setAttribute('normal', new THREE.BufferAttribute(r.normal, 3));
  if (r.tangent) g.setAttribute('tangent', new THREE.BufferAttribute(r.tangent, 4));
  g.boundsTree = MeshBVH.deserialize({ version: 1, roots: r.roots, index: r.index, indirectBuffer: null } as any, g);
  g.boundingBox ??= g.boundsTree.getBoundingBox(new THREE.Box3());
}

let jobs = new Map<Geo, Job>();
let queue: Geo[] = [], attrsOf: string[] = [];
const idle: Worker[] = [], all = new Set<Worker>();
let sleep = 0;
const MAX = Math.min(6, Math.max(2, Math.floor((globalThis.navigator?.hardwareConcurrency ?? 4) / 3)));

function pump() {
  clearTimeout(sleep);
  while (queue.length) {
    if (!idle.length) { if (all.size >= MAX) return; const w = new Worker(new URL('./ptbvh.worker.ts', import.meta.url), { type: 'module' }); all.add(w); idle.push(w); }
    const g = queue.shift()!, j = jobs.get(g);
    if (!j || j.started) continue;
    j.started = true;
    const w = idle.pop()!;
    const next = (res?: PtBuilt) => { j.res = res; j.end(); if (all.has(w)) idle.push(w); pump(); };
    w.onmessage = (e: MessageEvent<PtBuilt>) => next(e.data);
    w.onerror = (e) => { e.preventDefault(); console.warn('[경로 추적] 형상 정리 작업자', e.message); w.terminate(); all.delete(w); next(); };
    try { const p = packPt(g, attrsOf); j.stamp = stampOf(g); w.postMessage(p, [...new Set([p.position.array.buffer, p.normal?.array.buffer, p.uv?.array.buffer, p.index?.buffer].filter(Boolean))] as ArrayBuffer[]); }
    catch (e) { console.warn('[경로 추적] 형상 정리', e); next(); return; }
  }
  if (idle.length === all.size) sleep = window.setTimeout(stopWorkers, 5000);
}
function stopWorkers() { all.forEach((w) => w.terminate()); all.clear(); idle.length = 0; }

/** 장면의 형상을 미리 정리 — 다 되면 끝난다. hidden = 숨긴 것까지(닫힌 장 속 소품), 급하지 않으니 줄 뒤에 */
export function preparePt(scene: THREE.Object3D, attrs: string[], hidden = false): Promise<unknown> {
  attrsOf = attrs;
  const want = new Set<Geo>();
  scene[hidden ? 'traverse' : 'traverseVisible']((o) => { const m = o as THREE.SkinnedMesh; if (m.isMesh && !m.isSkinnedMesh && m.geometry?.attributes?.position && !(m.geometry as Geo).boundsTree) want.add(m.geometry as Geo); });
  const list = [...want].filter((g) => { const j = jobs.get(g); return !(j?.res && fresh(g, j)); });
  for (const g of list) {
    const j = jobs.get(g);
    if (j && (!j.started || !j.res && fresh(g, j))) continue;   // 줄 서 있거나 짓는 중
    let end!: () => void; const done = new Promise<void>((r) => (end = r));
    jobs.set(g, { stamp: [], started: false, done, end });
  }
  // 큰 것부터 — 마지막에 큰 것 하나를 기다리지 않게
  const todo = list.filter((g) => !jobs.get(g)!.started).sort((a, b) => b.attributes.position.count - a.attributes.position.count);
  queue = hidden ? [...queue, ...todo] : [...todo, ...queue];
  const wait = Promise.all(list.map((g) => jobs.get(g)!.done));
  pump();
  return wait;
}
/** 장면을 넘기기 직전 — 지어 둔 것을 보이는 형상에 붙인다 */
export function applyPt(scene: THREE.Object3D) {
  scene.traverseVisible((o) => {
    const g = (o as THREE.Mesh).geometry as Geo | undefined, j = g && jobs.get(g);
    if (!g || !j?.res) return;
    if (!g.boundsTree && fresh(g, j)) attachPt(g, j.res);
    jobs.delete(g);
  });
}
/** 경로 추적을 놓을 때 */
export function dropPt() { clearTimeout(sleep); stopWorkers(); queue = []; jobs.forEach((j) => j.end()); jobs = new Map(); }
