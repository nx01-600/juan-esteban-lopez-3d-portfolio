import test from 'node:test';
import assert from 'node:assert/strict';
import { giroDeHoja, paginaDeHash, paginasDePliego, pliegoDePagina, totalPliegos } from '../src/scripts/libro.ts';

test('18 páginas dan 10 pliegos, con tapa y contratapa solas', () => {
  assert.equal(totalPliegos(18), 10);
  assert.deepEqual(paginasDePliego(0, 18), [null, 0]);
  assert.deepEqual(paginasDePliego(4, 18), [7, 8]);
  assert.deepEqual(paginasDePliego(9, 18), [17, null]);
});
test('cada página está en el pliego que la muestra', () => {
  for (let i = 0; i < 18; i++) assert.ok(paginasDePliego(pliegoDePagina(i), 18).includes(i), `página ${i}`);
});
test('el enlace lleva a su página y lo inválido a la tapa', () => {
  assert.equal(paginaDeHash('#p7', 18), 7);
  for (const h of ['', '#', '#p99', '#p-1', '#p18', '#hola', '#p2x']) assert.equal(paginaDeHash(h, 18), 0, h);
});
test('solo gira la hoja que toca', () => {
  assert.equal(giroDeHoja(2, 2.25), 0.25);
  assert.equal(giroDeHoja(1, 2.25), 1);
  assert.equal(giroDeHoja(3, 2.25), 0);
});
