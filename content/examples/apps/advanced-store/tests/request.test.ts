import { beforeEach, expect, test } from 'bun:test';
import { effect } from 'thane';
import { api, request, send } from '../src/app/backend/request.js';
import type { BasketLine, Order } from '../src/app/models/basket.model.js';
import type { Product } from '../src/app/models/product.model.js';
import { failureRate, latency, outcomes } from '../src/app/services/network.store.js';

beforeEach(async () => {
  latency('0');
  failureRate('0');
  await send('DELETE', '/basket');
});

test('answers a search as a server would', async () => {
  const found = await api<Product[]>('/products?q=bowl&sort=dearest');
  expect(found.map(({ name }) => name)).toEqual(['Soup bowl', 'Tea bowl']);
  expect(await api<Product[]>('/products?numbered=&max=20')).not.toHaveLength(10_000);
  expect(await api<Product[]>('/products?numbered=')).toHaveLength(10_000);
  expect((await request('/products/lamp')).status).toBe(404);
});

test('waits as long as the panel says, and stops when it is aborted', async () => {
  latency('60');
  const start = performance.now();
  await request('/products');
  expect(performance.now() - start).toBeGreaterThan(50);

  const before = outcomes().cancelled;
  const controller = new AbortController();
  const answer = request('/products', { signal: controller.signal });
  controller.abort();
  await expect(answer).rejects.toThrow();
  expect(outcomes().cancelled).toBe(before + 1);
});

test('fails as often as the panel says', async () => {
  failureRate('100');
  await expect(api('/products')).rejects.toThrow('The shop did not answer');
});

test('an effect that makes a request does not follow the panel', async () => {
  let runs = 0;
  const stop = effect(() => {
    runs += 1;
    void request('/products');
  });
  latency('10');
  failureRate('10');
  expect(runs).toBe(1);
  stop();
});

test('keeps the basket, refuses more than there is, and empties it with an order', async () => {
  await send('PUT', '/basket/tea-bowl', { quantity: 2 });
  await send('PUT', '/basket/milk-jug', { quantity: 1 });
  expect((await api<BasketLine[]>('/basket')).map(({ id, quantity }) => [id, quantity])).toEqual([
    ['tea-bowl', 2],
    ['milk-jug', 1],
  ]);
  await expect(send('PUT', '/basket/tea-bowl', { quantity: 4 })).rejects.toThrow('Only 3 are left');

  const order = await send<Order>('POST', '/orders', { delivery: 'collect', details: {}, message: '' });
  expect(order.total).toBe(2 * 1900 + 2600);
  expect(await api<BasketLine[]>('/basket')).toEqual([]);
  expect((await api<Order>(`/orders/${order.number}`)).lines).toHaveLength(2);
  await expect(send('POST', '/orders', {})).rejects.toThrow('The basket is empty');
});
