import { defineComponent, html, onCleanup, signal } from 'thane';

export const StationClock = defineComponent(() => {
  const now = signal(new Date());

  return {
    template: html`<p>It is <b>${now().toLocaleTimeString()}</b></p>`,
    onMount: () => {
      const timer = setInterval(() => now(new Date()), 1000);
      onCleanup(() => clearInterval(timer));
    },
  };
});
