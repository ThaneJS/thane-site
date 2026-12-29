import { effect, signal } from 'thane';

export const themes = ['system', 'light', 'dark'] as const;
export type Theme = (typeof themes)[number];

const saved = localStorage.getItem('tea-theme');
export const theme = signal<Theme>(saved === 'light' || saved === 'dark' ? saved : 'system');

effect(() => {
  // `light dark` lets the browser follow the system
  document.documentElement.style.colorScheme = theme() === 'system' ? 'light dark' : theme();
  localStorage.setItem('tea-theme', theme());
});
