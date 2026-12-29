import { computed, signal } from 'thane';

const system = matchMedia('(prefers-reduced-motion: reduce)');
const systemCalm = signal(system.matches);
system.addEventListener('change', () => systemCalm(system.matches));

/** What the reader chose in the app: nothing yet, more motion, or less */
export const chosen = signal<'system' | 'full' | 'less'>('system');
export const calm = computed(() => (chosen() === 'system' ? systemCalm() : chosen() === 'less'));
