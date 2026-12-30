/** Loads the teas from the address the shop was built with. Without one, it answers itself, after a moment */
import type { Line } from '../stores/Basket.js';
import range from '../teas.json';
import type { Tea } from '../stores/Teas.js';

const address = import.meta.env.THANE_TEAS_URL;

const moment = (signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 700);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

export const fetchTeas = async (signal: AbortSignal): Promise<Tea[]> => {
  if (!address) {
    await moment(signal);
    return range;
  }
  const response = await fetch(address, { signal });
  if (!response.ok) throw new Error(`The warehouse answered ${response.status}.`);
  return (await response.json()) as Tea[];
};

/** One tea, or null when there is none of that id */
export const fetchTea = async (id: string, signal: AbortSignal): Promise<Tea | null> => {
  const teas = await fetchTeas(signal);
  if (id === 'keemun') throw new Error('The shelf with the Keemun is not answering.');
  return teas.find((tea) => tea.id === id) ?? null;
};

/** Gives the number of the order, or says why there is none */
export const sendOrder = async (lines: Line[]): Promise<string> => {
  await moment();
  const packets = lines.reduce((sum, line) => sum + line.packets, 0);
  if (packets > 10) throw new Error(`We pack 10 packets a day, and this order has ${packets}.`);
  return `KL-${1000 + packets}`;
};
