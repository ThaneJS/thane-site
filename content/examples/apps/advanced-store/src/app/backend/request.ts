import { untrack } from 'thane';
import { failureRate, latency, tally, type Outcome } from '../services/network.store.js';
import { answer } from './server.js';

/**
 * What `fetch()` is to a server, for the shop's own data: the same arguments, a `Response`, and an abort that stops
 * it. It waits as long as the panel says, and fails as often. In an app with a server this file is `fetch`.
 */
export const request = (path: string, init: RequestInit = {}): Promise<Response> => {
  // An async computed follows every signal that is read while it runs, in the functions it calls too. Without
  // untrack() each move of a slider would load the products again
  // covers: Fine control: a read that is not followed [untrack]
  const { delay, fails } = untrack(() => ({
    delay: Number(latency()),
    fails: Math.random() * 100 < Number(failureRate()),
  }));
  const { signal } = init;

  return new Promise((resolve, reject) => {
    // The count is written when the caller has gone on: a request ends inside a computed, which writes no signal
    const end = (outcome: Outcome): void => queueMicrotask(() => tally(outcome));
    const stop = (): void => {
      clearTimeout(timer);
      end('cancelled');
      reject(signal?.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', stop);
      end(fails ? 'failed' : 'answered');
      resolve(fails ? new Response('The shop did not answer', { status: 503 }) : answer(path, init));
    }, delay);

    if (signal?.aborted) stop();
    else signal?.addEventListener('abort', stop, { once: true });
  });
};

/** The JSON of an answer. One that is not ok throws, with what the server said as its message */
export const api = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await request(path, init);
  if (!response.ok) throw new Error(await response.text());
  return (await response.json()) as T;
};

export const send = <T = null>(method: 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> =>
  api<T>(path, { method, body: JSON.stringify(body) ?? null });
