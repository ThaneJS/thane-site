import { effect } from 'thane';
import type { Details } from '../models/Basket.js';
import { saved } from '../services/Storage.js';

export type Theme = 'system' | 'light' | 'dark';

export const theme = saved<Theme>('marl-store-theme', 'system');
/** One-letter shortcuts can be in the way of a visitor who dictates or uses a screen reader: they can be off */
export const shortcuts = saved('marl-store-shortcuts', true);
/** Filled in at the checkout, and there the next time */
export const details = saved<Details>('marl-store-details', { name: '', email: '', address: '', postcode: '' });

// Every colour is a CSS variable with a light and a dark side (src/styles/tokens.css). `color-scheme` chooses the side,
// so a theme is one property of the page, and no component knows of it
// covers: Theming: light and dark through CSS variables [effect]
effect(() => {
  const chosen = theme();
  if (typeof document !== 'undefined')
    document.documentElement.style.colorScheme = chosen === 'system' ? 'light dark' : chosen;
});
