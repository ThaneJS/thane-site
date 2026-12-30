let asked = 0;

/** The first request fails, and the next ones are answered */
export const loadBalance = (signal: AbortSignal): Promise<number> =>
  new Promise((resolve, reject) => {
    const first = ++asked === 1;
    const timer = setTimeout(() => (first ? reject(new Error('The bank did not answer.')) : resolve(418.2)), 500);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
