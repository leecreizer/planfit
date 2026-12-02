// 난간 상자가 벽 몸 속으로 들어가나 — 3D 를 만들어 난간 상자 양 끝 안쪽 점이 벽 상자 · 벽 몸(광선)에 들어가는지 본다(사용자 2026-12-02 「벽들이 겹쳐 있어」)
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
import { buildHouse3D } from '@floorplan/house3d';
const [dir, ...names] = process.argv.slice(2);
for (const n of names) {
  const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
  const h = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} }).house;
  const g = buildHouse3D(h as never, { x: 0, z: 0 }, { H: 2400, labels: false });
  g.updateMatrixWorld(true);
  const walls: THREE.Mesh[] = [], rails: THREE.Mesh[] = [];
  g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; if (m.userData.house === 'wall' || m.userData.house === 'blocked') walls.push(m); if (m.userData.house === 'rail-wall') rails.push(m); });
  for (const m of walls) { m.material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); }
  const rc = new THREE.Raycaster();
  // 점이 벽 몸 속인가 — 위로 쏜 광선이 벽 면을 홀수 번 지나면 속(닫힌 몸)
  // 점이 벽 몸 속인가 — 옆 네 방향 광선의 첫 면이 광선과 같은 쪽을 보면(면 뒤에서 나가는 것) 속. 넷 중 셋 이상
  const nm = new THREE.Matrix3();
  const inside = (p: THREE.Vector3) => { let k = 0; for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const dir = new THREE.Vector3(d[0], 0, d[1]); rc.set(p, dir); const hit = rc.intersectObjects(walls, false)[0]; if (!hit?.face) continue; nm.getNormalMatrix(hit.object.matrixWorld); const nn = hit.face.normal.clone().applyMatrix3(nm).normalize(); if (nn.dot(dir) > 0.5) k++; } return k >= 3; };
  let bad = 0;
  for (const r of rails) {
    const L = (r.geometry as THREE.BoxGeometry).parameters.width, T = (r.geometry as THREE.BoxGeometry).parameters.depth;
    for (const e of [-1, 1]) for (const c of [-1, 0, 1]) {
      const p = new THREE.Vector3(e * (L / 2 - 0.004), 0, c * (T / 2 - 0.004)).applyMatrix4(r.matrixWorld); p.y = 0.25;
      if (inside(p)) { bad++; console.log(`  ${n} 겹침 난간 끝(${e}) 면(${c}) at [${Math.round(p.x * 1000)}, ${Math.round(p.z * 1000)}]`); }
    }
  }
  console.log(`${n} 난간 ${rails.length}개 · 벽 속으로 들어간 끝 점 ${bad}`);
}
