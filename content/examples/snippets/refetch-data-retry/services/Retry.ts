/** Asks up to `times` times, and waits longer after each failure */
export const retry = async <T>(ask: () => Promise<T>, signal: AbortSignal, times = 3): Promise<T> => {
  for (let tried = 1; ; tried++) {
    try {
      return await ask();
    } catch (error) {
      if (signal.aborted || tried === times) throw error;
      await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** (tried - 1)));
      signal.throwIfAborted();
    }
  }
};
