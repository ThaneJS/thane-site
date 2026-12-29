import { defineComponent, html, onCleanup, signal, when } from 'thane';

const timers = signal(0);

const Clock = defineComponent(() => {
  const now = signal(new Date());

  return {
    template: html`<p> It is <output>${now().toLocaleTimeString('en-GB')}</output> </p>`,
    onMount: () => {
      const timer = setInterval(() => now(new Date()), 1000);
      timers(timers() + 1);
      onCleanup(() => {
        clearInterval(timer);
        timers(timers() - 1);
      });
    },
  };
});

export const Platform = defineComponent(() => {
  const shown = signal(true);

  return html`
    <button @click=${shown(!shown())}>${shown() ? 'Hide' : 'Show'} the clock</button>
    <p>Timers running: ${timers()}</p>
    ${when(shown(), html`${Clock()}`)}
  `;
});
