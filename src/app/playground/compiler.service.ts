/** The compiler of the playground: Thane's own with TypeScript, in a worker of the page */
import { computed, signal } from 'thane';
import type { Ask, Questions } from '../../playground/compiler/contract.js';
import { building } from '../services/content.service.js';

interface PlaygroundFiles {
  worker: string;
  typescript: string;
  types: string;
  runtime: string;
}
type Answer = { id: number; value: unknown } | { id: number; error: string } | { progress: number };
type Send = <Name extends keyof Questions>(
  ask: Name,
  question: Questions[Name]['put'],
) => Promise<Questions[Name]['get']>;

/** How much of TypeScript has arrived, from 0 to 1 */
export const compilerProgress = signal(0);
/** The compressed bytes of TypeScript, near enough for a bar that fills */
const TYPESCRIPT_BYTES = 13_700_000;

const json = async <T>(address: string, signal: AbortSignal): Promise<T> => {
  const response = await fetch(address, { signal });
  if (!response.ok) throw new Error(`${address}: ${response.status}`);
  return (await response.json()) as T;
};

/** A worker with the way to ask it something */
const startWorker = (script: string): { worker: Worker; send: Send } => {
  const worker = new Worker(script, { type: 'module' });
  const waiting = new Map<number, { resolve: (value: unknown) => void; reject: (error: Error) => void }>();
  let count = 0;
  worker.addEventListener('message', ({ data }: MessageEvent<Answer>) => {
    if ('progress' in data) {
      compilerProgress(Math.min(0.98, data.progress / TYPESCRIPT_BYTES));
      return;
    }
    const asked = waiting.get(data.id);
    waiting.delete(data.id);
    if ('error' in data) asked?.reject(new Error(data.error));
    else asked?.resolve(data.value);
  });
  worker.addEventListener('error', (event) => {
    for (const { reject } of waiting.values()) reject(new Error(event.message || 'The compiler did not start'));
    waiting.clear();
  });
  const send: Send = (ask, question) =>
    new Promise((resolve, reject) => {
      const id = count++;
      waiting.set(id, { resolve: resolve as (value: unknown) => void, reject });
      worker.postMessage({ ...question, ask, id } as unknown as Ask & { id: number });
    });
  return { worker, send };
};

/** The compiler, loaded when it is first asked for and kept for every page. Its value is the way to ask it something */
export const compiler = computed(async (signal): Promise<{ send: Send } | null> => {
  if (building) return null;
  const files = await json<PlaygroundFiles>('/playground/files.json', signal);
  const { worker, send } = startWorker(files.worker);
  try {
    await send('load', {
      typescript: files.typescript,
      files: await json<Record<string, string>>(files.types, signal),
    });
    return { send };
  } catch (error) {
    worker.terminate();
    throw error;
  }
});

/** Thane's runtime, as the modules of a page */
export const runtime = computed(async (signal): Promise<Record<string, string>> => {
  const files = await json<PlaygroundFiles>('/playground/files.json', signal);
  return json<Record<string, string>>(files.runtime, signal);
});

export const askCompiler: Send = async (ask, question) => {
  const loaded = await compiler.load();
  if (!loaded) throw new Error('The page is being built, and has no compiler');
  return loaded.send(ask, question);
};
