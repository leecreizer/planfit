// 성능 기록 요약 — .devlog/client.log 의 'perf'(브라우저) 와 .devlog/system.log(PC · 원격)를 시각으로 맞춰 읽는다.
// 사용: node tools/perf-report.mjs [--since 분] [--src 보낸쪽]
//   --since 30  최근 30분만(기본 60)   --src Uiob5  그 브라우저 기록만(기본: 가장 최근에 perf 를 보낸 사람 쪽 브라우저)
// 보는 것: 그리는 동안 초당 장 수 · 한 장 CPU 시간 · 구간별 시간 합계 · 화면 스레드를 막은 긴 작업과 그 함수 · GPU 시간 ·
//   같은 시각 PC CPU · 크롬 CPU · 그래픽카드 사용률 · 원격 화면이 건너뛴 장과 이유(이 PC · 네트워크 · 노트북) · 왕복 지연
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const since = Date.now() - Number(arg('--since', 60)) * 60000;
const lines = (f) => { try { return fs.readFileSync(path.join(root, '.devlog', f), 'utf8').split(/\r?\n/).filter(Boolean); } catch { return []; } };

const perf = [];
for (const l of lines('client.log')) {
  if (!l.includes('"kind":"perf"')) continue;
  const t = Date.parse(l.slice(0, 24));
  if (!(t >= since)) continue;
  try { const j = JSON.parse(l.slice(25)); perf.push({ t, src: j.src, ...j.data }); } catch { /* 깨진 줄 */ }
}
const sys = [];
for (const l of lines('system.log')) { try { const j = JSON.parse(l.replace(/^﻿/, '')); const t = Date.parse(j.t); if (t >= since) sys.push({ ...j, t }); } catch { /* 깨진 줄 */ } }

const want = arg('--src', [...perf].reverse().find((p) => p.src?.startsWith('U'))?.src);
const P = perf.filter((p) => !want || p.src === want);
const fmt = (t) => new Date(t).toLocaleTimeString('ko-KR', { hour12: false });
const avg = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);
const r1 = (x) => Math.round(x * 10) / 10;
const sysAt = (t) => sys.filter((s) => s.t > t - 5000 && s.t <= t + 1000);

console.log(`브라우저 ${want ?? '(없음)'} · 성능 기록 ${P.length}개 · PC 기록 ${sys.length}개 · ${since ? '최근 ' + arg('--since', 60) + '분' : ''}`);
if (!P.length) { console.log('브라우저 성능 기록이 없습니다 — 플랜핏을 개발 서버(5250)로 열고 3D 를 움직여 보세요'); process.exit(0); }

// ① 시간 순 — 그린 구간만(쉬는 구간은 줄여서)
console.log('\n시각      초당장 한장CPU(가운데/95%) 간격95% 긴작업(수/ms) GPU ms | PC CPU 크롬 그래픽카드 | 원격(보냄/건너뜀 PC·망·노트북 · 왕복ms)');
for (const p of P) {
  const S = sysAt(p.t), rd = S.filter((s) => s.rdp).map((s) => s.rdp);
  const sysTxt = S.length ? `${r1(avg(S.map((s) => s.cpu)))}% ${r1(avg(S.map((s) => s.chrome)))}% ${r1(avg(S.map((s) => s.gpu)))}%` : '-';
  const rdTxt = rd.length ? `${r1(avg(rd.map((x) => x.outFps)))}장/s · ${r1(avg(rd.map((x) => x.skipServer)))}·${r1(avg(rd.map((x) => x.skipNet)))}·${r1(avg(rd.map((x) => x.skipClient)))} · ${r1(avg(rd.map((x) => x.tcpRtt || x.udpRtt)))}` : '원격 데스크톱 아님';
  if (!p.draw?.n && !p.long?.n) { console.log(`${fmt(p.t)}  (쉼 · ${p.vis}) 메모리 ${p.heapMB}MB | ${sysTxt}`); continue; }
  console.log(`${fmt(p.t)}  ${String(p.draw.fps).padStart(5)}  ${p.draw.cpuMed}/${p.draw.cpuP95}ms  ${p.tick.p95}ms  ${p.long.n}/${p.long.ms}  ${p.gpu ? p.gpu.med : '-'} | ${sysTxt} | ${rdTxt}`);
}

// ② 합계 — 그린 구간 전체
const D = P.filter((p) => p.draw?.n);
const secSum = new Map();
for (const p of D) for (const [k, ms, n, max] of p.sec ?? []) { const x = secSum.get(k) ?? { ms: 0, n: 0, max: 0 }; x.ms += ms; x.n += n; x.max = Math.max(x.max, max); secSum.set(k, x); }
const frames = D.reduce((a, p) => a + p.draw.n, 0);
console.log(`\n그린 구간 ${D.length}개(${D.length * 5}초) · 그린 장 ${frames} · 평균 초당 ${r1(frames / Math.max(1, D.length * 5))}장 · 한 장 CPU 가운데 평균 ${r1(avg(D.map((p) => p.draw.cpuMed)))}ms · 95% 평균 ${r1(avg(D.map((p) => p.draw.cpuP95)))}ms`);
console.log('구간별 CPU 시간(그린 동안 합계 · 한 장 평균 · 가장 긴 한 번):');
for (const [k, x] of [...secSum.entries()].sort((a, b) => b[1].ms - a[1].ms)) console.log(`  ${k.padEnd(12)} ${String(Math.round(x.ms)).padStart(7)}ms  ${r1(x.ms / Math.max(1, frames))}ms/장  최대 ${x.max}ms`);
const top = new Map();
for (const p of P) for (const [k, ms, n] of p.long?.top ?? []) { const x = top.get(k) ?? { ms: 0, n: 0 }; x.ms += ms; x.n += n; top.set(k, x); }
console.log(`화면 스레드를 막은 긴 작업: ${P.reduce((a, p) => a + (p.long?.n ?? 0), 0)}번 · 합계 ${P.reduce((a, p) => a + (p.long?.ms ?? 0), 0)}ms · 가장 긴 것 ${Math.max(0, ...P.map((p) => p.long?.max ?? 0))}ms`);
for (const [k, x] of [...top.entries()].sort((a, b) => b[1].ms - a[1].ms).slice(0, 10)) console.log(`  ${String(x.ms).padStart(6)}ms ${String(x.n).padStart(3)}번  ${k}`);
const G = D.filter((p) => p.gpu?.n);
if (G.length) console.log(`GPU 시간(한 장): 가운데 평균 ${r1(avg(G.map((p) => p.gpu.med)))}ms · 95% 평균 ${r1(avg(G.map((p) => p.gpu.p95)))}ms`);
else console.log('GPU 시간: 기록 없음 — 주소 끝에 ?gputime 을 붙여 열면 잰다');
const R = sys.filter((s) => s.rdp);
if (R.length) {
  const a = (f) => r1(avg(R.map(f)));
  console.log(`원격 데스크톱: 보낸 장 초당 ${a((s) => s.rdp.outFps)} · 만든 장 ${a((s) => s.rdp.inFps)} · 건너뛴 장 — 이 PC 부족 ${a((s) => s.rdp.skipServer)} · 네트워크 부족 ${a((s) => s.rdp.skipNet)} · 노트북 부족 ${a((s) => s.rdp.skipClient)} · 압축 ${a((s) => s.rdp.encMs)}ms · 왕복 ${a((s) => s.rdp.tcpRtt || s.rdp.udpRtt)}ms · 대역폭 ${a((s) => (s.rdp.udpKbps || s.rdp.tcpKbps) / 1000)}Mbps · 보낸 양 ${a((s) => s.rdp.sentKBs)}KB/s`);
} else console.log('원격 데스크톱 기록: 없음 — 원격 데스크톱(mstsc)으로 접속한 동안 tools/perf-system.ps1 을 켜 두면 남는다');
if (sys.length) console.log(`PC: CPU 평균 ${r1(avg(sys.map((s) => s.cpu)))}% · 크롬 평균 ${r1(avg(sys.map((s) => s.chrome)))}% · 그래픽카드 평균 ${r1(avg(sys.map((s) => s.gpu)))}% · 남은 메모리 최소 ${Math.min(...sys.map((s) => s.freeMB))}MB`);
else console.log('PC 기록: 없음 — tools/perf-system.ps1 을 켜 두면 남는다');
