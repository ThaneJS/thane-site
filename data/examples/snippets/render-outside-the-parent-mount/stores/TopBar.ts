import { signal } from 'thane';

/** The element of the top bar that the page on screen may fill, once the shell is there */
export const actionsPlace = signal<HTMLElement | null>(null);
