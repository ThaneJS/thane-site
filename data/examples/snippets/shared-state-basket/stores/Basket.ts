import { computed, signal, type ReadonlySignal } from 'thane';

export type Tea = { id: string; name: string; price: number };

const lines = signal<Tea[]>([]);

/** What the rest of the app may read. It cannot write it */
export const basket: ReadonlySignal<Tea[]> = lines;
export const total = computed(() => lines().reduce((sum, tea) => sum + tea.price, 0));

export const add = (tea: Tea) => lines([...lines(), tea]);
export const empty = () => lines([]);
