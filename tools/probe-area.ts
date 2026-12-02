import { readFileSync, readdirSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
const [dir] = process.argv.slice(2);
const E: Record<string, number> = { bed: 12, bath: 4.5 };
for (const f of readdirSync(dir).filter((x) => x.endsWith('.rgba')).sort()) {
  const n = f.slice(0, -5);
  const [w, h] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  if (w > 1200) continue;
  const px = { w, h, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
  const b = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} });
  const seen = (b.debug as { areaSeen: { kind: string; A: number }[] }).areaSeen;
  const fs = seen.filter((x) => E[x.kind] && x.A > 0.3).map((x) => Math.sqrt(E[x.kind] / x.A)).sort((a, c) => a - c);
  const med = fs.length ? fs[fs.length >> 1] : NaN;
  const dimOk = b.warnings.some((x) => x.includes('치수 숫자를 그림에서 읽어'));
  console.log(n.padEnd(6), dimOk ? '치수O' : '치수X', '축척', b.house.scale.toFixed(1), '방넓이', seen.filter((x) => E[x.kind]).map((x) => x.kind[0] + x.A.toFixed(1)).join(' '), '→ 배율', med.toFixed(2));
}
