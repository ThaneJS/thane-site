import { action, computed, signal } from 'thane';
import { sendOrder } from '../services/Api.js';

export interface Line {
  /** The id of the tea */
  id: string;
  packets: number;
}

export const lines = signal<Line[]>([]);
export const count = computed(() => lines().reduce((sum, line) => sum + line.packets, 0));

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
