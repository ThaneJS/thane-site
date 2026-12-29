import { signal } from 'thane';

/** What the page last did, for a screen reader: the shell has it in a live region */
export const announcement = signal('');

export const announce = (text: string): void => {
  // The same words again are said again
  announcement('');
  setTimeout(() => announcement(text), 30);
};
