// Fast-SDF-AO contact-bvh.js — 쓰는 것만 적은 타입
export function buildContactBVH(objects: unknown[], T: unknown, opts?: { gridSize?: number | 'auto'; range?: number; maxLeaf?: number }): { dispose(): void } & Record<string, unknown>;
