// 도면 글자 덩어리 · 글자 모양 읽기 결과 — npx vite-node tools/probe-words.ts <폴더> 이름 → {이름}.words.json
import { readFileSync, writeFileSync } from 'node:fs';
import { scanPlan } from '@floorplan/planread/index';
import { readRoomNames, refineNames } from '@floorplan/planread/wordread';
const [dir, n] = process.argv.slice(2);
const [w, hh] = readFileSync(`${dir}/${n}.size`, 'utf-8').trim().split(' ').map(Number);
const px = { w, h: hh, data: new Uint8ClampedArray(readFileSync(`${dir}/${n}.rgba`)) };
const sc = scanPlan(px);
const names = readRoomNames(px, sc.texts); if (process.env.REFINE) refineNames(px, sc.texts, names);
writeFileSync(`${dir}/${n}.words.json`, JSON.stringify(sc.texts.map((b, i) => ({ ...b, name: names[i] }))));
console.log(n, '글자 덩어리', sc.texts.length, '이름', names.filter(Boolean).length, names.filter(Boolean).join(' '));
