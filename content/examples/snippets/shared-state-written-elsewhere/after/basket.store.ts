import { signal, type ReadonlySignal } from 'thane';

const lines = signal(['Assam', 'Sencha']);
export const basket: ReadonlySignal<string[]> = lines;
export const empty = () => lines([]);
