import { onCleanup } from 'thane';
import { shortcuts } from '../stores/Preferences.js';

/**
 * One-key shortcuts for as long as a component is on the page. It is called in the component's `onMount`, so what it
 * gives to `onCleanup()` belongs to that component: when the component leaves, its keys do.
 */
// covers: Effects: keyboard shortcuts, taken off when a component leaves [onCleanup]
export const onKeys = (keys: Record<string, () => void>): void => {
  const press = (event: KeyboardEvent): void => {
    const run = keys[event.key];
    if (!run || !shortcuts() || event.ctrlKey || event.metaKey || event.altKey) return;
    // What is typed into a field is text, and a dialog has the page to itself
    if ((event.target as Element).closest('input, textarea, select, dialog')) return;
    event.preventDefault();
    run();
  };
  document.addEventListener('keydown', press);
  onCleanup(() => document.removeEventListener('keydown', press));
};
