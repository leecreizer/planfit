// 성능 기록 — 개발 서버 전용. 5초마다 「프레임이 얼마나 걸렸고 어디에 썼나」를 개발 서버(.devlog/client.log, kind 'perf')로 보낸다.
// 사용자 2026-12-02 「노트북에서 실행해서 성능확인 가능하도록 로그 찍어서 최적화 방법 찾아봐」 — 노트북은 이 PC 에 원격 접속해 쓴다.
//   화면 쪽은 이 기록, PC · 원격 쪽은 tools/perf-system.ps1(.devlog/system.log). 둘을 tools/perf-report.mjs 가 시각으로 맞춰 읽는다.
// 담는 것
//   · 프레임: 그리기 순환 호출 간격(ms) 가운데 · 95% · 최대, 실제로 그린 장 수, 순환 한 번에 쓴 CPU 시간
//   · 구간: perfSec(이름, ms) 로 모은 구간별 합계(scene.frame 안 — 벽 숨김 · 환경맵 · 그리기 · 이름표 …)
//   · 긴 작업: 50ms 넘게 화면 스레드를 막은 일(longtask) · 긴 애니메이션 프레임(LoAF)의 스크립트 출처(함수 · 파일)
//   · GPU: 주소에 ?gputime 이 있으면 그리기 한 장의 GPU 시간(타임스탬프 쿼리)
//   · 메모리 · 화면 크기 · 품질 단계 · 해상도 배율 · 최근 동작
// 배포본(build)에서는 아무 일도 안 한다
import { devlog, recentActs } from './devlog';

const ON = import.meta.env.DEV;
const WINDOW_MS = 5000;

/** 구간별 시간 합계(이번 5초) */
const sec = new Map<string, { ms: number; n: number; max: number }>();
/** 구간 시간 더하기 — 그리기 순환 안 무거운 곳에서 부른다 */
export function perfSec(name: string, ms: number) {
  if (!ON) return;
  const s = sec.get(name);
  if (s) { s.ms += ms; s.n++; if (ms > s.max) s.max = ms; } else sec.set(name, { ms, n: 1, max: ms });
}

type StageLike = {
  quality?: string; mode?: string;
  renderer: { info?: { render?: { drawCalls?: number; triangles?: number; timestamp?: number }; frame?: number }; domElement: HTMLCanvasElement; resolveTimestampsAsync?: (t?: string) => Promise<unknown> };
  resInfo?: () => { scale: number; motion: number; ceil: number; base: number; shed: boolean };
};

const pct = (v: number[], p: number) => (v.length ? v[Math.min(v.length - 1, Math.floor(v.length * p))] : 0);
const r1 = (x: number) => Math.round(x * 10) / 10;

/** 기록 시작 — stage.frame 을 감싸 순환 간격 · CPU 시간을 재고, 5초마다 보낸다 */
export function startPerfLog(stage: StageLike) {
  if (!ON) return;
  const st = stage as unknown as { frame: () => void; renders: number };
  const gpuOn = new URLSearchParams(location.search).has('gputime');
  let ticks: number[] = [], cpu: number[] = [], lastTick = 0, renders0 = st.renders ?? 0, gpu: number[] = [];
  let resolving = false;
  const orig = st.frame.bind(stage);
  st.frame = () => {
    const t0 = performance.now();
    if (lastTick) ticks.push(t0 - lastTick);
    lastTick = t0;
    const before = st.renders;
    orig();
    const t1 = performance.now();
    if (st.renders !== before) {
      cpu.push(t1 - t0);
      // GPU 시간 — 열 장에 한 번 모아 읽는다(매 장 읽으면 그 자체가 기다림이 된다)
      if (gpuOn && !resolving && st.renders % 10 === 0 && stage.renderer.resolveTimestampsAsync) {
        resolving = true;
        void stage.renderer.resolveTimestampsAsync('render').then(() => { const g = stage.renderer.info?.render?.timestamp; if (typeof g === 'number' && g > 0) gpu.push(g); }).catch(() => undefined).finally(() => { resolving = false; });
      }
    }
  };

  // 긴 작업 · 긴 애니메이션 프레임(크롬 123+) — 무엇이 화면 스레드를 막았나
  let longN = 0, longMs = 0, longMax = 0;
  const scripts = new Map<string, { ms: number; n: number }>();
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { longN++; longMs += e.duration; if (e.duration > longMax) longMax = e.duration; } }).observe({ type: 'longtask', buffered: false });
  } catch { /* 지원 안 함 */ }
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries() as unknown as { duration: number; scripts?: { duration: number; invoker?: string; sourceFunctionName?: string; sourceURL?: string; sourceCharPosition?: number }[] }[]) {
        for (const s of e.scripts ?? []) {
          if (s.duration < 20) continue;
          const file = (s.sourceURL ?? '').replace(/^https?:\/\/[^/]+\//, '').replace(/\?.*$/, '');
          const k = `${s.sourceFunctionName || '(이름 없음)'} @ ${file}${s.sourceCharPosition != null && s.sourceCharPosition >= 0 ? ':' + s.sourceCharPosition : ''} ← ${s.invoker ?? ''}`.slice(0, 220);
          const x = scripts.get(k);
          if (x) { x.ms += s.duration; x.n++; } else scripts.set(k, { ms: s.duration, n: 1 });
        }
      }
    }).observe({ type: 'long-animation-frame', buffered: false });
  } catch { /* 지원 안 함 */ }

  let heap0 = 0, idleSent = 0;
  setInterval(() => {
    const now = performance.now();
    const rendered = st.renders - renders0;
    renders0 = st.renders;
    const busy = rendered > 0 || longN > 0;
    // 쉬는 동안은 30초에 한 번만(기록이 쌓이지 않게)
    if (!busy && now - idleSent < 30000) { ticks = []; cpu = []; gpu = []; sec.clear(); return; }
    if (!busy) idleSent = now;
    const t = [...ticks].sort((a, b) => a - b), c = [...cpu].sort((a, b) => a - b), g = [...gpu].sort((a, b) => a - b);
    const heap = Math.round(((performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? 0) / 1e6);
    const cv = stage.renderer.domElement;
    const secs = [...sec.entries()].sort((a, b) => b[1].ms - a[1].ms).slice(0, 12).map(([k, v]) => [k, r1(v.ms), v.n, r1(v.max)]);
    const top = [...scripts.entries()].sort((a, b) => b[1].ms - a[1].ms).slice(0, 6).map(([k, v]) => [k, Math.round(v.ms), v.n]);
    devlog('perf', {
      win: WINDOW_MS / 1000,
      vis: document.visibilityState,
      // 순환 간격(화면 주사율에 묶임 — 60Hz 면 16.7) · 그린 장 수 · 그린 장의 CPU 시간
      tick: { n: t.length, med: r1(pct(t, 0.5)), p95: r1(pct(t, 0.95)), max: r1(t[t.length - 1] ?? 0), slow: t.filter((x) => x > 25).length },
      draw: { n: rendered, fps: r1(rendered / (WINDOW_MS / 1000)), cpuMed: r1(pct(c, 0.5)), cpuP95: r1(pct(c, 0.95)), cpuMax: r1(c[c.length - 1] ?? 0) },
      gpu: gpuOn ? { n: g.length, med: r1(pct(g, 0.5)), p95: r1(pct(g, 0.95)) } : undefined,
      calls: stage.renderer.info?.render?.drawCalls, tris: stage.renderer.info?.render?.triangles,
      sec: secs,
      long: { n: longN, ms: Math.round(longMs), max: Math.round(longMax), top },
      heapMB: heap, heapDelta: heap0 ? heap - heap0 : 0,
      canvas: [cv.width, cv.height], quality: stage.quality, mode: stage.mode, res: stage.resInfo?.(),
      acts: recentActs().slice(-4),
    });
    heap0 = heap; ticks = []; cpu = []; gpu = []; sec.clear(); scripts.clear(); longN = 0; longMs = 0; longMax = 0;
  }, WINDOW_MS);
  devlog('perf-start', { gpu: gpuOn, ua: navigator.userAgent, dpr: devicePixelRatio, screen: [screen.width, screen.height], win: [innerWidth, innerHeight] });
}
