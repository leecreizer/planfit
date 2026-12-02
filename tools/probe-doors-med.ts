import { readFileSync, readdirSync } from 'node:fs';
import { scanPlan, buildHouse } from '@floorplan/planread/index';
const [dir] = process.argv.slice(2);
for (const f of readdirSync(dir).filter((x) => x.endsWith('.rgba') && !x.includes('.lines')).sort()) {
  const n = f.slice(0, -5);
  const [w, h] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
  if (w > 1200) continue;
  const px = { w, h, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
  const b = buildHouse(scanPlan(px), { dims: [], texts: {}, boxes: {} });
  const dw = b.house.openings.filter((o) => o.kind === 'door').map((o) => o.w).sort((a, c) => a - c);
  const med = dw.length ? dw[Math.floor((dw.length - 1) / 2)] : 0;
  const dimOk = b.warnings.some((x) => x.includes('치수 숫자를 그림에서 읽어'));
  console.log(n.padEnd(6), '축척', b.house.scale.toFixed(1), dimOk ? '치수O' : '치수X', '문', dw.length, '가운데', med, '방', b.house.rooms.length, b.house.rooms.filter((r) => r.name).length + '이름');
}
