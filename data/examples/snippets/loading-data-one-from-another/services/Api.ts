export type Order = { number: string; depot: string };

const wait = <T>(value: T, signal: AbortSignal): Promise<T> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(value), 600);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

export const loadOrder = (number: string, signal: AbortSignal): Promise<Order> =>
  wait({ number, depot: number === 'A-201' ? 'Leeds' : 'Cardiff' }, signal);

export const loadDepot = (name: string, signal: AbortSignal): Promise<{ name: string; until: string }> =>
  wait({ name, until: name === 'Leeds' ? '20:00' : '18:30' }, signal);
