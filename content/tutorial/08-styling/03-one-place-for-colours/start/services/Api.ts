/** Stands in for a server: it answers after a moment, as one would */
import type { Line } from '../stores/Basket.js';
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

/** One tea, or null when there is none of that id */
export const fetchTea = async (id: string, signal: AbortSignal): Promise<Tea | null> =>
  (await fetchTeas(signal)).find((tea) => tea.id === id) ?? null;

/** Gives the number of the order, or says why there is none */
export const sendOrder = async (lines: Line[]): Promise<string> => {
  await moment();
  const packets = lines.reduce((sum, line) => sum + line.packets, 0);
  if (packets > 10) throw new Error(`We pack 10 packets a day, and this order has ${packets}.`);
  return `KL-${1000 + packets}`;
};
