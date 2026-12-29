import { effect, signal, untrack } from 'thane';
import { currentPath } from 'thane/router';

type Entry = { name: string; details: string };

/** What was sent. In an app this is a request: navigator.sendBeacon('/api/analytics', JSON.stringify(entry)) */
export const sent = signal<Entry[]>([]);

export const track = (name: string, details: string) => sent([...sent(), { name, details }]);

/** One entry for the first page, and one for each page after it */
export const countVisits = () =>
  effect(() => {
    const path = currentPath(); // followed: the effect runs again for each new path
    untrack(() => track('visit', path)); // not followed, though track() reads the list
  });
