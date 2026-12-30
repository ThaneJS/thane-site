/** Calls back with a new price each second, as a socket would. It returns the function that stops it */
export const onPrice = (listener: (price: number) => void): (() => void) => {
  let price = 184;
  const timer = setInterval(() => listener((price += Math.round(Math.random() * 6 - 3))), 1000);
  return () => clearInterval(timer);
};

/** The same prices, to read with `for await` */
export async function* prices(signal: AbortSignal): AsyncGenerator<number> {
  let next = Promise.withResolvers<number>();
  signal.addEventListener(
    'abort',
    onPrice((price) => next.resolve(price)),
  );
  while (!signal.aborted) {
    yield await next.promise;
    next = Promise.withResolvers<number>();
  }
}
