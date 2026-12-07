// 평면도 (SVG, mm) — 방 · 장 배치 · 개구부. 개구부 몸통을 끌면 벽을 따라(다른 벽으로도) 옮겨지고, 양 끝 손잡이로 폭을 바꾼다.
import type { Candidate, Frame, Item } from './autoplan';
import { slotMovable } from './reorder';
import { BASE_D, WALL_D } from './autoplan';
import { chairSpots, diningOf, diningPose } from './dining3d';
import { ISLAND_TABLE } from './plan';
import { kitchenRoomOf } from './houseKitchen';
import { floorCells, houseWallSpans, anyWallName, clearOf, isKitchenWall, livingOf, livingWindow, OPENING_INFO, clampOpening, nearestAnyWall, wallFrame, wallLine, wallName, wallLength, wallRun, type AnyWall, type Design, type FixKey, type Opening, type WallId } from './plan';
import { flowOf, type FlowInfo } from './flow';
import { HOT_COLOR, SYS_COLOR, SYS_LABEL, SYS_LIST, mepOf, type MepInfo, type Sys, type V3 } from './mep';

const NS = 'http://www.w3.org/2000/svg';
const el = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent?: Element) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent?.append(e);
  return e;
};

export class PlanView {
  svg: SVGSVGElement;
  /** 돌린 그림 묶음 — 마우스 좌표도 이것 기준 */
  private root?: SVGGElement;
  private angle = 0;
  /** 동선 정보 겹쳐 그리기 — 작업 삼각형 변 길이 · 통로 폭 · 이동 경로(flow.ts). 요약은 flowBox 에 */
  showFlow = true;
  /** 집 모드 — 가져온 평면도 그림을 반투명으로 맨 위에 겹쳐 그리기(도면과 배치 대조) */
  showOverlay = false;
  /** 도면만 — 만든 평면도를 숨기고 불러온 도면 그림만(사용자 2026-12-03 「평면도에 도면만 보는 기능」 → 원본 도면 그림만) */
  onlyDrawing = false;
  flowBox?: HTMLElement;
  /** 설비 층(mep.ts) — 머리 「설비」 단추로 켜고, 아래 요약 줄 칩으로 종류별 켜고 끈다. 인입점 · 콘센트는 끌어 옮기고 누르면 메뉴 */
  showMep = false;
  /** 문 열림 표시(열리는 자리 색 · 호) — 머리 「문 열림」 단추. 끄면 문짝 선만 */
  showSwing = true;
  mepSys = new Set<Sys>(SYS_LIST);
  mepBox?: HTMLElement;
  /** 고른 인입점(키) · 콘센트(out:id) */
  selectedMep: string | null = null;
  onMepMove?: (ref: string, x: number, z: number, done: boolean) => void;
  onMepPick?: (ref: string | null) => void;
  onMepSys?: (sys: Set<Sys>) => void;
  private mepDrag?: { ref: string; moved: boolean; x: number; z: number };
  selected: string | null = null;
  onChange?: (id: string, o: Partial<Opening>, done: boolean) => void;
  onSelect?: (id: string | null) => void;
  /** 아일랜드 끌기 (가운데 mm) · 90° 돌리기 */
  onIsland?: (x: number, z: number, done: boolean) => void;
  onIslandRotate?: () => void;
  /** 공간(부엌 바닥 · 거실 · 벽 너머 방)을 눌렀다 뗌 — 그 공간 범위(도면 mm, x0 z0 x1 z1). 3D 카메라가 그 공간을 꽉 차게 잡는다 */
  onSpace?: (box: [number, number, number, number]) => void;
  /** 집 모드 — 평면도에서 누른 방(방 id). 「현재 공간만」 보기가 이 방의 공간을 쓴다 */
  onPickRoom?: (roomId: string) => void;
  /** 고른 공간의 방들 — 평면도에서 테두리로 표시 */
  spaceRooms: Set<string> | null = null;
  /** 아일랜드를 눌렀다 뗌 — 고르기 */
  onPickIsland?: () => void;
  islandPicked = false;
  /** 하부장 끌기 — 지금 마우스 점 · 누른 점 (mm). 받는 쪽이 옆 장 사이에 끼워 넣는다 */
  onDragItem?: (item: Item, p: [number, number], p0: [number, number], done: boolean) => void;
  /** 장 고르기 */
  onPickItem?: (item: Candidate['items'][number] | null) => void;
  /** 벽 고르기 (트인 벽 포함) */
  onPickWall?: (w: WallId) => void;
  pickedWall: WallId | null = null;
  picked: Candidate['items'][number] | null = null;
  private itemDrag?: { item: Item; p0: [number, number]; p: [number, number]; moved: boolean };
  /** 누른 화면 점 — 4px 넘게 움직여야 끌기 시작(누르기만 하면 고르기) */
  private downAt = { x: 0, y: 0 };
  private far(e: PointerEvent) { return Math.hypot(e.clientX - this.downAt.x, e.clientY - this.downAt.y) >= 4; }
  private drag?: { id: string; mode: 'move' | 'a' | 'b'; offset: number; start: Opening; moved: boolean };
  private islDrag?: { dx: number; dz: number; x: number; z: number; moved: boolean };
  private d?: Design; private c?: Candidate | null;
  /* 확대 · 축소 · 이동 — base = 방 전체가 맞게 들어오는 보기 범위, k = 배율, ox · oy = 가운데 이동(도면 단위 mm) */
  private base = { x: 0, y: 0, w: 1, h: 1 };
  private view = { k: 1, ox: 0, oy: 0 };
  private pan?: { x: number; y: number; ox: number; oy: number; moved: boolean; clear: boolean; space?: Element };
  private applyView() {
    const { x, y, w, h } = this.base, { k, ox, oy } = this.view;
    const w2 = w / k, h2 = h / k, cx = x + w / 2 + ox, cy = y + h / 2 + oy;
    this.svg.setAttribute('viewBox', `${cx - w2 / 2} ${cy - h2 / 2} ${w2} ${h2}`);
    this.pxUnit();
    this.drawCam();
  }
  /** 3D 카메라 — 자리(도면 mm) · 보는 방향(도면 x 축에서 잰 각, 도) · 가로 시야각(도) · 천장 아래인가.
   *  사용자 2026-12-04 「평면도에 현재 카메라 위치를 표기해 보는 방향도」 */
  private camAt: { x: number; z: number; yaw: number; fov: number; inside: boolean } | null = null;
  setCamera(x: number, z: number, yaw: number, fov: number, inside: boolean) { this.camAt = { x, z, yaw, fov, inside }; if (this.follow) this.centerOnCam(); else this.drawCam(); }
  /** 카메라 따라가기 — 기본은 켬: 카메라 자리가 평면도 가운데에 오게 보기를 옮긴다(배율은 그대로).
   *  평면도를 끌어 옮기거나 장을 크게 보면(focusBox) 끄고, 「맞춤」 · 빈 곳 두 번 누르기로 다시 켠다.
   *  사용자 2026-12-04 「평면도 위치도 카메라 위치가 중앙에 오도록 기본 정렬해」 */
  private follow = true;
  private centerOnCam() {
    const c = this.camAt;
    if (!c || !this.d) { this.drawCam(); return; }
    const r = this.d.room, rad = this.angle * Math.PI / 180, cx = r.w / 2, cz = r.d / 2;
    const X = cx + (c.x - cx) * Math.cos(rad) - (c.z - cz) * Math.sin(rad), Y = cz + (c.x - cx) * Math.sin(rad) + (c.z - cz) * Math.cos(rad);
    const { x, y, w, h } = this.base;
    this.view.ox = X - (x + w / 2); this.view.oy = Y - (y + h / 2);
    this.applyView();
  }
  /** 카메라 표시(점 + 시야 부채꼴) — 화면 크기가 일정하게(확대해도 점 반지름 7px · 부채꼴 60px 안팎). 맨 위에 그린다 */
  private drawCam() {
    const svg = this.root, c = this.camAt;
    if (!svg || !c) return;
    let g = svg.querySelector(':scope > .p-cam') as SVGGElement | null;
    if (!g) {
      g = el('g', { class: 'p-cam' }, svg) as SVGGElement;
      el('path', { class: 'p-cam-fov' }, g); el('line', { class: 'p-cam-dir', x1: 0, y1: 0, y2: 0 }, g); el('circle', { class: 'p-cam-dot', cx: 0, cy: 0 }, g);
    } else if (g !== svg.lastElementChild) svg.append(g);
    const u = this.unitPerPx(), L = 60 * u, h = (Math.min(170, c.fov) / 2) * Math.PI / 180, a = L * Math.cos(h), b = L * Math.sin(h);
    g.setAttribute('transform', `translate(${c.x} ${c.z}) rotate(${c.yaw})`);
    g.classList.toggle('above', !c.inside);
    g.querySelector('path')!.setAttribute('d', `M0 0 L${a} ${-b} A${L} ${L} 0 0 1 ${a} ${b} Z`);
    g.querySelector('line')!.setAttribute('x2', String(L));
    const dot = g.querySelector('circle')!; dot.setAttribute('r', String(7 * u)); dot.style.strokeWidth = String(2 * u);
    for (const s of [g.querySelector('path')!, g.querySelector('line')!] as SVGElement[]) s.style.strokeWidth = String(1.5 * u);
  }
  /** 화면 1px = 도면 몇 mm — 벽 이름처럼 작은 평면도에서도 읽혀야 하는 글씨가 화면 크기를 지키게(CSS --u) */
  private pxUnit() { this.svg.style.setProperty('--u', String(this.unitPerPx())); }
  /** 화면 1px 이 도면 몇 mm 인지 */
  private unitPerPx() { const m = this.svg.getScreenCTM(); return m ? 1 / m.a : 1; }
  /** 처음 보기(방 전체 맞춤) */
  fit() { this.view = { k: 1, ox: 0, oy: 0 }; this.follow = true; if (this.camAt) this.centerOnCam(); else this.applyView(); }
  /** 방 좌표(mm) 범위를 화면 가운데로 크게 — 그 범위가 보기의 60% 쯤(Z 키 줌). 평면도는 트인 쪽이 아래로 돌아가 있어 같은 각도로 돌려 잰다 */
  focusBox(x0: number, z0: number, x1: number, z1: number) {
    if (!this.d) return;
    this.follow = false;
    const r = this.d.room, rad = this.angle * Math.PI / 180, cx = r.w / 2, cz = r.d / 2;
    const rp = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => [cx + (x - cx) * Math.cos(rad) - (z - cz) * Math.sin(rad), cz + (x - cx) * Math.sin(rad) + (z - cz) * Math.cos(rad)]);
    const X0 = Math.min(...rp.map((p) => p[0])), X1 = Math.max(...rp.map((p) => p[0])), Y0 = Math.min(...rp.map((p) => p[1])), Y1 = Math.max(...rp.map((p) => p[1]));
    const { x, y, w, h } = this.base;
    const k = Math.min(w / (Math.max(400, X1 - X0) / 0.6), h / (Math.max(400, Y1 - Y0) / 0.6));
    this.view = { k: Math.max(0.5, Math.min(10, k)), ox: (X0 + X1) / 2 - (x + w / 2), oy: (Y0 + Y1) / 2 - (y + h / 2) };
    this.applyView();
  }
  zoomBy(f: number, at?: { x: number; y: number }) {
    const k0 = this.view.k, k1 = Math.max(0.5, Math.min(10, k0 * f));
    if (k1 === k0) return;
    // 커서 아래 점이 그대로 있게 — 확대 전 · 후 그 점의 도면 좌표 차이만큼 가운데를 옮긴다
    if (at && !this.follow) {   // 카메라 따라가기 중이면 카메라 자리를 가운데에 둔 채로 확대
      const r = this.svg.getBoundingClientRect(), u = this.unitPerPx();
      const dx = (at.x - (r.left + r.width / 2)) * u, dy = (at.y - (r.top + r.height / 2)) * u;
      this.view.ox += dx - dx * (k0 / k1); this.view.oy += dy - dy * (k0 / k1);
    }
    this.view.k = k1; this.applyView();
  }

  constructor(host: HTMLElement) {
    this.svg = el('svg', { class: 'plan-svg' }) as SVGSVGElement;
    host.append(this.svg);
    new ResizeObserver(() => this.pxUnit()).observe(this.svg);   // 2D · 3D 바꾸기로 평면도 크기가 바뀔 때
    this.svg.addEventListener('pointermove', (e) => this.move(e));
    this.svg.addEventListener('pointerup', (e) => this.up(e));
    // 빈 곳(바닥 · 바깥)을 누르면 — 끌면 화면 이동, 그냥 떼면 선택 해제. 오른쪽 · 가운데 버튼은 어디서든 화면 이동
    this.svg.addEventListener('pointerdown', (e) => {
      const cl = (e.target as Element).classList;
      // 공간 도형 — 부엌 바닥 · 거실 · 벽 너머 방(이름 글자 포함)
      const space = cl?.contains('p-floor') || cl?.contains('p-living') || cl?.contains('p-side') || cl?.contains('p-hroom') ? e.target as Element
        : cl?.contains('p-livingname') ? this.svg.querySelector('.p-living') : null;
      const bg = e.target === this.svg || !!space || cl?.contains('p-wall');
      if (e.button === 1 || e.button === 2 || (e.button === 0 && bg)) {
        this.pan = { x: e.clientX, y: e.clientY, ox: this.view.ox, oy: this.view.oy, moved: false, clear: e.button === 0, space: space ?? undefined };
        try { this.svg.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
        if (e.button !== 0) { e.preventDefault(); e.stopPropagation(); }
      }
    }, true);
    this.svg.addEventListener('contextmenu', (e) => e.preventDefault());
    this.svg.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15, { x: e.clientX, y: e.clientY }); }, { passive: false });
    this.svg.addEventListener('dblclick', (e) => { const t = e.target as Element; if (t === this.svg || t.classList?.contains('p-floor') || t.classList?.contains('p-wall')) this.fit(); });
  }

  private pt(e: PointerEvent): [number, number] {
    const p = this.svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform((this.root ?? this.svg).getScreenCTM()!.inverse());
    return [q.x, q.y];
  }

  render(d: Design, c: Candidate | null) { this.d = d; this.c = c; this.draw(); }

  private draw() {
    const d = this.d; if (!d) return;
    const r = d.room, top = this.svg;
    top.replaceChildren();
    const side = Math.max(0, ...d.openings.map((o) => o.depth ?? 0)), m = 400 + side;
    // 거실(T자) — 트인 벽 너머 직사각형
    const lvPts: number[][] = [];
    const H = d.house && d.houseAt ? houseBox(d) : null;     // 집 모드 — 거실 대신 집 전체
    if (H) lvPts.push([H.x0, H.z0], [H.x1, H.z0], [H.x1, H.z1], [H.x0, H.z1]);
    else if (d.openWall != null) {
      const f = wallFrame(r, d.openWall), L = wallLength(r, d.openWall);
      const Q = (t: number, u: number) => [f.o[0] + f.dir[0] * t + f.n[0] * u, f.o[1] + f.dir[1] * t + f.n[1] * u];
      const T = 150, lv = livingOf(d), D = lv.depth;
      lvPts.push(Q(-lv.a - T, 0), Q(L + lv.b + T, 0), Q(L + lv.b + T, -2 * T - D), Q(-lv.a - T, -2 * T - D));
    }
    // 트인 쪽(거실)이 아래 — 왼쪽 벽 -90 · 오른쪽 90 · 뒷벽 180 · 앞벽 0
    this.angle = d.openWall == null || H ? 0 : ({ 0: 180, 1: 90, 2: 0, 3: -90 } as const)[d.openWall];
    const swap = Math.abs(this.angle) === 90;
    // 보기 범위 — 방 · 거실 꼭짓점을 돌린 뒤의 경계
    const rad = this.angle * Math.PI / 180, cx = r.w / 2, cz = r.d / 2;
    const sidePts: number[][] = [];
    for (const o of d.openings) {
      const f = o.depth ? wallLine(d, o.wall) : null;
      if (!f) continue;
      for (const [t, u] of [[o.t - 300, 0], [o.t + o.w + 300, 0], [o.t + o.w + 300, -o.depth! - 150], [o.t - 300, -o.depth! - 150]]) sidePts.push([f.o[0] + f.dir[0] * t + f.n[0] * u, f.o[1] + f.dir[1] * t + f.n[1] * u]);
    }
    const all = [[-m, -m], [r.w + m, -m], [r.w + m, r.d + m], [-m, r.d + m], ...lvPts.map(([x, z]) => [x, z]), ...sidePts];
    const rp = all.map(([x, z]) => [cx + (x - cx) * Math.cos(rad) - (z - cz) * Math.sin(rad), cz + (x - cx) * Math.sin(rad) + (z - cz) * Math.cos(rad)]);
    const minX = Math.min(...rp.map((p) => p[0])) - 150, maxX = Math.max(...rp.map((p) => p[0])) + 150;
    const minY = Math.min(...rp.map((p) => p[1])) - 150, maxY = Math.max(...rp.map((p) => p[1])) + 150;
    void swap;
    this.base = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
    this.applyView();
    const svg = el('g', { transform: `rotate(${this.angle} ${r.w / 2} ${r.d / 2})` }, top) as SVGGElement;
    this.root = svg;
    // 벽 너머 공간
    for (const o of d.openings) {
      if (!o.depth) continue;
      const f = wallLine(d, o.wall);
      if (!f) continue;
      const a = [f.o[0] + f.dir[0] * (o.t - 300), f.o[1] + f.dir[1] * (o.t - 300)];
      const pts = [[0, 0], [o.w + 600, 0], [o.w + 600, -o.depth - 150], [0, -o.depth - 150]].map(([t, u]) => [a[0] + f.dir[0] * t + f.n[0] * (u - 0), a[1] + f.dir[1] * t + f.n[1] * (u - 0)]);
      el('polygon', { points: pts.map((p) => p.join(',')).join(' '), class: 'p-side', style: `--c:${OPENING_INFO[o.kind].color}` }, svg);
      const mid = [a[0] + f.dir[0] * (o.w / 2 + 300) - f.n[0] * (o.depth / 2 + 150), a[1] + f.dir[1] * (o.w / 2 + 300) - f.n[1] * (o.depth / 2 + 150)];
      const t = el('text', { x: mid[0], y: mid[1], class: 'p-sidelabel' }, svg); t.textContent = OPENING_INFO[o.kind].label;
    }
    if (H) drawHouse(d, svg, this.spaceRooms, this.showSwing);
    if (lvPts.length && !H) {
      el('polygon', { points: lvPts.map((p) => p.join(',')).join(' '), class: 'p-wall' }, svg);
      const f = wallFrame(r, d.openWall!), L = wallLength(r, d.openWall!);
      const Q = (t: number, u: number) => [f.o[0] + f.dir[0] * t + f.n[0] * u, f.o[1] + f.dir[1] * t + f.n[1] * u];
      const T = 150, lv = livingOf(d), D = lv.depth, sa = lv.a, sb = lv.b, LW = L + sa + sb;
      el('polygon', { points: [Q(-sa, -T), Q(L + sb, -T), Q(L + sb, -T - D), Q(-sa, -T - D)].map((p) => p.join(',')).join(' '), class: 'p-living' }, svg);
      // 기본 거실 창 — 그 자리에 공간 요소를 놓았으면 없다(livingWindow, 3D 와 같음)
      const lw = livingWindow(d);
      if (lw) {
        const wa = Q(lw.t - sa, -T * 1.5 - D), wb = Q(lw.t + lw.w - sa, -T * 1.5 - D);
        el('line', { x1: wa[0], y1: wa[1], x2: wb[0], y2: wb[1], class: 'p-opline p-window', style: '--c:#4f8fd6' }, svg);
      }
      const lp = Q((L + sb - sa) / 2, -T - D / 2);
      const lt = el('text', { x: lp[0], y: lp[1], class: 'p-livingname' }, svg); lt.textContent = '거실';
      // 거실 벽 고르기 띠 — 맞은편(10) · 양옆(11 · 12) · 부엌 쪽 어깨(15 · 16). 부엌과 이어진 통로는 벽이 아니라 고르지 않는다
      const band = (id: number, a: number[], b: number[]) => {
        const hl = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: `p-wallhit${this.pickedWall === id ? ' on' : ''}` }, svg);
        hl.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.pickedWall = id as WallId; this.onPickWall?.(id as WallId); this.draw(); });
      };
      band(10, Q(-sa, -T * 1.5 - D), Q(L + sb, -T * 1.5 - D));
      band(11, Q(-sa - T / 2, -T), Q(-sa - T / 2, -T - D));
      band(12, Q(L + sb + T / 2, -T), Q(L + sb + T / 2, -T - D));
      if (sa + d.wing.a > 1) band(15, Q(-sa, -T / 2), Q(d.wing.a, -T / 2));
      if (sb + d.wing.b > 1) band(16, Q(L - d.wing.b, -T / 2), Q(L + sb, -T / 2));
    }
    // 집 모드는 벽을 집이 그린다(실제 두께) — 부엌 바닥은 돌출 자리를 뺀 조각
    if (!H) el('rect', { x: -75, y: -75, width: r.w + 150, height: r.d + 150, class: 'p-wall' }, svg);
    for (const q of floorCells(d)) el('rect', { x: q.x0, y: q.z0, width: q.x1 - q.x0, height: q.z1 - q.z0, class: 'p-floor' }, svg);
    // 장
    const quad = (f: Frame, t: number, w: number, u0: number, u1: number) => [[t, u0], [t + w, u0], [t + w, u1], [t, u1]]
      .map(([a, u]) => `${f.o[0] + f.dir[0] * a + f.n[0] * u},${f.o[1] + f.dir[1] * a + f.n[1] * u}`).join(' ');
    if (this.c) {
      for (const ct of this.c.counters) el('polygon', { points: quad(ct.frame, ct.t0, ct.t1 - ct.t0, ct.z0, ct.z1), class: 'p-counter' }, svg);
      for (const it of this.c.items) {
        if (it.level === 'wall' || it.level === 'shelf') continue;
        // FIX 도어(아일랜드 뒤 판)는 도어다 — 장처럼 장 깊이 칸으로 그리지 않는다(상판이 그 자리를 보여 준다).
        //   사용자 2026-11-18 「FIX도어를 도면 영역에 표시하지마 이건 도어랑 같은거야」
        if (it.tag === 'fix') continue;
        // 코너 팬트리장은 ㄱ자 — 이 줄 쪽 날개(깊이 590) + 다음 벽 쪽 날개(430~1000, 깊이 1000)
        const pts = it.key === 'pantryCorner'
          ? [[0, 0], [1000, 0], [1000, 1000], [430, 1000], [430, 590], [0, 590]].map(([a, u]) => `${it.frame.o[0] + it.frame.dir[0] * (it.t + a) + it.frame.n[0] * u},${it.frame.o[1] + it.frame.dir[1] * (it.t + a) + it.frame.n[1] * u}`).join(' ')
          : quad(it.frame, it.t, it.w, 0, it.key === 'islandOpen' ? 450 : BASE_D - 10);
        const pg = el('polygon', { points: pts, class: `p-cab p-${it.level}${it.tag ? ' p-' + it.tag : ''}${it === this.picked ? ' picked' : ''}` }, svg);
        pg.addEventListener('pointerdown', (e) => {
          if (slotMovable(it)) { this.downItem(e as PointerEvent, it); return; }
          e.stopPropagation(); this.picked = it; this.onPickItem?.(it); this.draw();
        });
        if (slotMovable(it)) pg.classList.add('p-move');
      }
      for (const it of this.c.items) if (it.level === 'wall' || it.level === 'shelf') el('polygon', { points: quad(it.frame, it.t, it.w, 0, it.level === 'shelf' ? 200 : WALL_D), class: `p-upper p-${it.level}${/fill/.test(it.key) ? ' p-ufill' : ''}${it === this.picked ? ' picked' : ''}` }, svg);
      const sym = (p: [number, number] | undefined, cls: string, txt: string, key?: FixKey) => {
        if (!p) return;
        const g = el('g', { class: key ? 'p-fix' : '' }, svg);
        el('circle', { cx: p[0], cy: p[1], r: 130, class: cls }, g);
        const t = el('text', { x: p[0], y: p[1], class: 'p-symtxt' }, g); t.textContent = txt;
        const it = key && this.c!.items.find((i) => i.tag === key);
        if (it) g.addEventListener('pointerdown', (e) => this.downItem(e as PointerEvent, it));
      };
      if (this.c.sink && this.c.hob && this.c.fridge) el('polygon', { points: [this.c.sink, this.c.hob, this.c.fridge].map((p) => p.join(',')).join(' '), class: 'p-tri' }, svg);
      sym(this.c.sink, 'p-sym p-sinks', '싱크', 'sink'); sym(this.c.hob, 'p-sym p-hobs', '쿡탑', 'hob'); sym(this.c.fridge, 'p-sym p-fridges', '냉장고');
      const dish = this.c.items.find((x) => x.tag === 'dish');
      if (dish) { const f = dish.frame; sym([f.o[0] + f.dir[0] * (dish.t + dish.w / 2) + f.n[0] * 300, f.o[1] + f.dir[1] * (dish.t + dish.w / 2) + f.n[1] * 300], 'p-sym p-dishs', '식세', 'dish'); }
      // 아일랜드 — 끌어서 옮기기 · ↻ 로 90° 돌리기 (장 줄 앞에 끝을 대면 코너장으로 이어 붙음)
      const isl = this.c.island, ct = this.c.counters.find((x) => x.island);
      if (isl && ct) {
        const body = el('polygon', { points: quad(ct.frame, ct.t0, ct.t1 - ct.t0, ct.z0 - 20, ct.z1), class: `p-isl${isl.attached != null ? ' att' : ''}${this.islandPicked ? ' sel' : ''}` }, svg);
        body.addEventListener('pointerdown', (e) => this.downIsland(e as PointerEvent, isl.cx, isl.cz));
        const f = isl.frame;
        const rp = [f.o[0] + f.dir[0] * isl.len / 2 + f.n[0] * 300, f.o[1] + f.dir[1] * isl.len / 2 + f.n[1] * 300];
        const rot = el('g', { class: 'p-rot' }, svg);
        el('circle', { cx: rp[0], cy: rp[1], r: 150 }, rot);
        const t = el('text', { x: rp[0], y: rp[1] }, rot); t.textContent = '↻';
        rot.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.onIslandRotate?.(); });
        // 연계형 · 원형 식탁 — 붙지 않은 끝(3D 와 같은 자리)
        if (isl.style === 'table' || isl.style === 'round') {
          const zc = (ct.z0 + ct.z1) / 2, e = isl.attachedEnd === 1 ? 0 : 1, sx = e === 1 ? 1 : -1, x0 = e === 1 ? isl.len : 0;
          if (isl.style === 'table') {
            const L = ISLAND_TABLE.len, W = ISLAND_TABLE.w;
            el('polygon', { points: quad(f, Math.min(x0, x0 + sx * L), L, zc - W / 2, zc + W / 2), class: 'p-table' }, svg);
          } else {
            const R = ISLAND_TABLE.round / 2, xm = x0 + sx * (R - ISLAND_TABLE.overlap);
            el('circle', { cx: f.o[0] + f.dir[0] * xm + f.n[0] * zc, cy: f.o[1] + f.dir[1] * xm + f.n[1] * zc, r: R, class: 'p-table' }, svg);
          }
        }
      }
      // 식탁 · 의자 — 3D 와 같은 자리 · 방향(평면 x = 3D x, 평면 y = 3D z)
      const set = d.dining?.on ? diningOf(d) : undefined;
      if (set) {
        const p = diningPose(d, set), c = Math.cos(p.ry), s = Math.sin(p.ry);
        const g = el('g', { class: 'p-dining', transform: `translate(${p.x} ${p.z}) matrix(${c} ${-s} ${s} ${c} 0 0)` }, svg);
        const [W, D] = set.size;
        if (set.shape === 'round') el('circle', { cx: 0, cy: 0, r: W / 2, class: 'p-table' }, g);
        else if (set.shape === 'oval') el('ellipse', { cx: 0, cy: 0, rx: W / 2, ry: D / 2, class: 'p-table' }, g);
        else el('rect', { x: -W / 2, y: -D / 2, width: W, height: D, rx: 30, class: 'p-table' }, g);
        const [cw, cdp] = set.chair.size;
        for (const sp of chairSpots(set)) {
          const deg = (-sp.face * 180) / Math.PI;
          el('rect', { x: -cw / 2, y: -cdp / 2, width: cw, height: cdp, rx: 60, class: 'p-chair', transform: `translate(${sp.x} ${sp.z}) rotate(${deg})` }, g);
        }
      }
    }
    // 개구부
    for (const o of d.openings) this.drawOpening(o);
    // 거실 쪽 — 벽 대신 트인 표시 · 날개벽(벽 두께 150 으로 그림). 집 모드는 집 그림이 그 자리를 보여 준다
    if (d.openWall != null && !H) {
      const f = wallFrame(r, d.openWall), L = wallLength(r, d.openWall);
      const Q = (t: number, u: number) => [f.o[0] + f.dir[0] * t + f.n[0] * u, f.o[1] + f.dir[1] * t + f.n[1] * u];
      const a = Q(d.wing.a, -75), b = Q(L - d.wing.b, -75);
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'p-gapline' }, svg);
      const mp = Q(L / 2, -260);
      const t = el('text', { x: mp[0], y: mp[1], class: 'p-livingtxt' }, svg); t.textContent = '거실 쪽 (트임)';
      for (const [t0, t1, len] of [[0, d.wing.a, d.wing.a], [L - d.wing.b, L, d.wing.b]] as const) {
        if (len <= 0) continue;
        const pts = [Q(t0, 0), Q(t1, 0), Q(t1, -150), Q(t0, -150)].map((p) => p.join(',')).join(' ');
        el('polygon', { points: pts, class: 'p-wing' }, svg);
        const lp = Q((t0 + t1) / 2, 200);
        const lt = el('text', { x: lp[0], y: lp[1], class: 'p-dist' }, svg); lt.textContent = `${len} · 두께 150`;
      }
    }
    // 벽 고르기 띠 (벽 바깥 150)
    // 집 모드는 도면 벽이 실제로 있는 구간에만(트임 · 돌출 자리는 벽이 아니다)
    for (const w of ([0, 1, 2, 3] as WallId[]).filter((x) => x !== d.openWall)) for (const [s0, s1] of houseWallSpans(d, w)) {
      const f = wallFrame(r, w);
      const o = [f.o[0] - f.n[0] * 75, f.o[1] - f.n[1] * 75], a = [o[0] + f.dir[0] * s0, o[1] + f.dir[1] * s0], b = [o[0] + f.dir[0] * s1, o[1] + f.dir[1] * s1];
      const hl = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: `p-wallhit${this.pickedWall === w ? ' on' : ''}` }, svg);
      hl.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.pickedWall = w; this.onPickWall?.(w); this.draw(); });
    }
    // 벽 이름 · 길이 — 벽 바깥에 벽을 따라 진한 글씨(흰 테두리). 예전엔 흰 글씨가 벽 밖 밝은 바탕에 놓이고
    //   방 가로 · 세로 치수와 같은 자리라 겹쳐 안 보였다(사용자 2026-11-09 「벽 이름 표시가 잘 안보여 · 벽마다 길이를 보여줘」)
    // 거실 벽(맞은편 · 양옆)도 — 거실 어깨 폭이 0 이라 부엌 옆 벽과 한 줄로 이어지면 이름표 하나에 문턱 두께(150)까지 합친 길이
    //   (사용자 2026-11-10 「부엌 벽과 거실벽이 하나로 합쳐졌기에 두께까지 합쳐서 벽 길이를 측정해야해」). 어깨가 있으면 부엌 옆 벽은 트인 쪽 끝 거실 어깨 벽 두께까지
    //   (같은 날 「부엌 벽 길이를 거실 왼쪽, 오른쪽 벽 두께도 포함해줘」)
    // 집 모드 — 부엌 벽만(거실 벽은 집 그림이 보여 준다), 거실 벽과 잇지 않는다
    for (const w of (H ? ([0, 1, 2, 3] as AnyWall[]).filter((x) => x !== d.openWall) : [0, 1, 2, 3, 10, 11, 12] as AnyWall[])) {
      const f = wallLine(d, w), run = wallRun(d, w);
      if (!f || run.parts[0] !== w) continue;
      const living = run.parts.some((x) => !isKitchenWall(x)), gap = living ? 185 : 110, mid = run.L / 2 - run.off;
      const p = [f.o[0] + f.dir[0] * mid - f.n[0] * gap, f.o[1] + f.dir[1] * mid - f.n[1] * gap];
      const t = el('text', { x: p[0], y: p[1], class: 'p-wallname' }, svg);
      const kw = run.parts.find(isKitchenWall);
      t.textContent = run.parts.length > 1 ? `${wallName(d.openWall, kw!)} · 거실까지 ${run.L.toLocaleString('ko-KR')}` : `${anyWallName(d, w)} ${run.L.toLocaleString('ko-KR')}`;
      if (run.parts.length > 1) el('title', {}, t).textContent = run.parts.map((x) => `${anyWallName(d, x)} ${wallLine(d, x)!.L.toLocaleString('ko-KR')}`).join(' + 문턱 두께 150 + ');
      else if (run.band) el('title', {}, t).textContent = `${anyWallName(d, w)} ${f.L.toLocaleString('ko-KR')} + 트인 쪽 끝 거실 어깨 벽 두께 ${run.band}`;
      // 화면에서 벽 방향으로 — 거꾸로 읽히지 않게 (-90, 90] 으로
      let s = (((Math.atan2(f.dir[1], f.dir[0]) * 180) / Math.PI + this.angle) % 360 + 360) % 360;
      if (s > 90 && s <= 270) s -= 180; else if (s > 270) s -= 360;
      t.setAttribute('transform', `rotate(${s - this.angle} ${p[0]} ${p[1]})`);
      t.dataset.along = '1';
      // 벽 바로 바깥(벽 두께 75 + 35)에서 바깥쪽으로 자라게 — 글씨 크기가 화면 따라 바뀌어도 벽 · 방을 덮지 않는다
      const rot = (v: number[], deg: number) => { const a = (deg * Math.PI) / 180; return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)]; };
      const out = rot([-f.n[0], -f.n[1]], this.angle), up = rot([0, -1], s);
      t.setAttribute('dominant-baseline', out[0] * up[0] + out[1] * up[1] > 0 ? 'ideographic' : 'hanging');
    }
    this.drawFlow(top, svg);
    this.drawMep(svg);
    document.getElementById('pz-ovl')?.toggleAttribute('hidden', !H || !d.houseImg);
    document.getElementById('pz-only')?.toggleAttribute('hidden', !H || !d.houseImg);
    document.getElementById('pz-edit')?.toggleAttribute('hidden', !H);     // 도면 편집 — 집 모드에서만     // 도면 단추는 그림이 있는 집 모드에서만
    const only = !!H && this.onlyDrawing && !!d.houseImg;
    if (only) svg.replaceChildren();   // 벽 · 방 · 부엌 · 동선 · 설비를 다 걷어 내고 도면 그림만
    if (H && (this.showOverlay || only)) drawOverlay(d, svg, only);
    this.uprightText();
    this.drawCam();
  }

  /** 동선 정보 — ① 작업 삼각형 변 길이 ② 통로 폭(치수선) ③ 이동 경로(거실 → 냉장고 → 싱크 → 쿡탑, 화살표 · 번호). 눌러지지 않는 겹친 층 */
  private drawFlow(top: SVGSVGElement, svg: SVGGElement) {
    const fl: FlowInfo | null = this.c && this.d ? flowOf(this.d, this.c) : null;
    if (this.flowBox) {
      const n = (v: number) => v.toLocaleString('ko-KR');
      this.flowBox.innerHTML = !fl ? '' : [
        fl.legs.length === 3 ? `<span class="${fl.triOk ? '' : 'bad'}" title="권장: 각 변 1,200~2,700 · 합 4,000~7,900">작업 삼각형 <b>${n(fl.triTotal)}</b> <small>(${fl.legs.map((l) => `<i class="${l.ok ? '' : 'bad'}">${n(l.len)}</i>`).join(' · ')})</small></span>` : '',
        fl.minAisle != null ? (() => {
          // 통로 — 기준(작업 · 끝 통로)보다 좁은 곳 수. 기준은 오른쪽 패널 「통로 · 여유 기준」
          const low = fl.aisles.filter((a) => a.w < a.need), cl = clearOf(this.d!);
          return `<span class="${low.length ? 'bad' : ''}" title="기준: 작업 통로 ${n(cl.front)} · 아일랜드 끝 통로 ${n(cl.end)}${low.length ? `\n모자람: ${low.map((a) => `${n(a.w)}(기준 ${n(a.need)}${a.wall ? ' · 벽까지' : ''})`).join(', ')}` : ''}">통로 최소 <b>${n(fl.minAisle)}</b>${low.length ? ` · 기준 미달 ${low.length}곳` : ''}</span>`;
        })() : '',
        (() => {
          // 쿡탑 양옆 · 싱크볼 좌우 상판 여유
          const low = fl.sides.filter((s) => !s.ok);
          if (!fl.sides.length) return '';
          const lab = (w: 'hob' | 'sink') => (w === 'hob' ? '쿡탑' : '싱크볼');
          return `<span class="${low.length ? 'bad' : ''}" title="${fl.sides.map((s) => `${lab(s.what)} 옆 ${n(s.free)}${s.free > s.need ? '+' : ''} (기준 ${n(s.need)})`).join('\n')}">옆 여유 ${low.length ? `<b>모자람 ${low.length}</b>` : '<b>기준 안</b>'}</span>`;
        })(),
        fl.path.length > 1 ? `<span class="${fl.blocked ? 'bad' : ''}" title="${fl.stops.map((s) => s.label).join(' → ')}">이동 <b>${(fl.pathLen / 1000).toFixed(1)}m</b>${fl.blocked ? ' (막힌 곳 있음)' : ''}</span>` : '',
      ].filter(Boolean).join('');
    }
    if (!fl || !this.showFlow) return;
    // 화살촉
    const defs = el('defs', {}, top);
    const mk = el('marker', { id: 'p-arrow', viewBox: '0 0 10 10', refX: 6, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' }, defs);
    el('path', { d: 'M0,1 L9,5 L0,9 z', class: 'p-arrowhead' }, mk);
    const g = el('g', { class: 'p-flow' }, svg);
    // ③ 이동 경로 — 구간마다 화살표
    for (let k = 1; k < fl.path.length; k++) {
      const [a, b] = [fl.path[k - 1], fl.path[k]];
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: `p-path${fl.blocked ? ' blocked' : ''}`, 'marker-end': 'url(#p-arrow)' }, g);
    }
    fl.stops.forEach((s, k) => {
      el('circle', { cx: s.p[0], cy: s.p[1], r: 95, class: 'p-stop' }, g);
      const t = el('text', { x: s.p[0], y: s.p[1], class: 'p-stoptxt' }, g); t.textContent = String(k + 1);
    });
    // ① 작업 삼각형 — 변 가운데 길이
    for (const l of fl.legs) {
      const m = [(l.a[0] + l.b[0]) / 2, (l.a[1] + l.b[1]) / 2];
      const t = el('text', { x: m[0], y: m[1], class: `p-leg${l.ok ? '' : ' bad'}` }, g); t.textContent = l.len.toLocaleString('ko-KR');
    }
    // ② 통로 폭 — 치수선 · 양 끝 눈금 · 값
    for (const a of fl.aisles) {
      el('line', { x1: a.a[0], y1: a.a[1], x2: a.b[0], y2: a.b[1], class: `p-aisle ${a.grade}` }, g);
      const dx = a.b[0] - a.a[0], dz = a.b[1] - a.a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L * 60, nz = dx / L * 60;
      for (const p of [a.a, a.b]) el('line', { x1: p[0] - nx, y1: p[1] - nz, x2: p[0] + nx, y2: p[1] + nz, class: `p-aisle ${a.grade}` }, g);
      const t = el('text', { x: (a.a[0] + a.b[0]) / 2, y: (a.a[1] + a.b[1]) / 2, class: `p-aisletxt ${a.grade}` }, g);
      t.textContent = a.w < a.need ? `${a.w.toLocaleString('ko-KR')} / ${a.need.toLocaleString('ko-KR')}` : a.w.toLocaleString('ko-KR');
    }
    // ④ 쿡탑 양옆 · 싱크볼 좌우 상판 여유 — 기준보다 모자란 쪽만(빨간 치수선 · 잰 값 / 기준)
    for (const s of fl.sides) {
      if (s.ok) continue;
      el('line', { x1: s.a[0], y1: s.a[1], x2: s.b[0], y2: s.b[1], class: 'p-side-gap' }, g);
      const dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L * 80, nz = dx / L * 80;
      for (const p of [s.a, s.b]) el('line', { x1: p[0] - nx, y1: p[1] - nz, x2: p[0] + nx, y2: p[1] + nz, class: 'p-side-gap' }, g);
      const t = el('text', { x: s.b[0] + dx / L * 40 + nx * 2.2, y: s.b[1] + dz / L * 40 + nz * 2.2, class: 'p-side-gaptxt' }, g);
      t.textContent = `${s.what === 'hob' ? '쿡탑' : '싱크'} 옆 ${s.free} / ${s.need}`;
    }
  }

  /** 설비 층 — 종류별 색 선(바닥 속 구간은 점선) · 기기 점 · 인입점(끌어 옮김 · 누르면 메뉴). 요약 줄 = 종류 칩 + 확인 수 */
  private drawMep(svg: SVGGElement) {
    const m: MepInfo | null = this.showMep && this.c && this.d ? mepOf(this.d, this.c) : null;
    if (this.mepBox) {
      if (!m) this.mepBox.innerHTML = '';
      else {
        const warn = m.checks.filter((x) => x.level === 'warn');
        this.mepBox.innerHTML = SYS_LIST.map((k) => `<button data-ms="${k}" class="mep-chip${this.mepSys.has(k) ? ' on' : ''}" style="--c:${SYS_COLOR[k]}"><i></i>${SYS_LABEL[k]}</button>`).join('')
          + (m.checks.length ? `<span class="${warn.length ? 'bad' : ''}" title="${m.checks.map((x) => `${x.level === 'warn' ? '⚠ ' : ''}${x.text}`).join('\n').replace(/"/g, '&quot;')}">확인 <b>${warn.length}</b>${m.checks.length > warn.length ? ` <small>· 안내 ${m.checks.length - warn.length}</small>` : ''}</span>` : '')
          + '<small>가정 위치 · 시공 전 현장 확인</small>';
        this.mepBox.querySelectorAll<HTMLElement>('[data-ms]').forEach((b) => b.addEventListener('click', () => {
          const k = b.dataset.ms as Sys;
          if (this.mepSys.has(k)) this.mepSys.delete(k); else this.mepSys.add(k);
          this.onMepSys?.(this.mepSys); this.draw();
        }));
      }
    }
    if (!m) return;
    const g = el('g', { class: 'p-mepl' }, svg);
    const on = (k: Sys) => this.mepSys.has(k);
    // 선 — 같은 높이 쪽(바닥 속 · 벽 · 천장)끼리 이어 그린다. 평면에서 길이 0 인(오르내리는) 구간은 건너뛴다
    for (const r of m.runs) {
      if (!on(r.sys)) continue;
      let chunk: number[][] = [], floor = false;
      const flush = () => { if (chunk.length > 1) el('polyline', { points: chunk.map((q) => q.join(',')).join(' '), class: `p-mep s-${r.sys}${r.sub ? ' u-' + r.sub : ''}${floor ? ' fl' : ''}` }, g); chunk = []; };
      for (let i = 1; i < r.pts.length; i++) {
        const a = r.pts[i - 1], b = r.pts[i];
        if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 1) continue;
        const f = a[1] < 0 && b[1] < 0;
        if (chunk.length && f !== floor) flush();
        floor = f;
        if (!chunk.length) chunk.push([a[0], a[2]]);
        chunk.push([b[0], b[2]]);
      }
      flush();
    }
    const GLYPH: Record<string, string> = { faucet: '수', trap: '배', outlet: '콘', dedicated: '전', popup: '팝', valve: '밸', hood: '후', device: '·', junction: '합', light: '등' };
    for (const n of m.nodes) {
      if (!on(n.sys)) continue;
      const ng = el('g', { class: `p-mepn k-${n.kind}`, style: `--c:${/온수/.test(n.label) ? HOT_COLOR : SYS_COLOR[n.sys]}` }, g);
      el('circle', { cx: n.p[0], cy: n.p[2], r: n.kind === 'junction' ? 75 : 55 }, ng);
      const t = el('text', { x: n.p[0], y: n.p[2] }, ng); t.textContent = GLYPH[n.kind] ?? '·';
      el('title', {}, ng).textContent = n.label;
    }
    // 인입점 · 콘센트 — 끌어 옮기기(부엌 좌표로 저장, 벽 · 바닥에 붙음) · 누르면 메뉴
    const IG: Record<string, string> = { drain: '배수', water: '급수', manifold: '분배', panel: '분전', gas: '가스', duct: '덕트', boiler: '보일' };
    const sym = (ref: string, p: V3, color: string, txt: string, title: string, pinned: boolean) => {
      const sg = el('g', { class: `p-mepi${pinned ? ' pinned' : ''}${this.selectedMep === ref ? ' sel' : ''}`, style: `--c:${color}` }, g);
      el('rect', { x: p[0] - 120, y: p[2] - 95, width: 240, height: 190, rx: 45 }, sg);
      const t = el('text', { x: p[0], y: p[2] }, sg); t.textContent = txt;
      el('title', {}, sg).textContent = `${title}${pinned ? ' (옮긴 자리)' : ' (앱이 정한 자리)'} — 끌어서 옮기기 · 누르면 위치 입력`;
      sg.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        this.downAt = { x: (e as PointerEvent).clientX, y: (e as PointerEvent).clientY };
        this.mepDrag = { ref, moved: false, x: p[0], z: p[2] };
        try { this.svg.setPointerCapture((e as PointerEvent).pointerId); } catch { /* 합성 이벤트 */ }
      });
    };
    for (const i of m.inlets) if (on(i.sys)) sym(i.key, i.p, SYS_COLOR[i.sys], IG[i.key] ?? '?', i.label, i.pinned);
    if (on('power')) for (const o of m.outlets) sym(`out:${o.id}`, o.p, SYS_COLOR.power, '콘', '콘센트', true);
  }

  /** 돌린 그림 속 글자를 똑바로 */
  private uprightText() {
    if (!this.root || !this.angle) return;
    for (const t of this.root.querySelectorAll('text')) {
      if (t.dataset.along) continue;   // 벽 이름 · 길이는 벽 방향 그대로
      const x = t.getAttribute('x'), y = t.getAttribute('y');
      t.setAttribute('transform', `rotate(${-this.angle} ${x} ${y})`);
    }
  }

  private drawOpening(o: Opening) {
    const d = this.d!, svg = this.root ?? this.svg, f = wallLine(d, o.wall);
    if (!f) return;
    const P = (t: number, u: number) => [f.o[0] + f.dir[0] * t + f.n[0] * u, f.o[1] + f.dir[1] * t + f.n[1] * u];
    const g = el('g', { class: `p-op${this.selected === o.id ? ' sel' : ''}`, style: `--c:${OPENING_INFO[o.kind].color}` }, svg);
    // 추가 영역 — 장을 두지 않는 자리(벽에서 장 깊이 600 까지 빗금)
    for (const [t0, t1] of [[o.t - (o.padL ?? 0), o.t], [o.t + o.w, o.t + o.w + (o.padR ?? 0)]]) {
      if (t1 - t0 < 1) continue;
      const q = [P(t0, 0), P(t1, 0), P(t1, 600), P(t0, 600)];
      el('polygon', { points: q.map((p) => p.join(',')).join(' '), class: 'p-oppad' }, g);
    }
    const a = P(o.t, 0), b = P(o.t + o.w, 0);
    // 집 모드 — 돌출 자리는 집의 다른 방, 천장까지 트인 곳은 벽이 없는 자리(둘 다 drawHouse 가 그대로 보여 준다)
    if (d.house && (o.kind === 'bump' || (o.kind === 'open' && o.sill <= 0 && o.h >= d.room.h - 1))) { g.remove(); return; }   // 집 모드 — 그 자리는 집의 다른 방(drawHouse)
    if (o.kind === 'bump') {
      // 돌출 — 벽처럼 채운 덩어리
      const q = [P(o.t, 0), P(o.t + o.w, 0), P(o.t + o.w, o.into ?? 0), P(o.t, o.into ?? 0)];
      el('polygon', { points: q.map((p) => p.join(',')).join(' '), class: 'p-bump' }, g);
    } else {
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'p-gap' }, g);
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: `p-opline p-${o.kind}` }, g);
    }
    if (o.kind === 'door') {
      const h = P(o.t, 0), e = P(o.t, -o.w), tip = P(o.t + o.w, 0);
      el('path', { d: `M${h[0]},${h[1]} L${e[0]},${e[1]} A${o.w},${o.w} 0 0 ${1} ${tip[0]},${tip[1]}`, class: 'p-swing' }, g);
    }
    // 끌기 몸통
    const body = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'p-hit' }, g);
    body.addEventListener('pointerdown', (e) => this.down(e as PointerEvent, o, 'move'));
    if (this.selected === o.id) {
      for (const [k, p] of [['a', a], ['b', b]] as const) {
        const hnd = el('circle', { cx: p[0], cy: p[1], r: 90, class: 'p-handle' }, g);
        hnd.addEventListener('pointerdown', (e) => this.down(e as PointerEvent, o, k));
      }
      const m = P(o.t + o.w / 2, 380);
      const t = el('text', { x: m[0], y: m[1], class: 'p-optxt' }, g); t.textContent = `${o.w}`;
      // 양옆 벽까지 거리 — 치수선 + 숫자. 한 줄로 이어진 벽(부엌 + 문턱 두께 + 거실)이면 이어진 벽 끝까지
      const run = wallRun(d, o.wall), e0 = -run.off, e1 = run.L - run.off;
      for (const [a0, a1] of [[e0, o.t], [o.t + o.w, e1]] as const) {
        if (a1 - a0 < 1) continue;
        const p0 = P(a0, 250), p1 = P(a1, 250), mm = P((a0 + a1) / 2, 380);
        el('line', { x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], class: 'p-opdim' }, g);
        const dt = el('text', { x: mm[0], y: mm[1], class: 'p-opdimtxt' }, g); dt.textContent = `${Math.round(a1 - a0)}`;
      }
      const ta = P((e0 + o.t) / 2, 220), tb = P((o.t + o.w + e1) / 2, 220);
      const t1 = el('text', { x: ta[0], y: ta[1], class: 'p-dist' }, g); t1.textContent = `${Math.round(o.t - e0)}`;
      const t2 = el('text', { x: tb[0], y: tb[1], class: 'p-dist' }, g); t2.textContent = `${Math.round(e1 - o.t - o.w)}`;
    }
  }

  private down(e: PointerEvent, o: Opening, mode: 'move' | 'a' | 'b') {
    e.stopPropagation();
    this.selected = o.id; this.onSelect?.(o.id);
    const [x, z] = this.pt(e);
    const nw = nearestAnyWall(this.d!, x, z);
    this.downAt = { x: e.clientX, y: e.clientY };
    this.drag = { id: o.id, mode, offset: nw.wall === o.wall ? nw.t - o.t : o.w / 2, start: { ...o }, moved: false };
    try { this.svg.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
    this.draw();
  }
  private downItem(e: PointerEvent, it: Item) {
    e.stopPropagation();
    this.downAt = { x: e.clientX, y: e.clientY };
    const p = this.pt(e);
    this.itemDrag = { item: it, p0: p, p, moved: false };
    try { this.svg.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
  }
  private downIsland(e: PointerEvent, cx: number, cz: number) {
    e.stopPropagation();
    const [x, z] = this.pt(e);
    this.downAt = { x: e.clientX, y: e.clientY };
    this.islDrag = { dx: cx - x, dz: cz - z, x: cx, z: cz, moved: false };
    try { this.svg.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
  }
  private move(e: PointerEvent) {
    if (this.pan) {
      if (!this.pan.moved && Math.hypot(e.clientX - this.pan.x, e.clientY - this.pan.y) < 4) return;
      this.pan.moved = true; this.follow = false;   // 직접 옮기면 카메라 따라가기를 끈다(「맞춤」으로 다시)
      const u = this.unitPerPx();
      this.view.ox = this.pan.ox - (e.clientX - this.pan.x) * u; this.view.oy = this.pan.oy - (e.clientY - this.pan.y) * u;
      this.applyView();
      return;
    }
    if (this.mepDrag) {
      if (!this.mepDrag.moved && !this.far(e)) return;
      const [x, z] = this.pt(e);
      Object.assign(this.mepDrag, { moved: true, x, z });
      this.onMepMove?.(this.mepDrag.ref, x, z, false);
      return;
    }
    if (this.itemDrag) {
      if (!this.itemDrag.moved && !this.far(e)) return;
      Object.assign(this.itemDrag, { p: this.pt(e), moved: true });
      this.onDragItem?.(this.itemDrag.item, this.itemDrag.p, this.itemDrag.p0, false);
      return;
    }
    if (this.islDrag) {
      if (!this.islDrag.moved && !this.far(e)) return;
      this.islDrag.moved = true;
      const [x, z] = this.pt(e);
      this.islDrag.x = Math.round((x + this.islDrag.dx) / 10) * 10; this.islDrag.z = Math.round((z + this.islDrag.dz) / 10) * 10;
      this.onIsland?.(this.islDrag.x, this.islDrag.z, false);
      return;
    }
    if (!this.drag) return;
    if (!this.drag.moved && !this.far(e)) return;
    this.drag.moved = true;
    const d = this.d!, o = d.openings.find((x) => x.id === this.drag!.id)!;
    const [x, z] = this.pt(e);
    const s = this.drag.start;
    const snap = (v: number) => Math.round(v / 10) * 10;
    let patch: Partial<Opening>;
    if (this.drag.mode === 'move') {
      const nw = nearestAnyWall(d, x, z);
      patch = { wall: nw.wall, t: snap(nw.t - this.drag.offset) };
    } else {
      const f = wallLine(d, s.wall)!;
      const t = (x - f.o[0]) * f.dir[0] + (z - f.o[1]) * f.dir[1];
      patch = this.drag.mode === 'a' ? { t: snap(Math.min(t, s.t + s.w - OPENING_INFO[s.kind].minW)), w: snap(s.t + s.w - Math.min(t, s.t + s.w - OPENING_INFO[s.kind].minW)) } : { w: snap(Math.max(OPENING_INFO[s.kind].minW, t - s.t)) };
    }
    const tmp = { ...o, ...patch }; clampOpening(tmp, d);
    this.onChange?.(o.id, { wall: tmp.wall, t: tmp.t, w: tmp.w }, false);
  }
  private up(e: PointerEvent) {
    if (this.pan) {
      const p = this.pan; this.pan = undefined;
      try { this.svg.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      if (!p.moved && p.clear) {
        // 고른 것이 있으면 해제만, 없으면 누른 공간으로 3D 시점 이동(사용자 2026-11-05 「공간 선택하면 해당 공간으로 이동 꽉 차게」)
        const had = !!(this.selected || this.picked || this.islandPicked || this.pickedWall != null || this.selectedMep);
        if (this.selectedMep) { this.selectedMep = null; this.onMepPick?.(null); }
        this.selected = null; this.picked = null; this.onSelect?.(null); this.onPickItem?.(null); this.draw();
        // 집 모드 — 누른 방(부엌 바닥이면 부엌 방). 고른 것을 푸는 클릭이어도 방은 고른다
        if (this.d?.house && p.space) {
          const rid = p.space.getAttribute('data-room') ?? (p.space.classList.contains('p-floor') ? kitchenRoomOf(this.d.house)?.room.id : undefined);
          if (rid) this.onPickRoom?.(rid);
        }
        if (!had && p.space) {
          const xs: number[] = [], zs: number[] = [];
          if (p.space.tagName === 'rect') { const a = (k: string) => Number(p.space!.getAttribute(k)); xs.push(a('x'), a('x') + a('width')); zs.push(a('y'), a('y') + a('height')); }
          else for (const q of (p.space.getAttribute('points') ?? '').trim().split(/\s+/)) { const [x, z] = q.split(',').map(Number); xs.push(x); zs.push(z); }
          if (xs.length) this.onSpace?.([Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]);
        }
      }
      return;
    }
    if (this.mepDrag) {
      const m = this.mepDrag; this.mepDrag = undefined;
      try { this.svg.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      if (m.moved) this.onMepMove?.(m.ref, m.x, m.z, true);
      else { this.selectedMep = m.ref; this.onMepPick?.(m.ref); this.draw(); }
      return;
    }
    if (this.itemDrag) {
      const f = this.itemDrag; this.itemDrag = undefined;
      try { this.svg.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      if (f.moved) this.onDragItem?.(f.item, f.p, f.p0, true);
      else { this.picked = f.item; this.onPickItem?.(f.item); this.draw(); }
      return;
    }
    if (this.islDrag) {
      const { x, z, moved } = this.islDrag; this.islDrag = undefined;
      try { this.svg.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
      if (moved) this.onIsland?.(x, z, true);
      else this.onPickIsland?.();
      return;
    }
    if (!this.drag) return;
    const { id, moved } = this.drag; this.drag = undefined;
    try { this.svg.releasePointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ }
    if (moved) this.onChange?.(id, {}, true);
  }
}

/** 가져온 평면도 그림 겹치기 — 그림 화소 → 집 좌표는 house.axis(화소, mm 짝 처음 · 끝)로, 엔진 좌표는 houseAt 을 빼서. 눌러지지 않는 맨 위 층 */
function drawOverlay(d: Design, svg: SVGGElement, full = false) {
  const h = d.house!, at = d.houseAt!, img = d.houseImg, sz = h.img as { w: number; h: number } | undefined;
  if (!img || !sz) return;
  const ax = (h as { axis?: { x: [number, number][]; z: [number, number][] } }).axis;
  const lin = (pts: [number, number][] | undefined) => { if (!pts || pts.length < 2) return { a: 0, s: h.scale }; const p = pts[0], q = pts[pts.length - 1], s = (q[1] - p[1]) / (q[0] - p[0] || 1); return { a: p[1] - p[0] * s, s }; };
  const X = lin(ax?.x), Z = lin(ax?.z);
  const im = el('image', { href: img, x: X.a - at.x, y: Z.a - at.z, width: sz.w * X.s, height: sz.h * Z.s, preserveAspectRatio: 'none', class: full ? 'p-overlay full' : 'p-overlay' }, svg);
  im.setAttribute('pointer-events', 'none');
}
/** 집 모드 — 집 전체 범위(엔진 좌표 mm) */
function houseBox(d: Design): { x0: number; z0: number; x1: number; z1: number } {
  const h = d.house!, at = d.houseAt!, xs = h.walls.flatMap((w) => [w.a[0], w.b[0]]).map((x) => x - at.x), zs = h.walls.flatMap((w) => [w.a[1], w.b[1]]).map((z) => z - at.z);
  return { x0: Math.min(...xs) - 300, z0: Math.min(...zs) - 300, x1: Math.max(...xs) + 300, z1: Math.max(...zs) + 300 };
}
const ROOM_FILL: Record<string, string> = { living: '#f4f1ea', bed: '#f3efe6', bath: '#e6eef2', kitchen: '#f4f1ea', utility: '#ececec', dress: '#f1ede4', balcony: '#eef0ea', entry: '#ece8e0', other: '#f2f1ee' };
/** 집 모드 평면도 — 도면에서 가져온 집(벽 실제 두께 · 방 · 문 · 창 · 방 이름). 부엌(엔진)은 그 위에 그린다.
 *  사용자 2026-11-17 「가져온 도면 정보가 평면도에도 적용되어야해」 · 「새로운 도면을 가져오면 기존 도면은 삭제해」(예전 부엌 · 거실 T자 그림을 안 그림) */
function drawHouse(d: Design, svg: SVGGElement, picked: Set<string> | null = null, swing = true) {
  const h = d.house!, at = d.houseAt!, E = (p: [number, number]) => [p[0] - at.x, p[1] - at.z];
  const g = el('g', { class: 'p-house' }, svg);
  const kr = kitchenRoomOf(h)?.room;
  for (const rm of h.rooms) {
    if (rm === kr) continue;
    el('polygon', { points: rm.poly.map((p) => E(p).join(',')).join(' '), class: rm.blocked ? 'p-hblock' : picked?.has(rm.id) ? 'p-hroom on' : 'p-hroom', 'data-room': rm.id, style: `fill:${rm.blocked ? '#8d8f93' : ROOM_FILL[rm.kind] ?? '#f2f1ee'}` }, g);
  }
  for (const w of h.walls) {
    const hz = Math.abs(w.a[1] - w.b[1]) < 1, a = E(w.a), b = E(w.b), k = hz ? 0 : 1, s = Math.sign(b[k] - a[k]) || 1;
    const lo = Math.min(a[k] - s * (w.ea ?? 0), b[k] + s * (w.eb ?? 0)), hi = Math.max(a[k] - s * (w.ea ?? 0), b[k] + s * (w.eb ?? 0)), c = hz ? a[1] : a[0];
    el('rect', hz ? { x: lo, y: c - w.t / 2, width: hi - lo, height: w.t, class: 'p-wall' } : { x: c - w.t / 2, y: lo, width: w.t, height: hi - lo, class: 'p-wall' }, g);
  }
  const byId = new Map(h.walls.map((w) => [w.id, w]));
  for (const o of h.openings) {
    const w = byId.get(o.wall); if (!w) continue;
    const hz = Math.abs(w.a[1] - w.b[1]) < 1, a = E(w.a), k = hz ? 0 : 1, s = Math.sign(w.b[k] - w.a[k]) || 1;
    const p0 = a[k] + s * o.at, p1 = p0 + s * o.w, lo = Math.min(p0, p1), hi = Math.max(p0, p1), c = hz ? a[1] : a[0];
    el('rect', hz ? { x: lo, y: c - w.t / 2, width: hi - lo, height: w.t, class: 'p-hgap' } : { x: c - w.t / 2, y: lo, width: w.t, height: hi - lo, class: 'p-hgap' }, g);
    if (o.kind === 'window') el('line', hz ? { x1: lo, y1: c, x2: hi, y2: c, class: 'p-hwin' } : { x1: c, y1: lo, x2: c, y2: hi, class: 'p-hwin' }, g);
    else if (o.kind === 'slide') {
      // 미닫이문 — 엇갈린 두 짝(가운데 겹침)
      const m = (lo + hi) / 2, ov = (hi - lo) * 0.06, q = w.t / 5;
      el('line', hz ? { x1: lo, y1: c - q, x2: m + ov, y2: c - q, class: 'p-hdoor' } : { x1: c - q, y1: lo, x2: c - q, y2: m + ov, class: 'p-hdoor' }, g);
      el('line', hz ? { x1: m - ov, y1: c + q, x2: hi, y2: c + q, class: 'p-hdoor' } : { x1: c + q, y1: m - ov, x2: c + q, y2: hi, class: 'p-hdoor' }, g);
    } else if (o.kind === 'door' && o.leaf === 'slide') {
      // 방 사이 미닫이(houseDoorStyle) — 벽 속 문짝(두 짝이면 엇갈림) + 열리는 쪽 띠(색 · 문 열림 표시를 끄면 숨김)
      const m = (lo + hi) / 2, q = w.t / 5, two = hi - lo >= 1300;
      if (two) {
        el('line', hz ? { x1: lo, y1: c - q, x2: m + 25, y2: c - q, class: 'p-hdoor' } : { x1: c - q, y1: lo, x2: c - q, y2: m + 25, class: 'p-hdoor' }, g);
        el('line', hz ? { x1: m - 25, y1: c + q, x2: hi, y2: c + q, class: 'p-hdoor' } : { x1: c + q, y1: m - 25, x2: c + q, y2: hi, class: 'p-hdoor' }, g);
      } else el('line', hz ? { x1: lo, y1: c, x2: hi, y2: c, class: 'p-hdoor p-hslide' } : { x1: c, y1: lo, x2: c, y2: hi, class: 'p-hdoor p-hslide' }, g);
      if (swing) {
        const d0 = w.t / 2, d1 = w.t / 2 + 200;
        for (const sd of [1, -1]) el('rect', hz ? { x: lo, y: Math.min(c + sd * d0, c + sd * d1), width: hi - lo, height: d1 - d0, class: 'p-swingfill' } : { x: Math.min(c + sd * d0, c + sd * d1), y: lo, width: d1 - d0, height: hi - lo, class: 'p-swingfill' }, g);
      }
    } else if (o.kind === 'door') {
      // 문 — 경첩 자리에서 열리는 쪽으로 문짝 선 + 4분의 1 호(양여닫이는 양 끝에서 하나씩) + 열리는 자리 색(사용자 2026-12-04 「영역을 색을 좀 추가해서」)
      const sd = (o.side ?? 1) * (w.t / 2), dir = sd > 0 ? 1 : -1;
      const P = (along: number, across: number) => (hz ? [along, c + across] : [c + across, along]);
      const sa = o.leaf === 'double' ? (o.split ?? 0.5) : 1;
      const leaves: [number, number, number][] = o.leaf === 'double' ? [[p0, p0 + s * o.w * sa, o.w * sa], [p1, p0 + s * o.w * sa, o.w * (1 - sa)]] : [[o.hinge === 1 ? p1 : p0, o.hinge === 1 ? p0 : p1, o.w]];
      for (const [hp, fp, r] of leaves) {
        const leaf = P(hp, sd + dir * r), q0 = P(fp, sd), q1 = P(hp, sd);
        const sweep = (hz ? (fp > hp) === (dir > 0) : (fp > hp) !== (dir > 0)) ? 0 : 1;
        if (swing) el('path', { d: `M ${q1[0]} ${q1[1]} L ${leaf[0]} ${leaf[1]} A ${r} ${r} 0 0 ${sweep} ${q0[0]} ${q0[1]} Z`, class: 'p-swingfill' }, g);
        el('line', { x1: q1[0], y1: q1[1], x2: leaf[0], y2: leaf[1], class: 'p-hdoor' }, g);
        el('path', { d: `M ${leaf[0]} ${leaf[1]} A ${r} ${r} 0 0 ${sweep} ${q0[0]} ${q0[1]}`, class: swing ? 'p-hdoor' : 'p-hdoor p-hswing-off' }, g);
      }
    }
  }
  for (const rm of h.rooms) {
    if (rm === kr || rm.blocked || !rm.name) continue;
    const xs = rm.poly.map((p) => p[0] - at.x), zs = rm.poly.map((p) => p[1] - at.z);
    const t = el('text', { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...zs) + Math.max(...zs)) / 2, class: 'p-hname' }, g); t.textContent = rm.name;
  }
}
