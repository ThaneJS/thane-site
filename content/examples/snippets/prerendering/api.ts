/** Answers like the box office would, after a moment */
export const loadSeats = (signal: AbortSignal): Promise<number> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(23), 1500);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
