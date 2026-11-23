// Fast-SDF-AO WebGPU 백엔드(webgpu.js) — 쓰는 것만 적은 타입
export type SdfGiQuality = 'very_low' | 'low' | 'medium' | 'high' | 'very_high' | 'ultra';
export const WEBGPU_QUALITY_PRESETS: Record<SdfGiQuality, { label: string }>;
export class WebGPUFastSDFAO {
  static create(canvas: HTMLCanvasElement, opts?: Record<string, unknown>): Promise<WebGPUFastSDFAO>;
  device: GPUDevice;
  width: number; height: number;
  quality: SdfGiQuality;
  useGI: boolean; useReflections: boolean; viewMode: number;
  sunDir: number[]; emissiveCol: number[];
  lastGpuMs: number; hasTimestamp: boolean;
  bakeSDF(globalBvh: unknown, opts: { sdfMin: number[]; sdfSpan: number[]; sdfDims: number[]; clip?: number }): Promise<{ sdfTex: GPUTexture; bakeMs: number }>;
  loadScene(o: { positions: Float32Array; normals: Float32Array; colors: Float32Array; roughness?: Float32Array; indices: Uint32Array; sdfTex: GPUTexture; sdfDims: number[]; sdfMin: number[]; sdfSpan: number[]; bvh: unknown; contactRange?: number; useGI?: boolean }): void;
  setQuality(tier: SdfGiQuality): void;
  relight(softDecayHash?: boolean): void;
  clearHash(): void;
  render(eye: number[], target: number[], opts?: { fovDeg?: number; up?: number[] }): void;
}
