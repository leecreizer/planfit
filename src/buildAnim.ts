// 도면 생성 과정을 3D 로 보여 주기 — 도면을 불러온 직후, 이미 놓인 3D 장면을 만든 순서대로 다시 드러낸다:
//   ① 카메라가 집 전체가 보이는 위로 ② 벽이 하나씩 바닥에서 솟아 공간이 생기고 ③ 문 · 창이 달리고 ④ 바닥이 깔리고 ⑤ 공간 이름이 붙고
//   ⑥ 카메라가 주방으로 내려와 ⑦ 장이 하나씩, 이어서 가구 · 소품이 놓인다.
// 장면을 새로 만들지 않는다 — 물체의 보임 · 세로 늘림 · 높이만 잠깐 바꿨다가 끝에서 원래 값으로 정확히 되돌린다(건너뛰면 바로 끝 상태).
// 집 3D(도면 프로젝트 buildHouse3D)는 벽 · 바닥을 이름 없는 물체로 한데 주므로 높이로 가린다(60mm 아래 = 바닥).
// 사용자 2026-11-19 「3D로 도면 생성되는걸 보여주라고」 · 「벽이 하나씩 생성되면서 공간이 만들어지고 바닥이 생성되고 공간명이 등록되고 그후에 공간에 맞춰서 장 가구 소품이 배치되는 애니메이션」
import * as THREE from 'three';

export interface BuildStage {
  camera: THREE.PerspectiveCamera;
  controls: { target: THREE.Vector3; update(): void; maxDistance: number; enabled: boolean };
  room?: { group: THREE.Object3D };
  kitchen?: THREE.Object3D;
  invalidate(shadows?: boolean): void;
  /** 생성 애니메이션 동안 — fn 을 부르는 그 순간만 장면을 완성 모습(벽 다 솟음 · 모두 보임 · 장 제자리)으로 돌려 놓는다. 라이트맵 굽기가 형상을 읽을 때 */
  buildFinal?: <T>(fn: () => T) => T;
}
export interface BuildOpts {
  /** 집 가운데 · 긴 쪽 길이(부엌 좌표, m) */
  center: [number, number]; span: number;
  /** 공간들(부엌 좌표, m) — 만드는 순서를 정한다: 카메라가 있는 공간 → 거실 → 주방 → 침실 → 욕실 → 드레스룸 → 그 밖
   *  (사용자 2026-11-19 「공간별 배치 순서는 카메라가 있는 위치가 우선이고 거실과 부엌 각 방 바스 드레스룸 그외 중요도에 맞춰서」) */
  rooms?: { kind: string; poly: [number, number][] }[];
  /** 공간 이름과 자리(부엌 좌표, m) */
  labels?: { name: string; x: number; z: number }[];
  /** 미리 세우기(previewBuild3d)에서 이어받을 때 — 벽 · 문 · 창은 이미 섰다. 카메라가 돌던 각도(rad)에서 이어 돈다 */
  from?: number;
  /** 끝나고 머물 자리(주방이 한눈에 보이는 곳) — 없으면 시작할 때 카메라 자리로 돌아온다 */
  end?: { pos: [number, number, number]; target: [number, number, number] };
}

/** 카메라가 집 둘레를 도는 빠르기(rad/ms) — 7초에 0.5rad. 미리 세우기와 본 애니메이션이 같은 빠르기로 이어 돈다 */
const TURN_SPEED = 0.5 / 7000;
/** 한 프레임에 시계가 나아가는 최대(ms) — 이보다 긴 멈춤은 애니메이션이 그만큼 쉰 것으로 친다 */
const STEP_MAX = 60;

/** 미리 세우기 — 도면 그림 처리로 집(벽 · 문 · 창)이 나온 직후, 부엌 쪽 읽기 · 장 배치가 끝나기 전에 벽부터 세운다(사용자 2026-11-19 「읽는동안 공간 생성 및 배치하는
 *  애니메이션을 보여줘」). group = 장면에 올려 둔 미리 보기 집 묶음(houseAround 결과 — 원점은 집 둘레 네모의 왼쪽 위). 벽이 방별로 하나씩 솟고 문 · 창이 달린 뒤,
 *  본 장면이 준비될 때까지 천천히 돌며 기다린다. stop() = 그리기를 멈추고 카메라 조작을 되돌린 뒤 돌던 각도를 돌려준다(playBuild3d 의 from 으로 넘긴다) */
export function previewBuild3d(stage: BuildStage, host: HTMLElement, o: { group: THREE.Object3D; center: [number, number]; span: number }): { wallsDone: Promise<void>; stop(): number | undefined } {
  if (document.hidden) return { wallsDone: Promise.resolve(), stop: () => undefined };
  const cam = stage.camera, ctl = stage.controls, far0 = cam.far, max0 = ctl.maxDistance, en0 = ctl.enabled;
  const box = new THREE.Box3(), v3 = new THREE.Vector3();
  type Rise = { m: THREE.Object3D; y0: number; sy: number; minY: number; k: number };
  const walls: Rise[] = [], opens: { m: THREE.Object3D; k: number }[] = [];
  const keyOf = (c: THREE.Object3D) => { box.setFromObject(c); box.getCenter(v3); return Number.isFinite(v3.x) ? v3.z + v3.x * 0.35 : 0; };
  for (const c of o.group.children) {
    if (c.name === 'ceiling' || c.name === 'plan-marks' || c.name === 'roof-shadow') { c.visible = false; continue; }
    if (/door|window/.test(c.name)) { opens.push({ m: c, k: keyOf(c) }); continue; }
    box.setFromObject(c);
    if (box.isEmpty() || box.max.y - box.min.y < 0.06) { if (c.name === 'house-floor') c.visible = false; continue; }   // 방 바닥은 본 애니메이션에서 깐다(바탕 바닥만 둔다)
    walls.push({ m: c, y0: c.position.y, sy: c.scale.y, minY: box.min.y, k: keyOf(c) });
  }
  walls.sort((a, b) => a.k - b.k); opens.sort((a, b) => a.k - b.k);
  for (const w of walls) { w.m.visible = false; w.m.scale.y = w.sy * 0.001; w.m.position.y = w.minY; }
  for (const q of opens) q.m.visible = false;
  const cap = document.createElement('div');
  cap.style.cssText = 'position:absolute;left:20px;top:16px;z-index:50;padding:8px 14px;border-radius:999px;background:#111;color:#fff;font:600 14px/1.3 system-ui,sans-serif;pointer-events:none;';
  host.append(cap);
  const [cx, cz] = o.center, span = Math.max(6, o.span);
  const sx0 = span * 0.2, sz0 = span * 0.95, topY = span * 1.45, topT = new THREE.Vector3(cx, 0, cz);
  const orbitAt = (t: number) => new THREE.Vector3(cx + sx0 * Math.cos(t) - sz0 * Math.sin(t), topY, cz + sx0 * Math.sin(t) + sz0 * Math.cos(t));
  const Tw = Math.min(2600, 600 + walls.length * 18), To = 350;
  const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const seq = (p: number, n: number, i: number) => Math.max(0, Math.min(1, p * n * 1.06 - i));
  cam.far = Math.max(far0, 500); cam.updateProjectionMatrix(); ctl.maxDistance = Math.max(max0, 200); ctl.enabled = false;
  let raf = 0, over = false, th = 0, doneWalls: () => void = () => {};
  const wallsDone = new Promise<void>((ok) => (doneWalls = ok));
  // 시계 — 프레임 사이가 길게 벌어지면(화면 스레드가 장 계산 · 셰이더 준비로 멈춘 동안) 그 시간은 세지 않는다. 그대로 세면 멈춘 사이 단계가 통째로 건너뛰어졌다
  let el = 0, last = performance.now();
  const frame = () => {
    if (over) return;
    const now = performance.now(); el += Math.min(now - last, STEP_MAX); last = now;
    th = TURN_SPEED * el;
    cam.position.copy(orbitAt(th)); ctl.target.copy(topT); ctl.update();
    const pw = Math.min(1, el / Tw), po = Math.max(0, Math.min(1, (el - Tw) / To));
    walls.forEach((w, i) => { const q = ease(seq(pw, walls.length, i)); w.m.visible = q > 0; w.m.scale.y = w.sy * Math.max(0.001, q); w.m.position.y = w.minY + (w.y0 - w.minY) * q; });
    opens.forEach((s, i) => { s.m.visible = seq(po, opens.length, i) > 0; });
    cap.textContent = el < Tw ? '벽을 하나씩 세우는 중' : el < Tw + To ? '문 · 창을 다는 중' : '공간을 읽고 부엌을 배치하는 중';
    if (el >= Tw + To) doneWalls();
    stage.invalidate();
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return {
    wallsDone,
    stop: () => {
      if (over) return th;
      over = true; cancelAnimationFrame(raf); cap.remove(); doneWalls();
      cam.far = far0; cam.updateProjectionMatrix(); ctl.maxDistance = max0; ctl.enabled = en0;
      return th;
    },
  };
}

export function playBuild3d(stage: BuildStage, host: HTMLElement, o: BuildOpts): Promise<void> {
  const roomG = stage.room?.group, kit = stage.kitchen;
  if (!roomG || document.hidden) return Promise.resolve();   // 숨은 탭에서는 그리기가 돌지 않는다
  const cam = stage.camera, ctl = stage.controls;
  const far0 = cam.far, max0 = ctl.maxDistance, en0 = ctl.enabled;
  const posS = cam.position.clone(), tgtS = ctl.target.clone();
  const box = new THREE.Box3(), v3 = new THREE.Vector3();
  // 공간 순위 — 카메라가 있는 공간이 먼저, 다음은 중요도. 벽은 두 공간에 걸치므로 둘레 0.3m 안에서 순위가 가장 앞선 공간을 따른다
  const rooms = o.rooms ?? [];
  const inPoly = (poly: [number, number][], x: number, z: number) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const KIND = ['living', 'kitchen', 'bed', 'bath', 'dress'];
  const camRoom = rooms.find((r) => inPoly(r.poly, posS.x, posS.z)) ?? rooms.find((r) => inPoly(r.poly, tgtS.x, tgtS.z));
  const rankOf = (r: { kind: string }) => (r === camRoom ? 0 : 1 + (KIND.indexOf(r.kind) < 0 ? KIND.length : KIND.indexOf(r.kind)));
  const rankAt = (x: number, z: number) => { let best = 99; for (const r of rooms) { if (rankOf(r) >= best) continue; if ([[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].some(([dx, dz]) => inPoly(r.poly, x + dx, z + dz))) best = rankOf(r); } return best; };
  // 순서 = 공간 순위 먼저, 같은 공간 안에서는 위에서 아래로(같은 줄은 왼쪽부터)
  const order = (obj: THREE.Object3D) => { box.setFromObject(obj); box.getCenter(v3); return Number.isFinite(v3.x) ? rankAt(v3.x, v3.z) * 1000 + v3.z + v3.x * 0.35 : 0; };

  // ── 물체 가르기
  const house = roomG.getObjectByName('house');
  type Rise = { m: THREE.Object3D; y0: number; sy: number; minY: number; k: number };
  type Show = { m: THREE.Object3D; k: number };
  const walls: Rise[] = [], floors: Show[] = [], opens: Show[] = [], shell: Show[] = [];
  for (const c of house?.children ?? []) {
    if (!c.visible || c.name === 'ceiling' || c.name === 'plan-marks' || c.name === 'roof-shadow') continue;
    if (/door|window/.test(c.name)) { opens.push({ m: c, k: order(c) }); continue; }
    box.setFromObject(c);
    if (box.isEmpty()) continue;
    if (box.max.y - box.min.y < 0.06) floors.push({ m: c, k: order(c) });
    else walls.push({ m: c, y0: c.position.y, sy: c.scale.y, minY: box.min.y, k: order(c) });
  }
  // 부엌 방 껍데기(부엌 바닥 · 벽 마감 · 걸레받이) — 집 묶음 밖의 것. 바닥이 깔릴 때 같이 나온다
  for (const c of roomG.children) if (c !== house && c.visible && c.name !== 'roof-shadow' && c.name !== 'house-devices' && c.name !== 'house-bath') shell.push({ m: c, k: 0 });
  for (const list of [walls, floors, opens]) list.sort((a, b) => a.k - b.k);
  // 부엌 — 장(배치 정보가 있는 것) 먼저, 그 밖(식탁 · 의자 · 소품 등)은 뒤에
  const parts = (kit?.children ?? []).filter((c) => c.visible).map((c) => ({ c, y: c.position.y, cab: !!(c.userData as { item?: unknown }).item, k: order(c) }));
  // 집 전체 설비 모델(천장형 에어컨 · 환기구 · 패널 · 단자판)도 가구 · 소품 차례에 놓인다
  for (const gn of ['house-devices', 'house-bath']) for (const c of roomG.getObjectByName(gn)?.children ?? []) if (c.visible) parts.push({ c, y: c.position.y, cab: false, k: order(c) });
  parts.sort((a, b) => Number(b.cab) - Number(a.cab) || a.k - b.k);
  const nCab = parts.filter((p) => p.cab).length;

  // ── 화면 위 글자 — 단계 · 건너뛰기 · 공간 이름
  const cap = document.createElement('div');
  cap.style.cssText = 'position:absolute;left:20px;top:16px;z-index:50;padding:8px 14px;border-radius:999px;background:#111;color:#fff;font:600 14px/1.3 system-ui,sans-serif;pointer-events:none;';
  const skip = document.createElement('button');
  skip.type = 'button'; skip.textContent = '건너뛰기';
  skip.style.cssText = 'position:absolute;right:20px;bottom:16px;z-index:50;padding:8px 16px;border-radius:999px;border:1px solid #111;background:#fff;color:#111;font:600 13px system-ui,sans-serif;cursor:pointer;';
  const tags = (o.labels ?? []).slice().sort((a, b) => rankAt(a.x, a.z) - rankAt(b.x, b.z)).map((l) => {
    const el = document.createElement('div');
    el.textContent = l.name;
    el.style.cssText = 'position:absolute;left:0;top:0;z-index:49;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.92);color:#111;border:1px solid #111;font:700 12px system-ui,sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transform:translate(-50%,-50%);';
    host.append(el);
    return { el, p: new THREE.Vector3(l.x, 0.05, l.z) };
  });
  host.append(cap, skip);

  const [cx, cz] = o.center, span = Math.max(6, o.span);
  // 카메라 — 처음부터 끝까지 집 전체가 보이는 위쪽 시점(집 가운데를 보고 천천히 돈다). 예전엔 불러오기 전 카메라 자리에서 날아올랐다가 주방으로 내려갔는데,
  //   시작이 엉뚱한 자리(원점 근처 · 벽 속)여서 과정이 안 보였다(사용자 2026-11-19 「카메라가 0점에 시작하는거 같은데 전체 뷰가 다 보이게해봐」).
  //   시야각 45° 에서 긴 쪽 길이의 1.7배 떨어지면 집 전체가 들어온다
  const top = new THREE.Vector3(cx + span * 0.2, span * 1.45, cz + span * 0.95), topT = new THREE.Vector3(cx, 0, cz);
  const sx0 = top.x - cx, sz0 = top.z - cz, th0 = o.from ?? 0;
  const orbitAt = (t: number) => new THREE.Vector3(cx + sx0 * Math.cos(t) - sz0 * Math.sin(t), top.y, cz + sx0 * Math.sin(t) + sz0 * Math.cos(t));
  // 다 불러온 뒤 보여 주는 것이라 빠르게(사용자 「이건 다 불러오면 빠르게 진행되면돼」) — 모두 합쳐 6 ~ 7초
  const T = {
    fly: 0, walls: Math.min(2600, 600 + walls.length * 18), opens: 350, floors: 550, names: Math.min(800, 250 + tags.length * 50), down: 0,
    cabs: Math.min(1500, 400 + nCab * 45), props: Math.min(800, 250 + (parts.length - nCab) * 60), hold: 300,
  };
  if (o.from != null) { T.walls = 0; T.opens = 0; }   // 미리 세우기에서 이미 섰다 — 바닥부터
  const keys = Object.keys(T) as (keyof typeof T)[], starts = {} as Record<keyof typeof T, number>;
  let total = 0; for (const k of keys) { starts[k] = total; total += T[k]; }
  const NAME: Record<keyof typeof T, string> = { fly: '도면을 3D 로 세우는 중', walls: '벽을 하나씩 세우는 중', opens: '문 · 창을 다는 중', floors: '바닥을 까는 중', names: '공간 이름을 붙이는 중', down: '주방으로 들어가는 중', cabs: '장을 배치하는 중', props: '가구 · 소품을 놓는 중', hold: '완료' };
  const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const seq = (p: number, n: number, i: number) => Math.max(0, Math.min(1, p * n * 1.06 - i));   // n 개를 차례로 — i 번째의 진행

  cam.far = Math.max(far0, 500); cam.updateProjectionMatrix(); ctl.maxDistance = Math.max(max0, 200); ctl.enabled = false;
  // 첫 상태(벽 높이 0 · 문 · 창 · 바닥 · 장 숨김)를 먼저 만들고 나서 묶음을 드러낸다 — 불러오기는 새 장면을 숨긴 채 올려 둔다(완성된 장면이 먼저 번쩍 보이지 않게)
  for (const w of walls) { w.m.visible = false; w.m.scale.y = w.sy * 0.001; w.m.position.y = w.minY; }
  for (const q of [...floors, ...opens, ...shell]) q.m.visible = false;
  for (const q of parts) q.c.visible = false;
  roomG.visible = true; if (kit) kit.visible = true;
  const restore = () => {
    for (const w of walls) { w.m.visible = true; w.m.scale.y = w.sy; w.m.position.y = w.y0; }
    for (const s of [...floors, ...opens, ...shell]) s.m.visible = true;
    for (const p of parts) { p.c.visible = true; p.c.position.y = p.y; }
  };
  // 라이트맵은 애니메이션이 끝나길 기다리지 않고 지금부터 굽는다 — 굽기가 형상을 읽는 그 순간만 완성 모습으로 돌려 놓았다가 되돌린다.
  //   예전엔 애니메이션 9초 동안 굽기를 미뤄 두었다(사용자 2026-11-23 「진행해」 — 애니메이션과 동시에 굽기)
  stage.buildFinal = <T>(fn: () => T): T => {
    const ws = walls.map((w) => [w.m.visible, w.m.scale.y, w.m.position.y] as const);
    const ss = [...floors, ...opens, ...shell].map((s) => s.m.visible);
    const ps = parts.map((p) => [p.c.visible, p.c.position.y] as const);
    restore(); roomG.updateMatrixWorld(true); kit?.updateMatrixWorld(true);
    try { return fn(); } finally {
      walls.forEach((w, i) => { w.m.visible = ws[i][0]; w.m.scale.y = ws[i][1]; w.m.position.y = ws[i][2]; });
      [...floors, ...opens, ...shell].forEach((s, i) => { s.m.visible = ss[i]; });
      parts.forEach((p, i) => { p.c.visible = ps[i][0]; p.c.position.y = ps[i][1]; });
      roomG.updateMatrixWorld(true); kit?.updateMatrixWorld(true);
    }
  };

  return new Promise<void>((done) => {
    let raf = 0, over = false;
    const end = () => {
      if (over) return; over = true; cancelAnimationFrame(raf);
      stage.buildFinal = undefined;
      restore();
      cam.position.copy(orbitAt(th0 + TURN_SPEED * total)); ctl.target.copy(topT); cam.far = far0; cam.updateProjectionMatrix(); ctl.maxDistance = max0; ctl.enabled = en0; ctl.update();
      cap.remove(); skip.remove(); for (const t of tags) t.el.remove();
      stage.invalidate(true);
      done();
    };
    skip.addEventListener('click', end);
    let el = 0, last = performance.now();   // 멈춘 시간은 세지 않는다(STEP_MAX)
    const frame = () => {
      if (over) return;
      if (document.hidden) { end(); return; }
      const now = performance.now(); el += Math.min(now - last, STEP_MAX); last = now;
      if (el >= total) { end(); return; }
      const P = (k: keyof typeof T) => (T[k] <= 0 ? (el >= starts[k] ? 1 : 0) : Math.max(0, Math.min(1, (el - starts[k]) / T[k])));
      cap.textContent = NAME[keys.filter((k) => el >= starts[k]).pop() ?? 'fly'];
      // 카메라 — 집 전체가 보이는 위쪽에서 천천히 돈다
      const dn = 0;
      cam.position.copy(orbitAt(th0 + TURN_SPEED * el)); ctl.target.copy(topT); ctl.update();
      // 벽 — 하나씩 바닥에서 솟는다
      const pw = P('walls');
      walls.forEach((w, i) => { const q = ease(seq(pw, walls.length, i)); w.m.visible = q > 0; w.m.scale.y = w.sy * Math.max(0.001, q); w.m.position.y = w.minY + (w.y0 - w.minY) * q; });
      // 문 · 창 → 바닥(부엌 방 껍데기 포함)
      const po = P('opens'), pf = P('floors');
      opens.forEach((s, i) => { s.m.visible = seq(po, opens.length, i) > 0; });
      floors.forEach((s, i) => { s.m.visible = seq(pf, floors.length, i) > 0; });
      for (const s of shell) s.m.visible = pf > 0.5;
      // 공간 이름 — 하나씩 붙는다(화면 좌표로 옮겨 따라다닌다). 주방으로 내려가면 지운다
      const pn = P('names'), w = host.clientWidth, h = host.clientHeight;
      tags.forEach((t, i) => {
        const q = ease(seq(pn, tags.length, i)) * (1 - dn);
        if (q <= 0) { t.el.style.opacity = '0'; return; }
        v3.copy(t.p).project(cam);
        t.el.style.opacity = v3.z < 1 ? String(q) : '0';
        t.el.style.left = `${(v3.x * 0.5 + 0.5) * w}px`; t.el.style.top = `${(-v3.y * 0.5 + 0.5) * h}px`;
      });
      // 장 → 가구 · 소품 — 하나씩 위에서 내려앉는다
      const pc = P('cabs'), pp = P('props');
      parts.forEach((p, i) => {
        const q = ease(p.cab ? seq(pc, nCab, i) : seq(pp, parts.length - nCab, i - nCab));
        p.c.visible = q > 0; p.c.position.y = p.y + (1 - q) * 0.9;
      });
      stage.invalidate();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  });
}
