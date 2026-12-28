// 구운 라이트맵을 브라우저에 남겨 두기(IndexedDB) — 같은 집 · 같은 빛이면 다시 열었을 때 굽지 않고 바로 입힌다(사용자 2026-12-22 「구운 조명 30초 줄이는 작업」).
//   열쇠 = 굽기 코드 판 · 빛 · 품질 · 가림 형상 · 받는 면이 모두 같을 때만 같은 지문(spaceao.ts). 하나라도 다르면 새로 굽는다.
//   이 PC 브라우저에만 둔다(서버로 보내지 않는다). 못 쓰는 환경(시크릿 창 · 용량 부족)이면 조용히 없는 셈 친다 — 굽기는 그대로 된다
const DB = 'planfit-lightmap', STORE = 'baked', MAX = 4;   // 집 하나에 20 ~ 40MB — 최근 네 개만
/** far = 텍셀마다 36칸(다시 굽지 않을 때 이웃이 읽는 씨앗 · 튄 빛까지) · 아니면 라이트맵 층 12칸만. data 안 at 부터 */
export type SavedChart = { k: string; w: number; h: number; far: boolean; at: number };
export type SavedLM = { charts: SavedChart[]; data: Uint16Array };

let db: Promise<IDBDatabase | null> | null = null;
const open = () => (db ??= new Promise<IDBDatabase | null>((ok) => {
  try {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { r.result.createObjectStore(STORE).createIndex('at', 'at'); };
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); db = null; }; ok(r.result); };
    r.onerror = r.onblocked = () => ok(null);
  } catch { ok(null); }
}));
const done = <T>(r: IDBRequest<T>) => new Promise<T | undefined>((ok) => { r.onsuccess = () => ok(r.result); r.onerror = (e) => { e.preventDefault(); ok(undefined); }; });

export async function loadLM(key: string): Promise<SavedLM | null> {
  const d = await open(); if (!d) return null;
  try {
    const st = d.transaction(STORE).objectStore(STORE), v = await done(st.get(key)) as (SavedLM & { at: number }) | undefined;
    if (!v || !(v.data instanceof Uint16Array)) return null;
    return v;
  } catch { return null; }
}
/** 남기고, 오래된 것은 MAX 개만 남긴다 */
export async function saveLM(key: string, v: SavedLM): Promise<boolean> {
  const d = await open(); if (!d) return false;
  try {
    const t = d.transaction(STORE, 'readwrite'), st = t.objectStore(STORE);
    st.put({ ...v, at: Date.now() }, key);
    const keys = await done(st.index('at').getAllKeys());   // 오래된 순
    for (const k of (keys ?? []).slice(0, Math.max(0, (keys?.length ?? 0) - MAX))) st.delete(k);
    return await new Promise<boolean>((ok) => { t.oncomplete = () => ok(true); t.onabort = t.onerror = () => ok(false); });
  } catch { return false; }
}
