import { signal } from 'thane';

/** What was sent. In an app this is a request: navigator.sendBeacon('/api/errors', JSON.stringify(entry)) */
export const sent = signal<string[]>([]);

export const report = (thrown: unknown, where: string) => {
  const error = thrown instanceof Error ? thrown : new Error(String(thrown));
  // The same failure in a loop is one report
  const entry = `${where}: ${error.message}`;
  if (!sent().includes(entry)) sent([...sent(), entry]);
};

/** Hears everything that nothing caught. Call it first in main.ts. */
export const reportUncaught = () => {
  const onError = (event: ErrorEvent) => report(event.error ?? event.message, 'uncaught');
  const onRejection = (event: PromiseRejectionEvent) => report(event.reason, 'promise');
  addEventListener('error', onError);
  addEventListener('unhandledrejection', onRejection);
  return () => {
    removeEventListener('error', onError);
    removeEventListener('unhandledrejection', onRejection);
  };
};
