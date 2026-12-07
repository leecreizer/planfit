// 도면 불러오기 — 평면도 그림을 올리면 도면 생성기(옆 폴더 floorplan)의 읽기를 부엌 플래너 안에서 그대로 돌려 집을 만든다.
// 순서는 도면 생성기와 같다: 그림 처리(벽 · 눈금 · 글자 덩어리 · 흰 상자, scanPlan) → 번호 표시 그림(markImage) → AI 분류(치수 숫자 · 방 이름 · 상판 · 냉장고,
// /api/ai 중계) → 집 정보(buildHouse). 코드는 전부 @floorplan 에서 가져온다(사본 없음 — 도면 생성기를 고치면 여기도 바뀐다).
// 사용자 2026-11-18 「도면 업로드하면 도면생성기로 도면 생성해서 공간만든 곳에 부엌 배치」 · 「도면 생성기랑 합쳐야 된다는 얘기야」
import { scanPlan } from '@floorplan/planread/index';
import { labelRequest, parseAiLabels, type AiLabels, type AiProvider } from '@floorplan/planread/ai';
import { markImage } from '@floorplan/planread/mark';
import type { HouseInfo } from './house';
import { buildScaled } from './houseScale';
import { withDoorStyles } from './houseDoorStyle';

export interface PlanRead { house: HouseInfo; img: string; warnings: string[] }
/** 작업자로 읽기 — raw = 그림 처리로 만든 집(벽 · 문 · 창 · 방, 바로 3D 로 세울 수 있다) · done = 부엌 쪽 그림 읽기(방 종류 · 주방 · 싱크 · 쿡탑 · 설비 공간 · 욕실)까지 끝난 집 */
export interface PlanJob { raw: HouseInfo; img: string; warnings: string[]; done: Promise<{ house: HouseInfo; notes: string[] }> }

/** 파일 → data URL */
const dataUrlOf = (f: Blob) => new Promise<string>((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => bad(r.error); r.readAsDataURL(f); });
/** 그림 → 픽셀(화면 뒤 탭에서도 끝나게 onload + 시간 제한) */
async function pixelsOf(src: string): Promise<{ w: number; h: number; data: Uint8ClampedArray }> {
  const im = new Image();
  await new Promise<void>((ok, bad) => { const tm = setTimeout(() => bad(new Error('그림을 열지 못했습니다')), 15000); im.onload = () => { clearTimeout(tm); ok(); }; im.onerror = () => { clearTimeout(tm); bad(new Error('그림을 열지 못했습니다')); }; im.src = src; });
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  return { w: d.width, h: d.height, data: d.data };
}
/** 픽셀 → png base64(AI 에 보낼 번호 표시 그림) */
function pngOf(px: { w: number; h: number; data: Uint8ClampedArray }): string {
  const c = document.createElement('canvas'); c.width = px.w; c.height = px.h;
  c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(px.data), px.w, px.h), 0, 0);
  return c.toDataURL('image/png').split(',')[1];
}
/** AI 고르기 — 개발 서버에 키가 있는 곳. 앞 모델이 막히면(사용량 초과 429 · 붐빔 503 · 없어진 모델 404) 다음 모델로.
 *  첫째는 도면 생성기 기본과 같은 Gemini 2.5 Flash. 2026-11-18 시험에서 2.5 Flash 가 그림 요청에 429 · 503 만 내 23장 중 22장이 주방을 못 찾음 */
type Ai = { provider: AiProvider; model: string };
async function aiChain(): Promise<Ai[]> {
  try {
    const r = await fetch('/api/ai'); if (!r.ok) return [];
    const p = (await r.json() as { providers?: Record<string, boolean> }).providers ?? {};
    const out: Ai[] = [];
    if (p.gemini) out.push(...['gemini-2.5-flash', 'gemini-3-flash-preview', 'gemini-3.5-flash'].map((model) => ({ provider: 'gemini' as AiProvider, model })));
    if (p.claude) out.push({ provider: 'claude', model: 'claude-sonnet-5-5' });
    if (p.gpt) out.push({ provider: 'gpt', model: 'gpt-4.1' });
    return out;
  } catch { return []; /* 중계 없음(정적 배포) */ }
}
/** 다음 모델로 넘어갈 실패인가 — 사용량 · 붐빔 · 모델 없음 · 서버 오류 */
const retryable = (msg: string) => /^(429|5\d\d|404)\b/.test(msg.trim());

/** 평면도 그림 파일 → 집. step 은 진행 알림(화면 상태 줄) */
/** useAi — AI 로 도면 글자(방 이름 · 치수 숫자)를 읽을지. 기본은 쓰지 않는다: 방 종류 · 주방 자리는 부엌 플래너가 그림에서 가린다(houseGuess).
 *  사용자 2026-11-19 「우선 AI없이 진행가능한 방법으로 … 기본은 사용 안하는거야」 */
export async function readPlanFile(file: Blob, step: (s: string) => void, useAi = false): Promise<PlanRead> {
  const img = await dataUrlOf(file);
  step('도면 그림 처리 중 — 벽 · 글자 · 상자 찾기');
  const px = await pixelsOf(img);
  await new Promise((r) => setTimeout(r, 30));   // 상태 줄이 먼저 그려지게
  const scan = scanPlan(px);
  const warnings: string[] = [];
  let ai: AiLabels = { dims: [], texts: {}, boxes: {} };
  const chain = useAi ? await aiChain() : [];
  if (!useAi) { /* AI 없이 — 알림 없음 */ }
  else if (!chain.length) warnings.push('AI 중계가 없어 치수 숫자 · 방 이름 없이 만들었습니다 — 도면 편집의 「전용면적 맞추기」 · 공간 이름으로 고쳐 주세요');
  else {
    const marked = pngOf(markImage(px, scan.texts, scan.boxes.map((b) => b.box)));
    const fails: string[] = [];
    for (const who of chain) {
      step(`도면 읽는 중 — AI(${who.model})가 치수 · 방 이름 · 상판을 고르는 중${fails.length ? ` (앞 모델 실패 ${fails.length})` : ''}`);
      // 응답이 90초 넘게 없으면 끊고 다음 모델로 — 시간 제한이 없어 AI 가 멈추면 불러오기가 끝없이 멈췄다(2026-11-19 시험에서 10분 넘게 멈춤)
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 90000);
      try {
        const r = await fetch('/api/ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(labelRequest({ mime: 'image/png', data: marked }, who)), signal: ac.signal });
        const j = await r.json() as { text?: string; error?: string };
        if (!j.text) throw new Error(j.error ?? `${r.status}`);
        ai = parseAiLabels(j.text);
        if (fails.length) warnings.push(`AI ${fails.join(' · ')} — ${who.model} 로 읽었습니다`);
        fails.length = 0;
        break;
      } catch (e) {
        const timedOut = ac.signal.aborted, msg = timedOut ? '응답 없음 90초' : String((e as Error).message ?? e);
        fails.push(`${who.model} 실패(${msg.split('\n')[0].slice(0, 40)})`);
        if (!timedOut && !retryable(msg)) break;
      } finally { clearTimeout(tm); }
    }
    if (fails.length) warnings.push(`AI 읽기 실패 — ${fails.join(' · ')}. 치수 숫자 · 방 이름 없이 만들었습니다. 도면 편집으로 고쳐 주세요`);
  }
  step('집 만드는 중');
  const b = withDoorStyles(buildScaled(scan, ai, px), px);   // 치수 없는 도면은 주방 상판 깊이(600mm)로 축척을 고쳐 다시 만든다(houseScale)
  return { house: b.house, img, warnings: [...warnings, ...b.warnings] };
}

/** AI 로 도면 글자 읽기 — 번호 표시 그림을 차례로 모델에 보낸다. 실패 알림은 warnings 에 */
async function askAi(marked: string, step: (s: string) => void, warnings: string[]): Promise<AiLabels> {
  let ai: AiLabels = { dims: [], texts: {}, boxes: {} };
  const chain = await aiChain();
  if (!chain.length) { warnings.push('AI 중계가 없어 치수 숫자 · 방 이름 없이 만들었습니다 — 도면 편집의 「전용면적 맞추기」 · 공간 이름으로 고쳐 주세요'); return ai; }
  const fails: string[] = [];
  for (const who of chain) {
    step(`도면 읽는 중 — AI(${who.model})가 치수 · 방 이름 · 상판을 고르는 중${fails.length ? ` (앞 모델 실패 ${fails.length})` : ''}`);
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 90000);
    try {
      const r = await fetch('/api/ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(labelRequest({ mime: 'image/png', data: marked }, who)), signal: ac.signal });
      const j = await r.json() as { text?: string; error?: string };
      if (!j.text) throw new Error(j.error ?? `${r.status}`);
      ai = parseAiLabels(j.text);
      if (fails.length) warnings.push(`AI ${fails.join(' · ')} — ${who.model} 로 읽었습니다`);
      fails.length = 0;
      break;
    } catch (e) {
      const timedOut = ac.signal.aborted, msg = timedOut ? '응답 없음 90초' : String((e as Error).message ?? e);
      fails.push(`${who.model} 실패(${msg.split('\n')[0].slice(0, 40)})`);
      if (!timedOut && !retryable(msg)) break;
    } finally { clearTimeout(tm); }
  }
  if (fails.length) warnings.push(`AI 읽기 실패 — ${fails.join(' · ')}. 치수 숫자 · 방 이름 없이 만들었습니다. 도면 편집으로 고쳐 주세요`);
  return ai;
}

/** 평면도 그림 파일 → 집, 작업자에서(화면이 멈추지 않는다). 집이 나오는 대로 돌려주고(raw) 부엌 쪽 읽기는 done 으로 이어진다.
 *  작업자를 못 띄우면(옛 브라우저 등) 던진다 — 부르는 쪽이 readPlanFile(화면 스레드)로 간다 */
let planWorker: Worker | null = null, planSeq = 0;
/** onPreview — AI 를 쓸 때, AI 답을 기다리는 동안 세울 미리 보기 집(AI 없이 만든 것 · 축척은 AI 집과 다를 수 있다) */
export async function startPlanRead(file: Blob, step: (s: string) => void, useAi = false, onPreview?: (h: HouseInfo) => void): Promise<PlanJob> {
  const img = await dataUrlOf(file);
  step('도면 그림 처리 중 — 벽 · 글자 · 상자 찾기');
  const px = await pixelsOf(img);
  planWorker ??= new Worker(new URL('./planRead.worker.ts', import.meta.url), { type: 'module' });
  const w = planWorker, id = ++planSeq, warnings: string[] = [];
  type Out = import('./planRead.worker').PlanOut;
  // 단계별 답을 기다린다 — 오류 · 작업자 죽음은 그 단계에서 던진다
  const waiters = new Map<string, { ok: (m: Out) => void; bad: (e: Error) => void }>();
  const wait = <K extends Out['stage']>(stage: K) => new Promise<Extract<Out, { stage: K }>>((ok, bad) => waiters.set(stage, { ok: ok as (m: Out) => void, bad }));
  const fail = (e: Error) => { for (const q of waiters.values()) q.bad(e); waiters.clear(); };
  w.onmessage = (ev: MessageEvent<Out>) => { const m = ev.data; if (m.id !== id) return; if (m.stage === 'error') { fail(new Error(m.error)); return; } const q = waiters.get(m.stage); if (q) { waiters.delete(m.stage); q.ok(m); } };
  w.onerror = (ev) => { planWorker = null; try { w.terminate(); } catch { /* 이미 죽음 */ } fail(new Error(ev.message || '도면 읽기 작업자 오류')); };
  const scanned = wait('scan');
  w.postMessage({ id, op: 'scan', px: { w: px.w, h: px.h, data: useAi ? new Uint8ClampedArray(px.data) : px.data }, marks: useAi });
  const sc = await scanned;
  let ai: AiLabels = { dims: [], texts: {}, boxes: {} };
  if (useAi && onPreview) {
    // AI 답을 기다리는 동안 — 작업자가 AI 없이 만든 집을 먼저 돌려준다(AI 요청과 함께 진행)
    const pre = wait('preview');
    w.postMessage({ id, op: 'preview' });
    pre.then((m) => onPreview(m.house)).catch(() => { /* 미리 보기는 없어도 된다 */ });
  }
  if (useAi) ai = await askAi(pngOf(markImage(px, sc.texts as Parameters<typeof markImage>[1], sc.boxes as Parameters<typeof markImage>[2])), step, warnings);
  step('집 만드는 중');
  const housed = wait('house'), read = wait('read');
  read.catch(() => { /* 부르는 쪽이 done 에서 받는다 — 여기서 안 받으면 처리 안 된 거부로 뜬다 */ });
  w.postMessage({ id, op: 'build', ai });
  const hs = await housed;
  return { raw: hs.house, img, warnings: [...warnings, ...hs.warnings], done: read.then((m) => ({ house: m.house, notes: m.notes })) };
}
