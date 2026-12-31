// ④ 경로 추적에 장면을 넘길 때 — 보이는 것만.
// three-gpu-pathtracer · three-mesh-bvh 는 장면을 scene.traverse 로 훑어 숨긴 물건까지 GPU 버퍼에 올린다(보임 표시만 0). 닫힌 붙박이장 속
// 옷 · 소품이 꼭짓점 178만 개라 보이는 것(62만)보다 훨씬 많았고, 한 버퍼가 312MB 가 되어 GPU 한도를 넘어 화면이 까맣게 나왔다(2026-12-28 실측).
// 넘긴 뒤 보임이 바뀌어도 라이브러리는 다시 읽지 않으므로(장면을 다시 넘겨야 한다) 빼도 결과는 같다
import type * as THREE from 'three';

/** 넘길 물건 목록 — 여러 프레임에 나눠 넘길 때 처음 목록을 끝까지 쓴다(그 사이 문이 열려도 앞뒤가 어긋나지 않게) */
export function visibleList(scene: THREE.Object3D) {
  const list: THREE.Object3D[] = [];
  scene.traverseVisible((o) => { if (!(o as THREE.Line).isLine && !(o as THREE.Points).isPoints) list.push(o); });
  return list;
}
/** fn 을 도는 동안 장면 훑기(traverse)가 보이는 물건만 지나가게 한다. 선 · 점도 뺀다 — 라이브러리가 지나가는 형상마다 색인(index)을 붙이는데,
 *  선(문 여는 자리 표시 등)에 붙으면 이미 지은 실시간 셰이더와 어긋나 실시간으로 돌아온 뒤 화면이 멈췄다(LineStrip 오류) */
export function visibleOnly<T>(scene: THREE.Object3D, fn: () => T, list = visibleList(scene)): T {
  scene.traverse = (cb) => list.forEach(cb);
  try { return fn(); } finally { delete (scene as Partial<THREE.Object3D>).traverse; }
}

/** 빛나는 등기구 판(늘 밝은 재질) — 그림자 광선은 지나가게. 조명이 그 판 안쪽에 있어(판 2.34~2.40m · 빛 2.38m) 천장 조명이 통째로 막히고
 *  실내가 캄캄했다. 실시간 화면도 이 판은 그림자를 안 만들고, ① MuTracer 는 이 재질을 뺀다 */
export function glowPassesLight(scene: THREE.Object3D) {
  scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !m.castShadow && (m.material as THREE.MeshBasicMaterial).isMeshBasicMaterial) (m as any).visibleToShadowRays = false; });
}

/** 넘긴 장면과 지금 장면이 갈라졌는지 — 라이브러리는 받은 순간의 보임 · 자리만 쓰고 다시 읽지 않는다. 그래서 켜자마자 숨기는 천장이 화면을
 *  하얗게 덮었고(숨기기는 다음 프레임), 시점을 돌려도 카메라 쪽 벽이 그대로였다.
 *  'same' 그대로 · 'moved' 넘긴 것 안에서 보임 · 자리만 바뀜(표시만 다시 읽으면 된다) · 'missing' 안 넘긴 것이 보인다(다시 넘겨야 한다 — 도어를 열어 드러난 소품) */
export class SentScene {
  private sent = new Set<THREE.Object3D>();
  private key = 0;
  /** 막 넘겼다 */
  mark(scene: THREE.Object3D) { this.sent.clear(); this.key = this.scan(scene, (o) => { this.sent.add(o); }); }
  check(scene: THREE.Object3D): 'same' | 'moved' | 'missing' {
    let missing = false;
    const key = this.scan(scene, (o) => { if (!this.sent.has(o)) missing = true; });
    if (key === this.key) return 'same';
    this.key = key;
    return missing ? 'missing' : 'moved';
  }
  private scan(scene: THREE.Object3D, each: (o: THREE.Object3D) => void) {
    scene.updateMatrixWorld();
    let h = 0;
    scene.traverseVisible((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      each(o);
      const e = o.matrixWorld.elements;
      h = (Math.imul(h, 31) + o.id) | 0;
      for (const i of [0, 2, 5, 8, 10, 12, 13, 14]) h = (Math.imul(h, 31) + Math.round(e[i] * 1e4)) | 0;
    });
    return h;
  }
}
