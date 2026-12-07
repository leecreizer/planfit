// 여닫이 방문 — 블렌더로 만든 실물 부품(public/openings/door_swing.glb)을 개구부 크기에 맞춰 조립한다.
// 참고: 한샘 도어 카탈로그 — HSD 001 평문(36T 매트 아이보리) · 일반 문틀(PVC 발포 일체형 + 문선 70 + 문틀 턱 · 고무 패킹) · 리브형 레버 · 이지경첩.
//   사용자 2026-12-07 「모든 도어 창호 실제 이미지 검색해서 블랜더로 만들어서 적용해」(미닫이문 · 여닫이문 · 중문 · 창문 · 이중창문)
// 부품 좌표(m, three 축)는 「오른쪽 문틀」 기준: x 0 = 벽 구멍 가장자리(구멍 안이 -x) · z 0 = 방 쪽 벽 면(벽 속 z < 0) · y = 바닥에서 위.
//   길이 방향(문선 · 문틀 · 턱 · 패킹)은 1m 로 만들어 두고 늘린다 — 단면은 그대로라 늘려도 모양이 안 뭉개진다. 철물(레버 · 경첩 · 걸쇠판)은 늘리지 않는다.
// 모델 좌표는 도면 읽기(floorplan houseOpenings3d)와 같다: 원점 = 개구부 가운데 · 바닥 · 열리는 쪽 벽 면, x = 벽을 따라, z+ = 열리는 쪽 방 안
import * as THREE from 'three';
import { gltfLoader } from './gltf';
import { shareTree } from './dispose';

const casingMat = new THREE.MeshPhysicalMaterial({ color: '#f7f6f2', roughness: 0.45 });
const leafMat = new THREE.MeshPhysicalMaterial({ color: '#efece6', roughness: 0.85 });
const metalMat = new THREE.MeshPhysicalMaterial({ color: '#a9a59f', metalness: 1, roughness: 0.3 });
const rubberMat = new THREE.MeshPhysicalMaterial({ color: '#2b2b2b', roughness: 0.8 });
// 미닫이(유닛 슬라이딩 크림) — 알루미늄 프레임 · 트랙은 크림 도장, 유리는 불투명 흰 5T, 하부 레일은 알루미늄
const sFrameMat = new THREE.MeshPhysicalMaterial({ color: '#d6cebe', roughness: 0.4, metalness: 0.2 });   // 흰 유리와 구분되게 크림을 한 단계 진하게
const sPanelMat = new THREE.MeshPhysicalMaterial({ color: '#f3f3f0', roughness: 0.15 });
const sRailMat = new THREE.MeshPhysicalMaterial({ color: '#a7a49f', metalness: 1, roughness: 0.35 });
// 창호(한샘 내창 단창 MHSP_120 · 발코니 이중창 MHSP_250) — PVC 흰색 · 페어유리(유리 사이 간봉) · 그립 핸들 · 크리센트
const pvcMat = new THREE.MeshPhysicalMaterial({ color: '#f6f6f4', roughness: 0.35 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: '#dfe9ec', roughness: 0.03, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false });
const spacerMat = new THREE.MeshPhysicalMaterial({ color: '#8c8f93', metalness: 0.8, roughness: 0.4 });
const hwMat = new THREE.MeshPhysicalMaterial({ color: '#e9e9e7', metalness: 0.3, roughness: 0.3 });
// 3연동 중문(한샘 슬림소프트 3연동 — 문틀 폭 125 · 프레임 18 슬림 · 강화유리 · 하부레일 ALL 알루미늄)
const jAlMat = new THREE.MeshPhysicalMaterial({ color: '#2f3033', metalness: 0.6, roughness: 0.35 });
const jGlassMat = new THREE.MeshPhysicalMaterial({ color: '#d9dcd8', roughness: 0.03, metalness: 0, transparent: true, opacity: 0.18, depthWrite: false });
const MAT: Record<string, THREE.Material> = { jjamb: jAlMat, jtrack: jAlMat, jstile: jAlMat, jhandle: jAlMat, jrail: sRailMat, jglass: jGlassMat, wframe1: pvcMat, wframe2: pvcMat, wsash: pvcMat, wglass: glassMat, wspacer: spacerMat, wgrip: hwMat, wcres: hwMat,
  track1: sFrameMat, track2: sFrameMat, sframe: sFrameMat, spanel: sPanelMat, shandle: sFrameMat, srail: sRailMat, sguide: rubberMat,
  casing: casingMat, jamb: casingMat, stop: casingMat, gasket: rubberMat, leaf: leafMat, lever: metalMat, hinge: metalMat, strike: metalMat };
shareTree(new THREE.Mesh(undefined, Object.values(MAT)));

/** 부품 형상(이름 → 지오메트리). 모델 파일이 오기 전엔 null */
let kit: Map<string, THREE.BufferGeometry> | null = null;
let missed = false;
/** 모델 파일 받기(여닫이 · 미닫이) — 실패하면 상자 모델(도면 읽기 · houseDoorModels)을 그대로 쓴다 */
const FILES = ['door_swing', 'door_slide', 'window_kit', 'jungmun'];
export const doorKitReady: Promise<boolean> = Promise.all(FILES.map((f) => gltfLoader.loadAsync(`${import.meta.env.BASE_URL}openings/${f}.glb`))).then((gs) => {
  const m = new Map<string, THREE.BufferGeometry>();
  for (const g of gs) g.scene.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) { x.updateWorldMatrix(true, false); const geo = x.geometry.clone().applyMatrix4(x.matrixWorld); geo.computeBoundingSphere(); m.set(x.name, geo); } });
  shareTree(new THREE.Group().add(...[...m.values()].map((geo) => new THREE.Mesh(geo))));
  kit = m; return true;
}).catch((e) => { console.warn('[문] 부품 모델', e); return false; });
/** 모델 파일이 오기 전에 집을 지어 상자 문이 들어갔나 — 오면 다시 지을지 판단(main) */
export const doorKitMissed = () => missed;

function part(g: THREE.Group, key: string, name: string, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, rz = 0) {
  const geo = kit!.get(key);
  if (!geo) return null;
  const m = new THREE.Mesh(geo, MAT[key]);
  m.name = name; m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.z = rz;
  m.castShadow = true; m.receiveShadow = true;
  g.add(m); return m;
}

/** 여닫이 방문 — 폭 w · 높이 h · 벽 두께 t(m), hingeX = 경첩 쪽(+1 = x+). 부품 모델이 아직이면 null */
export function swingDoorKit(w: number, h: number, t: number, hingeX: 1 | -1): THREE.Group | null {
  if (!kit) { missed = true; return null; }
  const g = new THREE.Group(); g.name = 'house-door';
  const CW = 0.048, JD = 0.025;            // 문선이 구멍 밖으로 나온 폭 · 문틀 두께
  // 문선 — 양쪽 벽 면(뒷면은 z 뒤집기). 다리는 위 문선 아래까지, 위 문선은 전체 폭(맞댐)
  for (const [z, sz] of [[0, 1], [-t, -1]] as const) {
    for (const s of [1, -1]) part(g, 'casing', 'door-casing', s * w / 2, 0, z, s, h - 0.022, sz);
    part(g, 'casing', 'door-casing', w / 2 + CW, h, z, 1, w + 2 * CW, sz, Math.PI / 2);
  }
  // 문틀 · 턱 · 패킹 — 다리 + 머리(머리는 문틀 사이 폭)
  for (const s of [1, -1]) {
    part(g, 'jamb', 'door-jamb', s * w / 2, 0, 0, s, h - JD, t);
    part(g, 'stop', 'door-jamb', s * w / 2, 0, 0, s, h - 0.037);
    part(g, 'gasket', 'door-gasket', s * w / 2, 0, 0, s, h - 0.034);
  }
  part(g, 'jamb', 'door-jamb', w / 2, h, 0, 1, w, t, Math.PI / 2);
  part(g, 'stop', 'door-jamb', w / 2 - JD, h, 0, 1, w - 2 * JD, 1, Math.PI / 2);
  part(g, 'gasket', 'door-gasket', w / 2 - 0.028, h, 0, 1, w - 0.056, 1, Math.PI / 2);
  // 문짝 — 문틀 사이에서 양옆 3mm · 위 3mm · 아래 8mm 틈
  const lw = w - 2 * JD - 0.006, ly = 0.008, lh = h - JD - 0.003 - ly;
  const leaf = part(g, 'leaf', 'door-leaf', 0, ly, 0, lw / 0.85, lh / 2.07)!;
  leaf.userData.size = { w: lw, h: lh, d: 0.036, z: -0.019 };      // 욕실 문 갤러리(styleBathDoors)가 상자 치수 대신 읽는다
  // 경첩 3개 — 문짝 옆 틈 가운데, 앞면에서 통이 살짝 나온다
  const hx = hingeX * (lw / 2 + 0.0015);
  for (const y of [ly + 0.25, ly + lh / 2 + 0.1, ly + lh - 0.2]) part(g, 'hinge', 'door-hinge', hx, y, 0.004);
  // 레버 — 경첩 반대편 백셋 60, 높이 1m, 양면. 막대가 경첩 쪽을 본다
  const hs = -hingeX, lx = hs * (lw / 2 - 0.06);
  part(g, 'lever', 'door-handle', lx, 1.0, -0.001, hingeX);
  part(g, 'lever', 'door-handle', lx, 1.0, -0.037, hingeX, 1, -1);
  // 걸쇠판 — 레버 쪽 문틀 면
  part(g, 'strike', 'door-strike', hs * w / 2, 1.0, 0, hs);
  g.userData.kit = 'swing'; g.userData.t = t;
  return g;
}

/** 문선(양쪽 벽 면) · 문틀(구멍 안 다리 + 머리) — 미닫이용(턱 · 패킹 없음) */
function frame(g: THREE.Group, w: number, h: number, t: number) {
  const CW = 0.048, JD = 0.025;
  for (const [z, sz] of [[0, 1], [-t, -1]] as const) {
    for (const s of [1, -1]) part(g, 'casing', 'door-casing', s * w / 2, 0, z, s, h - 0.022, sz);
    part(g, 'casing', 'door-casing', w / 2 + CW, h, z, 1, w + 2 * CW, sz, Math.PI / 2);
  }
  for (const s of [1, -1]) part(g, 'jamb', 'door-jamb', s * w / 2, 0, 0, s, h - JD, t);
  part(g, 'jamb', 'door-jamb', w / 2, h, 0, 1, w, t, Math.PI / 2);
}

/** 미닫이 문짝 한 짝 — 왼쪽 아래 모서리 (x0, y0), 폭 lw · 높이 lh, 벽 두께 방향 가운데 z. 손잡이는 grip 쪽 세로 프레임(-1 = 왼쪽 · 1 = 오른쪽) 양면 */
function slideLeaf(g: THREE.Group, x0: number, y0: number, lw: number, lh: number, z: number, grip: 1 | -1) {
  const F = 0.016;
  part(g, 'sframe', 'door-leaf-frame', x0, y0, z, 1, lh);
  part(g, 'sframe', 'door-leaf-frame', x0 + lw, y0, z, -1, lh);
  part(g, 'sframe', 'door-leaf-frame', x0 + lw - F, y0, z, 1, lw - 2 * F, 1, Math.PI / 2);
  part(g, 'sframe', 'door-leaf-frame', x0 + lw - F, y0 + lh - F, z, 1, lw - 2 * F, 1, Math.PI / 2);
  const pw = lw - 2 * F + 0.012, ph = lh - 2 * F + 0.012;
  const panel = part(g, 'spanel', 'door-leaf', x0 + F - 0.006, y0 + F - 0.006, z, pw, ph);
  if (panel) panel.userData.size = { w: pw, h: ph, d: 0.005, z };
  const hx = grip < 0 ? x0 + F / 2 : x0 + lw - F / 2;
  part(g, 'shandle', 'door-handle', hx, 1.0, z + 0.02);
  part(g, 'shandle', 'door-handle', hx, 1.0, z - 0.02, 1, 1, -1);
}

/** 미닫이 방문(유닛 슬라이딩) — 폭 w · 높이 h · 벽 두께 t(m). 1,300 미만은 한 짝(x+ 로 밀림), 이상은 두 짝이 엇갈려 겹친다(겹침 25).
 *  문틀 머리 아래 상부 트랙(60) · 바닥 하부 레일(7) 사이를 문짝이 지난다. 부품 모델이 아직이면 null */
export function slideDoorKit(w: number, h: number, t: number): THREE.Group | null {
  if (!kit) { missed = true; return null; }
  const g = new THREE.Group(); g.name = 'house-door';
  frame(g, w, h, t);
  const JD = 0.025, wi = w - 2 * JD, two = w >= 1.3, top = h - JD, TH = 0.06;
  const sz = Math.min(1, (t - 0.004) / (two ? 0.096 : 0.049)), zc = -t / 2;
  part(g, two ? 'track2' : 'track1', 'door-rail', wi / 2, top, zc, 1, wi, sz, Math.PI / 2);
  const zs = two ? [zc + 0.024 * sz, zc - 0.024 * sz] : [zc];
  for (const z of zs) part(g, 'srail', 'door-rail', wi / 2, 0, z, 1, wi, 1, Math.PI / 2);
  const y0 = 0.01, lh = top - TH + 0.03 - y0;     // 문짝 위는 트랙 홈에 30 들어간다
  if (two) {
    const lw = wi / 2 + 0.025;
    slideLeaf(g, -wi / 2, y0, lw, lh, zs[0], -1);
    slideLeaf(g, wi / 2 - lw, y0, lw, lh, zs[1], 1);
  } else slideLeaf(g, -wi / 2 + 0.002, y0, wi - 0.004, lh, zs[0], -1);
  g.userData.kit = 'slide'; g.userData.t = t;
  return g;
}

/** 3연동 중문 — 폭 w · 높이 h · 벽 두께 t(m). 문틀(깊이 125, 벽이 얇으면 줄임)은 벽 두께 가운데. 문짝 3장이 홈 3줄에 하나씩, 이웃과 30 겹침.
 *  닫힌 모습: 왼쪽 짝이 안쪽 홈, 오른쪽 짝(바 손잡이)이 앞쪽 홈 — 열면 왼쪽으로 모인다. 부품 모델이 아직이면 null
 *  사용자 2026-12-07 「모든 도어 창호 … 중문」 — 현관과 실내 사이 개구부에 쓴다(houseDoorModels restyleDoors) */
export function jungmunKit(w: number, h: number, t: number): THREE.Group | null {
  if (!kit || !kit.has('jtrack')) { missed = true; return null; }
  const g = new THREE.Group(); g.name = 'house-door';
  const D = 0.125, k = Math.min(1, Math.max(0.6, (t - 0.01) / D)), zf = -(t - D * k) / 2, JW = 0.03;
  for (const s of [1, -1]) part(g, 'jjamb', 'door-frame', s * w / 2, 0, zf, s, h, k);
  const wi = w - 2 * JW;
  part(g, 'jtrack', 'door-frame', wi / 2, h, zf, 1, wi, k, Math.PI / 2);
  part(g, 'jrail', 'door-rail', wi / 2, 0, zf, 1, wi, k, Math.PI / 2);
  const G = [-0.1025, -0.0625, -0.0225].map((v) => zf + v * k);     // 왼쪽 짝부터 — 안쪽 홈 → 앞쪽 홈
  const OV = 0.03, lw = (wi + 2 * OV) / 3, y0 = 0.012, lh = h - 0.02 - y0, F = 0.018;
  for (let i = 0; i < 3; i++) {
    const x0 = -wi / 2 + i * (lw - OV) + (i === 0 ? 0.002 : 0) - (i === 2 ? 0.002 : 0), z = G[i];
    part(g, 'jstile', 'door-leaf-frame', x0, y0, z, 1, lh);
    part(g, 'jstile', 'door-leaf-frame', x0 + lw, y0, z, -1, lh);
    part(g, 'jstile', 'door-leaf-frame', x0 + lw - F, y0, z, 1, lw - 2 * F, 1, Math.PI / 2);
    part(g, 'jstile', 'door-leaf-frame', x0 + lw - F, y0 + lh - F, z, 1, lw - 2 * F, 1, Math.PI / 2);
    const gl = part(g, 'jglass', 'door-glass', x0 + F - 0.004, y0 + F - 0.004, z, lw - 2 * F + 0.008, lh - 2 * F + 0.008);
    if (gl) gl.castShadow = false;
  }
  // 바 손잡이 — 오른쪽 짝 바깥 세로틀 안쪽 60, 높이 1m 가운데, 양면
  const hx = -wi / 2 + 2 * (lw - OV) + lw - 0.06, zr = G[2];
  part(g, 'jhandle', 'door-handle', hx, 1.0, zr + 0.015);
  part(g, 'jhandle', 'door-handle', hx, 1.0, zr - 0.015, 1, 1, -1);
  g.userData.kit = 'jungmun'; g.userData.t = t;
  return g;
}

/** 창짝 한 장 — 왼쪽 아래 (x0, y0), 폭 sw · 높이 hs, 깊이 가운데 z. 손잡이(그립)는 grip 쪽 세로틀, 크리센트는 lock 쪽 세로틀(방 쪽 면) */
function sash(g: THREE.Group, x0: number, y0: number, sw: number, hs: number, z: number, grip: 1 | -1, lock: 1 | -1 | 0) {
  const S = 0.07, D = 0.018;
  part(g, 'wsash', 'window-sash', x0, y0, z, 1, hs);
  part(g, 'wsash', 'window-sash', x0 + sw, y0, z, -1, hs);
  part(g, 'wsash', 'window-sash', x0 + sw - S, y0, z, 1, sw - 2 * S, 1, Math.PI / 2);
  part(g, 'wsash', 'window-sash', x0 + S, y0 + hs, z, 1, sw - 2 * S, 1, -Math.PI / 2);
  const gl = part(g, 'wglass', 'window-glass', x0 + 0.06, y0 + 0.06, z, sw - 0.12, hs - 0.12);
  if (gl) gl.castShadow = false;
  const B = 0.073, T = 0.012;   // 간봉 — 보이는 유리 가장자리 안 12mm 띠
  part(g, 'wspacer', 'window-spacer', x0 + B, y0 + B, z, T, hs - 2 * B);
  part(g, 'wspacer', 'window-spacer', x0 + sw - B - T, y0 + B, z, T, hs - 2 * B);
  part(g, 'wspacer', 'window-spacer', x0 + B + T, y0 + B, z, sw - 2 * B - 2 * T, T);
  part(g, 'wspacer', 'window-spacer', x0 + B + T, y0 + hs - B - T, z, sw - 2 * B - 2 * T, T);
  const ym = y0 + hs / 2;   // 손잡이 높이 — 창짝 높이 가운데(사용자 2026-12-07 「너무 밑에 달렸어 높이 중앙에 달려야해」)
  part(g, 'wgrip', 'window-handle', grip < 0 ? x0 + S / 2 : x0 + sw - S / 2, ym, z + D);
  if (lock) part(g, 'wcres', 'window-handle', lock < 0 ? x0 + S / 2 : x0 + sw - S / 2, ym, z + D);
}

/** 미닫이 창 — 폭 w · 창 아래 y0 · 높이 hh · 벽 두께 t(m), double = 이중창(창틀 250 · 창짝 4장, 아니면 단창 120 · 2장).
 *  창틀 방 쪽 면 = 벽 면에서 2cm 안(도면 읽기 창과 같은 자리 — 창 빛 · 커튼이 이 자리를 본다). 벽이 얇으면 창틀 깊이를 줄인다(레일 간격도 같이). 부품이 아직이면 null */
export function windowKit(w: number, y0: number, hh: number, t: number, double: boolean, name = 'house-window'): THREE.Group | null {
  if (!kit) { missed = true; return null; }
  const g = new THREE.Group(); g.name = name;
  const z0 = -0.02, base = double ? 0.25 : 0.12, k = Math.max(double ? 0.75 : 0.85, Math.min(1, (t - 0.025) / base));
  const fr = double ? 'wframe2' : 'wframe1', F = 0.05, y1 = y0 + hh;
  for (const s of [1, -1]) part(g, fr, 'window-frame', s * w / 2, y0, z0, s, hh, k);
  part(g, fr, 'window-frame', w / 2 - F, y1, z0, 1, w - 2 * F, k, Math.PI / 2);
  part(g, fr, 'window-frame', -w / 2 + F, y0, z0, 1, w - 2 * F, k, -Math.PI / 2);
  // 창짝 — 레일마다 한 장. 방 쪽 레일 = 왼쪽 짝, 다음 레일 = 오른쪽 짝(가운데서 세로틀 하나만큼 겹침)
  const wi = w - 2 * 0.014, sw = wi / 2 + 0.035, ys = y0 + 0.014, hs = hh - 0.028;
  const ribs = (double ? [-0.038, -0.082, -0.168, -0.212] : [-0.038, -0.082]).map((v) => z0 + v * k);
  for (let i = 0; i < ribs.length; i += 2) {
    sash(g, -wi / 2, ys, sw, hs, ribs[i], -1, 1);
    sash(g, wi / 2 - sw, ys, sw, hs, ribs[i + 1], 1, 0);
  }
  g.userData.kit = double ? 'window2' : 'window1';
  return g;
}
