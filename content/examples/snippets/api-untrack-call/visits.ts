import { signal } from 'thane';

export const visitor = signal('Ines');

export const recordVisit = (page: string) => console.log(`${visitor()} opened ${page}`);
