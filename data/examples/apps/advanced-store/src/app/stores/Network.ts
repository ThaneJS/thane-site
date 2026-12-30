import { signal } from 'thane';

/** How the mock API behaves. The panel at the top of the page writes these, and only `request()` reads them */
// covers: Failure on demand: delay and failure rate of the mock API [signal]
export const latency = signal('200');
export const failureRate = signal('0');

export type Outcome = 'answered' | 'failed' | 'cancelled';
/** How the requests since the page opened ended */
export const outcomes = signal<Record<Outcome, number>>({ answered: 0, failed: 0, cancelled: 0 });

export const tally = (outcome: Outcome): void => {
  outcomes({ ...outcomes(), [outcome]: outcomes()[outcome] + 1 });
};
