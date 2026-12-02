import { defineConfig } from 'vite';
import { realpathSync } from 'node:fs';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { aiProxy } from './server/aiProxy';
import { devLog } from './server/devLog';
// 붙박이장 플래너(옆 폴더 storage-planner) 자산 — 장 원본(models/) · 카탈로그(data/catalog.json) · 장 안 소품(props/ward/)을 그 폴더에서 바로 내보낸다(사본 안 만듦).
//   집 모드 방 붙박이장(src/houseWardrobe.ts)이 붙박이장 코드를 그대로 불러 쓰고, 그 코드는 이 경로들을 읽는다. 개발 서버 전용
const STORAGE_PUB = resolve(__dirname, '../storage-planner/public');
const MIME: Record<string, string> = { '.gltf': 'model/gltf+json', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ktx2': 'image/ktx2' };
function storageAssets(): Plugin {
  return {
    name: 'storage-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = decodeURIComponent((req.url ?? '').split('?')[0]);
        if (!/^\/(models\/|data\/catalog\.json$|props\/ward\/|img\/)/.test(path) || path.includes('..')) return next();
        const f = resolve(STORAGE_PUB, '.' + path);
        if (!existsSync(f) || !statSync(f).isFile()) return next();
        res.setHeader('Content-Type', MIME[extname(f).toLowerCase()] ?? 'application/octet-stream');
        res.setHeader('Content-Length', String(statSync(f).size));
        createReadStream(f).pipe(res);
      });
    },
  };
}
const LAN = !!process.env.PLANFIT_LAN;
/** 사내망으로 열었을 때 — 이 PC 가 아닌 곳에서 온 AI 중계 요청(키를 쓴다)은 막는다. 화면 · 개발 기록(/api/devlog)은 그대로 */
function lanGuard(): Plugin {
  return {
    name: 'lan-guard',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const from = req.socket.remoteAddress ?? '';
        const local = /^(127\.|::1$|::ffff:127\.)/.test(from);
        if (!local && /^\/api\/ai(\?|$|\/)/.test(req.url ?? '')) { res.statusCode = 403; res.end('AI 중계는 이 PC 에서만'); return; }
        next();
      });
    },
  };
}
// node_modules 는 다른 프로젝트 설치본을 연결(junction)해 쓸 수 있다 — 실제 위치도 읽기 허용. three 0.186 · vite 6
export default defineConfig(({ mode }) => ({
  base: './',
  // 도면 읽기 프로젝트(옆 폴더 floorplan)의 집 3D 를 그대로 가져다 쓴다 — 고치는 곳은 그쪽 하나(사본 안 만듦)
  resolve: { alias: { '@floorplan': resolve(__dirname, '../floorplan/src'), '@storage': resolve(__dirname, '../storage-planner/src') }, dedupe: ['three'] },   // three 는 한 벌만(두 벌이면 add 가 「THREE.Object3D 아님」)
  // PLANFIT_LAN=1 이면 사내망에도 연다(노트북 브라우저에서 이 PC 개발 서버로 — 사용자 2026-12-02 노트북 성능 확인). 그때도 AI 중계는 이 PC 에서만(lanGuard)
  server: { port: 5250, strictPort: true, host: LAN ? '0.0.0.0' : '127.0.0.1', fs: { allow: ['.', '../floorplan/src', '../storage-planner/src', realpathSync('node_modules')] } },
  build: { target: 'es2022' },
  // 의존성 캐시는 이 프로젝트 안에 — node_modules 를 다른 프로젝트와 같이 쓰므로 기본 위치면 서로 덮는다
  cacheDir: '.vite-cache',
  // MuTracer 는 노이즈 제거(OIDN) 가중치를 패키지 안에서 읽는다 — 미리 묶으면 경로가 바뀌어 못 읽는다(붙박이장 플래너와 같음)
  optimizeDeps: { exclude: ['@meimu/mutracer'] },
  // 프롬프트 AI 해석(Claude · Gemini · GPT) 중계 — 키는 .env.local(서버 쪽)에만
  // 개발 서버 기록 — 쓰는 브라우저가 보낸 오류 · 3D 상태를 .devlog/client.log 로
  plugins: [lanGuard(), aiProxy(mode, process.cwd()), devLog(process.cwd()), storageAssets()],
}));
