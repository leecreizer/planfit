// 빠른 광선(render/rayfast) — three 기본 광선과 같은 메시 · 같은 거리. 합친 메시(색인 있음 · 없음 · 재질 묶음) · 돌린 메시 · 숨김 층 · 최대 거리
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { firstHit } from '../src/render/rayfast';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const boxes = (n: number, flat: boolean) => { const gs = Array.from({ length: n }, () => { const g = new THREE.BoxGeometry(0.05 + rnd(), 0.05 + rnd(), 0.02 + rnd() * 0.4).translate(rnd() * 6 - 3, rnd() * 3, rnd() * 6 - 3); return flat ? g.toNonIndexed() : g; }); return mergeGeometries(gs, rnd() > 0.5)!; };
const meshes: THREE.Mesh[] = [];
for (let i = 0; i < 24; i++) {
  const g = boxes(i % 4 ? 30 : 2, i % 2 === 0), side = [THREE.FrontSide, THREE.DoubleSide, THREE.BackSide][i % 3];
  const m = new THREE.Mesh(g, g.groups.length ? g.groups.map(() => new THREE.MeshBasicMaterial({ side })) : new THREE.MeshBasicMaterial({ side }));
  for (const gr of g.groups) gr.materialIndex = g.groups.indexOf(gr);
  m.rotation.y = i % 5 ? 0 : rnd() * 3; m.position.set(rnd(), 0, rnd()); if (i % 7 === 3) m.layers.set(2);
  m.updateMatrixWorld(true); meshes.push(m);
}
const before = meshes.map((m) => `${m.geometry.index?.array.slice(0, 60).join()}|${m.geometry.getAttribute('position').count}`);
const f = firstHit(meshes), rc = new THREE.Raycaster(), o = new THREE.Vector3(), d = new THREE.Vector3();
let n = 0, bad = 0, hit = 0;
for (let i = 0; i < 6000; i++) {
  o.set(rnd() * 8 - 4, rnd() * 3, rnd() * 8 - 4);
  if (i % 3) d.set(0, 0, 0).setComponent(i % 3 === 1 ? 0 : 2, rnd() > 0.5 ? 1 : -1); else d.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
  rc.set(o, d); rc.far = i % 2 ? 1.2 : 20;
  const a = rc.intersectObjects(meshes, false)[0], b = f(rc); n++;
  if (a) hit++;
  if (!a !== !b || (a && b && (Math.abs(a.distance - b.distance) > 1e-5 || a.object !== b.object))) bad++;
}
if (meshes.some((m, i) => before[i] !== `${m.geometry.index?.array.slice(0, 60).join()}|${m.geometry.getAttribute('position').count}`)) { bad++; console.log('  형상이 바뀜'); }
console.log(`빠른 광선 확인 ${n} · 맞음 ${hit} · 어긋남 ${bad}`);
