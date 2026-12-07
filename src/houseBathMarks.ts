// 욕실 기구 표시 읽기 — 부동산 평면도는 욕실 바닥을 하늘색으로 칠하고 변기 · 세면대 · 욕조를 흰색으로 그린다. 그 흰 덩어리를 찾아
// 무슨 기구인지 · 어느 벽에 붙었는지 읽어 둔다(houseBathLayout 이 그 자리에 기구를 놓는다).
// 사용자 2026-12-07 「욕조가 공간에 안맞게 배치되어있어 수정해」 — 도면은 세면대가 위 벽 · 변기가 아래 벽인데 거꾸로 놓였다.
//
// 가르는 법(사용자 도면 욕실 4칸 실측):
//   욕조 · 샤워 — 흰 덩어리가 크다(0.6㎡ 이상 · 긴 변 1,100 이상). 네모가 꽉 차면 욕조, 아니면(¼ 원 샤워 등) 샤워
//   변기 — 벽 쪽에 물탱크 네모(가는 선으로 둘린 흰 칸, 벽을 따라 길쭉)가 있다
//   세면대 — 물탱크 네모가 없다(둥근 볼 · 상판)
import type { HouseInfo, HouseRoom, P2 } from './house';
import type { BathKind } from './houseBathLayout';
import { pxMap, type Px } from './houseRead';

/** 도면에 그려진 기구 하나 — 집 좌표 mm. c = 바닥 자리 가운데, w = 벽을 따라, d = 벽에서 방 쪽, n = 앞(방 쪽) */
export interface BathMark { room: string; kind: BathKind; c: P2; w: number; d: number; n: P2 }

const EDGE = 100;          // 벽 중심선에서 이 안은 벽 그림(검정) — 기구끼리 벽으로 이어지지 않게 뺀다
const WALL_HALF = 60;
const MIN_AREA = 0.15e6, MIN_WHITE = 0.35;   // 문 호 · 샤워 문 호 안쪽(0.1㎡ 남짓)은 뺀다
const BIG_AREA = 0.6e6, BIG_SIDE = 1100;
const TOILET_MAX = 1150;  // 변기 덩어리(받침 포함) 최대 폭
const TUB_RIM = 80;       // 욕조 안쪽 네모 → 바깥 테두리
const TUB_IN = 550;        // 욕조 안쪽 네모 짧은 변 — 세면대 볼(지름 400 남짓)보다 크다
const COUNTER_D = 760;     // 2구 세면대 상판 깊이 — 길어도 이보다 얕으면 욕조 · 샤워가 아니다
/** 기구 표시 읽기 판 — 읽는 규칙을 고치면 올린다(저장된 집도 다시 읽는다). 3 = 문 호(문틀에 닿은 ¼ 원 흰 칸) 빼기 · 짧은 탱크(2026-12-08) */
export const BATH_MARKS_V = 3;
const TOUCH = 300;         // 벽 중심선 ~ 덩어리 가까운 변 — 이보다 멀면 벽에 붙은 기구가 아니다

const isBlue = (d: Uint8ClampedArray, k: number) => d[k + 2] - d[k] >= 10 && d[k + 2] > 215 && d[k + 1] > 205;
const isWhite = (d: Uint8ClampedArray, k: number) => Math.min(d[k], d[k + 1], d[k + 2]) > 228 && d[k + 2] - d[k] < 10;

function inPoly(poly: P2[], x: number, z: number) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
function segDist(x: number, z: number, a: P2, b: P2) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2));
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
}

/** 4 이웃 덩어리 — mask 가 1 인 칸마다 덩어리 번호(1부터), 0 = 없음 */
function label4(mask: Uint8Array, W: number, H: number): { lab: Int32Array; n: number } {
  const lab = new Int32Array(W * H); let n = 0;
  const st: number[] = [];
  for (let i = 0; i < W * H; i++) {
    if (!mask[i] || lab[i]) continue;
    lab[i] = ++n; st.push(i);
    while (st.length) {
      const k = st.pop()!, x = k % W, y = (k - x) / W;
      const nb = [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, y > 0 ? k - W : -1, y < H - 1 ? k + W : -1];
      for (const q of nb) if (q >= 0 && mask[q] && !lab[q]) { lab[q] = n; st.push(q); }
    }
  }
  return { lab, n };
}

/** 욕실 한 칸의 기구 표시 */
export function bathMarksRoom(img: Px, h: HouseInfo, r: HouseRoom): BathMark[] {
  const M = pxMap(h), sx = Math.abs(M.X.s), sz = Math.abs(M.Z.s);
  const xs = r.poly.map((p) => p[0]), zs = r.poly.map((p) => p[1]);
  const [a0, b0] = M.toPx(Math.min(...xs), Math.min(...zs)), [a1, b1] = M.toPx(Math.max(...xs), Math.max(...zs));
  const X0 = Math.max(0, Math.floor(Math.min(a0, a1))), Z0 = Math.max(0, Math.floor(Math.min(b0, b1)));
  const X1 = Math.min(img.w - 1, Math.ceil(Math.max(a0, a1))), Z1 = Math.min(img.h - 1, Math.ceil(Math.max(b0, b1)));
  const W = X1 - X0 + 1, H = Z1 - Z0 + 1;
  if (W < 4 || H < 4) return [];
  const edges = r.poly.map((p, i) => [p, r.poly[(i + 1) % r.poly.length]] as [P2, P2]);
  const fix = new Uint8Array(W * H), white = new Uint8Array(W * H);
  const mmOf = (i: number): P2 => { const x = i % W, y = (i - x) / W; return M.toMM(X0 + x + 0.5, Z0 + y + 0.5); };
  // 문 호 — 여닫이문 틀에 닿은 ¼ 원 흰 칸(문짝이 쓸고 가는 자리). 옆 세면대 · 변기와 한 덩어리로 읽혀 샤워 부스나 큰 세면대가 됐다
  //   (사용자 도면 위 침실 욕실: 위 벽 세면대 + 오른쪽 벽 문 호가 한 덩어리 1,083 × 770). 문 폭은 표준 폭으로 넓혀 두기도 해 그림 크기로 가린다
  const doorSegs: [P2, P2, number][] = [];
  for (const o of h.openings) {
    if (o.kind !== 'door') continue;
    const wl = h.walls.find((q) => q.id === o.wall); if (!wl) continue;
    const L = Math.hypot(wl.b[0] - wl.a[0], wl.b[1] - wl.a[1]); if (L < 1) continue;
    const u: P2 = [(wl.b[0] - wl.a[0]) / L, (wl.b[1] - wl.a[1]) / L];
    doorSegs.push([[wl.a[0] + u[0] * o.at, wl.a[1] + u[1] * o.at], [wl.a[0] + u[0] * (o.at + o.w), wl.a[1] + u[1] * (o.at + o.w)], wl.t]);
  }
  const inner = new Uint8Array(W * H), wIn = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const [x, z] = mmOf(i);
    if (!inPoly(r.poly, x, z) || edges.some(([a, b]) => segDist(x, z, a, b) < EDGE)) continue;
    inner[i] = 1;
    const k = ((Z0 + Math.floor(i / W)) * img.w + X0 + (i % W)) * 4;
    if (isWhite(img.data, k)) wIn[i] = 1;
  }
  const swing = new Uint8Array(W * H);
  if (doorSegs.length) {
    const WL = label4(wIn, W, H), grp = new Map<number, number[]>();
    for (let i = 0; i < W * H; i++) { const q = WL.lab[i]; if (q) { const g = grp.get(q); if (g) g.push(i); else grp.set(q, [i]); } }
    for (const g of grp.values()) {
      const gp = g.map(mmOf);
      const x0 = Math.min(...gp.map((p) => p[0])) - sx / 2, x1 = Math.max(...gp.map((p) => p[0])) + sx / 2;
      const z0 = Math.min(...gp.map((p) => p[1])) - sz / 2, z1 = Math.max(...gp.map((p) => p[1])) + sz / 2;
      const bw = x1 - x0, bh = z1 - z0, fill = (g.length * sx * sz) / (bw * bh);
      if (fill < 0.68 || fill > 0.88 || Math.min(bw, bh) < 300 || Math.max(bw, bh) > 1300) continue;
      // 문틀에 닿았나 — 상자 모서리 하나가 문 구멍 선 위(벽 두께 절반 + 120 안)
      const corners: P2[] = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]];
      if (!doorSegs.some(([a, b, t]) => corners.some((c) => segDist(c[0], c[1], a, b) < t / 2 + 120))) continue;
      for (const i of g) swing[i] = 1;
    }
  }
  for (let i = 0; i < W * H; i++) {
    if (!inner[i] || swing[i]) continue;
    const k = ((Z0 + Math.floor(i / W)) * img.w + X0 + (i % W)) * 4;
    if (isBlue(img.data, k)) continue;
    fix[i] = 1; if (isWhite(img.data, k)) white[i] = 1;
  }
  // 가는 선(문 호 · 점선 가름선 · 샤워 유리)은 덩어리를 이어 붙인다 — 3 × 3 으로 깎아 선을 지운 뒤 덩어리를 나누고, 나눈 덩어리마다 깎인 둘레를 되돌린다
  const core = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    let ok = 1;
    for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) if (!fix[(y + dy) * W + x + dx]) { ok = 0; break; }
    core[y * W + x] = ok;
  }
  const C = label4(core, W, H), lab = new Int32Array(W * H), n = C.n;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (!fix[i]) continue;
    if (C.lab[i]) { lab[i] = C.lab[i]; continue; }
    for (let dy = -1; dy <= 1 && !lab[i]; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < W && yy < H && C.lab[yy * W + xx]) { lab[i] = C.lab[yy * W + xx]; break; }
    }
  }
  const out: BathMark[] = [];
  for (let id = 1; id <= n; id++) {
    const idx: number[] = [];
    for (let i = 0; i < W * H; i++) if (lab[i] === id) idx.push(i);
    const area = idx.length * sx * sz, wf = idx.filter((i) => white[i]).length / idx.length;
    if (area < MIN_AREA || wf < MIN_WHITE) continue;
    const pts = idx.map(mmOf);
    const bx0 = Math.min(...pts.map((p) => p[0])) - sx / 2, bx1 = Math.max(...pts.map((p) => p[0])) + sx / 2;
    const bz0 = Math.min(...pts.map((p) => p[1])) - sz / 2, bz1 = Math.max(...pts.map((p) => p[1])) + sz / 2;
    // 덩어리 속 흰 칸 — 어두운 선으로 둘린 칸마다 상자(집 좌표)
    const sub = new Uint8Array(W * H);
    for (const i of idx) if (white[i]) sub[i] = 1;
    const L = label4(sub, W, H), cells = new Map<number, number[]>();
    for (const i of idx) { const q = L.lab[i]; if (q) { const g = cells.get(q); if (g) g.push(i); else cells.set(q, [i]); } }
    const boxes = [...cells.values()].map((g) => {
      const gp = g.map(mmOf);
      return { a: g.length * sx * sz, x0: Math.min(...gp.map((p) => p[0])) - sx / 2, x1: Math.max(...gp.map((p) => p[0])) + sx / 2, z0: Math.min(...gp.map((p) => p[1])) - sz / 2, z1: Math.max(...gp.map((p) => p[1])) + sz / 2 };
    });
    // 붙은 벽 후보 — 축 나란한 변 가운데 덩어리와 TOUCH 안이고 덩어리 폭의 절반 넘게 마주 보는 것(구석 기구는 두 벽에 다 닿는다)
    const walls: { vert: boolean; c: number; nn: P2; w: number; d: number; tank: number | null }[] = [];
    for (const [a, b] of edges) {
      const vert = Math.abs(a[0] - b[0]) < 1, horz = Math.abs(a[1] - b[1]) < 1;
      if (!vert && !horz) continue;
      const lo = vert ? Math.min(a[1], b[1]) : Math.min(a[0], b[0]), hi = vert ? Math.max(a[1], b[1]) : Math.max(a[0], b[0]);
      const p0 = vert ? bz0 : bx0, p1 = vert ? bz1 : bx1;
      if (Math.min(hi, p1) - Math.max(lo, p0) < (p1 - p0) / 2) continue;
      const c = vert ? a[0] : a[1], near = vert ? (Math.abs(bx0 - c) < Math.abs(bx1 - c) ? bx0 : bx1) : (Math.abs(bz0 - c) < Math.abs(bz1 - c) ? bz0 : bz1);
      if (Math.abs(near - c) > TOUCH) continue;
      const nn: P2 = vert ? [near > c ? 1 : -1, 0] : [0, near > c ? 1 : -1];
      const far = vert ? (nn[0] > 0 ? bx1 : bx0) : (nn[1] > 0 ? bz1 : bz0);
      // 물탱크 — 벽 가까이(380 안) 벽을 따라 길쭉한 꽉 찬 흰 칸(변기 탱크 네모 속). 세면대는 둥근 볼 · 상판뿐이라 이런 칸이 없다
      //   길이 160 부터 — 도면 한 칸이 23mm 라 탱크 속 네모가 184 로 읽힌 변기가 세면대가 됐다(위 침실 욕실 왼쪽 벽)
      let tank: number | null = null;
      for (const q of boxes) {
        const al = vert ? q.z1 - q.z0 : q.x1 - q.x0, pe = vert ? q.x1 - q.x0 : q.z1 - q.z0;
        const dist = Math.abs((vert ? (q.x0 + q.x1) / 2 : (q.z0 + q.z1) / 2) - c), fill = q.a / (al * pe);
        if (al >= 2.5 * pe && al >= 160 && al <= 650 && pe <= 200 && dist <= 380 && fill >= 0.6 && q.a >= 0.006e6) { tank = vert ? (q.z0 + q.z1) / 2 : (q.x0 + q.x1) / 2; break; }
      }
      walls.push({ vert, c, nn, w: vert ? bz1 - bz0 : bx1 - bx0, d: Math.abs(far - c) - WALL_HALF, tank });
    }
    if (!walls.length) continue;
    // 탱크가 보이는 벽이 있으면 변기(그 벽), 아니면 덩어리가 길게 붙은 벽
    const wl = walls.find((q) => q.tank !== null) ?? walls.sort((p, q) => q.w - p.w)[0];
    let { vert, c, nn, w, d } = wl;
    let along = wl.tank ?? (vert ? (bz0 + bz1) / 2 : (bx0 + bx1) / 2);
    let kind: BathKind;
    if (wl.tank !== null) kind = 'toilet';
    else if (area >= BIG_AREA && Math.max(w, d) >= BIG_SIDE) {
      // 큰 덩어리 — 속에 큰 네모 칸(욕조 안쪽)이 있으면 욕조, 깊이가 얕으면 2구 세면대 상판, 나머지는 샤워(¼ 원 부스 등)
      const tb = boxes.find((q) => Math.min(q.x1 - q.x0, q.z1 - q.z0) >= TUB_IN && q.a >= 0.85 * (q.x1 - q.x0) * (q.z1 - q.z0));   // ¼ 원 샤워 부스 안쪽(채움 0.79)은 욕조가 아니다
      kind = tb ? 'tub' : d <= COUNTER_D ? 'basin' : 'shower';
      // 욕조 — 욕조 받침(흰 단)이 칸을 꽉 채워 어느 벽에 붙었는지 덩어리로는 모른다. 안쪽 네모의 긴 변과 나란하고 안쪽 네모에 가장 가까운 벽, 크기 = 안쪽 네모 + 테두리
      //   사용자 도면 왼쪽 위 욕실: 네모에 가까운 짧은 욕조가 날개 위 벽을 따라 가로로
      if (tb) {
        const longX = tb.x1 - tb.x0 >= tb.z1 - tb.z0;
        const gap = (q: typeof walls[number]) => (q.vert ? Math.min(Math.abs(tb.x0 - q.c), Math.abs(tb.x1 - q.c)) : Math.min(Math.abs(tb.z0 - q.c), Math.abs(tb.z1 - q.c)));
        const bw = walls.filter((q) => q.vert !== longX).sort((p, q) => gap(p) - gap(q))[0];
        if (bw) {
          ({ vert, c, nn } = bw);
          const farIn = vert ? (nn[0] > 0 ? tb.x1 : tb.x0) : (nn[1] > 0 ? tb.z1 : tb.z0);
          w = (vert ? tb.z1 - tb.z0 : tb.x1 - tb.x0) + 2 * TUB_RIM;
          d = Math.abs(farIn - c) - WALL_HALF + TUB_RIM;
          along = vert ? (tb.z0 + tb.z1) / 2 : (tb.x0 + tb.x1) / 2;
        }
      }
    } else kind = 'basin';
    const back: P2 = vert ? [c + nn[0] * WALL_HALF, along] : [along, c + nn[1] * WALL_HALF];
    out.push({ room: r.id, kind, c: [back[0] + nn[0] * d / 2, back[1] + nn[1] * d / 2], w: Math.round(w), d: Math.round(d), n: nn });
  }
  // 변기는 한 칸에 하나 — 2구 세면대 상판(볼 사이 칸막이 · 수전 자리 네모)이 탱크처럼 읽히기도 한다. 받침까지 쳐도 변기 덩어리는 1,150 을 넘지 않는다
  const toilets = out.filter((m) => m.kind === 'toilet').sort((a, b) => a.w - b.w);
  toilets.forEach((m, i) => { if (i > 0 || m.w >= TOILET_MAX) m.kind = 'basin'; });
  return out;
}

/** 집 전체 욕실의 기구 표시 */
export function bathMarksPx(img: Px, h: HouseInfo): BathMark[] {
  return h.rooms.filter((r) => r.kind === 'bath' && !r.blocked).flatMap((r) => bathMarksRoom(img, h, r));
}
