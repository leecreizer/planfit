// 굽기 전용 광선(src/render/lmrays.ts) — 삼각형을 하나하나 다 재 본 답과 같은가: 맞음/안 맞음 · 거리 · 앞뒤 · 「막혔나」. 축에 나란한 광선 · 면에 붙은 출발점도
import * as THREE from 'three';
import { buildRays, Rays } from '../src/render/lmrays';
let s = 12345; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
const N = 6000, occ = new Float32Array(N * 9);
for (let i = 0; i < N; i++) { const c = [r() * 8, r() * 2.4, r() * 8], k = i % 4; for (let j = 0; j < 9; j++) occ[i * 9 + j] = k && j % 3 === k - 1 ? Math.round(c[j % 3] * 4) / 4 : c[j % 3] + (r() - 0.5) * 0.7; }
const rays = new Rays(occ, buildRays(occ)), o = new THREE.Vector3(), d = new THREE.Vector3();
let cases = 0, bad = 0, hits = 0;
for (let q = 0; q < 3000; q++) {
  o.set(r() * 8, r() * 2.4, r() * 8); if (q % 5 === 0) o.setComponent(q % 3, Math.round(o.getComponent(q % 3) * 4) / 4 + 0.015);
  if (q % 7 === 0) { d.set(0, 0, 0); d.setComponent(q % 3, q % 2 ? 1 : -1); } else d.set(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
  const far = [0.15, 0.6, 30][q % 3]; let best = Infinity, back = false;
  for (let i = 0; i < N; i++) {
    const p = i * 9, e1 = [0, 1, 2].map((k) => occ[p + 3 + k] - occ[p + k]), e2 = [0, 1, 2].map((k) => occ[p + 6 + k] - occ[p + k]);
    const P = [d.y * e2[2] - d.z * e2[1], d.z * e2[0] - d.x * e2[2], d.x * e2[1] - d.y * e2[0]], det = e1[0] * P[0] + e1[1] * P[1] + e1[2] * P[2]; if (det === 0) continue;
    const t = [o.x - occ[p], o.y - occ[p + 1], o.z - occ[p + 2]], u = (t[0] * P[0] + t[1] * P[1] + t[2] * P[2]) / det; if (u < 0 || u > 1) continue;
    const Q = [t[1] * e1[2] - t[2] * e1[1], t[2] * e1[0] - t[0] * e1[2], t[0] * e1[1] - t[1] * e1[0]], v = (d.x * Q[0] + d.y * Q[1] + d.z * Q[2]) / det; if (v < 0 || u + v > 1) continue;
    const D = (e2[0] * Q[0] + e2[1] * Q[1] + e2[2] * Q[2]) / det; if (D >= 0 && D <= far && D < best) { best = D; back = det < 0; }
  }
  const h = rays.first(o, d, far), a = rays.any(o, d, far); cases++; if (h) hits++;
  if (h !== (best < Infinity) || a !== h || (h && (Math.abs(rays.hit.t - best) > 1e-4 || (rays.hit.back !== back && Math.abs(rays.hit.t - best) > 1e-7)))) bad++;
}
console.log(`광선 경우 ${cases} · 맞음 ${hits} · 어긋남 ${bad}`);
