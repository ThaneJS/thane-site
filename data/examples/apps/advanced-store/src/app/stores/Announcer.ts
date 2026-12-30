import { signal, type ReadonlySignal } from 'thane';

const message = signal('');

/** What the shell's live region says: a change that is seen on the screen, for a visitor who hears it */
export const announcement: ReadonlySignal<string> = message;

// covers: Accessibility: basket changes are announced [signal]
export const announce = (text: string): void => {
  // The same words twice change nothing on the page, and are not read out: a space of no width makes them others
  message(message() === text ? `${text}\u200b` : text);
};
