export type Tea = { name: string; region: string; minutes: number };

const teas: Tea[] = [
  { name: 'Assam', region: 'Brahmaputra valley', minutes: 4 },
  { name: 'Sencha', region: 'Shizuoka', minutes: 2 },
  { name: 'Keemun', region: 'Anhui', minutes: 3 },
];

/** Answers like a server would, after a moment */
export const loadTea = (id: number, signal: AbortSignal): Promise<Tea> =>
  new Promise((resolve, reject) => {
    const tea = teas[id - 1];
    const answer = () => (tea ? resolve(tea) : reject(new Error(`There is no tea ${id}`)));
    const timer = setTimeout(answer, 700);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
