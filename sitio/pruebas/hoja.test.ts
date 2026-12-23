import test from 'node:test';
import assert from 'node:assert/strict';
import { ANCHO, COLUMNAS, avanceDeFila, perfil } from '../src/scripts/sala/hoja.ts';

const reposo = { der: 0.012, izq: 0.004 };
const en = (t: number) => perfil(t, reposo, new Float32Array(2 * (COLUMNAS + 1)));
const borde = (p: Float32Array) => [p[2 * COLUMNAS], p[2 * COLUMNAS + 1]];

test('at rest it lies on each side, at the height of its stack', () => {
  const [xd, yd] = borde(en(0));
  const [xi, yi] = borde(en(1));
  assert.ok(xd > ANCHO * 0.93 && xi < -ANCHO * 0.97);
  assert.ok(Math.abs(yd - reposo.der) < 0.002 && Math.abs(yi - reposo.izq) < 0.001, `${yd} ${yi}`);
});
test('the paper neither stretches nor goes through the desk', () => {
  for (let t = 0; t <= 1; t += 0.05) {
    const p = en(t);
    let largo = 0;
    for (let i = 1; i <= COLUMNAS; i++) {
      largo += Math.hypot(p[2 * i] - p[2 * i - 2], p[2 * i + 1] - p[2 * i - 1]);
      assert.ok(p[2 * i + 1] >= -1e-6, `t=${t} i=${i}`);
    }
    assert.ok(Math.abs(largo - ANCHO) < 1e-4);
  }
});
test('halfway it arches instead of turning stiff', () => {
  const p = en(0.5);
  const recta = Math.hypot(...borde(p));
  assert.ok(recta < ANCHO * 0.92, `cuerda ${recta}`);
});
test('twist does not move a resting sheet', () => {
  for (const t of [0, 1]) for (const v of [0, 1]) assert.ok(Math.abs(avanceDeFila(t, 0.4, v) - t) < 1e-9);
});
