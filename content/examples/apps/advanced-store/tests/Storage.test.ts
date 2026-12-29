import { afterEach, expect, test } from 'bun:test';
import { read, saved, write } from '../src/app/services/Storage.js';

const use = (storage: Partial<Storage> | undefined): void => {
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
};
const memory = (items: Record<string, string> = {}): Partial<Storage> => ({
  getItem: (key) => items[key] ?? null,
  setItem: (key, value) => void (items[key] = value),
});
afterEach(() => use(undefined));

test('a saved signal starts from the device, and is written to it', () => {
  use(memory({ size: '3' }));
  const size = saved('size', 1);
  expect(size()).toBe(3);
  size(4);
  expect(read('size', 0)).toBe(4);
});

test('gives the fallback where storage is broken, full or switched off', () => {
  use(memory({ size: '{half' }));
  expect(read('size', 1)).toBe(1);
  const refuse = () => {
    throw new Error('QuotaExceededError');
  };
  use({ getItem: refuse, setItem: refuse });
  expect(read('size', 1)).toBe(1);
  expect(() => write('size', 2)).not.toThrow();
  use(undefined);
  expect(saved('size', 1)()).toBe(1);
});
