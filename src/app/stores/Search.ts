import { signal } from 'thane';

/** Whether the search is open, and what it opened with. Its index and its window are loaded when it first opens. */
export const searchOpen = signal(false);
export const searchStart = signal('');

let opener: HTMLElement | null = null;

export const openSearch = (text = ''): void => {
  opener = document.activeElement as HTMLElement | null;
  searchStart(text);
  searchOpen(true);
};

export const closeSearch = (): void => {
  if (!searchOpen()) return;
  searchOpen(false);
  opener?.focus();
  opener = null;
};
