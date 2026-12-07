// 방 붙박이장 메뉴 — 붙박이장 플래너(옆 폴더 storage-planner)의 메뉴를 그대로 옮겼다. 사용자 2026-11-24 「붙박이장 기능 옵션을 메뉴들을 가져와서 적용해」.
// 붙박이장 플래너의 나눔을 따른다(그쪽 사용자 지시 2026-11-09 「오른쪽은 공간 · 크기 · 스타일 · 가격 위주, 나머지는 장을 누르면 장 메뉴에서」):
//   오른쪽 메뉴(#ward-panel) — 장 종류 · 공간 구조(EP 자동) · 장 크기 · 도어 스타일(전체) · 총 구매가 · 견적
//   떠 있는 메뉴(#item-info) — 3D 에서 누른 것: 도어(그 도어만 / 전체 교체 · 색 · 도어 액세서리) · 서랍(앞판 색 · 서랍 구성) ·
//     칸(문을 연 채 — 순서 · 칸 액세서리 · 칸 폭 · 몸통) · EP(일반 / 거울)
//   말로 배치 — 붙박이장을 고른 동안 아래 입력줄이 붙박이장 구성(붙박이장 플래너 arrange)으로
import * as THREE from 'three';
import type { Design as WardDesign, Planner } from '@storage/catalog';
import { ACC_INFO } from '@storage/props';
import { arrange } from '@storage/arrange';
import { plannerOf, roomLabel, wardBuilt, wardCornerAvail, wardCornerOf, wardDesignOf, wardSpots, wardrobeSpotsOf, type WardSpot } from './houseWardrobe';
import type { Design, WardLayout } from './plan';

export interface WardCtx {
  d: () => Design;
  /** 붙박이장 설계를 바꿨다 — 저장하고 장을 다시 지은 뒤 after */
  changed: (after?: () => void) => void;
  /** 방 붙박이장 묶음(wardrobe-방id) */
  wardObj: (rid: string) => THREE.Object3D | null;
  /** 그 붙박이장 문이 열려 있나(문 열기 단추) */
  isOpen: (rid: string) => boolean;
  highlight: (o: THREE.Object3D | THREE.Box3 | null) => void;
}

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector(s) as T;
const img = (src?: string | null) => (!src ? '' : src.startsWith('http') ? src : import.meta.env.BASE_URL + src);
const won = (n: number) => n.toLocaleString('ko-KR');
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const LAYOUTS: [WardLayout, string][] = [['fit', '꽉 채우기'], ['openR', '우측 공간 오픈'], ['openL', '좌측 공간 오픈'], ['openBoth', '양쪽 공간 오픈']];
/** 공간 구조 평면 그림 — 붙박이장 플래너 layoutIcon 과 같은 그림(벽 = 진한 선, 장 = 회색) */
function layoutIcon(id: WardLayout) {
  const L = id === 'openL' || id === 'openBoth' ? 14 : 0, R = id === 'openR' || id === 'openBoth' ? 14 : 0;
  const x0 = 6, x1 = x0 + L + 40 + R, wx = x0 + L;
  return `<svg viewBox="0 0 ${x1 + 6} 40" width="${x1 + 6}" height="40" aria-hidden="true"><rect x="${x0}" y="6" width="${x1 - x0}" height="30" fill="#f4f4f2"/><rect x="${wx}" y="6" width="40" height="9" fill="#bbb"/><path d="M${x0} 36V6H${x1}V36" fill="none" stroke="#333" stroke-width="2.5"/></svg>`;
}

/** 놓을 자리 평면 그림 — 방 모양 위에 장이 들어갈 수 있는 벽 구간을 장 깊이만큼의 네모로. 방향은 평면도 창과 같다(오른쪽 = x · 아래 = z).
 *  사용자 2026-11-26 「수납장 배치 위치 정하는 내용이없다」 — 예전엔 가장 긴 벽에 자동으로만 놓았다 */
function spotMap(room: WardSpot['room'], cands: WardSpot[], cur: string) {
  const xs = room.poly.map((p) => p[0]), zs = room.poly.map((p) => p[1]);
  const x0 = Math.min(...xs), z0 = Math.min(...zs), bw = Math.max(...xs) - x0, bh = Math.max(...zs) - z0, pad = 260, D = 600;
  const f = (v: number) => Math.round(v);
  const boxes = cands.map((c) => {
    const [a, b] = c.ends, q = [a, b, [b[0] + c.n[0] * D, b[1] + c.n[1] * D], [a[0] + c.n[0] * D, a[1] + c.n[1] * D]];
    const mx = (a[0] + b[0]) / 2 + c.n[0] * D / 2, mz = (a[1] + b[1]) / 2 + c.n[1] * D / 2, vert = Math.abs(c.x[1]) > 0.5;
    return `<g class="cand${c.key === cur ? ' on' : ''}" data-wspot="${c.key}"><title>${won(c.w)}mm — 눌러서 이 자리에 놓기</title><polygon points="${q.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}"/>`
      + `<text x="${f(mx)}" y="${f(mz)}" ${vert ? `transform="rotate(-90 ${f(mx)} ${f(mz)})"` : ''}>${won(c.w)}</text></g>`;
  }).join('');
  return `<svg viewBox="${f(x0 - pad)} ${f(z0 - pad)} ${f(bw + pad * 2)} ${f(bh + pad * 2)}" preserveAspectRatio="xMidYMid meet" aria-label="놓을 자리"><polygon class="room" points="${room.poly.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}"/>${boxes}</svg>`;
}

let ctx: WardCtx;
let rid: string | null = null;
/** 떠 있는 메뉴가 가리키는 것 — 다시 지은 뒤 같은 것을 다시 연다 */
let part: { kind: 'door'; slot: number; k: number } | { kind: 'drawer'; slot: number } | { kind: 'slot'; slot: number } | { kind: 'ep'; side: 'L' | 'R' } | null = null;
let doorScope: 'one' | 'all' = 'one';

async function cur(r: string) {
  const pl = await plannerOf(), sp = wardSpots(ctx.d()).find((s) => s.room.id === r);
  const x = sp && wardDesignOf(ctx.d(), pl, sp);
  return x && sp ? { pl, sp, ...x } : null;
}
/** 설계 저장 — 칸 · 도어 · 액세서리까지 그대로. 다시 지은 뒤 오른쪽 메뉴 · 떠 있는 메뉴를 새 장으로 다시 그린다 */
function save(r: string, des: WardDesign | undefined, patch: { typeId?: number; layout?: WardLayout; width?: number | undefined; corner?: boolean } = {}) {
  const d = ctx.d(), st = d.houseWard?.[r] ?? {};
  const next = { ...st, ...(des ? { typeId: des.typeId, doorColorId: des.doorColorId, design: structuredClone(des), width: des.width } : { design: undefined, doorColorId: undefined }), ...patch };
  d.houseWard = { ...d.houseWard, [r]: next };
  ctx.changed(() => { if (rid === r) { void renderWardPanel(r); reopenPart(); } });
}

/* ───────── 오른쪽 메뉴 ───────── */
export async function renderWardPanel(r: string) {
  rid = r;
  const box = $('#ward-panel'), c = await cur(r);
  if (rid !== r) return;
  if (!c) { box.innerHTML = '<h1>붙박이장</h1><p class="ward-hint">이 방 벽에는 붙박이장 자리가 없습니다.</p>'; return; }
  const { pl, sp, des, layout, space } = c, t = pl.type(des.typeId), q = pl.quote(des), minW = pl.minWidth(t.id);
  const allSame = des.slots.every((x) => x.doorColorId == null && !x.doors?.some((v) => v != null));
  const cornerAvail = wardCornerAvail(ctx.d(), sp.room), corner = !!wardCornerOf(ctx.d(), sp.room);
  const cands = wardrobeSpotsOf(ctx.d(), sp.room), picked = !!ctx.d().houseWard?.[r]?.spot && cands.some((x) => x.key === ctx.d().houseWard?.[r]?.spot);
  box.innerHTML = `<h1>${esc(roomLabel(ctx.d(), sp.room))} 붙박이장 <small>붙박이장 플래너 장 · ${picked ? '놓을 자리를 직접 골랐어요' : '놓을 자리는 자동(창 · 문 · 패널을 피한 가장 긴 벽)'}</small></h1>
    <div class="ward-meta">자리 ${won(space)}mm · 장 가로 ${won(des.width)}mm · 깊이 600 · 높이 2,400</div>
    <h2><i>1</i> 놓을 자리 <small>${cands.length > 1 ? `${cands.length}곳 — 그림에서 벽 자리를 눌러 옮겨요` : '이 방에서 놓을 수 있는 자리는 한 곳이에요'}</small></h2>
    <div class="ward-spots">${spotMap(sp.room, cands, sp.key)}</div>
    <div class="ward-spot-row"><span>${cands.length > 1 ? '숫자는 그 자리 가로(mm) · 창 · 문 · 문 앞 · 패널 자리는 빼고 남는 구간이에요.' : ''}</span>${picked ? '<button class="btn-mini" data-wspot-auto title="가장 긴 벽으로 되돌리기">자동으로</button>' : ''}</div>
    <h2><i>2</i> 장 종류 <small>${esc(t.groupDesc)}</small></h2>
    <div class="ward-types">${pl.cat.types.map((x) => { const ok = space >= pl.minWidth(x.id); return `<button class="card${x.id === t.id ? ' on' : ''}" data-wtype="${x.id}"${ok ? '' : ' disabled title="이 자리에는 들어가지 않는 종류"'}><img loading="lazy" src="${img(x.image)}" alt="">${esc(x.name)}</button>`; }).join('')}</div>
    <h2><i>3</i> 공간 구조 <small>열린 쪽 옆면에는 엔드판넬(EP)이 자동으로 붙습니다</small></h2>
    <div class="ward-layouts">${LAYOUTS.map(([id, name]) => `<button class="card${id === layout ? ' on' : ''}" data-wlay="${id}">${layoutIcon(id)}<span>${name}</span></button>`).join('')}</div>
    ${cornerAvail ? `<div class="ward-spot-row"><span>모서리 — ${corner ? 'ㄱ자: 모서리에 시그니처 코너장(1000), 옆 벽에 장 한 줄 더' : '일자: 한 벽에만'}</span><span><button class="btn-mini${corner ? '' : ' on'}" data-wcorner="0">일자</button> <button class="btn-mini${corner ? ' on' : ''}" data-wcorner="1" title="홈플래너 3.0 시그니처 코너장">ㄱ자 코너장</button></span></div>` : ''}
    <h2><i>4</i> 장 크기 <small>${won(minW)} ~ ${won(space)}mm</small></h2>
    <div class="ward-size"><input type="number" step="10" min="${minW}" max="${space}" value="${des.width}"><span>mm</span><button class="btn-mini" data-wsize>적용</button></div>
    <p class="ward-hint">자리보다 작게 넣으면 공간 구조대로 남는 쪽을 비워요(꽉 채우기였으면 오른쪽).</p>
    <h2><i>5</i> 도어 스타일 <small>모든 도어 한 번에 · ${t.doorColors.length}색</small></h2>
    <div class="swatches">${t.doorColors.map((cc) => `<button class="sw${allSame && cc.id === des.doorColorId ? ' on' : ''}" data-wcolor="${cc.id}" title="${esc(cc.lineup)} ${esc(cc.name)} — 모든 도어를 이 색으로"><img loading="lazy" src="${img(cc.image)}" alt=""><span>${esc(cc.name)}</span></button>`).join('')}</div>
    ${allSame ? '' : '<p class="ward-hint">도어마다 색이 달라요 — 위 색을 누르면 모든 도어가 그 색으로 맞춰져요.</p>'}
    <p class="ward-hint">도어 한 짝만 바꾸려면 3D 화면에서 그 도어를, 칸(몸통)은 문을 열고 칸을 누르면 메뉴가 떠요. 원하는 구성을 아래 입력줄에 말해도 돼요.</p>
    <div class="ward-foot"><div><span>총 구매가</span><b>${won(q.total)}<small>원</small></b></div><button class="btn-mini" data-wquote>견적 보기</button></div>`;
}

/** 놓을 자리 바꾸기 — 설계(종류 · 색 · 칸)는 그대로 두고 자리만. 새 자리 가로가 다르면 그 가로로 다시 짠다(wardDesignOf) */
function setSpot(r: string, key: string | undefined) {
  const d = ctx.d(), st = d.houseWard?.[r] ?? {};
  if ((st.spot ?? undefined) === key) return;
  d.houseWard = { ...d.houseWard, [r]: { ...st, spot: key } };
  part = null; ctx.highlight(null);
  ctx.changed(() => { if (rid === r) void renderWardPanel(r); });
}
async function panelClick(e: MouseEvent) {
  const sEl = (e.target as Element).closest<SVGGElement>('[data-wspot]');
  if (sEl && rid) { setSpot(rid, sEl.dataset.wspot); return; }
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
  if (!b || b.disabled || !rid) return;
  if (b.dataset.wspotAuto != null) { setSpot(rid, undefined); return; }
  const r = rid, c = await cur(r);
  if (!c) return;
  const { pl, des, layout, space } = c;
  if (b.dataset.wcorner) { const on = b.dataset.wcorner === '1'; if (on !== !!wardCornerOf(ctx.d(), c.sp.room)) save(r, undefined, { corner: on, typeId: des.typeId }); return; }
  if (b.dataset.wtype) { if (+b.dataset.wtype !== des.typeId) save(r, undefined, { typeId: +b.dataset.wtype }); return; }
  if (b.dataset.wlay) {
    const lay = b.dataset.wlay as WardLayout;
    if (lay === layout) return;
    // 꽉 채우기에서 열린 구조로 — 장이 자리 꽉이면 열린 쪽에 자리가 생기게 줄인다(한쪽 300 · 양쪽 600)
    const minW = pl.minWidth(des.typeId), gap = lay === 'openBoth' ? 600 : 300;
    const width = lay === 'fit' ? undefined : des.width >= space - 5 ? Math.max(minW, space - gap) : des.width;
    save(r, width === des.width ? des : undefined, { layout: lay, width, typeId: des.typeId });
    return;
  }
  if (b.dataset.wsize != null) {
    const inp = b.parentElement!.querySelector('input')!, w = Math.round(+inp.value), minW = pl.minWidth(des.typeId);
    if (!(w >= minW)) { alert(`${pl.type(des.typeId).name}은(는) 가장 좁은 칸 하나만 놓아도 ${minW}mm 이상이에요.`); return; }
    if (w >= space) save(r, undefined, { layout: 'fit', width: undefined, typeId: des.typeId });
    else save(r, undefined, { layout: layout === 'fit' ? 'openR' : layout, width: w, typeId: des.typeId });
    return;
  }
  if (b.dataset.wcolor) {
    des.doorColorId = +b.dataset.wcolor; des.slots.forEach((x) => { x.doorColorId = null; x.doors = undefined; });
    save(r, des);
    return;
  }
  if (b.dataset.wquote != null) showQuote(pl, des);
}
function showQuote(pl: Planner, des: WardDesign) {
  const q = pl.quote(des), t = pl.type(des.typeId);
  const m = document.createElement('div'); m.className = 'ward-modal';
  m.innerHTML = `<div class="ward-modal-box"><div class="ii-head"><b>${esc(t.name)} · ${won(des.width)}mm 견적</b><button aria-label="닫기">×</button></div>
    <table class="ward-quote"><thead><tr><th>품목</th><th>수량</th><th>단가</th><th>금액</th></tr></thead><tbody>${q.lines.map((l) => `<tr><td>${esc(l.name)}</td><td>${l.qty}</td><td>${won(l.unit)}</td><td>${won(l.unit * l.qty)}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td colspan="3">총 구매가 (판매가 + 시공비)</td><td>${won(q.total)}</td></tr></tfoot></table>
    <p class="ward-hint">가격 · 구성은 한샘몰 셀프 플래너 공개 데이터(2026-10-27 스냅샷) 기준입니다.</p></div>`;
  m.addEventListener('click', (e) => { if (e.target === m || (e.target as HTMLElement).closest('.ii-head button')) m.remove(); });
  document.body.append(m);
}

/* ───────── 떠 있는 메뉴 — 3D 에서 누른 부분 ───────── */
/** 3D 에서 붙박이장을 눌렀다 — 누른 물체 · 자리로 도어 · 서랍 · EP · 칸(문 열림) 메뉴. 그 밖(문 닫힌 몸통 · 써라운딩)은 떠 있는 메뉴 없음 */
export function pickWardPart(r: string, obj: THREE.Object3D | null, point: THREE.Vector3 | null) {
  rid = r; part = null;
  const w = ctx.wardObj(r), b = wardBuilt(w);
  if (!w || !b || !obj) { hidePart(); return; }
  let door: { slot: number; k: number } | null = null, drawer: number | null = null, ep: 'L' | 'R' | null = null;
  for (let o: THREE.Object3D | null = obj; o && o !== w; o = o.parent) {
    if (o.userData.wardExtra) { hidePart(); return; }   // ㄱ자 코너장 · 옆 벽 장 — 칸 · 도어 메뉴는 앞 장만
    if (!door && o.userData.doorRoot) door = { slot: o.userData.slot as number, k: o.userData.door as number };
    if (drawer == null && o.userData.drawerRoot) drawer = o.userData.slot as number;
    if (!ep && (o.name === 'ep-L' || o.name === 'ep-R')) ep = o.name === 'ep-L' ? 'L' : 'R';
    if (!ep && o.userData.epSide) ep = o.userData.epSide as 'L' | 'R';
  }
  let slot = -1;
  if (point) { const lx = b.root.worldToLocal(point.clone()).x; slot = b.slots.findIndex((s) => lx >= s.x0 - 0.002 && lx <= s.x1 + 0.002); }
  if (door) part = { kind: 'door', ...door };
  else if (drawer != null) part = { kind: 'drawer', slot: drawer };
  else if (ep) part = { kind: 'ep', side: ep };
  else if (slot >= 0 && ctx.isOpen(r)) part = { kind: 'slot', slot };
  reopenPart();
}
export function hidePart() {
  const box = $('#item-info');
  if (box.dataset.ward) { box.hidden = true; delete box.dataset.ward; box.onclick = null; }
}
/** 지금 고른 부분 메뉴를 (다시 지은) 장으로 다시 그린다 */
function reopenPart() {
  if (!rid || !part) { hidePart(); return; }
  const w = ctx.wardObj(rid), b = wardBuilt(w);
  if (!b) return;
  if (part.kind === 'door') { const p = part; const o = doorObj(b, p.slot, p.k); ctx.highlight(o ?? w); void doorMenu(rid, p.slot, p.k); }
  else if (part.kind === 'drawer') { const p = part; ctx.highlight(b.doors.find((x) => x.slot === p.slot && x.kind === 'DRAWER')?.obj ?? w); void drawerMenu(rid, p.slot); }
  else if (part.kind === 'slot') { const p = part; ctx.highlight(slotBox(b, p.slot)); void slotMenu(rid, p.slot); }
  else { const p = part; ctx.highlight(b.root.getObjectByName(p.side === 'L' ? 'ep-L' : 'ep-R') ?? w); void epMenu(rid, p.side); }
}
function doorObj(b: NonNullable<ReturnType<typeof wardBuilt>>, i: number, k: number): THREE.Object3D | null {
  let hit: THREE.Object3D | null = null;
  b.slots[i]?.group.traverse((o) => { if (!hit && o.userData.doorRoot && o.userData.door === k) hit = o; });
  return hit;
}
/** 칸 상자(월드) — 고른 칸 테두리 */
function slotBox(b: NonNullable<ReturnType<typeof wardBuilt>>, i: number): THREE.Box3 {
  const s = b.slots[i], out = new THREE.Box3(), v = new THREE.Vector3();
  b.root.updateMatrixWorld(true);
  for (const x of [s.x0, s.x1]) for (const y of [0, 2.4]) for (const z of [0, b.frontZ]) out.expandByPoint(v.set(x, y, z).applyMatrix4(b.root.matrixWorld));
  return out;
}
function partBox(title: string): HTMLElement {
  const box = $('#item-info');
  box.hidden = false; box.dataset.ward = '1'; delete box.dataset.op; delete box.dataset.mep;
  box.innerHTML = `<div class="ii-head"><b>${esc(title)}</b><button aria-label="닫기">×</button></div>`;
  box.querySelector('.ii-head button')!.addEventListener('click', () => { part = null; hidePart(); ctx.highlight(rid ? ctx.wardObj(rid) : null); });
  return box;
}
const sub = (t: string) => `<div class="ii-label">${t}</div>`;
const item = (on: boolean, html: string, data: string, disabled = false, title = '') => `<button class="ward-item${on ? ' on' : ''}" ${data}${disabled ? ' disabled' : ''}${title ? ` title="${esc(title)}"` : ''}>${html}</button>`;

/** 수납 액세서리 — 이 장 구성이 파는 것만. 그 칸에 자리가 없으면(트레이 = 선반 · 스카프걸이 = 여닫이 도어) 흐리게. 누르면 놓고 다시 누르면 뺀다(붙박이장 플래너 accSection) */
function accHtml(pl: Planner, des: WardDesign, b: NonNullable<ReturnType<typeof wardBuilt>>, i: number, door?: number) {
  const s = des.slots[i], ids = [...new Set(pl.plan(des.planId).accessories)].filter((id) => ACC_INFO[pl.c(id)?.code ?? '']?.on === (door == null ? 'slot' : 'door'));
  if (!ids.length) return '';
  const fit = (b.slots[i]?.group.userData.fit ?? {}) as Record<string, boolean>;
  const list = door == null ? s.acc ?? [] : s.doorAcc?.[door] ?? [];
  return sub('수납 액세서리') + ids.map((id) => {
    const c = pl.c(id), info = ACC_INFO[c.code ?? '']!, on = list.includes(id);
    const ok = on || (door == null ? !!fit[info.kind] : pl.type(des.typeId).doorType !== 'SLIDING');
    const cap = door == null ? (b.slots[i]?.group.userData.trayCap as Record<string, number> | undefined)?.[info.kind] : undefined;
    const part2 = ok && cap != null && cap > 0 && cap < 4 ? `<br><small class="acc-no">4개 중 ${cap}개만 들어가요(선반이 모자라요)</small>` : '';
    return item(on, `<img src="${img(c.detailImg ?? c.thumb)}" alt=""><span>${esc(info.name)}${ok ? part2 : `<br><small class="acc-no">이 칸엔 ${esc(info.need)}이 없어요</small>`}</span><small>${on ? '빼기' : '+' + won(c.price) + '원'}</small>`, `data-acc="${id}"${door != null ? ` data-door="${door}"` : ''}`, !ok);
  }).join('');
}
function accClick(pl: Planner, des: WardDesign, i: number, btn: HTMLElement): boolean {
  if (!btn.dataset.acc) return false;
  const id = +btn.dataset.acc, door = btn.dataset.door != null ? +btn.dataset.door : undefined, s = des.slots[i];
  const list = door == null ? s.acc ?? [] : s.doorAcc?.[door] ?? [];
  const kind = (x: number) => ACC_INFO[pl.c(x)?.code ?? '']?.kind, tray = (k?: string) => k === 'trayL' || k === 'trayS';
  const on = list.includes(id);
  // 트레이 대 · 소는 한 칸에 하나만(같은 선반 자리)
  const next = on ? list.filter((x) => x !== id) : [...list.filter((x) => !(tray(kind(id)) && tray(kind(x)))), id];
  if (door == null) s.acc = next; else (s.doorAcc ??= [])[door] = next;
  return true;
}

/** 도어 메뉴 — 바꿀 범위(선택한 도어만 / 전체 교체) · 색 · 도어 액세서리 */
async function doorMenu(r: string, i: number, k: number) {
  const c = await cur(r), b = wardBuilt(ctx.wardObj(r));
  if (!c || !b || rid !== r) return;
  const { pl, des } = c, t = pl.type(des.typeId), s = des.slots[i], dc = pl.doorsFor(des, i)[k];
  if (!s || !dc) { hidePart(); return; }
  const side = dc.loc === 'LEFT' || dc.loc === 'IN_LEFT' ? '왼쪽 ' : dc.loc === 'RIGHT' || dc.loc === 'IN_RIGHT' ? '오른쪽 ' : '';
  const box = partBox(`${i + 1}번째 칸 ${side}도어`);
  const avail = new Set(pl.doorPool(des, i).filter((x) => x.loc === dc.loc).map((x) => x.doorColorId));
  const inherit = s.doorColorId ?? des.doorColorId, eff = s.doors?.[k] ?? inherit;
  const allSame = des.slots.every((x) => x.doorColorId == null && !x.doors?.some((v) => v != null));
  const one = doorScope === 'one';
  box.insertAdjacentHTML('beforeend', `<div class="ward-seg">${([['one', '선택한 도어만'], ['all', '전체 교체']] as const).map(([v, l]) => `<button class="btn-mini${doorScope === v ? '' : ' light'}" data-scope="${v}">${l}</button>`).join('')}</div>`
    + (one ? t.doorColors.filter((x) => avail.has(x.id)) : t.doorColors).map((cc) => item(one ? eff === cc.id : allSame && des.doorColorId === cc.id, `<img src="${img(cc.image)}" alt=""><span>${esc(cc.lineup)} ${esc(cc.name)}</span>`, `data-color="${cc.id}"`)).join('')
    + accHtml(pl, des, b, i, k));
  box.onclick = (e) => {
    if (!box.dataset.ward) return;   // 부엌 장 정보로 바뀐 뒤엔 아무것도 안 한다
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!btn || btn.disabled) return;
    if (btn.dataset.scope) { doorScope = btn.dataset.scope as 'one' | 'all'; void doorMenu(r, i, k); return; }
    if (btn.dataset.color) {
      const id = +btn.dataset.color;
      if (doorScope === 'one') (s.doors ??= [])[k] = id === inherit ? null : id;
      else { des.doorColorId = id; des.slots.forEach((x) => { x.doorColorId = null; x.doors = undefined; }); }
      save(r, des); return;
    }
    if (accClick(pl, des, i, btn)) save(r, des);
  };
}

/** 서랍 메뉴 — 앞판 색(외부서랍형은 앞판 색마다 몸통이 따로) · 서랍 구성(1 · 2 · 3단, 슬림, 멀티) */
async function drawerMenu(r: string, i: number) {
  const c = await cur(r);
  if (!c || rid !== r) return;
  const { pl, des } = c, t = pl.type(des.typeId), s = des.slots[i];
  if (!s) { hidePart(); return; }
  const def = pl.slotDef(des, s.slotSeq), me = pl.c(pl.bodyFor(des, i).id);
  const box = partBox(`${i + 1}번째 칸 서랍 · ${me.name}`);
  const pool = [...def.bodies, ...pl.typeEntries(des.typeId).values()];
  const variants = pool.filter((x, k) => pool.findIndex((y) => y.id === x.id) === k && pl.c(x.id).name === me.name && pl.c(x.id).w === me.w);
  const colorIds = [...new Set(variants.flatMap((x) => x.doors.map((id) => pl.c(id)?.doorColorId)))].filter((x): x is number => x != null);
  let html = '';
  if (variants.length > 1 && colorIds.length > 1) {
    html += sub('서랍 앞판 색') + [null, ...t.doorColors.filter((x) => colorIds.includes(x.id))].map((cc) => item((s.drawerColorId ?? null) === (cc?.id ?? null), cc ? `<img src="${img(cc.image)}" alt=""><span>${esc(cc.lineup)} ${esc(cc.name)}</span>` : '<span>도어 색과 같게</span>', `data-dcolor="${cc?.id ?? ''}"`)).join('');
  }
  const seen = new Set<string>();
  const kinds = pool.filter((x) => { const cc = pl.c(x.id), key = cc.name + '|' + cc.w; if (cc.w !== me.w || !/서랍|파우더/.test(cc.name) || seen.has(key)) return false; seen.add(key); return true; });
  if (kinds.length > 1) html += sub('서랍 구성') + kinds.map((x) => { const cc = pl.c(x.id), diff = cc.price - me.price; return item(cc.name === me.name && cc.w === me.w, `<img src="${img(cc.thumb)}" alt=""><span>${esc(cc.name)}</span><small>${diff === 0 ? '' : (diff > 0 ? '+' : '') + won(diff) + '원'}</small>`, `data-body="${x.id}"`); }).join('');
  if (!html) html = '<p class="ward-hint">이 서랍은 바꿀 수 있는 앞판 색 · 구성이 없어요.</p>';
  box.insertAdjacentHTML('beforeend', html);
  box.onclick = (e) => {
    if (!box.dataset.ward) return;   // 부엌 장 정보로 바뀐 뒤엔 아무것도 안 한다
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!btn || btn.disabled) return;
    if (btn.dataset.dcolor != null) { s.drawerColorId = btn.dataset.dcolor ? +btn.dataset.dcolor : null; save(r, des); return; }
    if (btn.dataset.body) { s.bodyId = +btn.dataset.body; save(r, des); }
  };
}

/** 칸 메뉴(문을 연 채 칸을 눌러) — 순서 · 칸 액세서리 · 칸 폭 · 몸통(같은 폭 · 종류별, 값 차이) */
async function slotMenu(r: string, i: number) {
  const c = await cur(r), b = wardBuilt(ctx.wardObj(r));
  if (!c || !b || rid !== r) return;
  const { pl, des } = c, n = des.slots.length, s = des.slots[i];
  if (!s) { hidePart(); return; }
  const me = pl.c(pl.bodyFor(des, i).id), def = pl.slotDef(des, s.slotSeq);
  const box = partBox(`${i + 1}번째 칸 · ${me.name}`);
  let html = `<div class="ward-seg"><button class="btn-mini light" data-mv="${i - 1}"${i > 0 ? '' : ' disabled'}>◀ 왼쪽으로</button><button class="btn-mini light" data-mv="${i + 1}"${i < n - 1 ? '' : ' disabled'}>오른쪽으로 ▶</button></div>`;
  html += accHtml(pl, des, b, i);
  html += sub('칸 폭') + `<div class="ward-seg">${pl.slotWidths(des, i).map(({ w, fits }) => `<button class="btn-mini${w === me.w ? '' : ' light'}" data-sw="${w}"${!fits && w !== me.w ? ' disabled' : ''} title="${fits ? `${w}mm 몸통으로` : '설치 폭을 넘거나 양옆 마감이 너무 커져요'}">${w}</button>`).join('')}</div>`;
  const groups = new Map<string, number[]>(), seen = new Set<string>();
  [...def.bodies.filter((x) => pl.c(x.id).w === me.w), ...pl.bodiesOfWidth(des, i, me.w).map((id) => ({ id }))].forEach((x) => {
    const cc = pl.c(x.id), key = cc.name + '|' + cc.w;
    if (seen.has(key)) return; seen.add(key);
    const g = pl.bodyCategory(cc.name); groups.set(g, [...(groups.get(g) ?? []), x.id]);
  });
  for (const [g, ids] of groups) html += sub(esc(g)) + ids.map((id) => { const cc = pl.c(id), diff = cc.price - me.price; return item(cc.name === me.name && cc.w === me.w, `<img src="${img(cc.thumb)}" alt=""><span>${esc(cc.name)}</span><small>${diff === 0 ? '' : (diff > 0 ? '+' : '') + won(diff) + '원'}</small>`, `data-body="${id}"`); }).join('');
  box.insertAdjacentHTML('beforeend', html);
  box.onclick = (e) => {
    if (!box.dataset.ward) return;   // 부엌 장 정보로 바뀐 뒤엔 아무것도 안 한다
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!btn || btn.disabled) return;
    if (btn.dataset.mv) {
      // 칸 순서 — 사이 칸은 한 칸씩 밀린다. 자리 규격(slotSeq)은 자리에 남긴다
      const to = +btn.dataset.mv, ss = des.slots, seqs = ss.map((x) => x.slotSeq);
      const [m] = ss.splice(i, 1); ss.splice(to, 0, m); ss.forEach((x, k) => (x.slotSeq = seqs[k]));
      part = { kind: 'slot', slot: to }; save(r, des); return;
    }
    if (btn.dataset.sw) {
      const w = +btn.dataset.sw, ids = pl.bodiesOfWidth(des, i, w);
      const same = ids.find((id) => pl.bodyCategory(pl.c(id).name) === pl.bodyCategory(me.name));
      s.bodyId = same ?? ids[0]; s.doors = undefined; s.drawerColorId = null;
      save(r, des); return;
    }
    if (btn.dataset.body) { s.bodyId = +btn.dataset.body; save(r, des); return; }
    if (accClick(pl, des, i, btn)) save(r, des);
  };
}

/** EP 메뉴 — 장 옆이 벽이 아니라 드러난 쪽 마감. 일반 / 거울(일반 EP 바깥 면에 거울을 덧댄 것) */
async function epMenu(r: string, side: 'L' | 'R') {
  const c = await cur(r);
  if (!c || rid !== r) return;
  const { des } = c, key = side === 'L' ? 'epMirrorL' : 'epMirrorR', on = !!des.options[key];
  const box = partBox(`${side === 'L' ? '왼쪽' : '오른쪽'} EP`);
  box.insertAdjacentHTML('beforeend', `<p class="ward-hint">장 옆이 벽이 아니라 드러난 쪽 마감</p><div class="ward-seg"><button class="btn-mini${on ? ' light' : ''}" data-mir="0">일반 EP</button><button class="btn-mini${on ? '' : ' light'}" data-mir="1">거울 EP</button></div>
    <p class="ward-hint">거울 EP 는 일반 EP 바깥 면에 거울을 덧댄 것이에요. 카탈로그에 거울 EP 상품이 없어 견적은 일반 EP 가격 그대로예요(거울 가공비 별도).</p>`);
  box.onclick = (e) => {
    if (!box.dataset.ward) return;   // 부엌 장 정보로 바뀐 뒤엔 아무것도 안 한다
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-mir]');
    if (!btn) return;
    des.options = { ...des.options, [key]: btn.dataset.mir === '1' };
    save(r, des);
  };
}

/* ───────── 말로 배치 — 붙박이장을 고른 동안 아래 입력줄 ───────── */
export const WARD_EXAMPLES = ['수납이 많았으면 좋겠어', '난 긴 옷이 많아서 긴 옷장들이 필요해', '침구류 넣는 곳과 옷을 같이 보관하게 해줘', '서랍 위주로, 긴 옷은 없어도 돼', '셔츠랑 정장을 많이 걸어야 해', '슬라이딩 도어로 깔끔하게'];
let lastAsk: { r: string; text: string; base: WardDesign; variant: number } | null = null;
/** 문장 → 칸 구성(붙박이장 플래너 arrange). 같은 말을 다시 하면 다음 안. 결과 설명(HTML)을 돌려준다 */
export async function wardPrompt(r: string, text: string): Promise<string> {
  const c = await cur(r);
  if (!c) return '<em>이 방에는 붙박이장 자리가 없습니다</em>';
  if (lastAsk && lastAsk.r === r && lastAsk.text === text) lastAsk.variant++;
  else lastAsk = { r, text, base: structuredClone(c.des), variant: 0 };
  const a = arrange(c.pl, lastAsk.base, text, lastAsk.variant);
  const des: WardDesign = { ...structuredClone(a.design), wear: text };
  part = null; hidePart();
  save(r, des, { width: des.width });
  return `<div class="read">${a.read.length ? a.read.map((x) => `<span>${esc(x)}</span>`).join('') : '<span>특별한 요구를 못 찾아 한샘 기본 구성에 가깝게</span>'}<b class="variant">제안 ${a.index + 1} / ${a.count}${a.count > 1 ? ' · 다시 누르면 다른 구성' : ''}</b></div>`
    + `<ol>${a.lines.map((l) => `<li>${esc(l.replace(/^\d+번째 칸 · /, ''))}</li>`).join('')}</ol>`
    + (a.switched ? `<p class="switched">${esc(a.switched)}</p>` : '') + a.missing.map((m) => `<p class="miss">${esc(m)}</p>`).join('');
}

export function initWardUi(c: WardCtx) {
  ctx = c;
  $('#ward-panel').addEventListener('click', (e) => void panelClick(e));
  $('#ward-panel').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') ($('#ward-panel').querySelector('[data-wsize]') as HTMLButtonElement | null)?.click(); });
}
/** 붙박이장 고르기를 풀었다 */
export function unpickWard() { rid = null; part = null; hidePart(); }
export type { WardSpot };
