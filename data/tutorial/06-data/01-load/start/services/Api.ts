/** Stands in for a server: it answers after a moment, as one would */
import range from '../teas.json';
import type { Tea } from '../stores/Teas.js';

const moment = (signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 700);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

export const fetchTeas = async (signal: AbortSignal): Promise<Tea[]> => {
  await moment(signal);
  return range;
};
