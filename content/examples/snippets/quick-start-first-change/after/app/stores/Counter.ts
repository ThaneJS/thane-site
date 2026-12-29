import { computed, signal } from 'thane';

export const count = signal(0);
export const doubled = computed(() => count() * 2);
export const increment = () => count(count() + 1);
export const reset = () => count(0);
