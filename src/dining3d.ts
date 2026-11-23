// 식탁 · 식탁의자 — 홈뷰 한샘 상품(DT_ProductMaster 의 DiningTable · DiningChair) GLB. 원점 = 바닥 가운데, 앞 +z
// 데이터 src/dining.json — 식탁마다 모양(round 원형 · oval 타원 · rect 4각) · 인원(4 · 6) · 실측 크기(W×D×H) · 짝 의자
import * as THREE from 'three';
import { gltfLoader as loader } from './gltf';
import DINING from './dining.json';
import DINING_MATS from './dining-mats.json';
import { WALL_T } from './room3d';
import { wallFrame, wallLength, type Design } from './plan';
import { shareTree } from './dispose';

export type DiningShape = 'round' | 'oval' | 'rect';
export interface DiningSet { code: string; name: string; price: number; shape: DiningShape; seats: 4 | 6; size: [number, number, number]; chair: { code: string; name: string; size: [number, number, number]; price: number; auto?: boolean } }
export const DINING_SETS = DINING as DiningSet[];
export const DINING_SHAPES: [DiningShape, string][] = [['round', '원형'], ['oval', '타원'], ['rect', '4각']];

/** 고른 식탁 — 코드가 있으면 그것, 없으면 모양 · 인원에 맞는 첫 상품(없으면 모양만 맞는 것) */
export function diningOf(d: Design): DiningSet | undefined {
  const c = d.dining;
  if (!c) return undefined;
  const hit = DINING_SETS.find((x) => x.code === c.code && x.shape === c.shape && x.seats === c.seats);
  return hit ?? DINING_SETS.find((x) => x.shape === c.shape && x.seats === c.seats) ?? DINING_SETS.find((x) => x.shape === c.shape);
}

/* 재질 종류 — 원본 GLB 재질은 이름이 「01_-_Default」 류라 종류를 알 수 없고 거칠기 0 ~ 0.22(거울)에 금속이 아닌 판에도 금속성 0.1 ~ 0.5 가 들어 있어
 * 반사가 심했다(사용자 2026-11-17 「반사가 너무 심하고 가죽, 무광, 금속, 플라스틱, 고무 등의 재질을 적용」). 상품 이름 · 재질 이름 · 색 · 무늬 · 부품 크기로
 * 종류를 나눈 표(src/dining-mats.json — 코드별 재질 이름 → 종류)를 읽어 종류마다 값을 준다. keep 은 금속 · 거칠기 무늬가 있는 원본 그대로 */
type DiningMat = 'matte' | 'paint' | 'metal' | 'blackmetal' | 'gold' | 'ceramic' | 'wood' | 'leather' | 'fabric' | 'plastic' | 'rubber' | 'glass' | 'decal' | 'keep';
const MAT_KIND = DINING_MATS as Record<string, Record<string, DiningMat>>;
const MAT_PRESET: Record<Exclude<DiningMat, 'keep'>, { metal: number; rough: number }> = {
  matte: { metal: 0, rough: 0.6 },        // 무광 도장 · 합판 · 흰 상판
  paint: { metal: 0.1, rough: 0.45 },     // 도장한 금속 다리 · 프레임(샌드화이트 · 코튼화이트)
  metal: { metal: 1, rough: 0.35 },       // 스테인리스 · 스틸 다리 · 나사(헤어라인)
  blackmetal: { metal: 0.6, rough: 0.5 }, // 검은 분체 도장 금속
  gold: { metal: 1, rough: 0.45 },        // 무광 골드
  ceramic: { metal: 0, rough: 0.3 },      // 세라믹 · 포셀린 상판(무광 마감 — 거울 아님)
  wood: { metal: 0, rough: 0.65 },        // 원목 · 무늬목(오일 · 무광)
  leather: { metal: 0, rough: 0.5 },      // 가죽(은은한 광)
  fabric: { metal: 0, rough: 0.92 },      // 패브릭
  plastic: { metal: 0, rough: 0.45 },
  rubber: { metal: 0, rough: 0.9 },       // 발굽 · 바닥 패드
  glass: { metal: 0, rough: 0.05 },
  decal: { metal: 0, rough: 0.7 },        // 바느질 · 무늬 덧층
};
function applyDiningMats(code: string, root: THREE.Object3D) {
  const kinds = MAT_KIND[code];
  if (!kinds) return;
  const done = new Set<THREE.Material>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const mt of [mesh.material].flat() as THREE.MeshStandardMaterial[]) {
      if (done.has(mt) || !('roughness' in mt)) continue;
      done.add(mt);
      const k = kinds[mt.name];
      if (!k || k === 'keep') continue;
      const p = MAT_PRESET[k];
      mt.metalness = p.metal; mt.roughness = p.rough;
      mt.metalnessMap = null; mt.roughnessMap = null;
      mt.needsUpdate = true;
    }
  });
}

const S = 0.001;
const cache = new Map<string, Promise<THREE.Object3D>>();
function model(code: string): Promise<THREE.Object3D> {
  let p = cache.get(code);
  if (!p) {
    p = loader.loadAsync(`${import.meta.env.BASE_URL}props/dining/${code}.glb`).then((g) => {
      g.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = m.receiveShadow = true; });
      applyDiningMats(code, g.scene);
      return shareTree(g.scene);     // 복제본들이 형상 · 재질 · 텍스처를 같이 쓴다
    });
    cache.set(code, p);
  }
  return p.then((s) => s.clone(true));
}

/** 자리 — 트인 쪽이 있으면 거실 쪽(트인 벽 가운데에서 거실로 1000 + 식탁 반 깊이), 없으면 부엌 가운데. 사용자 자리(pos)가 우선 */
export function diningPlace(d: Design, set: DiningSet): { x: number; z: number; rot: number } {
  const c = d.dining!;
  if (c.pos) return c.pos;
  const r = d.room;
  if (c.where !== 'kitchen' && d.openWall != null) {
    const f = wallFrame(r, d.openWall), L = wallLength(r, d.openWall), u = -(WALL_T + 1000 + set.size[1] / 2);
    const x = f.o[0] + f.dir[0] * L / 2 + f.n[0] * u, z = f.o[1] + f.dir[1] * L / 2 + f.n[1] * u;
    // 식탁 긴 변을 트인 벽과 나란히
    return { x, z, rot: Math.atan2(-f.dir[1], f.dir[0]) };
  }
  return { x: r.w / 2, z: r.d / 2, rot: 0 };
}

/** 의자 자리 — 식탁 가운데 기준(mm) · 의자가 보는 방향(three 회전). 4각 · 타원은 긴 변 양쪽에 인원/2 씩, 원형은 둘레에 인원만큼 (3D · 평면도 같이 씀) */
export function chairSpots(set: DiningSet): { x: number; z: number; face: number }[] {
  const [W, D] = set.size, cd = set.chair.size[1], out: { x: number; z: number; face: number }[] = [];
  if (set.shape === 'round') {
    const R = W / 2 + cd * 0.15;
    for (let i = 0; i < set.seats; i++) { const a = (i / set.seats) * Math.PI * 2 + Math.PI / 4; out.push({ x: Math.sin(a) * R, z: Math.cos(a) * R, face: a + Math.PI }); }
  } else {
    const n = set.seats / 2, gap = W / n, zz = D / 2 + cd * 0.15;
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + gap * (i + 0.5);
      out.push({ x, z: -zz, face: 0 }, { x, z: zz, face: Math.PI });   // 뒤쪽 의자(앞 +z 가 식탁을 본다) · 앞쪽 의자
    }
  }
  return out;
}
/** 놓인 자리 · 방향(three 회전 y, 라디안) — 3D holder 와 같은 값 */
export function diningPose(d: Design, set: DiningSet): { x: number; z: number; ry: number } {
  const p = diningPlace(d, set);
  return { x: p.x, z: p.z, ry: p.rot + ((d.dining?.rot ?? 0) * Math.PI) / 180 };
}

/** 식탁 + 의자 — 의자 자리는 chairSpots */
export async function buildDining(d: Design): Promise<THREE.Group> {
  const g = new THREE.Group();
  g.name = 'dining';
  const set = diningOf(d);
  if (!d.dining?.on || !set) return g;
  const [table, ...chairs] = await Promise.all([model(set.code), ...Array.from({ length: set.seats }, () => model(set.chair.code))]);
  const root = new THREE.Group();
  root.add(table);
  // 모델은 m 단위 — 자리(mm)는 S 로
  chairSpots(set).forEach((s, i) => { const ch = chairs[i]; if (!ch) return; ch.position.set(s.x * S, 0, s.z * S); ch.rotation.y = s.face; root.add(ch); });
  const p = diningPose(d, set);
  const holder = new THREE.Group();
  holder.position.set(p.x * S, 0, p.z * S);
  holder.rotation.y = p.ry;
  holder.add(root);
  holder.userData.dining = true;
  g.add(holder);
  return g;
}
