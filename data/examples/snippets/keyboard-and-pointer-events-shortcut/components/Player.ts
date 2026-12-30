import { defineComponent, html, onCleanup, signal } from 'thane';

const isTyping = (event: KeyboardEvent) => {
  const [target] = event.composedPath();
  return target instanceof HTMLElement && (target.isContentEditable || target.matches('input, textarea, select'));
};

export const Player = defineComponent(() => {
  const playing = signal(false);
  const onKey = (event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== 'k' || event.ctrlKey || event.metaKey || event.altKey || isTyping(event)) return;
    playing(!playing());
  };

  return {
    template: html`
      <button aria-keyshortcuts="K" @click=${playing(!playing())}>${playing() ? 'Pause' : 'Play'}</button>
      <p role="status">Episode 12 is ${playing() ? 'playing' : 'paused'}.</p>
    `,
    onMount: () => {
      window.addEventListener('keydown', onKey);
      onCleanup(() => window.removeEventListener('keydown', onKey));
    },
  };
});
