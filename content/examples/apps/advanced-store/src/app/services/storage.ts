import { effect, signal, type Signal } from 'thane';

/**
 * What is saved on the device under `key`. Storage can be switched off, full, or hold what an older version of the
 * shop left there, so every way in and out of it is here and none of them throws.
 */
export const read = <T>(key: string, fallback: T): T => {
  try {
    const text = localStorage.getItem(key);
    return text === null ? fallback : (JSON.parse(text) as T);
  } catch {
    return fallback;
  }
};

export const write = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // It lasts as long as the page
  }
};

/** Runs when another tab of the shop has written `key`: a browser tells every tab but the one that wrote */
export const onStored = (key: string, run: () => void): void => {
  globalThis.addEventListener?.('storage', (event) => {
    if ((event as StorageEvent).key === key) run();
  });
};

/**
 * A signal that is saved on the device, and follows the other tabs. Thane has no persistence of its own: the pattern
 * is an effect that saves what the signal holds.
 */
// covers: Persistence: preferences on the device, in step across tabs [signal, effect]
export const saved = <T>(key: string, fallback: T): Signal<T> => {
  const value = signal(read(key, fallback));
  effect(() => write(key, value()));
  onStored(key, () => value(read(key, fallback)));
  return value;
};
