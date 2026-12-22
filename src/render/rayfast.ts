// 여러 메시에 광선을 쏴 가장 가까운 것 하나 — three Raycaster.intersectObjects(메시들, false)[0] 과 같은 답을 빠르게.
//   three 는 메시 상자에 걸리면 삼각형을 처음부터 끝까지 훑는다. 라이트맵 굽기의 「장 속 면 판정」이 합친 큰 메시에 면마다 다섯 번씩 쏴
//   굽기 단계마다 화면 스레드를 1.3초 붙잡았다(2026-12-22 실측). 삼각형이 많은 메시는 가속 구조(three-mesh-bvh)를 한 번 만들어 쓴다.
//   indirect — 형상(색인 · 꼭짓점 순서)을 바꾸지 않는다. 형상마다 하나씩 기억해 다음 굽기에도 다시 쓴다(꼭짓점이 바뀌면 새로)
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

/** 이보다 적으면 그냥 훑는 게 빠르다(삼각형 수) */
const PLAIN = 64;
const cache = new WeakMap<THREE.BufferGeometry, { key: string; bvh: MeshBVH }>();
const keyOf = (g: THREE.BufferGeometry) => { const p = g.getAttribute('position') as THREE.BufferAttribute, i = g.index; return `${p.count}|${p.version}|${i ? `${i.count}|${i.version}` : ''}|${g.drawRange.start}|${g.drawRange.count}`; };
function bvhOf(g: THREE.BufferGeometry): MeshBVH | null {
  const n = (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  if (n < PLAIN) return null;
  const key = keyOf(g), c = cache.get(g);
  if (c?.key === key) return c.bvh;
  const bvh = new MeshBVH(g, { indirect: true });
  cache.set(g, { key, bvh });
  return bvh;
}

/** 메시들의 월드 상자를 미리 재 두고, 광선 하나에 가장 가까운 것을 찾는 함수를 준다. 쓰는 동안 메시가 움직이지 않아야 한다 */
export function firstHit(meshes: THREE.Mesh[], boxes = meshes.map((m) => new THREE.Box3().setFromObject(m))): (rc: THREE.Raycaster) => THREE.Intersection | undefined {
  const hits: THREE.Intersection[] = [], at = new THREE.Vector3();
  return (rc) => {
    let best: THREE.Intersection | undefined;
    const { origin } = rc.ray, first = rc as THREE.Raycaster & { firstHitOnly?: boolean }, was = first.firstHitOnly;
    first.firstHitOnly = true;
    try {
      for (let i = 0; i < meshes.length; i++) {
        const m = meshes[i], b = boxes[i];
        if (!m.layers.test(rc.layers)) continue;
        if (!b.containsPoint(origin)) { if (!rc.ray.intersectBox(b, at) || at.distanceTo(origin) > (best ? best.distance : rc.far) + 1e-4) continue; }
        hits.length = 0;
        const bvh = bvhOf(m.geometry);
        if (bvh) bvh.raycastObject3D(m, rc, hits); else m.raycast(rc, hits);
        for (const h of hits) if (!best || h.distance < best.distance) best = h;
      }
    } finally { first.firstHitOnly = was; }
    return best;
  };
}
