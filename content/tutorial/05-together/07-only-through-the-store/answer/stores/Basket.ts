import { computed, signal, type ReadonlySignal } from 'thane';

export interface Line {
  /** The id of the tea */
  id: string;
  packets: number;
}

const basket = signal<Line[]>([]);
export const lines: ReadonlySignal<Line[]> = basket;
export const count = computed(() => lines().reduce((sum, line) => sum + line.packets, 0));

export const addToBasket = (id: string, packets: number) => {
  const known = lines().some((line) => line.id === id);
  basket(
    known
      ? lines().map((line) => (line.id === id ? { ...line, packets: line.packets + packets } : line))
      : [...lines(), { id, packets }],
  );
};

export const emptyBasket = () => basket([]);
