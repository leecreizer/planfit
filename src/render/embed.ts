// ② 라이트맵 굽기(zalo/three.js webgpu_lightmap_baking) · ③ 서펠 GI(jure/webgiya)
// 두 엔진은 WebGPU 렌더러를 쓰고(서펠은 three 0.182) 플래너의 WebGL 렌더러와 장면을 나눌 수 없다.
// 그래서 시험 앱(라이트맵 굽기 · 서펠 GI)을 임베드 빌드해 public/engines 에 두고 iframe 으로 띄운 뒤,
// 지금 장면(방 + 붙박이장)을 GLB 로, 시점·조명은 값으로 보낸다. 엔진 코드는 시험 때 그대로다.
//
// 조명은 실시간 — 장면을 다시 넘기지 않고 값만 보낸다(type 'light'). 굽기 엔진은 직접광(해·다운라이트)을 원래 실시간으로
// 그리고(directLight 'live') 라이트맵에는 해·하늘의 튄 빛만 굽는다. 다운라이트·천장 조명(발광 기구)은 굽지 않고 실시간으로만
// (사용자 지시 2026-11-02 — 엔진 embedMain liveLampsOff). 그래서 조명 값은 즉시 바뀌고, 해가 바뀔 때만 놓은 뒤 다시 굽는다.
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

export type EmbedKind = 'bake' | 'surfel';
type Sun = { azimuth: number; elevation: number; intensity: number };
/** 엔진에 보내는 조명 값 — 다운라이트 세기(칸델라)·발광 기구·색은 절댓값 */
export type LightPayload = {
  sun: Sun; sunTarget: number[];
  spot: { intensity: number; color: number };
  glow: { intensity: number; color: number };
  exposure: number;
};
export type EmbedHandle = { readonly ready: boolean; setLight(l: LightPayload): void; setCamera(camera: THREE.PerspectiveCamera, target: THREE.Vector3, hidden?: number[]): void; setActive(on: boolean): void; readonly status: string; dispose(): void };

const PAGES: Record<EmbedKind, string> = {
  bake: 'engines/bake/embed.html',
  surfel: 'engines/surfel/index.html?embed&scene=planner',
};

export async function startEmbed(kind: EmbedKind, host: HTMLElement, objects: THREE.Object3D[],
  camera: THREE.PerspectiveCamera, target: THREE.Vector3, light: LightPayload,
  onStatus: (text: string) => void, onReady?: () => void): Promise<EmbedHandle> {
  onStatus('장면 내보내는 중…');
  // 보기용 모서리 선은 빼고 보이는 메시만
  const lines: THREE.Object3D[] = [];
  // 창 유리도 뺀다 — 굽기 · 서펠 엔진은 투과(transmission)를 모르고 유리를 불투명 판으로 굽는다. 그래서 창이 하얗게 막히고
  //   해 · 하늘 빛이 하나도 안 들어왔다(사용자 2026-11-17 「창문도 다 막혀서 빛도 안들어오고」). 유리를 빼면 창은 뚫린 구멍이라 빛이 그대로 든다
  // 그리지 않는 판정 상자(창 · 문 고르기 — 재질만 숨김)도 뺀다 — glTF 는 재질 숨김을 담지 못해 엔진에선 창 구멍을 막는 흰 판이 됐다
  const isPick = (c: THREE.Object3D) => [(c as THREE.Mesh).material ?? []].flat().every((m) => m.visible === false || m.colorWrite === false);
  const isGlass = (c: THREE.Object3D) => /glass/i.test(c.name) || [(c as THREE.Mesh).material ?? []].flat().some((m) => ((m as THREE.MeshPhysicalMaterial).transmission ?? 0) > 0 || (m.transparent && m.opacity < 0.5));
  objects.forEach(o => o.traverse(c => { if ((c.name === 'edge-lines' || c.name === 'contact-shadow' || ((c as THREE.Mesh).isMesh && (isGlass(c) || isPick(c)))) && c.visible) { c.visible = false; lines.push(c); } }));
  // 메시마다 플래너 물체 번호(ek) — 굽기 화면이 「화면에서만 숨길 것」을 이 번호로 받는다(setCamera)
  objects.forEach(o => o.traverse(c => { if ((c as THREE.Mesh).isMesh) c.userData.ek = c.id; }));
  // 구운 장 그늘(aoMap)은 빼고 보낸다 — 굽기·서펠 엔진이 그늘을 직접 계산하므로 같이 보내면 두 번 어두워진다
  const aoOff = new Map<THREE.MeshStandardMaterial, THREE.Texture>();
  objects.forEach(o => o.traverse(c => {
    for (const m of [(c as THREE.Mesh).material ?? []].flat() as THREE.MeshStandardMaterial[]) if (m.aoMap) { aoOff.set(m, m.aoMap); m.aoMap = null; }
  }));
  let glb: ArrayBuffer;
  try {
    glb = await new GLTFExporter().parseAsync(objects, { binary: true, onlyVisible: true }) as ArrayBuffer;
  } finally {
    lines.forEach(l => (l.visible = true));
    aoOff.forEach((t, m) => (m.aoMap = t));
  }

  const frame = document.createElement('iframe');
  frame.className = 'engine-frame';
  frame.src = `${import.meta.env.BASE_URL}${PAGES[kind]}`;
  frame.allow = 'fullscreen';
  // 굽기 화면은 보여 주기만 — 마우스는 밑의 플래너 화면이 받아 장 고르기 · 편집 · 시점 돌리기를 하고, 시점은 setCamera 로 보낸다
  //   (사용자 2026-11-17 「라이트맵 굽기로 렌더모드 변경하면 편집이 안되는데 왜그래?」 — 엔진 화면이 마우스를 다 가져갔다).
  //   서펠은 시점 받기가 없어 예전처럼 그 화면에서 직접 돌린다
  if (kind === 'bake') frame.style.pointerEvents = 'none';
  // 굽기는 구운 결과가 볼 만해질 때까지(샘플 32 · 다 구움) 화면을 숨긴다 — 그동안 밑의 실시간 화면이 바뀐 장면을 바로 보여 준다
  //   (사용자 2026-11-17 「변화가 실시간으로 되어야해」 — 편집할 때마다 엔진이 새로 뜨며 화면이 검게 비거나 옛 장면이 남았다)
  let ready = kind !== 'bake';
  if (!ready) frame.style.visibility = 'hidden';
  host.append(frame);
  onStatus(kind === 'bake' ? '라이트맵 굽기 엔진 시작 중…' : '서펠 GI 엔진 시작 중…');

  let active = true, status = '', loaded = false;
  let last = light;
  /* 숨긴 엔진 화면 멈추기 — display:none 이어도 브라우저가 iframe 의 requestAnimationFrame 을 계속 돌려(2초에 110번, 실측 2026-11-06)
   * 숨긴 엔진이 GPU 로 계속 그렸다. 같은 출처라 그 창의 requestAnimationFrame 을 바꿔 쥐고 있다가 다시 보일 때 돌려준다 */
  const held: FrameRequestCallback[] = [];
  const freeze = (on: boolean) => {
    const w = frame.contentWindow as (Window & { __raf?: Window['requestAnimationFrame'] }) | null;
    if (!w) return;
    try {
      w.__raf ??= w.requestAnimationFrame.bind(w);
      if (on) w.requestAnimationFrame = (cb) => { held.push(cb); return 0; };
      else { w.requestAnimationFrame = w.__raf; for (const cb of held.splice(0)) w.__raf(cb); }
    } catch { /* 다른 출처면 그대로 — 숨기기만 */ }
  };
  const send =(m: unknown, transfer: Transferable[] = []) => frame.contentWindow?.postMessage(m, '*', transfer);
  const onMsg = (e: MessageEvent) => {
    if (e.source !== frame.contentWindow) return;
    const m = e.data;
    if (m?.type === 'ready') {
      loaded = true;
      send({
        type: 'scene', glb, light: last, sun: last.sun, sunTarget: last.sunTarget,
        camera: { position: camera.position.toArray(), target: target.toArray(), fov: camera.fov },
      }, [glb]);
    } else if (m?.type === 'status') {
      status = [m.text, m.warning].filter(Boolean).join(' · ');
      const n = /샘플 (\d+)/.exec(m.text ?? '');
      if (!ready && (/구움/.test(m.text ?? '') || (n && +n[1] >= 32))) { ready = true; frame.style.visibility = ''; onReady?.(); }
      if (active) onStatus(status);
    }
  };
  window.addEventListener('message', onMsg);
  return {
    get ready() { return ready; },
    get status() { return status; },
    // 저장해 둔 결과 사이를 오갈 때 — 숨긴 화면은 그리기 루프까지 멈춘다(위 freeze)
    setActive(on) { if (active === on) return; active = on; frame.style.display = on ? '' : 'none'; freeze(!on); if (on && status) onStatus(status); },
    // 조명 값만 보낸다 — 엔진이 직접광은 즉시, 튄 빛은 놓은 뒤 다시 굽는다(엔진 쪽에서 같은 값이면 무시)
    setLight(l) { last = l; if (loaded) send({ type: 'light', light: l }); },
    setCamera(cam, tgt, hidden) { if (loaded && kind === 'bake') send({ type: 'camera', position: cam.position.toArray(), target: tgt.toArray(), fov: cam.fov, hidden }); },
    dispose() {
      window.removeEventListener('message', onMsg);
      frame.remove();
    },
  };
}
