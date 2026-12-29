import { signal, type ReadonlySignal } from 'thane';

export type Toast = { id: number; text: string; undo?: () => void };

const shown = signal<Toast[]>([]);
export const toasts: ReadonlySignal<Toast[]> = shown;
let made = 0;

export const showToast = (text: string, undo?: () => void) => {
  shown([...shown(), { id: ++made, text, ...(undo ? { undo } : {}) }]);
};
export const closeToast = (id: number) => {
  shown(shown().filter((toast) => toast.id !== id));
};
