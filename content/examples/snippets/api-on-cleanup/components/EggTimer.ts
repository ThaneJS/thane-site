import { defineComponent, html, onCleanup, signal, when } from 'thane';

const EggTimer = defineComponent(() => {
  const seconds = signal(0);
  const interval = setInterval(() => seconds(seconds() + 1), 1000);
  onCleanup(() => {
    clearInterval(interval);
    console.log(`Stopped at ${seconds()} s`);
  });

  return html`<p>${seconds()} s</p>`;
});

export const Kitchen = defineComponent(() => {
  const cooking = signal(true);

  return html`
    <button @click=${cooking(!cooking())}>${cooking() ? 'Put the timer away' : 'Start a timer'}</button>
    ${when(cooking(), EggTimer())}
  `;
});
