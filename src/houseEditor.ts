// 도면 편집 — 2D 평면도 자리에서 도면 생성기(옆 폴더 floorplan)의 벽 편집기를 그대로 쓴다.
// 편집기 · 편집 계산 · 집 3D · 문 · 창 읽기는 전부 @floorplan 에서 가져온다(사본 없음) — 도면 생성기에서 고치거나 더한 기능이 여기에도 그대로 들어온다.
// 고친 집은 「부엌에 적용」(또는 편집 닫기) 때 부엌으로 다시 가져온다(도면 그림 읽기 · 장 배치까지 처음 가져올 때와 같게).
// 사용자 2026-11-18 「2D 모드에서 도면생성기 도면 편집 기능을 추가해」 · 「도면생성기에서 수정 추가 하는 것들은 다 그대로 반영해」 · 「도면생성기 기능을 그대로 다 가져와서 적용해」
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildHouse3D } from '@floorplan/house3d';
import { WallEditor } from '@floorplan/wallEditor';
import { alignAllFaces, exclusiveArea, nameEntry, scaleToArea } from '@floorplan/houseEdit';
import { detectOpenings } from '@floorplan/planread/openings';
import type { HouseInfo as FpHouse } from '@floorplan/house';
import type { HouseInfo } from './house';

export interface HouseEditHost {
  /** 편집 화면을 띄울 자리(평면도 상자) */
  box: HTMLElement;
  house: () => HouseInfo | null;
  img: () => string | undefined;
  /** 고친 집을 부엌으로 — 처음 가져올 때와 같은 길(그림 읽기 · 장 배치) */
  apply: (h: HouseInfo) => Promise<void>;
  /** 편집 화면이 열리고 닫힐 때(단추 칠하기 등) */
  changed?: (open: boolean) => void;
}

const fp = (h: HouseInfo) => h as unknown as FpHouse;
const kp = (h: FpHouse) => h as unknown as HouseInfo;

export class HouseEditView {
  open = false;
  private root: HTMLDivElement;
  private cv: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
  private ctl: OrbitControls | null = null;
  private ed: WallEditor | null = null;
  private edEls: HTMLElement[] = [];
  private status: HTMLDivElement;
  private info: HTMLDivElement;
  private house: FpHouse | null = null;
  private orig: FpHouse | null = null;
  private dirty = false;
  /** 부엌에 적용하지 않은 편집이 있나 */
  get unsaved() { return this.dirty; }
  private current: THREE.Group | null = null;
  private overlay: THREE.Mesh | null = null;
  private at = { x: 0, z: 0 };
  private span = 12;
  private st = { wallDims: true, roomDims: true, overlay: false };
  private paints: (() => void)[] = [];
  private ro: ResizeObserver;

  constructor(private host: HouseEditHost) {
    this.root = document.createElement('div');
    this.root.className = 'hedit';
    this.root.hidden = true;
    const bar = document.createElement('div'); bar.className = 'hedit-bar';
    this.info = document.createElement('div'); this.info.className = 'hedit-info';
    this.cv = document.createElement('canvas'); this.cv.className = 'hedit-cv';
    this.status = document.createElement('div'); this.status.className = 'hedit-status'; this.status.hidden = true;
    this.root.append(this.cv, bar, this.info, this.status);
    host.box.append(this.root);
    this.scene.background = new THREE.Color('#eef0f3');
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#b9a98f', 1.6));
    const sun = new THREE.DirectionalLight('#fff4e6', 1.6); sun.position.set(-6, 12, 8); this.scene.add(sun);
    // 단추 줄 — 도면 생성기 화면(floorplan main.ts)과 같은 도구 · 같은 함수
    const btn = (label: string, on: () => boolean, click: () => void, tip = '') => {
      const b = document.createElement('button'); b.textContent = label; if (tip) b.title = tip;
      const paint = () => b.classList.toggle('on', on());
      b.addEventListener('click', () => { click(); for (const f of this.paints) f(); });
      this.paints.push(paint); bar.append(b);
    };
    const ed = () => this.ed!;
    btn('벽 편집', () => ed()?.tool === 'select', () => ed().setTool(ed().tool === 'select' ? 'off' : 'select'), '벽 · 공간 · 문 · 창 고르기 · 끌어 옮기기 · 길이 · 두께');
    btn('벽 그리기', () => ed()?.tool === 'draw', () => ed().setTool(ed().tool === 'draw' ? 'off' : 'draw'), '점을 차례로 클릭 · 더블클릭 · Esc 로 끝');
    btn('안 보이는 벽', () => ed()?.tool === 'split', () => ed().setTool(ed().tool === 'split' ? 'off' : 'split'), '벽 없이 트인 공간을 선으로 나누기');
    btn('되돌리기', () => false, () => ed().undoOnce());
    btn('다시', () => false, () => ed().redoOnce());
    btn('바깥면 맞춤', () => false, () => { if (this.house) ed().replace(alignAllFaces(this.house, 'out')); });
    btn('안쪽면 맞춤', () => false, () => { if (this.house) ed().replace(alignAllFaces(this.house, 'in')); });
    btn('도면에서 문·창 읽기', () => false, () => this.readOpenings());
    btn('전용면적 맞추기', () => false, () => {
      if (!this.house) return;
      const v = Number(prompt(`전용면적(㎡)을 넣으세요 — 지금 벽 중심선 기준 ${exclusiveArea(this.house).toFixed(1)}㎡`, ''));
      if (v > 10) ed().replace(scaleToArea(this.house, v));
    });
    btn('원래대로', () => false, () => { if (this.orig) ed().replace(JSON.parse(JSON.stringify(this.orig))); }, '편집을 열었을 때의 도면으로');
    btn('벽 치수', () => this.st.wallDims, () => { this.st.wallDims = !this.st.wallDims; this.rebuild(); });
    btn('공간 치수', () => this.st.roomDims, () => { this.st.roomDims = !this.st.roomDims; this.rebuild(); });
    btn('도면 겹쳐 보기', () => this.st.overlay, () => { this.st.overlay = !this.st.overlay; this.paintOverlay(); });
    const go = document.createElement('button'); go.className = 'hedit-apply'; go.textContent = '부엌에 적용';
    go.title = '고친 도면으로 부엌 공간 · 장 배치를 다시 만듭니다';
    go.addEventListener('click', () => void this.applyNow());
    const close = document.createElement('button'); close.className = 'hedit-close'; close.textContent = '편집 닫기';
    close.addEventListener('click', () => void this.close(true));
    bar.append(go, close);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.root);
  }

  /** 편집기는 처음 열 때 만든다 — 만들 때 화면 아래 칸들(벽 · 공간 · 문 · 창)을 body 에 붙이므로 그것들을 이 화면 위로 */
  private make() {
    if (this.ed) return;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.cv, antialias: true });
    this.renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    this.aim();
    const before = new Set(Array.from(document.body.children));
    this.ed = new WallEditor({
      canvas: this.cv, scene: this.scene, camera: () => this.cam, at: () => this.at, house: () => this.house, top: 2.45,
      apply: (h, commit) => { this.house = h; this.rebuild(); if (commit) this.dirty = true; },
      controls: (on) => { if (this.ctl) this.ctl.enabled = on; },
      status: (s) => { this.status.textContent = s; this.status.hidden = !s || this.ed?.tool === 'off'; },
      toolChanged: () => { for (const f of this.paints) f(); },
    });
    this.edEls = Array.from(document.body.children).filter((e) => !before.has(e)) as HTMLElement[];
    for (const e of this.edEls) { e.classList.add('hedit-float'); e.style.zIndex = '30'; }
    this.renderer.setAnimationLoop(() => { if (!this.open) return; this.ctl?.update(); this.renderer!.render(this.scene, this.cam); });
  }

  async show() {
    const h = this.host.house();
    if (!h) return;
    this.house = JSON.parse(JSON.stringify(fp(h)));
    this.orig = JSON.parse(JSON.stringify(this.house));
    this.dirty = false;
    const xs = this.house!.walls.flatMap((w) => [w.a[0], w.b[0]]), zs = this.house!.walls.flatMap((w) => [w.a[1], w.b[1]]);
    this.at = { x: (Math.min(...xs) + Math.max(...xs)) / 2, z: (Math.min(...zs) + Math.max(...zs)) / 2 };
    this.span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) / 1000;
    this.open = true; this.root.hidden = false; this.host.box.classList.add('editing');
    this.make();
    this.aim();
    this.rebuild();
    this.ed!.setTool('select');
    for (const e of this.edEls) e.classList.remove('hedit-off');
    this.host.changed?.(true);
  }

  /** 닫기 — 고친 것이 있으면 부엌에 적용 */
  async close(apply: boolean) {
    if (!this.open) return;
    this.ed?.setTool('off');
    if (apply && this.dirty) await this.applyNow();
    this.open = false; this.root.hidden = true; this.host.box.classList.remove('editing');
    for (const e of this.edEls) e.classList.add('hedit-off');
    this.status.hidden = true;
    this.host.changed?.(false);
  }

  private async applyNow() {
    if (!this.house) return;
    this.info.textContent = '부엌에 적용하는 중…';
    await this.host.apply(kp(JSON.parse(JSON.stringify(this.house))));
    this.dirty = false;
    this.rebuild();
  }

  private readOpenings() {
    const src = this.host.img();
    if (!src || !this.house) { this.info.textContent = '도면 그림이 없습니다'; return; }
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
      const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height), h = this.house!;
      const ops = detectOpenings({ w: c.width, h: c.height, data: d.data }, h);
      this.ed!.replace(nameEntry({ ...h, openings: ops }));
      this.info.textContent += ` · 도면에서 문 ${ops.filter((o) => o.kind === 'door').length} · 창 ${ops.filter((o) => o.kind === 'window').length}${ops.some((o) => o.kind === 'slide') ? ` · 미닫이문 ${ops.filter((o) => o.kind === 'slide').length}` : ''} 읽음`;
    };
    im.src = src;
  }

  private rebuild() {
    if (!this.house) return;
    if (this.current) this.scene.remove(this.current);
    const h = this.house;
    this.current = buildHouse3D(h, this.at, { openings: true, wallDims: this.st.wallDims, roomDims: this.st.roomDims });
    this.scene.add(this.current);
    this.info.textContent = `${this.dirty ? '고침 — 「부엌에 적용」 또는 「편집 닫기」로 부엌에 반영 · ' : ''}방 ${h.rooms.length} · 벽 ${h.walls.length} · 개구부 ${h.openings.length} · 전용 ${exclusiveArea(h).toFixed(1)}㎡`;
    this.paintOverlay();
  }

  /** 원본 도면을 벽 위 높이에 반투명으로 — 칸마다 축척이 달라 축 기준점마다 그림을 따로 늘린다(도면 생성기 화면과 같은 방식) */
  private paintOverlay() {
    if (this.overlay) { this.scene.remove(this.overlay); this.overlay = null; }
    const h = this.house, src = this.host.img();
    if (!this.st.overlay || !h?.axis || !src) return;
    const { axis, img } = h, at = this.at;
    const mapF = (pts: [number, number][]) => (p: number) => {
      if (p <= pts[0][0]) return pts[0][1] - (pts[0][0] - p) * axis.scale;
      const L = pts[pts.length - 1]; if (p >= L[0]) return L[1] + (p - L[0]) * axis.scale;
      for (let i = 0; i + 1 < pts.length; i++) if (p <= pts[i + 1][0]) return pts[i][1] + ((p - pts[i][0]) / (pts[i + 1][0] - pts[i][0])) * (pts[i + 1][1] - pts[i][1]);
      return p * axis.scale;
    };
    const mx = mapF(axis.x), mz = mapF(axis.z);
    const us = [...new Set([0, ...axis.x.map((p) => p[0]), img.w])].sort((a, b) => a - b), vs = [...new Set([0, ...axis.z.map((p) => p[0]), img.h])].sort((a, b) => a - b);
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (const v of vs) for (const u of us) { pos.push((mx(u) - at.x) / 1000, 0, (mz(v) - at.z) / 1000); uv.push(u / img.w, 1 - v / img.h); }
    for (let j = 0; j + 1 < vs.length; j++) for (let i = 0; i + 1 < us.length; i++) { const a = j * us.length + i, b = a + 1, c = a + us.length, d = c + 1; idx.push(a, c, b, b, c, d); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const t = new THREE.TextureLoader().load(src); t.colorSpace = THREE.SRGBColorSpace;
    this.overlay = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.5, depthTest: false, side: THREE.DoubleSide }));
    this.overlay.position.y = 2.6; this.overlay.renderOrder = 20;
    this.scene.add(this.overlay);
  }

  /** 위에서 본 원근 없는 화면 — 돌리기 없이 끌어 이동 · 휠 확대(도면 생성기 Top 과 같다) */
  private aim() {
    this.ctl?.dispose();
    this.cam.position.set(0, 30, 0.0001); this.cam.up.set(0, 0, -1); this.cam.lookAt(0, 0, 0); this.cam.zoom = 1;
    this.ctl = new OrbitControls(this.cam, this.cv); this.ctl.enableRotate = false; this.ctl.screenSpacePanning = true;
    this.ctl.target.set(0, 0, 0); this.ctl.update();
    this.resize();
  }

  private resize() {
    if (!this.renderer) return;
    const r = this.root.getBoundingClientRect(), w = Math.max(50, r.width), hh = Math.max(50, r.height);
    this.renderer.setSize(w, hh, false);
    const half = this.span * 0.6, a = w / hh;
    Object.assign(this.cam, a >= 1 ? { left: -half * a, right: half * a, top: half, bottom: -half } : { left: -half, right: half, top: half / a, bottom: -half / a });
    this.cam.updateProjectionMatrix();
  }
}
