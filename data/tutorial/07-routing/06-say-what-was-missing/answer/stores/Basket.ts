import { action, computed, effect, signal } from 'thane';
import { sendOrder } from '../services/Api.js';
import { teas } from './Teas.js';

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

/** The lines with what the shop knows of their teas */
export const rows = computed(() =>
  lines().flatMap(({ id, packets }) => {
    const tea = teas()?.find((one) => one.id === id);
    return tea ? [{ id, name: tea.name, packets, price: tea.price * packets }] : [];
  }),
);
export const total = computed(() => rows().reduce((sum, row) => sum + row.price, 0));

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

/** None takes the line out of the basket */
export const setPackets = (id: string, packets: number) =>
  lines(
    lines()
      .map((line) => (line.id === id ? { ...line, packets } : line))
      .filter((line) => line.packets > 0),
  );

/** The number of the last order, or nothing */
export const receipt = signal('');

export const order = action(async () => {
  receipt('');
  receipt(await sendOrder(lines()));
  lines([]);
});
