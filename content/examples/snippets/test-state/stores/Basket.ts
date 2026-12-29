import { computed, signal } from 'thane';

export type Tea = { id: string; name: string; pence: number };
export type Line = Tea & { quantity: number };

export const lines = signal<Line[]>([]);
export const total = computed(() => lines().reduce((sum, line) => sum + line.pence * line.quantity, 0));

export const add = (tea: Tea) => {
  const there = lines().some((line) => line.id === tea.id);
  lines(
    there
      ? lines().map((line) => (line.id === tea.id ? { ...line, quantity: line.quantity + 1 } : line))
      : [...lines(), { ...tea, quantity: 1 }],
  );
};

export const clear = () => lines([]);
