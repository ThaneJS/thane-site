import { action, computed, effect, signal } from 'thane';
import { sendOrder } from '../services/Api.js';

export interface Line {
  /** The id of the tea */
  id: string;
  packets: number;
}

const saved = (): Line[] => {
  try {
    return JSON.parse(localStorage.getItem('basket') ?? '[]') as Line[];
  } catch {
    return [];
  }
};

export const lines = signal<Line[]>(saved());
export const count = computed(() => lines().reduce((sum, line) => sum + line.packets, 0));

effect(() => {
  const text = JSON.stringify(lines());
  try {
    localStorage.setItem('basket', text);
  } catch {
    // Without storage the shop still works, and forgets the basket
  }
});

export const addToBasket = (id: string, packets: number) => {
  const known = lines().some((line) => line.id === id);
  lines(
    known
      ? lines().map((line) => (line.id === id ? { ...line, packets: line.packets + packets } : line))
      : [...lines(), { id, packets }],
  );
};

/** The number of the last order, or nothing */
export const receipt = signal('');

export const order = action(async () => {
  receipt('');
  receipt(await sendOrder(lines()));
  lines([]);
});
