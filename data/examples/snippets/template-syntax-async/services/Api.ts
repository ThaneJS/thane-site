export type Forecast = { town: string; degrees: number; sky: string };

const forecasts: Forecast[] = [{ town: 'Whitby', degrees: 9, sky: 'wind from the north' }];

/** Answers like a server would, after a moment */
export const forecastFor = (town: string, signal: AbortSignal): Promise<Forecast> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const found = forecasts.find((one) => one.town === town);
      if (found) resolve(found);
      else reject(new Error(`No station in ${town}`));
    }, 700);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
