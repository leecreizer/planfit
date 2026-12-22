// 해 방향 — 거실 창 바깥 쪽(사용자 2026-12-09 「거실창 방향으로 각도를 자동 조절해서 적용해」).
//   예전엔 부엌 상자의 첫 창 바깥에서 고정 각(SUN_TURN)만큼 돌렸다 — 집마다 부엌 창과 거실 창의 관계가 달라 해가 엉뚱한 쪽에서 들었다
import type { HouseInfo, P2 } from './house';

const inside = (pl: P2[], x: number, z: number) => { let c = false; for (let i = 0, j = pl.length - 1; i < pl.length; j = i++) { const [xi, zi] = pl[i], [xj, zj] = pl[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
const area = (pl: P2[]) => Math.abs(pl.reduce((s, p, i) => { const q = pl[(i + 1) % pl.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
/** 창 바깥이 이런 방이면 거실 창이 아니다(방 사이 창) — 발코니 · 다용도실 · 이름 없는 공간 · 집 밖은 바깥으로 본다 */
const INDOOR = new Set(['living', 'bed', 'kitchen', 'bath', 'dress', 'entry']);

/** 거실 창 바깥 방향(집 좌표 단위 벡터 — x 오른쪽 · z 아래) · 그 창 가운데(mm). 거실이 없거나 거실에 바깥 창이 없으면 null.
 *  거실 = 막히지 않은 거실(living) 중 가장 넓은 방. 창 = 그 방 둘레 벽의 창 · 미닫이(발코니 유리문). 바깥 방향이 같은 것끼리(10° 칸) 폭을 더해
 *  가장 넓은 쪽 — 모서리 거실처럼 두 면에 창이 있으면 큰 창 쪽 */
export function livingWindow(h: HouseInfo): { dir: P2; at: P2 } | null {
  const rooms = h.rooms.filter((r) => !r.blocked);
  const living = rooms.filter((r) => r.kind === 'living').sort((a, b) => area(b.poly) - area(a.poly))[0];
  if (!living) return null;
  const bins = new Map<number, { w: number; x: number; z: number; at: P2; atW: number }>();
  for (const o of h.openings) {
    if (o.kind !== 'window' && o.kind !== 'slide') continue;
    const wl = h.walls.find((w) => w.id === o.wall); if (!wl) continue;
    const dx = wl.b[0] - wl.a[0], dz = wl.b[1] - wl.a[1], L = Math.hypot(dx, dz); if (L < 1) continue;
    const ux = dx / L, uz = dz / L, nx = -uz, nz = ux;
    const c: P2 = [wl.a[0] + ux * (o.at + o.w / 2), wl.a[1] + uz * (o.at + o.w / 2)];
    const k = wl.t / 2 + 150;
    const pa: P2 = [c[0] + nx * k, c[1] + nz * k], pb: P2 = [c[0] - nx * k, c[1] - nz * k];
    const ia = inside(living.poly, pa[0], pa[1]), ib = inside(living.poly, pb[0], pb[1]);
    if (ia === ib) continue;   // 거실 둘레 벽이 아니다
    const out = ia ? pb : pa, ox = ia ? -nx : nx, oz = ia ? -nz : nz;
    if (rooms.some((r) => r !== living && INDOOR.has(r.kind) && inside(r.poly, out[0], out[1]))) continue;
    const key = Math.round(Math.atan2(oz, ox) * 180 / Math.PI / 10) * 10;
    const b = bins.get(key) ?? { w: 0, x: 0, z: 0, at: c, atW: 0 };
    b.w += o.w; b.x += ox * o.w; b.z += oz * o.w;
    if (o.w > b.atW) { b.at = c; b.atW = o.w; }
    bins.set(key, b);
  }
  const best = [...bins.values()].sort((a, b) => b.w - a.w)[0];
  if (!best) return null;
  const L = Math.hypot(best.x, best.z);
  return { dir: [best.x / L, best.z / L], at: best.at };
}

/** 해 방위(°, 엔진 atan2(z, x)) — 창 바깥 방향에서 옆으로 조금 비껴(바깥 6 : 옆 2.5 ≈ 23°) 빛이 비스듬히 들게. 부엌 창 자동 방위와 같은 비율 */
export function sunAzimuthFrom(dir: P2): number {
  const [ox, oz] = dir, sx = oz, sz = -ox;
  return Math.round(Math.atan2(oz * 6 + sz * 2.5, ox * 6 + sx * 2.5) * 180 / Math.PI);
}
