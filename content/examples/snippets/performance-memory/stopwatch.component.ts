import { defineComponent, html, onCleanup, signal, when } from 'thane';

const timers = signal(0);

const Stopwatch = defineComponent(() => {
  const seconds = signal(0);
  const id = setInterval(() => seconds(seconds() + 1), 1000);

  timers(timers() + 1);
  onCleanup(() => {
    clearInterval(id);
    timers(timers() - 1);
  });

  return html`<p>${seconds()} s</p>`;
});

export const Kitchen = defineComponent(() => {
  const timing = signal(false);

  return html`
    <button @click=${timing(!timing())}>${timing() ? 'Take it away' : 'Time the eggs'}</button>
    ${when(timing(), Stopwatch())}
    <p>Timers running: ${timers()}</p>
  `;
});
