import { computed, signal } from 'thane';

/** A value that remembers what it was */
export const createHistory = <T>(first: T, limit = 100) => {
  const steps = signal({ past: [] as T[], now: first, next: [] as T[] });

  return {
    value: computed(() => steps().now),
    canUndo: computed(() => steps().past.length > 0),
    canRedo: computed(() => steps().next.length > 0),
    write: (value: T) => {
      const { past, now } = steps();
      steps({ past: [...past, now].slice(-limit), now: value, next: [] });
    },
    undo: () => {
      const { past, now, next } = steps();
      if (past.length > 0) steps({ past: past.slice(0, -1), now: past.at(-1)!, next: [now, ...next] });
    },
    redo: () => {
      const { past, now, next } = steps();
      if (next.length > 0) steps({ past: [...past, now], now: next[0]!, next: next.slice(1) });
    },
  };
};
