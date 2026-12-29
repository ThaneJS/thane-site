import { signal, untrack } from 'thane';

export const views = signal<string[]>([]);

/** Where an app sends the path to its own counter */
export const countView = (path: string): void => {
  views([...untrack(() => views()), path]);
};
