import { signal, type RoutePaths } from 'thane';
import type { Files } from '../../playground/services/Project.js';

export interface LessonStep {
  path: RoutePaths;
  title: string;
  challenge: boolean;
}
export interface Lesson {
  /** The file that shows first */
  open: string;
  start: Files;
  answer: Files;
  /** All of the tutorial, for the list of steps */
  chapters: { title: string; steps: LessonStep[] }[];
}

const json = async <T>(address: string, signal: AbortSignal): Promise<T | null> => {
  const response = await fetch(address, { signal });
  if (response.status === 404 || response.headers.get('Content-Type')?.includes('text/html')) return null;
  if (!response.ok) throw new Error(`${address}: ${response.status} ${response.statusText}`);
  return (await response.json()) as T;
};

export const loadLesson = async (path: string, signal: AbortSignal): Promise<Lesson | null> => {
  const [step, chapters] = await Promise.all([
    json<Omit<Lesson, 'chapters'>>(`/_lessons${path.replace(/\/+$/, '').slice('/learn'.length)}.json`, signal),
    json<Lesson['chapters']>('/_lessons/index.json', signal),
  ]);
  return step && chapters ? { ...step, chapters } : null;
};

const KEY = 'thane:learned';
const read = (): string[] => {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(kept) ? kept.filter((one) => typeof one === 'string') : [];
  } catch {
    return [];
  }
};

/** The addresses of the steps that the visitor has finished, kept on the device */
export const learned = signal<string[]>(read());
export const finishStep = (path: string): void => {
  if (learned().includes(path)) return;
  learned([...learned(), path]);
  try {
    localStorage.setItem(KEY, JSON.stringify(learned()));
  } catch {
    // The marks hold for this visit
  }
};
