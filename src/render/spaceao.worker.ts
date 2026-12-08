// 공간 라이트맵 계산 작업자 — 화면을 멈추지 않게 메인 스레드 밖에서 광선을 쏜다(spaceao.ts)
// 받는 것: 가림 형상(월드 좌표 삼각형 — 앞쪽 nShell 개는 공간 면, 정점마다 아틀라스 UV) · 삼각형 반사율 · 텍셀 표본(위치 + 법선) · 조명
// 두 단계:
//  - 'direct' : 표본마다 ① 해·조명이 직접 닿는 빛(튄 빛의 씨앗) ② 창으로 드는 하늘빛(창 면을 나눠 그림자 광선) ③ 벽 속에 묻힌 표본인지
//  - 'bounce' : 표본마다 반구로 광선을 쏴 맞은 면이 내보내는 빛(반사율 × 그 면에 든 빛)을 모은다 — 한 번 튄 빛
// 단위는 실시간 조명과 같다 — 해 = 조도(lux), 조명 = 광도(cd, 거리² 감쇠), 창 = 휘도(nit). 그래서 결과를 그대로 lightMap 으로 쓴다
import * as THREE from 'three';
import { MeshBVH, SAH } from 'three-mesh-bvh';

/** bake = 다운라이트(실시간 그림자가 없다) — 그림자 포함 직접광을 조명 층에 굽는다. 아니면(해·메인 조명·라인) 실시간이 그리고 튄 빛 씨앗으로만 */
/** layer = 빛 층(2 = 메인 조명 · 3 = 다운라이트, 기본 3) — 층마다 따로 구워 세기 · 색을 다시 굽지 않고 바꾼다(spaceao.ts LAYERS) */
export type Spot = { p: number[]; d: number[]; cosO: number; cosI: number; rgb: number[]; area?: boolean; bake?: boolean; layer?: number };
/** 사각 면광원(메인 조명 — 평판 등기구의 빛나는 면). c = 가운데 · u·v = 반 너비 벡터 · n = 비추는 쪽 · rgb = 휘도(정면 광도 ÷ 넓이).
 *  사용자 2026-12-04 「메인조명은 4각형 조명으로 적용되어야해」 — 예전엔 한 점에서 원뿔로 비춰 벽에 둥근 빛 테두리가 졌다.
 *  cosA = 퍼짐 각(정면에서 잰 반각)의 코사인 — 그 밖으로는 빛이 없다(0 · 없음 = 반구 전체). range = 번짐 거리(m) — 그 거리에서 0 이 되게 줄어든다(0 · 없음 = 끝없이) */
export type Rect = { c: number[]; u: number[]; v: number[]; n: number[]; rgb: number[]; layer?: number; bake?: boolean; cosA?: number; range?: number };
export type Win = { c: number[]; u: number[]; v: number[]; n: number[]; rgb: number[]; cosA?: number; range?: number };   // c = 창 면 가운데(바깥쪽), u·v = 반 너비 벡터, n = 방 안쪽
/** 빛 값(sunRgb · 창 rgb · 조명 rgb)은 굽는 기준 세기(슬라이더와 무관) — 지금 세기 · 색은 gain(층마다 rgb 배율)으로 섞을 때 곱한다.
 *  층: 0 = 해(튄 빛만) · 1 = 창 하늘빛 · 2 = 메인 조명 · 3 = 다운라이트 */
export type LightIn = { sunDir: number[]; sunRgb: number[]; spots: Spot[]; wins: Win[]; rects?: Rect[]; gain?: number[][] };
type Job = {
  id: string; key: string; bulk: string; occ?: Float32Array; uv?: Float32Array; alb?: Float32Array; nShell: number; nWall?: number;
  mode: 'direct' | 'bounce'; samples: Float32Array; light: LightIn; rays: number;
  src?: Float32Array; W?: number; H?: number; avg?: number[]; tix?: Int32Array;
  /** 튄 빛에서 셀 층(안 켠 층은 건너뛴다) */
  act?: number[];
};
const ctx = self as unknown as { onmessage: (e: MessageEvent<any>) => void; postMessage: (m: unknown, t?: Transferable[]) => void };

let cache: { key: string; bvh: MeshBVH; pos: Float32Array; uv: Float32Array; alb: Float32Array } | null = null;
const ray = new THREE.Ray(), o = new THREE.Vector3(), nrm = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Vector3();
const tri = new THREE.Triangle(), bary = new THREE.Vector3(), hp = new THREE.Vector3();

/** 면광원 빛 모양 — 퍼짐 각(광원 면 정면과 이루는 각의 코사인 cw 가 cosA 아래면 0, 가장자리 35% 는 부드럽게) × 번짐 거리(range 에서 0 — three 의 조명 거리 감쇠와 같은 식) */
function shape(cw: number, dist: number, cosA?: number, range?: number) {
  let f = 1;
  if (cosA && cosA > 0.02) f *= THREE.MathUtils.smoothstep(cw, cosA, Math.min(1, cosA + (1 - cosA) * 0.35));
  if (range && range > 0) { const x = dist / range; if (x >= 1) return 0; const y = 1 - x * x * x * x; f *= y * y; }
  return f;
}
/** p 에서 dir 로 far 안에 막히는 것이 있나 */
function blocked(bvh: MeshBVH, p: THREE.Vector3, dir: THREE.Vector3, far: number) {
  ray.origin.copy(p); ray.direction.copy(dir);
  return !!bvh.raycastFirst(ray, THREE.DoubleSide, 0, far);
}

// 큰 배열 묶음(가림 형상 · 아틀라스 UV · 반사율 · 튄 빛 씨앗)은 화면 스레드가 0 번 작업자에게만 넘기고, 작업자끼리 다음으로 이어 전달한다(spaceao.ts openWorkers).
//   작업(표본 · 조명)과 묶음이 둘 다 오면 돈다. 다음으로 넘기는 것을 먼저 — 계산을 시작하면 이 스레드가 끝날 때까지 막힌다
type Bulk = { bulk: string; occ?: Float32Array; uv?: Float32Array; alb?: Float32Array; src?: Float32Array };
type Link = { link: 'next' | 'prev'; port: MessagePort };
let next: MessagePort | null = null;
const bulks = new Map<string, Bulk>(), jobs = new Map<string, Job>();
function gotBulk(b: Bulk) {
  next?.postMessage(b);
  bulks.set(b.bulk, b); tryRun(b.bulk);
}
function tryRun(id: string) {
  const j = jobs.get(id), b = bulks.get(id);
  if (!j || !b) return;
  jobs.delete(id); bulks.delete(id);
  const { bulk: _b, ...big } = b; void _b;
  run(Object.assign(j, big));
}
ctx.onmessage = (e: MessageEvent<Job | Link | { bulkData: Bulk }>) => {
  const m = e.data as Job & Partial<Link> & { bulkData?: Bulk };
  if (m.link === 'next') { next = m.port!; return; }
  if (m.link === 'prev') { m.port!.onmessage = (ev: MessageEvent<Bulk>) => gotBulk(ev.data); return; }
  if (m.bulkData) { gotBulk(m.bulkData); return; }
  jobs.set(m.bulk, m); tryRun(m.bulk);
};
function run(j: Job) {
  const t0 = performance.now();
  // 가림 형상(열쇠 = 형상 지문)이 같으면 BVH 를 다시 짓지 않는다 — 조명만 바뀐 굽기 · 성긴 판 → 고운 판. 아틀라스 UV(공간 면)는 판마다 다르니 늘 새로
  if (!cache || cache.key !== j.key) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(j.occ!, 3));
    cache = { key: j.key, bvh: new MeshBVH(g, { maxLeafSize: 8, strategy: SAH }), pos: j.occ!, uv: j.uv!, alb: j.alb! };   // SAH — 짓기는 1.2초로 느리지만 광선이 2.5~3배 빠르다(42만 삼각형, 실측)
  }
  if (j.uv) cache.uv = j.uv;
  const { bvh, pos, uv, alb } = cache;
  const t1 = performance.now();
  const n = j.samples.length / 6, L = j.light;
  const sd = new THREE.Vector3().fromArray(L.sunDir);
  const sunOn = L.sunRgb[0] + L.sunRgb[1] + L.sunRgb[2] > 0;
  // 반구 방향 묶음(골든 각 나선 · 코사인 분포) — 표본마다 돌려서 쓴다
  const dirs: [number, number, number][] = [];
  for (let k = 0; k < j.rays; k++) {
    const r = Math.sqrt((k + 0.5) / j.rays), phi = k * 2.399963229728653;
    dirs.push([r * Math.cos(phi), r * Math.sin(phi), Math.sqrt(Math.max(0, 1 - r * r))]);
  }
  const frame = (i: number) => {
    o.set(j.samples[i * 6], j.samples[i * 6 + 1], j.samples[i * 6 + 2]);
    nrm.set(j.samples[i * 6 + 3], j.samples[i * 6 + 4], j.samples[i * 6 + 5]);
    t.set(Math.abs(nrm.x) < 0.9 ? 1 : 0, Math.abs(nrm.x) < 0.9 ? 0 : 1, 0).cross(nrm).normalize();
    b.crossVectors(nrm, t);
  };
  const hemi = (i: number, k: number) => {
    const rot = ((i * 0.618034) % 1) * Math.PI * 2, cr = Math.cos(rot), sr = Math.sin(rot);
    const [x0, y0, z] = dirs[k], x = x0 * cr - y0 * sr, y = x0 * sr + y0 * cr;
    return d.set(t.x * x + b.x * y + nrm.x * z, t.y * x + b.y * y + nrm.y * z, t.z * x + b.z * y + nrm.z * z);
  };

  if (j.mode === 'direct') {
    // 출력: 표본마다 [씨앗 네 층(해 · 창 하늘빛 · 메인 · 다운라이트 — 그 면에 직접 든 빛) rgb × 4, 구울 직접광(메인 rgb · 다운라이트 rgb), 묻힘(0/1), 가까운 트임(0~1)]
    //   씨앗 = 튄 빛의 출발. 구울 직접광 = 그중 라이트맵에 담을 것(bake — 실시간 그림자가 없는 조명). 창 하늘빛은 씨앗이 곧 구울 직접광, 해는 실시간이 그려 굽지 않는다
    const S = 20, out = new Float32Array(n * S);
    // 가까운 트임 — 50cm 안만 보는 짧은 광선(코사인 분포)이 얼마나 막히나. 가까이 막힐수록 많이 뺀다(거리에 따라 줄어듦).
    //   튄 빛은 잡티 때문에 30cm 격자로 고르게 해서 모서리 · 상부장 밑 · 장 사이 그늘이 지워졌다(사용자 2026-11-20 「코너장이나 코너쪽 라이트맵이 이상해」).
    //   짧은 광선이라 잡티가 적고 빠르다 — 메인이 고른 튄 빛에 텍셀마다 곱해 그늘을 되살린다
    const NA = 16, RA = 0.5;
    const WS = 4;                                     // 창 면을 (가까우면) 4×4 로 나눠 그늘 광선(자리를 텍셀마다 흔들어 띠가 안 생기게)
    for (let i = 0; i < n; i++) {
      frame(i);
      // 묻힘 검사 — 짧은 광선이 면 뒤쪽을 많이 맞으면 벽·가구 속 표본(모서리 텍셀). 메인에서 이웃 값으로 메운다
      let back = 0, cover = 0;
      for (let k = 0; k < 8; k++) {
        hemi(i, Math.floor((k + 0.5) * j.rays / 8)); ray.origin.copy(o); ray.direction.copy(d);
        const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, 0.25);
        if (h && h.face && h.face.normal.dot(d) > 0 && Math.floor(h.face.a / 3) < (j.nWall ?? j.nShell)) back++;   // 공간 면(벽·바닥) 뒤쪽만 — 가구 판은 한쪽 면뿐이라 뒤를 맞아도 벽 속이 아니다(책상 뒤 벽이 밝게 메워졌다)
        // 가구에 바짝 덮인 표본 — 대부분 방향이 2cm 안에서 막힌다(상부 서라운딩 윗면이 천장에 닿은 자리 · 장 뒤판이 붙은 벽).
        // 새까맣게 구워져 보간으로 앞 천장에 굵은 그늘 띠가 번졌다(사용자 「천장과 서라운딩 사이 두꺼운 그림자」) → 묻힌 표본으로 보고 이웃 값으로 메운다
        if (h && h.distance < 0.02) cover++;
      }
      // 물체 속 표본 — 면을 따라 한쪽으로 쏜 광선이 15cm 안에서 물체 안쪽 면을 맞고, 반대쪽도 5cm 안에서 막히면 닫힌 물체(상판 · 장 몸통) 속이다.
      //   상판 두께 안에 든 벽 텍셀 중 일부만 묻힘으로 빠지고 나머지가 어두운 값으로 남아, 상판 · 타일벽 경계에 점무늬가 났다(2026-11-20 실측).
      //   반대쪽은 안쪽 면이 아니어도 된다 — 상판 밑면과 같은 높이에 장 몸통 윗면이 있어 아래 광선은 그 바깥 면을 먼저 맞았다(실측).
      //   책상 판 뒤 벽처럼 판 하나 뒤에 있는 표본은 면을 따라가는 광선이 틈으로 빠지므로 여기 걸리지 않는다
      let inside = false;
      for (const ax of [t, b]) {
        const hit = [0, 0].map((_, k) => {
          ray.origin.copy(o); ray.direction.copy(ax).multiplyScalar(k ? -1 : 1);
          const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, 0.15);
          return !h || !h.face ? 0 : h.face.normal.dot(ray.direction) > 0 ? 2 : h.distance < 0.05 ? 1 : 0;   // 2 = 안쪽 면 · 1 = 5cm 안 바깥 면
        });
        if ((hit[0] === 2 && hit[1] > 0) || (hit[1] === 2 && hit[0] > 0)) { inside = true; break; }
      }
      out[i * S + 18] = back >= 3 || cover >= 6 || inside ? 1 : 0;
      let occ = 0;
      for (let k = 0; k < NA; k++) {
        hemi(i, Math.floor((k + 0.5) * j.rays / NA)); ray.origin.copy(o); ray.direction.copy(d);
        const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, RA);
        if (h) occ += 1 - h.distance / RA;
      }
      out[i * S + 19] = 1 - occ / NA;
      const oi = i * S;
      // 해 — 조도 × cos
      if (sunOn) {
        const c = nrm.dot(sd);
        if (c > 0 && !blocked(bvh, o, sd, 60)) { out[oi] = L.sunRgb[0] * c; out[oi + 1] = L.sunRgb[1] * c; out[oi + 2] = L.sunRgb[2] * c; }
      }
      // 조명 — 광도 × 각 감쇠 × cos / 거리²
      for (const s of L.spots) {
        q.fromArray(s.p).sub(o); const dist = q.length(); q.divideScalar(dist);
        const c = nrm.dot(q); if (c <= 0) continue;
        const ca = -(q.x * s.d[0] + q.y * s.d[1] + q.z * s.d[2]);
        const att = s.area ? Math.max(0, ca) : THREE.MathUtils.smoothstep(ca, s.cosO, s.cosI);
        if (att <= 0 || blocked(bvh, o, q, dist - 0.02)) continue;
        const k = att * c / Math.max(dist * dist, 0.09);   // 30cm 안은 점광원 근사가 터진다(벽에 붙은 라인 조명) — 그 거리로 묶는다
        const ly = s.layer === 2 ? 2 : 3, so = oi + ly * 3;
        out[so] += s.rgb[0] * k; out[so + 1] += s.rgb[1] * k; out[so + 2] += s.rgb[2] * k;
        if (s.bake) { const bo = oi + 12 + (ly - 2) * 3; out[bo] += s.rgb[0] * k; out[bo + 1] += s.rgb[1] * k; out[bo + 2] += s.rgb[2] * k; }
      }
      // 사각 면광원 — 면을 나눠 그림자 광선(가까우면 3×3 · 그다음 2×2 · 4m 넘으면 가운데 하나): 휘도 × cos(받는 면) × cos(광원 면) × 넓이 / 거리²
      if (L.rects) for (const w of L.rects) {
        const ex = o.x - w.c[0], ey = o.y - w.c[1], ez = o.z - w.c[2];
        if (ex * w.n[0] + ey * w.n[1] + ez * w.n[2] <= 0) continue;                // 광원 뒤쪽(천장)
        const dc = Math.hypot(ex, ey, ez), n2 = dc < 1.2 ? 3 : dc < 4 ? 2 : 1;
        if (w.range && dc - Math.hypot(w.u[0], w.u[1], w.u[2]) - Math.hypot(w.v[0], w.v[1], w.v[2]) > w.range) continue;   // 번짐 거리 밖
        const area = 4 * Math.hypot(w.u[0], w.u[1], w.u[2]) * Math.hypot(w.v[0], w.v[1], w.v[2]) / (n2 * n2);
        let tr = 0;
        for (let a = 0; a < n2; a++) for (let c2 = 0; c2 < n2; c2++) {
          const jit = n2 > 1 ? 0.8 : 0;
          const fa = ((a + 0.5 + ((i * 0.37 + c2 * 0.13) % 1 - 0.5) * jit) / n2) * 2 - 1, fb = ((c2 + 0.5 + ((i * 0.71 + a * 0.29) % 1 - 0.5) * jit) / n2) * 2 - 1;
          q.set(w.c[0] + w.u[0] * fa + w.v[0] * fb - o.x, w.c[1] + w.u[1] * fa + w.v[1] * fb - o.y, w.c[2] + w.u[2] * fa + w.v[2] * fb - o.z);
          const dist = q.length(); q.divideScalar(dist);
          const cr = nrm.dot(q), cw = -(q.x * w.n[0] + q.y * w.n[1] + q.z * w.n[2]);
          if (cr <= 0 || cw <= 0) continue;
          const sh = shape(cw, dist, w.cosA, w.range);
          if (sh <= 0 || blocked(bvh, o, q, dist - 0.01)) continue;
          tr += sh * cr * cw * area / Math.max(dist * dist, 0.01);
        }
        if (tr <= 0) continue;
        const ly = w.layer === 3 ? 3 : 2, so = oi + ly * 3;
        out[so] += w.rgb[0] * tr; out[so + 1] += w.rgb[1] * tr; out[so + 2] += w.rgb[2] * tr;
        if (w.bake !== false) { const bo = oi + 12 + (ly - 2) * 3; out[bo] += w.rgb[0] * tr; out[bo + 1] += w.rgb[1] * tr; out[bo + 2] += w.rgb[2] * tr; }
      }
      // 창 하늘빛 — 면광원 적분: 휘도 × cos(받는 면) × cos(창) × 넓이 / 거리². 아래(땅)를 보는 방향은 어둡게
      let sr = 0, sg = 0, sb = 0;
      for (const w of L.wins) {
        // 창까지 거리로 광선 수를 고른다 — 가까우면(3.5m 안) 4×4, 그다음 3×3, 6m 넘으면 2×2. 집 모드는 창이 10여 개라 모두 4×4 로 쏘면 직접광 시간이 창 수만큼 늘었다.
        // 먼저 조금만 쏴 본다(6m 넘으면 가운데 한 줄 · 2m 넘으면 2×2): 모두 막혔으면 그 창은 건너뛴다 — 다른 방 창은 거의 다 여기서 끝난다
        const dc = Math.hypot(w.c[0] - o.x, w.c[1] - o.y, w.c[2] - o.z);
        if (w.range && dc - Math.hypot(w.u[0], w.u[1], w.u[2]) - Math.hypot(w.v[0], w.v[1], w.v[2]) > w.range) continue;   // 번짐 거리 밖
        const full = dc > 6 ? 2 : dc > 3.5 ? 3 : WS, pre = dc > 6 ? 1 : dc > 2 ? 2 : 0;
        let tr = 0, tg = 0, tb = 0;
        const shoot = (n2: number, jit: number) => {
          const area = 4 * Math.hypot(w.u[0], w.u[1], w.u[2]) * Math.hypot(w.v[0], w.v[1], w.v[2]) / (n2 * n2);
          let open = 0; tr = tg = tb = 0;
          for (let a = 0; a < n2; a++) for (let c2 = 0; c2 < n2; c2++) {
            const fa = ((a + 0.5 + ((i * 0.37 + c2 * 0.13) % 1 - 0.5) * jit) / n2) * 2 - 1, fb = ((c2 + 0.5 + ((i * 0.71 + a * 0.29) % 1 - 0.5) * jit) / n2) * 2 - 1;
            q.set(w.c[0] + w.u[0] * fa + w.v[0] * fb - o.x, w.c[1] + w.u[1] * fa + w.v[1] * fb - o.y, w.c[2] + w.u[2] * fa + w.v[2] * fb - o.z);
            const dist = q.length(); q.divideScalar(dist);
            const cr = nrm.dot(q), cw = -(q.x * w.n[0] + q.y * w.n[1] + q.z * w.n[2]);
            if (cr <= 0 || cw <= 0) continue;
            const sh = shape(cw, dist, w.cosA, w.range);
            if (sh <= 0 || blocked(bvh, o, q, dist - 0.01)) continue;
            open++;
            const sky = q.y >= 0 ? 1 + q.y : 0.35;      // 하늘(위) 쪽이 밝고 땅(아래) 쪽은 어둡다
            const k = sh * sky * cr * cw * area / (dist * dist);
            tr += w.rgb[0] * k; tg += w.rgb[1] * k; tb += w.rgb[2] * k;
          }
          return open;
        };
        if (pre && !shoot(pre, 0)) continue;
        shoot(full, 0.8);
        sr += tr; sg += tg; sb += tb;
      }
      out[oi + 3] = sr; out[oi + 4] = sg; out[oi + 5] = sb;
    }
    ctx.postMessage({ id: j.id, out, ms: [Math.round(t1 - t0), Math.round(performance.now() - t1)], tris: pos.length / 9 }, [out.buffer]);
    return;
  }

  // ---- 튄 빛 — 반구 광선이 맞은 면: 공간 면이면 씨앗 지도에서 그 자리 빛을, 가구면 방 평균 빛을 · 반사율을 곱해
  // 씨앗은 네 층(12 칸) — [해 · 창 하늘빛 · 메인 · 다운라이트] rgb. 튄 빛도 층마다 돌려줘 세기 · 색을 다시 굽지 않고 바꾼다. 안 켠 층(act 에 없는)은 세지 않는다
  const src = j.src!, W = j.W!, H = j.H!, avg = j.avg!, NC = 12;
  const out = new Float32Array(n * NC);
  const chs: number[] = []; for (const l of j.act ?? [0, 1, 2, 3]) chs.push(l * 3, l * 3 + 1, l * 3 + 2);
  // 가구 면이 내보내는 빛 — 그 면에 든 빛을 모른다. 방 평균을 쓰면 벽에 붙은 판 뒤쪽(책상 타공판 뒤 벽)도 평균만큼 밝아졌다(실측).
  // 그래서 광선을 쏜 텍셀 자기 자리 빛(가까운 가구는 비슷한 빛을 받는다) + 평균의 15% — 자기 자리가 그늘이면 가구 뒤도 그늘
  const acc = new Float64Array(NC), fur = new Float64Array(NC), tix = j.tix!;
  for (let i = 0; i < n; i++) {
    frame(i);
    acc.fill(0);
    for (const c of chs) fur[c] = Math.min(src[tix[i] * NC + c], 2 * avg[c]) + 0.15 * avg[c];
    for (let k = 0; k < j.rays; k++) {
      hemi(i, k); ray.origin.copy(o); ray.direction.copy(d);
      const h = bvh.raycastFirst(ray, THREE.DoubleSide, 0, 30);
      if (!h || !h.face) continue;                     // 창 밖으로 나간 광선 — 하늘빛은 'direct' 에서 창 면으로 셌다
      if (h.face.normal.dot(d) > 0) continue;           // 면 뒤쪽
      const ti = Math.floor(h.face.a / 3);
      const a0 = alb[ti * 3], a1 = alb[ti * 3 + 1], a2 = alb[ti * 3 + 2];
      if (ti < j.nShell) {
        tri.a.fromArray(pos, ti * 9); tri.b.fromArray(pos, ti * 9 + 3); tri.c.fromArray(pos, ti * 9 + 6);
        tri.getBarycoord(hp.copy(h.point), bary);
        const u = uv[ti * 6] * bary.x + uv[ti * 6 + 2] * bary.y + uv[ti * 6 + 4] * bary.z;
        const v = uv[ti * 6 + 1] * bary.x + uv[ti * 6 + 3] * bary.y + uv[ti * 6 + 5] * bary.z;
        // 쌍선형 — 자리 · 가중은 한 번만 구하고 층마다 읽는다
        const x = u * W - 0.5, y = v * H - 0.5, x0 = Math.max(0, Math.min(W - 1, Math.floor(x))), y0 = Math.max(0, Math.min(H - 1, Math.floor(y)));
        const x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1), fx = Math.min(1, Math.max(0, x - x0)), fy = Math.min(1, Math.max(0, y - y0));
        const i00 = (y0 * W + x0) * NC, i10 = (y0 * W + x1) * NC, i01 = (y1 * W + x0) * NC, i11 = (y1 * W + x1) * NC;
        const w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
        for (const c of chs) { const m = c % 3; acc[c] += (m === 0 ? a0 : m === 1 ? a1 : a2) * (src[i00 + c] * w00 + src[i10 + c] * w10 + src[i01 + c] * w01 + src[i11 + c] * w11); }
      } else for (const c of chs) { const m = c % 3; acc[c] += (m === 0 ? a0 : m === 1 ? a1 : a2) * fur[c]; }
    }
    // 코사인 분포 표본이라 조도 = 평균(반사율 × 맞은 면 조도)
    for (const c of chs) out[i * NC + c] = acc[c] / j.rays;
  }
  ctx.postMessage({ id: j.id, out, ms: [Math.round(t1 - t0), Math.round(performance.now() - t1)], tris: pos.length / 9 }, [out.buffer]);
};
