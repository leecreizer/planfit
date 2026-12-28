// ④ 경로 추적에 넘기는 장면(src/render/ptscene.ts) — 숨긴 물건(닫힌 붙박이장 속 소품 등)은 올리지 않는가.
// 숨긴 것까지 올려 꼭짓점 버퍼가 312MB 가 되어 GPU 한도(256MB)를 넘고 화면이 까맣게 나왔다(2026-12-28)
import * as THREE from 'three';
import { PathtracerBVHComputeData } from '../vendor/three-gpu-pathtracer/src/webgpu/nodes/PathtracerBVHComputeData.js';
import { MeshBVH } from 'three-mesh-bvh';
import { glowPassesLight, SentScene, visibleOnly } from '../src/render/ptscene';
const scene = new THREE.Scene(), mat = new THREE.MeshStandardMaterial();
const add = (to: THREE.Object3D, g: THREE.BufferGeometry) => { g.setAttribute('tangent', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)); (g as any).boundsTree = new MeshBVH(g); const m = new THREE.Mesh(g, mat); to.add(m); return m; };
const box = add(scene, new THREE.BoxGeometry()), closed = new THREE.Group();
closed.visible = false; scene.add(closed); const props = add(closed, new THREE.SphereGeometry(1, 64, 32));
const off = add(scene, new THREE.SphereGeometry(1, 32, 16)); off.visible = false;
scene.updateMatrixWorld(true);
const upload = () => visibleOnly(scene, () => { const d = new PathtracerBVHComputeData(scene) as any; d.update(); return d.storage.attributes.value.count as number; });
const n = (m: THREE.Mesh) => m.geometry.attributes.position.count, shut = upload();
closed.visible = true; const open = upload();
let bad = 0; if (shut !== n(box)) bad++; if (open !== n(box) + n(props)) bad++;
let all = 0; scene.traverse(() => all++); if (all !== 5) bad++;   // 넘긴 뒤 장면 훑기는 원래대로
try { visibleOnly(scene, () => { throw 0; }); } catch { /* 일부러 */ } if (Object.prototype.hasOwnProperty.call(scene, 'traverse')) bad++;
// 넘긴 뒤 바뀐 것 알아채기 — 그대로 · 천장 숨김 · 되돌림 · 도어 돌림 · 안 넘긴 소품이 드러남
const S = new SentScene(); closed.visible = false; const ceil = add(scene, new THREE.PlaneGeometry()); S.mark(scene);
const want = (w: string) => { const g = S.check(scene); if (g !== w) { bad++; console.log(`기대 ${w} · 실제 ${g}`); } };
want('same'); ceil.visible = false; want('moved'); want('same'); ceil.visible = true; want('moved'); box.rotation.y = 0.3; want('moved'); want('same'); closed.visible = true; want('missing');
// 선은 지나가지 않는다(색인이 붙으면 실시간 화면이 깨진다) · 빛나는 등기구 판만 그림자 광선 통과
const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)])); scene.add(line);
let sawLine = false; visibleOnly(scene, () => scene.traverse((o) => { if (o === line) sawLine = true; })); if (sawLine) bad++;
const glow = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); scene.add(glow); glowPassesLight(scene);
if ((glow as any).visibleToShadowRays !== false || (box as any).visibleToShadowRays === false) bad++;
console.log(`경로 추적 넘기기 닫힘 ${shut} · 열림 ${open} · 어긋남 ${bad}`);
