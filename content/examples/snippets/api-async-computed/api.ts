let calls = 0;

/** Answers like a server would, after a moment. Every third call fails */
export const loadWind = (signal: AbortSignal): Promise<number> =>
  new Promise((resolve, reject) => {
    const call = ++calls;
    const timer = setTimeout(
      () => (call % 3 === 0 ? reject(new Error('The station does not answer')) : resolve(6 + (call % 5))),
      700,
    );
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
