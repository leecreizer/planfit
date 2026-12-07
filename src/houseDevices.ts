// 집 전체 설비의 실물 모델 — 천장형 시스템 에어컨 · 천장 환기구 · 통합 패널(온도조절기 + 조명) · 랜/TV 단자판 · 환기장치.
// 설비 보기(mep3d)의 점 · 관과 달리 늘 보이는 방 장면의 물체다(방 묶음에 붙는다). 자리는 Design.houseMep(도면 불러오기가 잡은 방별 자리)과 환기장치 인입점.
// 천장형 시스템 에어컨은 붙박이장 플래너와 같은 모델 파일(public/props/fix/ceilac.glb — 1방향 천장형, 1,410 × 500 × 두께 35. 윗면이 y 0 = 천장, 긴 쪽이 x, 바람 나오는 쪽이 +z)을 쓰고,
// 자리도 그 룰을 따른다: 창문 앞 천장 · 긴 쪽을 창과 나란히 · 바람 나오는 쪽이 방 안(자리 계산은 houseKitchen houseMep 의 acC).
// 환기구 · 패널 · 단자판 · 환기장치는 받아 온 모델이 없어 실물 치수로 여기서 짓는다(가정): 원형 디퓨저 Ø300 · 벽 패널 120 × 180(거실 월패드 260 × 170) · 단자판 75 × 122
// 사용자 2026-11-19 「실제 천장형 모델링 가져와서 배치해」 · 「천장형 시스템 에어컨은 붙박이장플래너에서 가져오고 배치위치는 창문 앞쪽이야 룰을 따라」
import * as THREE from 'three';
import { gltfLoader } from './gltf';
import { shareTree } from './dispose';
import { houseVentAt, OUTDOOR_UNIT, type Design } from './plan';
import { acSpotFree, ventBesideLamp } from './houseLights';

const S = 0.001;
const mat = (color: string, roughness = 0.55, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

/** 치수(mm) 상자 — 가운데 (x, y, z) */
function box(m: THREE.Material, w: number, h: number, d: number, x = 0, y = 0, z = 0): THREE.Mesh {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w * S, h * S, d * S), m);
  b.position.set(x * S, y * S, z * S); b.castShadow = true; b.receiveShadow = true;
  return b;
}

/** 시스템 에어컨 모델 파일 — 한 번 받아 여러 방이 같이 쓴다(형상 · 재질 · 텍스처 공유) */
let acGlb: THREE.Object3D | null = null, acP: Promise<THREE.Object3D | null> | null = null;
function acModel(): Promise<THREE.Object3D | null> {
  acP ??= gltfLoader.loadAsync(`${import.meta.env.BASE_URL}props/fix/ceilac.glb`).then((g) => {
    g.scene.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; for (const mt of [m.material].flat() as THREE.MeshStandardMaterial[]) if (mt.map) mt.map.anisotropy = 16; });   // 서서 올려다봐도 토출구 결이 뭉개지지 않게
    return (acGlb = shareTree(g.scene));
  }).catch((e) => { console.warn('[설비] 천장 시스템 에어컨 모델', e); return null; });
  return acP;
}
/** 모델 파일이 오기 전 잠깐 보이는 모양 — 같은 크기의 천장 판 + 토출구(+z 쪽) */
function acStandIn(white: THREE.Material, dark: THREE.Material): THREE.Group {
  const g = new THREE.Group(); g.name = 'ac-standin';
  g.add(box(white, 1410, 35, 500, 0, -17.5, 0), box(dark, 1180, 4, 70, 0, -36, 150), box(dark, 1180, 3, 150, 0, -36, -90));
  return g;
}

/** 원형 천장 디퓨저 Ø200 — 예전 Ø300 은 방 가운데 조명과 겹쳐 커 보였다(사용자 2026-11-20 「환기구 크기를 줄이고 조명 옆에 띄워서」). 자리는 ventBesideLamp */
function diffuser(white: THREE.Material, gray: THREE.Material): THREE.Group {
  const g = new THREE.Group(); g.name = 'vent-diffuser';
  const ring = (r: number, h: number, y: number, m: THREE.Material) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r * S, r * S, h * S, 32), m); c.position.y = y * S; c.castShadow = true; return c; };
  g.add(ring(100, 8, -4, white), ring(70, 11, -7, gray), ring(40, 14, -9, white));
  return g;
}

/** 벽 판 — 원점 = 벽 면, +z 가 방 쪽. 판 w × h × t, 안에 어두운 화면 · 구멍 */
function wallPlate(white: THREE.Material, dark: THREE.Material, w: number, h: number, t: number, inner: [number, number, number, number][]): THREE.Group {
  const g = new THREE.Group();
  g.add(box(white, w, h, t, 0, 0, t / 2));
  for (const [iw, ih, ix, iy] of inner) g.add(box(dark, iw, ih, 2, ix, iy, t + 0.6));
  return g;
}

/** 집 전체 설비 모델 묶음 — 불러온 집이 없으면 null */
export function houseDevices(d: Design, onModel?: () => void): THREE.Group | null {
  const hm = d.houseMep;
  if (!hm) return null;
  const H = d.room.h, white = mat('#f3f3f0'), dark = mat('#26282b', 0.35), gray = mat('#c9cbcd', 0.5), glass = mat('#15181c', 0.15, 0.2);
  const g = new THREE.Group(); g.name = 'house-devices';
  const acs: THREE.Group[] = [];   // 모델 파일을 기다리는 에어컨 자리
  // wallAt = 붙은 벽 자리(엔진 m) — 화면에서 그 벽을 숨기면 같이 숨는다(scene)
  const onWall = (o: THREE.Object3D, p: [number, number], n: [number, number], y: number) => { o.position.set(p[0] * S, y * S, p[1] * S); o.rotation.y = Math.atan2(n[0], n[1]); o.userData.wallAt = [(p[0] - n[0] * 60) * S, (p[1] - n[1] * 60) * S]; g.add(o); };
  for (const rm of hm.rooms) {
    // 천장형 시스템 에어컨 — 창문 앞 천장, 긴 쪽(x)이 창과 나란히 · 바람 나오는 쪽(+z)이 방 안(n)
    const a = acSpotFree(d, rm), ac = new THREE.Group();   // 창문 앞 — 큰 물건(키큰장 · 붙박이장)과 겹치면 비킨 자리 ac.name = 'ac-ceiling'; ac.userData.label = `${rm.name} 천장형 시스템 에어컨`;
    ac.position.set(a.p[0] * S, H * S, a.p[1] * S); ac.rotation.y = Math.atan2(a.n[0], a.n[1]);
    if (acGlb) ac.add(acGlb.clone(true));
    else { ac.add(acStandIn(white, dark)); acs.push(ac); }
    g.add(ac);
    const v = ventBesideLamp(d, houseVentAt(rm), a.p), vd = diffuser(white, gray); vd.position.set(v[0] * S, H * S, v[1] * S); vd.userData.label = `${rm.name} 환기 급기구`; g.add(vd);
    // 통합 패널 — 거실은 월패드(화면 큰 것), 방은 온도조절기 + 조명 스위치 판
    if (rm.thermo) {
      const living = rm.kind === 'living';
      const pn = living ? wallPlate(white, glass, 260, 170, 16, [[232, 142, 0, 0]]) : wallPlate(white, glass, 120, 180, 14, [[92, 70, 0, 38], [40, 40, -24, -44], [40, 40, 24, -44]]);
      pn.name = 'wall-panel'; pn.userData.label = living ? `${rm.name} 제어 패널` : `${rm.name} 통합 패널`;
      onWall(pn, rm.thermo.p, rm.thermo.n, 1200);
    }
    // 랜 · TV 단자판(거실은 옆에 콘센트 판 하나 더)
    const lan = wallPlate(white, dark, 75, 122, 9, [[16, 14, -14, 0], [16, 14, 14, 0]]); lan.name = 'lan-plate'; lan.userData.label = rm.kind === 'living' ? `${rm.name} TV · 인터넷 단자` : `${rm.name} 랜 단자`;
    onWall(lan, rm.lan.p, rm.lan.n, 300);
    if (rm.kind === 'living') { const tn: [number, number] = [-rm.lan.n[1], rm.lan.n[0]]; const out = wallPlate(white, dark, 75, 122, 9, [[34, 34, 0, 26], [34, 34, 0, -26]]); out.name = 'outlet-plate'; onWall(out, [rm.lan.p[0] + tn[0] * 200, rm.lan.p[1] + tn[1] * 200], rm.lan.n, 300); }
  }
  for (const b of hm.baths) { const v = ventBesideLamp(d, b.c), vd = diffuser(white, gray); vd.position.set(v[0] * S, H * S, v[1] * S); vd.userData.label = `${b.name} 환기구`; g.add(vd); }
  // 환기장치(전열교환기) — 도면 불러오기가 잡은 천장 자리(연결 공간). 몸통 600 × 300 × 500 이 천장 밑에 달린다
  const ev = d.mep?.inlets?.erv;
  if (ev) { const body = new THREE.Group(); body.name = 'erv-unit'; body.add(box(gray, 600, 300, 500, 0, -150, 0), box(dark, 120, 120, 6, -180, -150, 253), box(dark, 120, 120, 6, 180, -150, 253)); body.position.set(ev.x * S, H * S, ev.z * S); body.userData.label = '환기장치(전열교환기)'; g.add(body); }
  // 실외기(멀티형 한 대) — 몸통 + 앞 팬 그릴(위아래 둘) + 받침. 뒷면이 벽 쪽, 앞(팬)이 방 안쪽(n). 받아 온 모델이 없어 치수(OUTDOOR_UNIT)로 지었다
  if (hm.outdoor) {
    const U = OUTDOOR_UNIT, od = new THREE.Group(); od.name = 'outdoor-unit'; od.userData.label = `에어컨 실외기(${hm.outdoor.where})`;
    od.add(box(white, U.w, U.h - 60, U.d, 0, 60 + (U.h - 60) / 2, 0), box(gray, U.w - 120, 50, U.d + 60, 0, 30, 0));
    for (const fy of [U.h * 0.3 + 30, U.h * 0.72 + 15]) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.012, 40), dark); ring.rotation.x = Math.PI / 2; ring.position.set(-0.11, fy * S, (U.d / 2 + 4) * S); od.add(ring);
      for (let k = -3; k <= 3; k++) od.add(box(gray, 400, 6, 6, -110, fy + k * 52, U.d / 2 + 12));
    }
    od.add(box(gray, 150, U.h - 200, 6, U.w / 2 - 110, 60 + (U.h - 60) / 2, U.d / 2 + 2));
    od.position.set(hm.outdoor.p[0] * S, 0, hm.outdoor.p[1] * S); od.rotation.y = Math.atan2(hm.outdoor.n[0], hm.outdoor.n[1]);
    g.add(od);
  }
  // 모델 파일이 오면 잠깐 보이던 모양과 바꿔 끼우고 다시 그리게 알린다(묶음이 그사이 장면에서 빠졌으면 그만둔다)
  if (acs.length) void acModel().then((m) => {
    if (!m || !g.parent) return;
    for (const ac of acs) { for (const c of [...ac.children]) { ac.remove(c); c.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); } ac.add(m.clone(true)); }
    onModel?.();
  });
  return g.children.length ? g : null;
}
