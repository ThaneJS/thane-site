import { action, computed } from 'thane';
import { loadChores, saveChore, type Chore } from '../services/Api.js';

export const chores = computed(async (signal) => loadChores(signal));

export const tick = action(async (chore: Chore) => {
  const done = !chore.done;
  chores.optimistic((list) => list.map((one) => (one.id === chore.id ? { ...one, done } : one)), { key: chore.id });
  await saveChore(chore.id, done);
});
