import { signal, type ReadonlySignal } from 'thane';

const count = signal(0);

export const visitors: ReadonlySignal<number> = count;
export const enter = () => count(count() + 1);
export const leave = () => count(Math.max(0, count() - 1));
