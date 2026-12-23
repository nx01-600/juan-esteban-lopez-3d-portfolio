import test from 'node:test';
import assert from 'node:assert/strict';
import { giroDeHoja, paginaDeHash, paginasDePliego, pliegoDePagina, totalPliegos } from '../src/scripts/libro.ts';

test('18 pages make 10 spreads, with cover and back cover alone', () => {
  assert.equal(totalPliegos(18), 10);
  assert.deepEqual(paginasDePliego(0, 18), [null, 0]);
  assert.deepEqual(paginasDePliego(4, 18), [7, 8]);
  assert.deepEqual(paginasDePliego(9, 18), [17, null]);
});
test('each page is in the spread that shows it', () => {
  for (let i = 0; i < 18; i++) assert.ok(paginasDePliego(pliegoDePagina(i), 18).includes(i), `página ${i}`);
});
test('a link leads to its page and invalid ones to the cover', () => {
  assert.equal(paginaDeHash('#p7', 18), 7);
  for (const h of ['', '#', '#p99', '#p-1', '#p18', '#hola', '#p2x']) assert.equal(paginaDeHash(h, 18), 0, h);
});
test('only the right sheet turns', () => {
  assert.equal(giroDeHoja(2, 2.25), 0.25);
  assert.equal(giroDeHoja(1, 2.25), 1);
  assert.equal(giroDeHoja(3, 2.25), 0);
});
