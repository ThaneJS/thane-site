import { computed, signal } from 'thane';

export type Tea = { id: string; name: string; pence: number };

export const teas: Tea[] = [
  { id: 'assam', name: 'Assam', pence: 450 },
  { id: 'sencha', name: 'Sencha', pence: 620 },
];
export const basket = signal<Tea[]>([]);
export const total = computed(() => (basket().reduce((sum, tea) => sum + tea.pence, 0) / 100).toFixed(2));
