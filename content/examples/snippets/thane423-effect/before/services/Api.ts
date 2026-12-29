const forecasts: Record<string, string> = { Porto: '19 °C, clear', Bergen: '7 °C, rain', Leeds: '11 °C, cloudy' };

/** Answers like a server would, after a moment. Porto takes longest */
export const loadForecast = (town: string): Promise<string> =>
  new Promise((resolve) => setTimeout(() => resolve(`${town}: ${forecasts[town]}`), town === 'Porto' ? 1500 : 300));
