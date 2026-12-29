/** Runs in the worker, so it uses nothing from outside itself */
const count = (limit: number): number => {
  let primes = 0;
  for (let number = 2; number <= limit; number++) {
    let divisor = 2;
    while (divisor * divisor <= number && number % divisor !== 0) divisor++;
    if (divisor * divisor > number) primes++;
  }
  return primes;
};

const source = `onmessage = (event) => postMessage((${count})(event.data));`;
const address = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));

export const countPrimes = (limit: number, signal: AbortSignal): Promise<number> => {
  const worker = new Worker(address);
  return new Promise<number>((resolve, reject) => {
    worker.onmessage = (event: MessageEvent<number>) => resolve(event.data);
    worker.onerror = (event) => reject(new Error(event.message));
    signal.addEventListener('abort', () => reject(signal.reason));
    worker.postMessage(limit);
  }).finally(() => worker.terminate());
};
