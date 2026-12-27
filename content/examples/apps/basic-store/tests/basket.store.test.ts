import { beforeEach, expect, test } from 'bun:test';
import {
  add,
  count,
  delivery,
  lines,
  quantityOf,
  setQuantity,
  subtotal,
  total,
} from '../src/app/services/basket.store.js';

beforeEach(() => lines().forEach((line) => setQuantity(line.id, 0)));

test('a piece that is added twice is one line of two', () => {
  add('teapot');
  add('teapot');
  expect(lines().map(({ id, quantity }) => ({ id, quantity }))).toEqual([{ id: 'teapot', quantity: 2 }]);
  expect(count()).toBe(2);
  expect(quantityOf('teapot')).toBe(2);
});

test('delivery is free from £60', () => {
  add('espresso-cup');
  expect([subtotal(), delivery(), total()]).toEqual([1400, 450, 1850]);
  setQuantity('espresso-cup', 5);
  expect([subtotal(), delivery(), total()]).toEqual([7000, 0, 7000]);
});

test('a line at nought is gone, and no quantity goes below it', () => {
  add('milk-jug');
  setQuantity('milk-jug', -1);
  expect(lines()).toEqual([]);
  expect(quantityOf('milk-jug')).toBe(0);
});

test('a piece the shop does not have is no line', () => {
  add('gravy-boat');
  expect(count()).toBe(0);
});
