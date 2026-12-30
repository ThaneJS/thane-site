import { batch, computed, signal } from 'thane';

export const crates = signal(12);
export const cash = signal(0);
export const summary = computed(() => `${crates()} crates left, €${cash()} in the box`);

export const sell = (count: number) =>
  batch(() => {
    crates(crates() - count);
    cash(cash() + count * 8);
  });

/** Two sales, and one change for whoever follows the stall */
export const sellToBoth = (first: number, second: number) =>
  batch(() => {
    sell(first);
    sell(second);
  });
