// 방 천장 꾸밈 — 우물천장 · 커튼박스. 방마다 고른다(Design.houseCeil, 오른쪽 위 「천장」 메뉴).
//   우물천장: 둘레 띠(폭 WELL_BAND)는 그대로, 안쪽 큰 네모를 WELL_UP 만큼 위로 판다(옆면 넷 + 위판).
//   커튼박스: 창이 난 벽을 따라 천장을 폭 BOX_W · 깊이 BOX_UP 으로 판 홈(창 쪽에만). 홈이 벽 끝에서 끝까지 간다.
// 사용자 2026-11-30 「방, 거실, 부엌에 우물천장, 커튼박스 등을 선택 추가반영되게해」 · 「커튼박스는 창문쪽에 생성되어야하는거 알지?」
import * as THREE from 'three';
import type { HouseInfo, HouseRoom, P2 } from './house';
import { largestRect } from './houseKitchen';

export const WELL_BAND = 500, WELL_UP = 150, WELL_MIN = 1200;
// 커튼박스 깊이(BOX_W) 200 · 높이(BOX_UP) 200 — 이중 레일(속 · 겉커튼) 기준 깊이 20cm, 높이는 보통 15 ~ 20cm(시공 가이드 조사 2026-12-02).
//   예전 높이 180 은 「너무 얇아 200mm 는 되어야」(사용자 2026-12-02). 우물천장(WELL_UP 150)은 보통 7 ~ 15cm 의 위 끝이라 그대로.
//   두 홈 모두 그림자 지붕판(천장 위 6 ~ 206) 아래에 든다 — 높이를 206 넘게 올리면 지붕판 밖으로 나가 햇빛이 샌다(houseScene roofBox)
export const BOX_W = 200, BOX_UP = 200;
export interface CeilCfg { well?: boolean; box?: boolean }

type Edge = { a: P2; b: P2; i: number };
const EPS = 5;

/** 방 다각형 변 가운데 창이 난 벽 위의 변 — 그 벽 두께 절반과 함께 */
export function windowEdges(h: HouseInfo, r: HouseRoom): (Edge & { half: number })[] {
  const out: (Edge & { half: number })[] = [];
  const n = r.poly.length;
  for (let i = 0; i < n; i++) {
    const a = r.poly[i], b = r.poly[(i + 1) % n];
    const hz = Math.abs(a[1] - b[1]) < EPS, vt = Math.abs(a[0] - b[0]) < EPS;
    if (!hz && !vt) continue;
    const lo = hz ? Math.min(a[0], b[0]) : Math.min(a[1], b[1]), hi = hz ? Math.max(a[0], b[0]) : Math.max(a[1], b[1]), c = hz ? a[1] : a[0];
    let half = 0, win = false;
    for (const w of h.walls) {
      const whz = Math.abs(w.a[1] - w.b[1]) < EPS, wvt = Math.abs(w.a[0] - w.b[0]) < EPS;
      if (hz ? !whz : !wvt) continue;
      if (Math.abs((hz ? w.a[1] : w.a[0]) - c) > Math.max(EPS, w.t / 2)) continue;
      const wa = hz ? w.a[0] : w.a[1], wb = hz ? w.b[0] : w.b[1], wlo = Math.min(wa, wb), whi = Math.max(wa, wb);
      if (Math.min(hi, whi) - Math.max(lo, wlo) < 100) continue;
      half = Math.max(half, w.t / 2);
      const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1;
      for (const o of h.openings) {
        if (o.wall !== w.id || o.kind !== 'window') continue;
        // 개구부 구간(벽 a 끝에서 at ~ at + w) → 이 축 좌표
        const p0 = wa + (wb - wa) * (o.at / L), p1 = wa + (wb - wa) * ((o.at + o.w) / L);
        if (Math.min(hi, Math.max(p0, p1)) - Math.max(lo, Math.min(p0, p1)) > 50) win = true;
      }
    }
    if (win) out.push({ a, b, i, half: half || 100 });
  }
  return out;
}

/** 다각형 안쪽 법선(축 나란한 변) — 변 가운데에서 조금 들어간 점이 안이면 그쪽 */
function inward(poly: P2[], a: P2, b: P2): P2 {
  const hz = Math.abs(a[1] - b[1]) < EPS, m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const cand: P2[] = hz ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]];
  for (const nrm of cand) if (insidePoly(poly, m[0] + nrm[0] * 30, m[1] + nrm[1] * 30)) return nrm;
  return cand[0];
}
function insidePoly(poly: P2[], x: number, z: number) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; }
  return c;
}

/** 방 천장 — 고른 꾸밈대로 판(구멍 포함) · 홈 · 우물의 면들. 좌표: 집 mm → 엔진 m(at 빼고 S 곱함). tag 는 라이트맵 · 숨김용 userData 를 붙인다 */
export function roomCeiling(h: HouseInfo, r: HouseRoom, cfg: CeilCfg | undefined, at: { x: number; z: number }, H: number, mat: THREE.Material, tag: (m: THREE.Mesh) => void): THREE.Mesh[] {
  const S = 0.001, X = (v: number) => (v - at.x) * S, Z = (v: number) => (v - at.z) * S;
  const out: THREE.Mesh[] = [];
  let poly = r.poly.map((p) => [p[0], p[1]] as P2);
  // 판 하나(가로 · 세로 · 높이 y, 아래를 보게) · 세운 판(두 점 사이, y0 ~ y1)
  const flat = (x0: number, z0: number, x1: number, z1: number, y: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1 - x0) * S, Math.abs(z1 - z0) * S), mat);
    m.rotation.x = Math.PI / 2; m.position.set(X((x0 + x1) / 2), y * S, Z((z0 + z1) / 2)); out.push(m); return m;
  };
  const wall = (p: P2, q: P2, y0: number, y1: number) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1) return;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(L * S, (y1 - y0) * S), mat);
    m.position.set(X((p[0] + q[0]) / 2), ((y0 + y1) / 2) * S, Z((p[1] + q[1]) / 2));
    m.rotation.y = -Math.atan2(q[1] - p[1], q[0] - p[0]);
    out.push(m);
  };
  // ── 커튼박스 — 창 난 변을 안쪽으로 (벽 두께 절반 + BOX_W) 옮기고, 비운 띠에 홈(위판 · 양쪽 세운 면 · 끝막이)
  if (cfg?.box) {
    for (const e of windowEdges(h, r)) {
      const nrm = inward(r.poly, e.a, e.b), off = e.half + BOX_W;
      const n = poly.length, ia = e.i, ib = (e.i + 1) % n;
      // 옮기기 전 자리(벽 안쪽 면) · 옮긴 자리 — 양 끝은 옆 벽 안쪽 면까지(벽 두께 절반만큼 줄임)
      const hz = Math.abs(e.a[1] - e.b[1]) < EPS;
      const lo = hz ? Math.min(e.a[0], e.b[0]) + e.half : Math.min(e.a[1], e.b[1]) + e.half, hi = hz ? Math.max(e.a[0], e.b[0]) - e.half : Math.max(e.a[1], e.b[1]) - e.half;
      const face = (hz ? e.a[1] : e.a[0]) + (hz ? nrm[1] : nrm[0]) * e.half, inner = (hz ? e.a[1] : e.a[0]) + (hz ? nrm[1] : nrm[0]) * off;
      if (hi - lo < 300) continue;
      poly[ia] = [poly[ia][0] + nrm[0] * off, poly[ia][1] + nrm[1] * off];
      poly[ib] = [poly[ib][0] + nrm[0] * off, poly[ib][1] + nrm[1] * off];
      const P = (t: number, c: number): P2 => (hz ? [t, c] : [c, t]);
      if (hz) flat(lo, Math.min(face, inner), hi, Math.max(face, inner), H + BOX_UP);
      else flat(Math.min(face, inner), lo, Math.max(face, inner), hi, H + BOX_UP);
      wall(P(lo, inner), P(hi, inner), H, H + BOX_UP);      // 방 쪽 세운 면
      wall(P(lo, face), P(hi, face), H, H + BOX_UP);        // 벽 쪽(창 위 벽 면이 천장 위로 이어진 것)
      wall(P(lo, face), P(lo, inner), H, H + BOX_UP);       // 끝막이 둘
      wall(P(hi, face), P(hi, inner), H, H + BOX_UP);
    }
  }
  // ── 우물천장 — 남은 판 안 가장 큰 네모에서 둘레 띠만큼 들인 네모를 판다
  let hole: { x0: number; z0: number; x1: number; z1: number } | null = null;
  if (cfg?.well) {
    const R = largestRect(poly);
    if (R) {
      const q = { x0: R.x0 + WELL_BAND, z0: R.z0 + WELL_BAND, x1: R.x1 - WELL_BAND, z1: R.z1 - WELL_BAND };
      if (q.x1 - q.x0 >= WELL_MIN && q.z1 - q.z0 >= WELL_MIN) hole = q;
    }
  }
  const shape = new THREE.Shape(poly.map((p) => new THREE.Vector2(X(p[0]), Z(p[1]))));
  if (hole) {
    const { x0, z0, x1, z1 } = hole;
    shape.holes.push(new THREE.Path([new THREE.Vector2(X(x0), Z(z0)), new THREE.Vector2(X(x0), Z(z1)), new THREE.Vector2(X(x1), Z(z1)), new THREE.Vector2(X(x1), Z(z0))]));
    flat(x0, z0, x1, z1, H + WELL_UP);
    wall([x0, z0], [x1, z0], H, H + WELL_UP); wall([x1, z0], [x1, z1], H, H + WELL_UP);
    wall([x1, z1], [x0, z1], H, H + WELL_UP); wall([x0, z1], [x0, z0], H, H + WELL_UP);
  }
  const base = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat);
  base.rotation.x = Math.PI / 2; base.position.y = H * S;
  out.unshift(base);
  for (const m of out) { m.name = 'ceiling'; m.castShadow = m.receiveShadow = true; tag(m); }
  return out;
}
