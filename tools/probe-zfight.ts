// 벽 겹침(같은 평면 · 같은 방향 면이 서로 다른 덩어리에서 겹침 = 깜빡임) 찾기 — 사용자 2026-12-02 「벽들이 이어진게 아니라 겹쳐 있어 · 다른 벽들도 다 확인」
//   npx vite-node tools/probe-zfight.ts <폴더> [이름…]
import { readFileSync, readdirSync } from 'node:fs';
import * as THREE from 'three';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
import { buildHouse3D } from '@floorplan/house3d';
const [dir, ...names0] = process.argv.slice(2);
const names = names0.length ? names0 : readdirSync(dir).filter((f) => f.endsWith('.rgba')).map((f) => f.slice(0, -5)).sort();
const TAGS = new Set(['wall', 'blocked', 'rail-wall', 'rail-glass']);
for (const n of names) {
  const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  if (!names0.length && w > 1200) continue;
  const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
  let h;
  try { h = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} }).house; } catch { console.log(`! ${n}`); continue; }
  const g = buildHouse3D(h as never, { x: 0, z: 0 }, { H: 2400, labels: false });
  g.updateMatrixWorld(true);
  type Tri = { m: number; tag: string; n: THREE.Vector3; d: number; p: THREE.Vector3[] };
  const tris: Tri[] = [];
  let mi = 0;
  g.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const tag = String(m.userData.house ?? m.name ?? '');
    if (!TAGS.has(tag) && !/^(sill|lintel|house-solid)/.test(m.name)) return;
    const id = ++mi, geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, pos = geo.getAttribute('position');
    for (let i = 0; i + 2 < pos.count; i += 3) {
      const p = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(pos, i + k).applyMatrix4(m.matrixWorld));
      const nn = new THREE.Vector3().subVectors(p[1], p[0]).cross(new THREE.Vector3().subVectors(p[2], p[0]));
      const A = nn.length() / 2; if (A < 1e-6) continue; nn.normalize();
      if (nn.y < -0.9 && Math.abs(p[0].y) < 0.002) continue;   // 바닥에 닿은 밑면은 안 보인다
      tris.push({ m: id, tag, n: nn, d: nn.dot(p[0]), p });
    }
  });
  // 같은 평면(법선 같음 · 거리 1mm 안) 끼리 묶어 서로 다른 덩어리의 삼각형이 넓이 있게 겹치나(2D 투영 · 겹친 상자로 근사)
  const key = (t: Tri) => `${Math.round(t.n.x * 100)},${Math.round(t.n.y * 100)},${Math.round(t.n.z * 100)}|${Math.round(t.d * 1000)}`;
  const groups = new Map<string, Tri[]>();
  for (const t of tris) { const k = key(t); if (!groups.has(k)) groups.set(k, []); groups.get(k)!.push(t); }
  const hits = new Map<string, { at: string; a: number }>();
  for (const ts of groups.values()) {
    if (ts.length < 2) continue;
    const an = [Math.abs(ts[0].n.x), Math.abs(ts[0].n.y), Math.abs(ts[0].n.z)], ax = an.indexOf(Math.max(...an));   // 사선 면도 — 가장 큰 축을 빼고 투영(상자 근사)
    const uv = (v: THREE.Vector3) => (ax === 0 ? [v.y, v.z] : ax === 1 ? [v.x, v.z] : [v.x, v.y]);
    const bb = ts.map((t) => { const q = t.p.map(uv); return [Math.min(...q.map((x) => x[0])), Math.min(...q.map((x) => x[1])), Math.max(...q.map((x) => x[0])), Math.max(...q.map((x) => x[1]))]; });
    for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
      if (ts[i].m === ts[j].m) continue;
      const ow = Math.min(bb[i][2], bb[j][2]) - Math.max(bb[i][0], bb[j][0]), oh = Math.min(bb[i][3], bb[j][3]) - Math.max(bb[i][1], bb[j][1]);
      if (ow <= 0.01 || oh <= 0.01) continue;
      const c = ts[i].p[0], k = `${ts[i].tag}×${ts[j].tag}@${Math.round(c.x * 10) / 10},${Math.round(c.z * 10) / 10}`;
      const o = hits.get(k) ?? { at: `[${Math.round(c.x * 1000)},${Math.round(c.y * 1000)},${Math.round(c.z * 1000)}] 법선${ts[i].n.toArray().map((v) => Math.round(v)).join(',')}`, a: 0 };
      o.a += ow * oh; hits.set(k, o);
    }
  }
  const list = [...hits.entries()].filter(([, o]) => o.a > 0.002);
  console.log(`${list.length ? '●' : '·'} ${n} 겹친 면 ${list.length}곳${list.length ? '\n    ' + list.slice(0, 12).map(([k, o]) => `${k.split('@')[0]} ${o.at} ${o.a.toFixed(3)}㎡`).join('\n    ') : ''}`);
}
