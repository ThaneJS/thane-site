import { expect, test } from 'bun:test';
import products from '../src/app/backend/products.json';
import { deliveryPrice, subtotalOf, withQuantity } from '../src/app/models/basket.model.js';
import { withSale, type Product } from '../src/app/models/product.model.js';

const [cup, mug] = products as Product[];

test('a line comes, changes in its place, and goes', () => {
  const one = withQuantity([], cup!, 1);
  const two = withQuantity(one, mug!, 2);
  expect(withQuantity(two, cup!, 3).map(({ id, quantity }) => [id, quantity])).toEqual([
    [cup!.id, 3],
    [mug!.id, 2],
  ]);
  expect(withQuantity(two, cup!, 0).map(({ id }) => id)).toEqual([mug!.id]);
  expect(one).toHaveLength(1);
});

test('the subtotal is in pence, and standard delivery is free from 60 pounds', () => {
  expect(subtotalOf(withQuantity(withQuantity([], cup!, 2), mug!, 1))).toBe(2 * cup!.price + mug!.price);
  expect(deliveryPrice('standard', 5999)).toBe(450);
  expect(deliveryPrice('standard', 6000)).toBe(0);
  expect(deliveryPrice('express', 6000)).toBe(950);
  expect(deliveryPrice('collect', 100)).toBe(0);
});

test('a sale changes every tenth piece, twice is once, and its end gives the first price back', () => {
  const shelf = Array.from({ length: 20 }, (_, index) => ({ ...cup!, id: `cup-${index + 1}`, price: 1000 }));
  const sale = withSale(withSale(shelf, true), true);
  expect(sale.filter(({ was }) => was === 1000).map(({ id, price }) => [id, price])).toEqual([
    ['cup-10', 900],
    ['cup-20', 900],
  ]);
  expect(sale[0]).toBe(shelf[0]!);
  expect(withSale(sale, false)).toEqual(shelf);
});
