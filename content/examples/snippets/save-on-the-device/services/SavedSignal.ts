import { effect, signal, type Signal } from 'thane';

/** A signal that this browser keeps: under `key`, as JSON, and in step with the other tabs */
export const savedSignal = <T>(key: string, start: T, isValid: (value: unknown) => value is T): Signal<T> => {
  const read = (): T => {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
      return isValid(value) ? value : start;
    } catch {
      return start; // storage is blocked, or what it holds is no JSON
    }
  };

  const value = signal(read());
  effect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value()));
    } catch {
      return; // storage is blocked or full: the page goes on without it
    }
  });
  addEventListener('storage', (event) => {
    if (event.key === key) value(read());
  });
  return value;
};
