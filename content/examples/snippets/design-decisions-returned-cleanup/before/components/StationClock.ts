import { defineComponent, effect, html, signal } from 'thane';

export const StationClock = defineComponent(() => {
  const now = signal(new Date());

  effect(() => {
    const timer = setInterval(() => now(new Date()), 1000);
    return () => clearInterval(timer);
  });

  return html`<output>${now().toLocaleTimeString('en-GB')}</output>`;
});
