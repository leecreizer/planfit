import { buildPt, type PtPacked } from './ptbvh.build';
self.onmessage = (e: MessageEvent<PtPacked>) => {
  const r = buildPt(e.data);
  (self as unknown as Worker).postMessage(r, [...new Set([...r.roots, r.index.buffer, r.normal?.buffer, r.tangent?.buffer].filter(Boolean))] as ArrayBuffer[]);
};
