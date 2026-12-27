import { beforeEach, expect, test } from 'bun:test';
import { announce, announcement } from '../src/app/services/announcer.store.js';
import { dismiss, notify, toasts } from '../src/app/services/toasts.store.js';

beforeEach(() => toasts().forEach(({ id }) => dismiss(id)));

test('keeps the three latest messages, and reads each of them out', () => {
  for (const text of ['one', 'two', 'three', 'four']) {
    notify({ text });
    expect(announcement()).toBe(text);
  }
  expect(toasts().map(({ text }) => text)).toEqual(['two', 'three', 'four']);
  dismiss(toasts()[1]!.id);
  expect(toasts().map(({ text }) => text)).toEqual(['two', 'four']);
});

test('the same words twice are read out twice', () => {
  announce('Milk jug removed');
  const first = announcement();
  announce('Milk jug removed');
  expect(announcement()).not.toBe(first);
  expect(announcement().replace('\u200b', '')).toBe(first);
});
