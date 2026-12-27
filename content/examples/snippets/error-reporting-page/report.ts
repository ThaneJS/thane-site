/** Sends one failure. The browser finishes sendBeacon() also when the page is being left. */
export const report = (thrown: unknown, where: string) => {
  const error = thrown instanceof Error ? thrown : new Error(String(thrown));
  const entry = { where, message: error.message, stack: error.stack, page: location.pathname };
  navigator.sendBeacon('/api/errors', JSON.stringify(entry));
};
