import { signal, type ReadonlySignal } from 'thane';
import { announce } from './announcer.store.js';

export interface Toast {
  id: number;
  text: string;
  failed?: boolean;
  /** Takes back what the toast tells of */
  undo?: () => void;
}

const list = signal<Toast[]>([]);
let last = 0;

/** Read by every page and written by this file alone: `toasts([])` anywhere else does not build */
export const toasts: ReadonlySignal<Toast[]> = list;

export const dismiss = (id: number): void => {
  list(list().filter((toast) => toast.id !== id));
};

/** Shows a message in the corner, and has it read out. The three latest stay */
export const notify = (toast: Omit<Toast, 'id'>): void => {
  last += 1;
  list([...list(), { ...toast, id: last }].slice(-3));
  announce(toast.text);
};
