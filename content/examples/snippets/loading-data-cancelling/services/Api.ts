import { signal } from 'thane';

/** What reached the server, for the page to show */
export const log = signal<string[]>([]);

const SECONDS: Record<string, number> = { Lisbon: 3, Porto: 1 };

export const loadForecast = (city: string, abort: AbortSignal): Promise<string> =>
  new Promise((resolve, reject) => {
    const cancel = () => {
      clearTimeout(timer);
      log([...log(), `${city}: cancelled`]);
      reject(abort.reason);
    };
    const timer = setTimeout(() => {
      abort.removeEventListener('abort', cancel);
      log([...log(), `${city}: answered after ${SECONDS[city]} s`]);
      resolve(city === 'Lisbon' ? '19 °C and dry' : '14 °C with showers');
    }, SECONDS[city]! * 1000);
    abort.addEventListener('abort', cancel);
  });
