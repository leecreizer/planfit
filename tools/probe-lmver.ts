// 라이트맵 저장본 판 번호 — 굽는 코드가 바뀌었는데 LM_VER 를 그대로 두면 브라우저에 남은 예전 그림이 그대로 입혀진다(2026-12-22).
//   굽는 코드 지문(LM_VER 줄 · 줄바꿈 차이 빼고)과 spaceao.ts 의 LM_VER 가 같아야 한다. 다르면 새 값을 알려 준다 — 그 값으로 바꾸면 된다
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const src = (f: string) => readFileSync(new URL(`../src/render/${f}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const main = src('spaceao.ts'), line = /^const LM_VER = '([0-9a-f]+)';.*$/m, now = line.exec(main)?.[1] ?? '없음';
const h = createHash('sha256');
for (const s of [main.replace(line, ''), src('spaceao.worker.ts'), src('lmrays.ts'), src('lmstore.ts')]) h.update(s);
const want = h.digest('hex').slice(0, 8);
console.log(`라이트맵 판 ${now} · 코드 지문 ${want} · 어긋남 ${now === want ? 0 : 1}`);
