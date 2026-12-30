export type Seed = { id: number; name: string; price: number };

const seeds: Seed[] = [
  { id: 1, name: 'Runner bean', price: 2.4 },
  { id: 2, name: 'Broad bean', price: 2.1 },
  { id: 3, name: 'Beetroot', price: 1.85 },
  { id: 4, name: 'Sweet pea', price: 2.95 },
  { id: 5, name: 'Sugar pea', price: 2.6 },
];

/** Answers like a server would, after a moment */
export const fetchSeeds = (signal?: AbortSignal): Promise<Seed[]> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(seeds), 400);
    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
