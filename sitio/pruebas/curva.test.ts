import test from 'node:test';
import assert from 'node:assert/strict';
import { avanceDeBorde, borde, contorno, deFrente, doblar, enPantalla, linea, llegar, matriz, pliegues, punto } from '../src/scripts/curva.ts';

const v = { w: 600, h: 640, ojo: 2800, cx: 0 };
const f = { sesgo: 0.34, n: 24, rigida: false };
const cerca = (a: number, b: number, e = 0.01) => assert.ok(Math.abs(a - b) < e, `${a} ~ ${b}`);
const aplicar = (m: number[], x: number, y: number) => { const w = m[3] * x + m[7] * y + m[15]; return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w]; };

test('a resting sheet matches the flat page exactly on both sides', () => {
  for (const arco of [-1, 0.2, 1]) {
    for (const m of doblar({ t: 0, arco }, f, v)) { const p = punto(m, 432, 100); cerca(p[0], 432); cerca(p[1], 100); cerca(p[2], 0); assert.ok(deFrente(m, v, 432, 100)); }
    for (const m of doblar({ t: 1, arco }, f, v)) { const p = punto(m, 432, 100); cerca(p[0], -432); cerca(p[1], 100); cerca(p[2], 0); assert.ok(!deFrente(m, v, 432, 100)); }
  }
});
test('neighbor strips share their fold, so drawings match', () => {
  const s = pliegues(f, v.w);
  for (const t of [0.1, 0.35, 0.5, 0.8]) {
    const m = doblar({ t, arco: 1 }, f, v);
    for (let i = 1; i < f.n; i++) for (const k of [0, 0.4, 1]) { const x = linea(s[i], f.sesgo, k); const [a, b] = [punto(m[i - 1], x, k * v.h), punto(m[i], x, k * v.h)]; a.forEach((q, j) => cerca(q, b[j])); }
  }
});
test('the sheet arches, and the bottom corner leads', () => {
  const m = doblar({ t: 0.3, arco: 1 }, f, v);
  assert.ok(punto(m[23], 600, 640)[2] > punto(m[0], 100, 640)[2] * 8);
  assert.ok(borde({ t: 0.3, arco: 1 }, f, 1, v) < borde({ t: 0.3, arco: 1 }, f, 0, v) - 40);
});
test('the CSS matrix says the same as the projection', () => {
  const m = doblar({ t: 0.6, arco: 1 }, f, v)[12];
  const e = enPantalla(punto(m, 250, 300), v);
  aplicar(matriz(m, v, 200), 50, 300).forEach((q, i) => cerca(q, e[i]));
  aplicar(matriz(m, v, 330, true), 20, 300).forEach((q, i) => cerca(q, e[i]));
});
test('strips cover the whole page', () => {
  const area = (p: number[][]) => Math.abs(p.reduce((a, q, i) => { const z = p[(i + 1) % p.length]; return a + q[0] * z[1] - z[0] * q[1]; }, 0)) / 2;
  for (const sesgo of [-0.4, 0, 0.34]) { let a = 0; for (let i = 0; i < 24; i++) { const c = contorno(i, { ...f, sesgo }, v); if (c.length > 2) a += area(c); } assert.ok(a >= 600 * 640 && a < 600 * 640 + 49 * 640); }
});
test('the edge sticks to the finger', () => {
  for (const x of [500, 200, 0, -300]) cerca(borde({ t: avanceDeBorde(x, 1, f, 0.8, v), arco: 1 }, f, 0.8, v), x, 1);
});
test('arrives at rest and keeps the release speed', () => {
  cerca(llegar(0.3, 2, 1, 0), 0.3); cerca(llegar(0.3, 2, 1, 1), 1);
  cerca((llegar(0.3, 2, 1, 1e-4) - 0.3) / 1e-4, 2);
});
