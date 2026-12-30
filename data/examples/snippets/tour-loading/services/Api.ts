const stock: Record<string, string[]> = {
  Black: ['Assam', 'Darjeeling', 'Keemun'],
  Green: ['Sencha', 'Longjing'],
  Herbal: ['Rooibos', 'Peppermint'],
};
let failures = 1;

/** Answers like a server would, after a moment */
export const fetchTeas = (kind: string, signal: AbortSignal): Promise<string[]> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (kind === 'Herbal' && failures-- > 0) reject(new Error('The herbal shelf did not answer.'));
      else resolve(stock[kind] ?? []);
    }, 700);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
