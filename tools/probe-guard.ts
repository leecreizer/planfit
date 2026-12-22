// 그리기 보호 — (1) 준비된 적 없는 그리기 단위를 버려도 공용 묶음의 사용 횟수가 줄지 않는다(render/prep guardBindings) · (2) 그리다 예외가 나면 렌더러 상태를 되돌린다(render/guard)
import { guardBindings } from '../src/render/prep';
import { guarded } from '../src/render/guard';
let n = 0, bad = 0;
const ok = (c: boolean, what: string) => { n++; if (!c) { bad++; console.log('  어긋남:', what); } };

// three Bindings 와 같은 셈 — 준비할 때 +1, 버릴 때 -1, 0 이면 버퍼를 지운다
const data = new Map<unknown, { initialized?: boolean; used?: number }>(), shared = { alive: true, used: 0 };
const b = {
  get(o: unknown) { let d = data.get(o); if (!d) data.set(o, (d = {})); return d; },
  delete(o: unknown) { data.delete(o); },
  init(o: unknown) { this.get(o).initialized = true; shared.used++; },
  deleteForRender(o: unknown) { if (--shared.used === 0) shared.alive = false; this.delete(o); },
};
const r1 = { _bindings: b }; guardBindings(r1); guardBindings(r1);   // 두 번 걸어도 한 번
const real = {}, skipped = {}; b.init(real); b.get(skipped);
b.deleteForRender(skipped);
ok(shared.alive && shared.used === 1, '준비 안 된 단위를 버리자 쓰는 버퍼가 지워짐'); ok(!data.has(skipped), '준비 안 된 단위 자료가 남음');
b.deleteForRender(real);
ok(!shared.alive && shared.used === 0, '준비된 단위를 버려도 버퍼가 안 지워짐');

const make = () => {
  const s = { rt: 'screen' as unknown, face: 0, mip: 0, mrt: null as unknown };
  return { toneMapping: 4, outputColorSpace: 'srgb', autoClear: true, opaque: true, transparent: true, lighting: 'L', contextNode: 'C', _callDepth: -1, _currentRenderContext: null as unknown, xr: { enabled: true }, _nodes: { nodeFrame: { renderId: 7 } },
    getRenderTarget: () => s.rt, getActiveCubeFace: () => s.face, getActiveMipmapLevel: () => s.mip, getMRT: () => s.mrt, setMRT: (m: unknown) => { s.mrt = m; }, setRenderTarget: (t: unknown, f = 0, m = 0) => { s.rt = t; s.face = f; s.mip = m; } };
};
const snap = (r: ReturnType<typeof make>) => JSON.stringify([r.toneMapping, r.outputColorSpace, r.autoClear, r.opaque, r.lighting, r.contextNode, r._callDepth, r._currentRenderContext, r.xr.enabled, r._nodes.nodeFrame.renderId, r.getRenderTarget(), r.getActiveCubeFace(), r.getMRT()]);
const mess = (r: ReturnType<typeof make>) => { r.toneMapping = 0; r.outputColorSpace = 'linear'; r.autoClear = false; r.opaque = false; r._callDepth++; r._currentRenderContext = { id: 10 }; r.xr.enabled = false; r._nodes.nodeFrame.renderId = 99; r.setRenderTarget('pass', 3, 1); r.setMRT({ output: 1 }); };
const r = make(), s0 = snap(r), scene = { name: 'S', overrideMaterial: null as unknown }, camera = { layers: { mask: 1 } };
let thrown = '', undone = 0;
try { guarded(r, { scene, camera, undo: () => { undone++; } }, () => { mess(r); scene.name = 'pass'; scene.overrideMaterial = {}; camera.layers.mask = 9; throw new Error('writeBuffer'); }); } catch (e) { thrown = (e as Error).message; }
ok(thrown === 'writeBuffer', '예외를 삼킴'); ok(snap(r) === s0, `상태가 남음 ${snap(r)}`); ok(scene.name === 'S' && scene.overrideMaterial === null && camera.layers.mask === 1, '장면 · 카메라가 남음'); ok(undone === 1, '더 되돌릴 것을 안 부름');
const r2 = make(); ok(guarded(r2, {}, () => { r2.toneMapping = 2; return 5; }) === 5 && r2.toneMapping === 2, '예외가 없는데 상태를 건드림');
console.log(`그리기 보호 확인 ${n} · 어긋남 ${bad}`);
process.exit(0);
