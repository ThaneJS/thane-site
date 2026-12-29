import { effect, signal } from 'thane';

/**
 * What a visitor chose, kept on their device. `src/preferences.inline.js` puts it on `<html>` before the first paint,
 * and the stylesheet reads it from there, so a page never shows one choice and then the other.
 */

export type Theme = 'system' | 'dark' | 'light';
export type PackageManager = 'bun' | 'npm' | 'pnpm' | 'yarn';
export const PACKAGE_MANAGERS: PackageManager[] = ['bun', 'npm', 'pnpm', 'yarn'];

const root = document.documentElement;

export const theme = signal<Theme>((root.dataset['theme'] as Theme | undefined) ?? 'system');
export const packageManager = signal<PackageManager>((root.dataset['pm'] as PackageManager | undefined) ?? 'bun');
export const cameFrom = signal(root.dataset['from'] ?? 'react');

const keep = (name: string, value: string | undefined): void => {
  if (value === undefined) delete root.dataset[name];
  else root.dataset[name] = value;
  try {
    if (value === undefined) localStorage.removeItem(`thane:${name}`);
    else localStorage.setItem(`thane:${name}`, value);
  } catch {
    // A browser that keeps nothing for the site: the choice holds for this visit
  }
};

effect(() => keep('theme', theme() === 'system' ? undefined : theme()));
effect(() => keep('pm', packageManager()));
effect(() => keep('from', cameFrom()));

// Another tab of the site
window.addEventListener('storage', ({ key, newValue }) => {
  if (key === 'thane:theme') theme((newValue as Theme | null) ?? 'system');
  if (key === 'thane:pm' && newValue) packageManager(newValue as PackageManager);
  if (key === 'thane:from' && newValue) cameFrom(newValue);
});

export const nextTheme = (): void => {
  const order: Theme[] = ['system', 'light', 'dark'];
  theme(order[(order.indexOf(theme()) + 1) % order.length]!);
};
