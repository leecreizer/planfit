// 라이트맵 굽기 전용 광선 — 삼각형 뭉치 하나에 광선 수천만 개를 쏜다(spaceao.worker.ts).
//   three-mesh-bvh 의 raycastFirst 는 맞을 때마다 결과 물체(점 · 법선 · UV)를 새로 만들고, 그림자 광선처럼 「막혔나」만 알면 되는 때에도 가장 가까운 면을 끝까지 찾는다.
//   짓기는 그대로 three-mesh-bvh(SAH)에 맡기고, 저장 형식(MeshBVH.serialize 의 roots — 마디 32바이트: 상자 6 · 자식/처음 · 개수/잎 표시)을 읽어 훑기만 직접 한다.
//   잎 순서대로 삼각형을 펴 두어 메모리를 이어 읽는다. 물체를 만들지 않는다 — 결과는 hit 하나에 덮어쓴다.
import * as THREE from 'three';
import { MeshBVH, SAH } from 'three-mesh-bvh';

/** 작업자끼리 넘기는 묶음 — 한 번 지은 것을 나눠 쓴다 */
export type RaysData = { root: ArrayBuffer; order: Uint32Array };
export type Hit = { t: number; tri: number; u: number; v: number; back: boolean };

/** 짓기 — occ = 삼각형마다 좌표 9개(색인 없음) */
export function buildRays(occ: Float32Array): RaysData {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(occ, 3));
  const s = MeshBVH.serialize(new MeshBVH(g, { targetLeafSize: 8, strategy: SAH }), { cloneBuffers: false }) as unknown as { roots: ArrayBuffer[]; index: Uint32Array | Uint16Array };
  if (s.roots.length !== 1) throw new Error(`가속 구조 뿌리 ${s.roots.length}개`);
  const n = s.index.length / 3, order = new Uint32Array(n);
  for (let i = 0; i < n; i++) order[i] = s.index[i * 3] / 3;
  return { root: s.roots[0], order };
}

export class Rays {
  readonly hit: Hit = { t: 0, tri: -1, u: 0, v: 0, back: false };
  private f: Float32Array; private u32: Uint32Array; private u16: Uint16Array;
  /** 잎 순서 삼각형 — 꼭짓점 · 두 변(9칸) */
  private tr: Float32Array;
  private order: Uint32Array;
  private stack = new Int32Array(256); private near = new Float64Array(256);
  constructor(occ: Float32Array, d: RaysData) {
    this.f = new Float32Array(d.root); this.u32 = new Uint32Array(d.root); this.u16 = new Uint16Array(d.root); this.order = d.order;
    const n = d.order.length, tr = this.tr = new Float32Array(n * 9);
    for (let i = 0, o = 0; i < n; i++, o += 9) {
      const s = d.order[i] * 9;
      tr[o] = occ[s]; tr[o + 1] = occ[s + 1]; tr[o + 2] = occ[s + 2];
      for (let k = 0; k < 6; k++) tr[o + 3 + k] = occ[s + 3 + k] - occ[s + k % 3];
    }
  }
  /** 가까운 것 하나(any = 무엇이든 하나). 0 ~ far 안에서 맞으면 true, 자세한 것은 hit — t 거리 · tri 삼각형(occ 순서) · u,v 둘째 · 셋째 꼭짓점 몫 · back 뒷면 */
  private cast(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, far: number, any: boolean): boolean {
    const f = this.f, u32 = this.u32, u16 = this.u16, tr = this.tr, stack = this.stack, near = this.near;
    // 0 으로 나누지 않게 — 축에 나란한 광선은 아주 작은 값으로(상자 판정이 NaN 이 되지 않게)
    const ix = 1 / (dx || 1e-30), iy = 1 / (dy || 1e-30), iz = 1 / (dz || 1e-30);
    let best = far, bi = -1, bu = 0, bv = 0, bd = 0, sp = 0, n = 0;
    if (this.box(0, ox, oy, oz, ix, iy, iz, best) === Infinity) return false;
    for (;;) {
      if (u16[n * 2 + 15] === 0xffff) {
        for (let i = u32[n + 6], e = i + u16[n * 2 + 14]; i < e; i++) {
          const o = i * 9, e1x = tr[o + 3], e1y = tr[o + 4], e1z = tr[o + 5], e2x = tr[o + 6], e2y = tr[o + 7], e2z = tr[o + 8];
          const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz;
          if (det === 0) continue;
          const inv = 1 / det, tx = ox - tr[o], ty = oy - tr[o + 1], tz = oz - tr[o + 2], u = (tx * px + ty * py + tz * pz) * inv;
          if (!(u >= 0 && u <= 1)) continue;
          const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv;
          if (!(v >= 0 && u + v <= 1)) continue;
          const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
          if (!(t >= 0 && t <= best)) continue;
          if (any) return true;
          best = t; bi = i; bu = u; bv = v; bd = det;
        }
      } else {
        const l = n + 8, r = n + u32[n + 6] * 8, tl = this.box(l, ox, oy, oz, ix, iy, iz, best), tr2 = this.box(r, ox, oy, oz, ix, iy, iz, best);
        if (tl <= tr2) {
          if (tr2 !== Infinity) { stack[sp] = r; near[sp++] = tr2; }
          if (tl !== Infinity) { n = l; continue; }
        } else {
          if (tl !== Infinity) { stack[sp] = l; near[sp++] = tl; }
          n = r; continue;
        }
      }
      do { if (!sp) { if (bi < 0) return false; const h = this.hit; h.t = best; h.tri = this.order[bi]; h.u = bu; h.v = bv; h.back = bd < 0; return true; } n = stack[--sp]; } while (near[sp] > best);
    }
  }
  private box(n: number, ox: number, oy: number, oz: number, ix: number, iy: number, iz: number, best: number): number {
    const f = this.f;
    const ax = (f[n] - ox) * ix, bx = (f[n + 3] - ox) * ix, ay = (f[n + 1] - oy) * iy, by = (f[n + 4] - oy) * iy, az = (f[n + 2] - oz) * iz, bz = (f[n + 5] - oz) * iz;
    let lo = ax < bx ? ax : bx, hi = ax < bx ? bx : ax;
    const ly = ay < by ? ay : by, hy = ay < by ? by : ay; if (ly > lo) lo = ly; if (hy < hi) hi = hy;
    const lz = az < bz ? az : bz, hz = az < bz ? bz : az; if (lz > lo) lo = lz; if (hz < hi) hi = hz;
    if (lo < 0) lo = 0;
    return hi >= lo && lo <= best ? lo : Infinity;
  }
  first(o: THREE.Vector3, d: THREE.Vector3, far: number) { return this.cast(o.x, o.y, o.z, d.x, d.y, d.z, far, false); }
  /** 막혔나 — 하나라도 맞으면 그만 */
  any(o: THREE.Vector3, d: THREE.Vector3, far: number) { return this.cast(o.x, o.y, o.z, d.x, d.y, d.z, far, true); }
}
