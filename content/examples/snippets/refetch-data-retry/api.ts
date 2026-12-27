let asked = 0;

/** Answers like a server would, after a moment. Two out of three requests fail */
export const loadTide = (signal: AbortSignal): Promise<string> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      asked++;
      console.log(`Request ${asked} ${asked % 3 === 0 ? 'was answered' : 'failed'}`);
      if (asked % 3 !== 0) return reject(new Error('No answer'));
      resolve((1.4 + asked / 10).toFixed(1));
    }, 300);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
